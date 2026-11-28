// Turn collected jobs into billed minutes and dollars, the way GitHub bills them:
// every job is rounded up to the next whole minute and priced by its runner SKU.

import { classify } from './classify.js';
import { INCLUDED_MULTIPLIER, PLAN_INCLUDED_MINUTES, rate } from './rates.js';
import type { Dataset, JobData, RunData, Runner, RunnerKind, Settings } from './types.js';

export interface BilledJob {
  run: RunData;
  job: JobData;
  runner: Runner;
  private: boolean;
  /** Billable minutes (rounded up per job). */
  minutes: number;
  /** Exact execution time in seconds. */
  seconds: number;
  /** Seconds between the job being queued and starting. */
  queueSeconds: number | null;
  /** List price in USD for GitHub-hosted jobs; 0 for public standard and self-hosted jobs. */
  cost: number;
  /** What the job would cost under the self-hosted fee scenario (private self-hosted only). */
  fee: number;
  /** Price of the same minutes on the equivalent standard hosted runner. */
  hostedEquivalent: number;
}

export interface Bucket {
  key: string;
  label: string;
  minutes: number;
  cost: number;
  fee: number;
  jobs: number;
  runs: number;
  repo?: string;
}

export interface Totals {
  jobs: number;
  runs: number;
  minutes: Record<RunnerKind, number>;
  /** Minutes on standard hosted runners in public repositories (free). */
  freeMinutes: number;
  /** What the free public minutes would cost in a private repository. */
  freeValue: number;
  /** Private self-hosted minutes: the base of the proposed fee. */
  feeMinutes: number;
  /** Public self-hosted minutes (exempt from the proposed fee). */
  publicSelfHostedMinutes: number;
  /** List price of hosted usage in the window, before included minutes. */
  grossCost: number;
  standardCost: number;
  largerCost: number;
  fee: number;
  hostedEquivalent: number;
}

export interface Monthly {
  factor: number;
  grossCost: number;
  /** Included minutes available per month for the plan. */
  includedMinutes: number;
  /** Weighted (multiplier) minutes of private standard usage per month. */
  weightedMinutes: number;
  coveredShare: number;
  netCost: number;
  fee: number;
  /** Fee if unused included minutes also covered self-hosted minutes. */
  feeAfterAllowance: number;
  feeMinutes: number;
  selfHostedMinutes: number;
  hostedEquivalent: number;
  ownCost: number | null;
  ownCostPerMinute: number | null;
}

export interface Analysis {
  settings: Settings;
  billed: BilledJob[];
  totals: Totals;
  monthly: Monthly;
  byRepo: Bucket[];
  byWorkflow: Bucket[];
  byRunner: Bucket[];
  bySelfHostedGroup: Bucket[];
  daily: Array<{ day: string; cost: number; fee: number; minutes: Record<RunnerKind, number> }>;
  queue: Record<RunnerKind, { p50: number; p95: number; jobs: number } | null>;
  guessedRunners: string[];
}

const NOT_RUN = new Set(['skipped']);

export function jobSeconds(job: JobData): number {
  if (!job.startedAt || !job.completedAt || NOT_RUN.has(job.conclusion ?? '')) return 0;
  const s = (Date.parse(job.completedAt) - Date.parse(job.startedAt)) / 1000;
  return Number.isFinite(s) && s > 0 ? s : 0;
}

export function billableMinutes(seconds: number): number {
  return seconds > 0 ? Math.ceil(seconds / 60) : 0;
}

function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[i]!;
}

const emptyKinds = (): Record<RunnerKind, number> => ({ standard: 0, larger: 0, 'self-hosted': 0 });

export function analyze(data: Dataset, settings: Settings): Analysis {
  const privacy = new Map(data.repos.map((r) => [r.fullName, r.private]));
  const billed: BilledJob[] = [];
  const guessed = new Set<string>();

  for (const run of data.runs) {
    const isPrivate = privacy.get(run.repo) ?? true;
    for (const job of run.jobs) {
      const seconds = jobSeconds(job);
      if (seconds <= 0) continue;
      const runner = classify(job, settings.runnerMap);
      if (runner.guessed && runner.kind !== 'self-hosted') guessed.add(job.labels.join(', '));
      const minutes = billableMinutes(seconds);
      const perMinute = rate(runner.sku).perMinute;
      const hostedPaid = runner.kind === 'larger' || (runner.kind === 'standard' && isPrivate);
      const cost = hostedPaid ? minutes * perMinute : 0;
      const fee = runner.kind === 'self-hosted' && isPrivate ? minutes * settings.feePerMinute : 0;
      const hostedEquivalent = runner.kind === 'self-hosted' && isPrivate ? minutes * perMinute : 0;
      const queued = job.createdAt && job.startedAt ? (Date.parse(job.startedAt) - Date.parse(job.createdAt)) / 1000 : null;
      billed.push({
        run,
        job,
        runner,
        private: isPrivate,
        minutes,
        seconds,
        queueSeconds: queued !== null && queued >= 0 ? queued : null,
        cost,
        fee,
        hostedEquivalent,
      });
    }
  }

  const totals: Totals = {
    jobs: billed.length,
    runs: new Set(billed.map((b) => b.run.id)).size,
    minutes: emptyKinds(),
    freeMinutes: 0,
    freeValue: 0,
    feeMinutes: 0,
    publicSelfHostedMinutes: 0,
    grossCost: 0,
    standardCost: 0,
    largerCost: 0,
    fee: 0,
    hostedEquivalent: 0,
  };
  let weighted = 0;
  for (const b of billed) {
    totals.minutes[b.runner.kind] += b.minutes;
    totals.grossCost += b.cost;
    totals.fee += b.fee;
    totals.hostedEquivalent += b.hostedEquivalent;
    if (b.runner.kind === 'standard') {
      if (b.private) {
        totals.standardCost += b.cost;
        weighted += b.minutes * INCLUDED_MULTIPLIER[b.runner.os];
      } else {
        totals.freeMinutes += b.minutes;
        totals.freeValue += b.minutes * rate(b.runner.sku).perMinute;
      }
    }
    if (b.runner.kind === 'larger') totals.largerCost += b.cost;
    if (b.runner.kind === 'self-hosted') {
      if (b.private) totals.feeMinutes += b.minutes;
      else totals.publicSelfHostedMinutes += b.minutes;
    }
  }

  // Project the window onto a 30-day month and apply the plan's included minutes.
  const factor = 30 / data.days;
  const included = settings.includedMinutes ?? PLAN_INCLUDED_MINUTES[settings.plan];
  const weightedMonthly = weighted * factor;
  const coveredShare = weightedMonthly > 0 ? Math.min(1, included / weightedMonthly) : 0;
  const leftover = Math.max(0, included - weightedMonthly);
  const feeMinutesMonthly = totals.feeMinutes * factor;
  const ownCost = settings.selfHostedMonthlyCost;
  const shMonthly = (totals.feeMinutes + totals.publicSelfHostedMinutes) * factor;
  const monthly: Monthly = {
    factor,
    grossCost: totals.grossCost * factor,
    includedMinutes: included,
    weightedMinutes: weightedMonthly,
    coveredShare,
    netCost: (totals.standardCost * (1 - coveredShare) + totals.largerCost) * factor,
    fee: totals.fee * factor,
    feeAfterAllowance: Math.max(0, feeMinutesMonthly - leftover) * settings.feePerMinute,
    feeMinutes: feeMinutesMonthly,
    selfHostedMinutes: shMonthly,
    hostedEquivalent: totals.hostedEquivalent * factor,
    ownCost,
    ownCostPerMinute: ownCost !== null && shMonthly > 0 ? ownCost / shMonthly : null,
  };

  const group = (keyOf: (b: BilledJob) => string | null, labelOf: (b: BilledJob) => string, repoOf?: (b: BilledJob) => string) => {
    const map = new Map<string, Bucket & { runIds: Set<number> }>();
    for (const b of billed) {
      const key = keyOf(b);
      if (key === null) continue;
      let g = map.get(key);
      if (!g) {
        g = { key, label: labelOf(b), minutes: 0, cost: 0, fee: 0, jobs: 0, runs: 0, runIds: new Set(), ...(repoOf ? { repo: repoOf(b) } : {}) };
        map.set(key, g);
      }
      g.minutes += b.minutes;
      g.cost += b.cost;
      g.fee += b.fee;
      g.jobs++;
      g.runIds.add(b.run.id);
    }
    return [...map.values()]
      .map(({ runIds, ...g }) => ({ ...g, runs: runIds.size }))
      .sort((a, b) => b.cost + b.fee - (a.cost + a.fee) || b.minutes - a.minutes);
  };

  const byRepo = group((b) => b.run.repo, (b) => b.run.repo);
  const byWorkflow = group(
    (b) => `${b.run.repo}:${b.run.workflowPath}`,
    (b) => b.run.workflowName,
    (b) => b.run.repo,
  );
  const byRunner = group(
    (b) => (b.runner.kind === 'self-hosted' ? `self-hosted:${b.runner.os}-${b.runner.arch}` : b.runner.sku),
    (b) => (b.runner.kind === 'self-hosted' ? `Self-hosted ${osName(b.runner.os)} ${b.runner.arch}` : rate(b.runner.sku).name),
  );
  const bySelfHostedGroup = group(
    (b) => (b.runner.kind === 'self-hosted' ? b.runner.label : null),
    (b) => b.runner.label,
  );

  const days = new Map<string, { day: string; cost: number; fee: number; minutes: Record<RunnerKind, number> }>();
  const start = Date.parse(data.since);
  for (let t = start; t < Date.parse(data.until); t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    days.set(day, { day, cost: 0, fee: 0, minutes: emptyKinds() });
  }
  for (const b of billed) {
    const day = (b.job.startedAt ?? b.run.createdAt).slice(0, 10);
    const d = days.get(day);
    if (!d) continue;
    d.cost += b.cost;
    d.fee += b.fee;
    d.minutes[b.runner.kind] += b.minutes;
  }

  const queue = { standard: null, larger: null, 'self-hosted': null } as Analysis['queue'];
  for (const kind of Object.keys(queue) as RunnerKind[]) {
    const q = billed
      .filter((b) => b.runner.kind === kind && b.queueSeconds !== null)
      .map((b) => b.queueSeconds!)
      .sort((a, b) => a - b);
    if (q.length) queue[kind] = { p50: percentile(q, 50), p95: percentile(q, 95), jobs: q.length };
  }

  return {
    settings,
    billed,
    totals,
    monthly,
    byRepo,
    byWorkflow,
    byRunner,
    bySelfHostedGroup,
    daily: [...days.values()],
    queue,
    guessedRunners: [...guessed],
  };
}

export function osName(os: string): string {
  return os === 'macos' ? 'macOS' : os === 'windows' ? 'Windows' : 'Linux';
}
