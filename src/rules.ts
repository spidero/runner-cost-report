// Optimization rules. Each rule looks at billed jobs and workflow files and returns a finding
// with an estimated monthly saving (today's prices and the self-hosted fee scenario) and a fix.

import type { Analysis, BilledJob } from './analyze.js';
import { rate } from './rates.js';
import type { Dataset, WorkflowFile } from './types.js';

export type Severity = 'high' | 'medium' | 'low';

export interface FindingItem {
  repo: string;
  workflow: string;
  path: string;
  detail: string;
  savings: number;
  feeSavings: number;
}

export interface Finding {
  id: string;
  title: string;
  summary: string;
  severity: Severity;
  confidence: 'high' | 'medium' | 'low';
  /** Monthly USD saved at today's prices; null when it cannot be estimated from the data. */
  savings: number | null;
  /** Monthly USD saved under the self-hosted fee scenario. */
  feeSavings: number;
  items: FindingItem[];
  fix: string;
  docs?: string;
}

type Doc = Record<string, unknown>;
type JobDef = Record<string, unknown>;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function workflowIndex(data: Dataset): Map<string, WorkflowFile> {
  return new Map(data.workflows.map((w) => [`${w.repo}:${w.path}`, w]));
}

function triggers(doc: Doc): Set<string> {
  const on = doc['on'] ?? doc['true']; // YAML 1.1 parsers may read `on` as boolean true
  if (typeof on === 'string') return new Set([on]);
  if (Array.isArray(on)) return new Set(on.map(String));
  if (isObj(on)) return new Set(Object.keys(on));
  return new Set();
}

function jobsOf(doc: Doc): Record<string, JobDef> {
  const jobs = doc['jobs'];
  return isObj(jobs) ? (jobs as Record<string, JobDef>) : {};
}

/** Find the YAML job definition for an API job name ("build (ubuntu, 20)" -> job "build"). */
export function findJobDef(doc: Doc, apiName: string): JobDef | null {
  const jobs = jobsOf(doc);
  const base = apiName.replace(/\s*\(.*\)\s*$/, '').trim();
  for (const [id, def] of Object.entries(jobs)) {
    const name = typeof def['name'] === 'string' ? def['name'] : id;
    if (name === apiName || name === base || id === base) return def;
    if (name.includes('${{')) {
      const prefix = name.split('${{')[0]!.trim();
      if (prefix && apiName.startsWith(prefix)) return def;
    }
  }
  // A reusable or composite naming pattern "caller / callee": try the last segment.
  const last = base.split(' / ').pop();
  if (last && last !== base) return findJobDef(doc, last);
  return null;
}

const text = (v: unknown): string => {
  try {
    return JSON.stringify(v ?? '').toLowerCase();
  } catch {
    return '';
  }
};

function severityFor(savings: number | null, feeSavings: number): Severity {
  const s = Math.max(savings ?? 0, feeSavings);
  if (s >= 50) return 'high';
  if (s >= 5) return 'medium';
  return 'low';
}

/** Group billed jobs per workflow and sum a per-job saving function. */
function perWorkflow(
  a: Analysis,
  filter: (b: BilledJob) => boolean,
  saving: (b: BilledJob) => { savings: number; feeSavings: number },
  detail: (jobs: BilledJob[]) => string,
): FindingItem[] {
  const map = new Map<string, { jobs: BilledJob[]; savings: number; feeSavings: number }>();
  for (const b of a.billed) {
    if (!filter(b)) continue;
    const key = `${b.run.repo}:${b.run.workflowPath}`;
    const g = map.get(key) ?? { jobs: [], savings: 0, feeSavings: 0 };
    const s = saving(b);
    g.jobs.push(b);
    g.savings += s.savings * a.monthly.factor;
    g.feeSavings += s.feeSavings * a.monthly.factor;
    map.set(key, g);
  }
  return [...map.values()]
    .map((g) => ({
      repo: g.jobs[0]!.run.repo,
      workflow: g.jobs[0]!.run.workflowName,
      path: g.jobs[0]!.run.workflowPath,
      detail: detail(g.jobs),
      savings: g.savings,
      feeSavings: g.feeSavings,
    }))
    .filter((i) => i.savings + i.feeSavings >= 0.01)
    .sort((x, y) => y.savings + y.feeSavings - (x.savings + x.feeSavings));
}

function finding(f: Omit<Finding, 'savings' | 'feeSavings' | 'severity'> & { estimate?: boolean }): Finding | null {
  if (!f.items.length) return null;
  const { estimate = true, ...rest } = f;
  const savings = estimate ? f.items.reduce((s, i) => s + i.savings, 0) : null;
  const feeSavings = estimate ? f.items.reduce((s, i) => s + i.feeSavings, 0) : 0;
  if (estimate && (savings ?? 0) < 0.01 && feeSavings < 0.01) return null;
  return { ...rest, savings, feeSavings, severity: severityFor(savings, feeSavings) };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

// ---------------------------------------------------------------------------

function cancelSuperseded(data: Dataset, a: Analysis): Finding | null {
  const index = workflowIndex(data);
  const defaults = new Map(data.repos.map((r) => [r.fullName, r.defaultBranch]));
  const hasCancel = (w: WorkflowFile | undefined) => {
    if (!w || !isObj(w.doc)) return true; // unknown: do not accuse
    const doc = w.doc as Doc;
    const top = doc['concurrency'];
    if (isObj(top) && top['cancel-in-progress']) return true;
    return Object.values(jobsOf(doc)).some((j) => isObj(j['concurrency']) && (j['concurrency'] as Doc)['cancel-in-progress']);
  };

  // Runs superseded by a newer run of the same workflow on the same branch while still running.
  const groups = new Map<string, BilledJob['run'][]>();
  for (const run of data.runs) {
    const relevant = run.event === 'pull_request' || (run.event === 'push' && run.branch !== defaults.get(run.repo));
    if (!relevant || !run.branch) continue;
    const key = `${run.repo}:${run.workflowPath}:${run.branch}`;
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }
  const supersededAt = new Map<number, number>();
  for (const runs of groups.values()) {
    runs.sort((x, y) => Date.parse(x.createdAt) - Date.parse(y.createdAt));
    for (let i = 0; i < runs.length - 1; i++) {
      const next = Date.parse(runs[i + 1]!.createdAt);
      if (next < Date.parse(runs[i]!.updatedAt)) supersededAt.set(runs[i]!.id, next);
    }
  }

  const items = perWorkflow(
    a,
    (b) => supersededAt.has(b.run.id) && !hasCancel(index.get(`${b.run.repo}:${b.run.workflowPath}`)),
    (b) => {
      const cut = supersededAt.get(b.run.id)!;
      const start = Math.max(Date.parse(b.job.startedAt!), cut);
      const wasted = Math.max(0, Date.parse(b.job.completedAt!) - start) / 60_000;
      const share = b.minutes > 0 ? Math.min(1, wasted / b.minutes) : 0;
      return { savings: b.cost * share, feeSavings: b.fee * share };
    },
    (jobs) => `${plural(new Set(jobs.map((j) => j.run.id)).size, 'run')} kept running after a newer commit arrived`,
  );
  return finding({
    id: 'cancel-superseded',
    title: 'Cancel runs that a newer commit has made obsolete',
    summary:
      'These workflows keep running on pull requests and feature branches after a new push. The older run is thrown away, but its minutes are billed.',
    confidence: 'high',
    items,
    fix: [
      'concurrency:',
      '  group: ${{ github.workflow }}-${{ github.head_ref || github.ref }}',
      "  cancel-in-progress: ${{ github.event_name == 'pull_request' }}",
    ].join('\n'),
    docs: 'https://docs.github.com/en/actions/using-jobs/using-concurrency',
  });
}

function jobTimeouts(data: Dataset, a: Analysis): Finding | null {
  const index = workflowIndex(data);
  const typical = new Map<string, number>();
  const byJob = new Map<string, number[]>();
  for (const b of a.billed) {
    if (b.job.conclusion !== 'success') continue;
    const key = `${b.run.repo}:${b.run.workflowPath}:${b.job.name}`;
    byJob.set(key, [...(byJob.get(key) ?? []), b.seconds]);
  }
  for (const [k, v] of byJob) {
    v.sort((x, y) => x - y);
    typical.set(k, v[Math.floor(v.length / 2)]!);
  }

  const items = perWorkflow(
    a,
    (b) => {
      if (b.job.conclusion === 'success') return false;
      const w = index.get(`${b.run.repo}:${b.run.workflowPath}`);
      if (!w || !isObj(w.doc)) return false;
      const def = findJobDef(w.doc as Doc, b.job.name);
      if (!def || def['timeout-minutes'] !== undefined) return false;
      const median = typical.get(`${b.run.repo}:${b.run.workflowPath}:${b.job.name}`);
      return median !== undefined && b.seconds > Math.max(3 * median, median + 1800);
    },
    (b) => {
      const median = typical.get(`${b.run.repo}:${b.run.workflowPath}:${b.job.name}`)!;
      const limit = 2 * median + 300;
      const share = Math.max(0, (b.seconds - limit) / b.seconds);
      return { savings: b.cost * share, feeSavings: b.fee * share };
    },
    (jobs) => {
      const longest = Math.max(...jobs.map((j) => j.seconds));
      return `${plural(jobs.length, 'job')} ran far longer than usual before failing (longest ${Math.round(longest / 60)} min)`;
    },
  );
  return finding({
    id: 'job-timeouts',
    title: 'Set timeout-minutes on jobs that can hang',
    summary:
      'Without timeout-minutes a stuck job runs for up to 6 hours. These jobs have no timeout and some runs went far beyond their usual duration.',
    confidence: 'high',
    items,
    fix: ['jobs:', '  build:', '    timeout-minutes: 30  # about 2x the usual duration'].join('\n'),
    docs: 'https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions#jobsjob_idtimeout-minutes',
  });
}

const APPLE = /xcode|xcrun|swift|cocoapods|pod install|fastlane|ios|simulator|notar|codesign|\.dmg|\.app\b|apple|testflight|carthage|macos|darwin|brew /;
const WINDOWS = /pwsh|powershell|\bcmd\b|msbuild|\.exe|choco|vcpkg|windows|msvc|signtool|wix|\.bat|\.ps1|visual studio|vstest|win32|win64/;

function platformMove(data: Dataset, a: Analysis, os: 'macos' | 'windows'): Finding | null {
  const index = workflowIndex(data);
  const pattern = os === 'macos' ? APPLE : WINDOWS;
  const linux = rate('linux_2').perMinute;
  const items = perWorkflow(
    a,
    (b) => {
      if (b.runner.kind === 'self-hosted' || b.runner.os !== os || b.cost <= 0) return false;
      const w = index.get(`${b.run.repo}:${b.run.workflowPath}`);
      if (!w || !isObj(w.doc)) return false;
      const def = findJobDef(w.doc as Doc, b.job.name);
      if (!def) return false;
      // A matrix over operating systems is deliberate cross-platform testing.
      const strategy = text(def['strategy']);
      if (/macos|windows|ubuntu/.test(strategy) && /ubuntu|linux/.test(strategy)) return false;
      return !pattern.test(text(def['steps'])) && !pattern.test(text(def['name']));
    },
    (b) => ({ savings: b.minutes * Math.max(0, rate(b.runner.sku).perMinute - linux), feeSavings: 0 }),
    (jobs) => `${plural(jobs.reduce((s, j) => s + j.minutes, 0), 'minute')} on ${os === 'macos' ? 'macOS' : 'Windows'} with no platform-specific steps found`,
  );
  const name = os === 'macos' ? 'macOS' : 'Windows';
  return finding({
    id: `${os}-to-linux`,
    title: `Run ${name} jobs on Linux where the platform is not needed`,
    summary: `${name} minutes cost ${os === 'macos' ? 'about 10x' : 'about 1.7x'} the Linux rate. None of the steps in these jobs look ${name}-specific; check them and switch runs-on if they pass on Linux.`,
    confidence: 'medium',
    items,
    fix: `runs-on: ubuntu-latest  # was ${os === 'macos' ? 'macos-latest' : 'windows-latest'}`,
  });
}

function linuxArm(_data: Dataset, a: Analysis): Finding | null {
  const diff = rate('linux_2').perMinute - rate('linux_2_arm').perMinute;
  const items = perWorkflow(
    a,
    (b) => b.runner.sku === 'linux_2' && b.cost > 0,
    (b) => ({ savings: b.minutes * diff, feeSavings: 0 }),
    (jobs) => `${plural(jobs.reduce((s, j) => s + j.minutes, 0), 'minute')} on Linux x64`,
  );
  return finding({
    id: 'linux-arm64',
    title: 'Move Linux x64 jobs to arm64 runners',
    summary:
      'Linux arm64 runners are about 17% cheaper per minute and often faster. Most interpreted languages and multi-arch container images work unchanged.',
    confidence: 'medium',
    items,
    fix: 'runs-on: ubuntu-24.04-arm  # was ubuntu-latest',
  });
}

function slimRunner(data: Dataset, a: Analysis): Finding | null {
  const index = workflowIndex(data);
  const diff = rate('linux_2').perMinute - rate('linux_1').perMinute;
  const longest = new Map<string, number>();
  for (const b of a.billed) {
    const key = `${b.run.repo}:${b.run.workflowPath}:${b.job.name}`;
    longest.set(key, Math.max(longest.get(key) ?? 0, b.seconds));
  }
  const items = perWorkflow(
    a,
    (b) => {
      if (b.runner.sku !== 'linux_2' || b.cost <= 0) return false;
      if ((longest.get(`${b.run.repo}:${b.run.workflowPath}:${b.job.name}`) ?? Infinity) > 300) return false;
      const w = index.get(`${b.run.repo}:${b.run.workflowPath}`);
      if (!w || !isObj(w.doc)) return false;
      const def = findJobDef(w.doc as Doc, b.job.name);
      if (!def || def['services'] || def['container']) return false;
      return !/docker|buildx|compose|qemu/.test(text(def['steps']));
    },
    (b) => ({ savings: b.minutes * diff, feeSavings: 0 }),
    (jobs) => `${plural(new Set(jobs.map((j) => j.job.name)).size, 'short job')} (all under 5 min, no containers)`,
  );
  return finding({
    id: 'ubuntu-slim',
    title: 'Use the 1-core ubuntu-slim runner for short, light jobs',
    summary:
      'Linting, labelling and notification jobs rarely need two cores. ubuntu-slim costs a third of the standard Linux rate (jobs are limited to 15 minutes and cannot run Docker).',
    confidence: 'medium',
    items,
    fix: 'runs-on: ubuntu-slim  # was ubuntu-latest',
  });
}

function reruns(_data: Dataset, a: Analysis): Finding | null {
  const items = perWorkflow(
    a,
    (b) => b.job.runAttempt < b.run.attempt && b.job.conclusion !== 'success',
    (b) => ({ savings: b.cost, feeSavings: b.fee }),
    (jobs) => `${plural(jobs.length, 'failed job')} re-run by hand`,
  );
  return finding({
    id: 'reruns',
    title: 'Fix flaky jobs that get re-run',
    summary:
      'Every re-run pays for the failed attempt as well. Jobs that are re-run often usually have flaky tests, network calls without retries or race conditions.',
    confidence: 'high',
    items,
    fix: [
      '# Retry only the flaky step, not the whole job, for example:',
      '- uses: nick-fields/retry@v3',
      '  with:',
      '    max_attempts: 2',
      '    timeout_minutes: 10',
      '    command: npm test',
    ].join('\n'),
  });
}

function idleSchedules(data: Dataset, a: Analysis): Finding | null {
  const idle = new Set(
    data.repos.filter((r) => !r.pushedAt || Date.parse(r.pushedAt) < Date.parse(data.since)).map((r) => r.fullName),
  );
  const items = perWorkflow(
    a,
    (b) => b.run.event === 'schedule' && idle.has(b.run.repo),
    (b) => ({ savings: b.cost, feeSavings: b.fee }),
    (jobs) => `${plural(new Set(jobs.map((j) => j.run.id)).size, 'scheduled run')}, no pushes to the repository in the period`,
  );
  return finding({
    id: 'idle-schedules',
    title: 'Pause scheduled workflows in inactive repositories',
    summary: 'These repositories had no pushes in the period, yet their scheduled workflows kept running.',
    confidence: 'medium',
    items,
    fix: 'gh workflow disable <workflow> --repo <owner/name>',
  });
}

function dependencyCache(data: Dataset, a: Analysis): Finding | null {
  const cost = new Map(a.byWorkflow.map((w) => [w.key, w.cost + w.fee]));
  const items: FindingItem[] = [];
  for (const w of data.workflows) {
    if (!isObj(w.doc)) continue;
    const missing = new Set<string>();
    for (const def of Object.values(jobsOf(w.doc as Doc))) {
      const steps = Array.isArray(def['steps']) ? (def['steps'] as Doc[]) : [];
      if (steps.some((s) => typeof s['uses'] === 'string' && /^actions\/cache(\/restore)?@/.test(s['uses']))) continue;
      for (const s of steps) {
        const uses = typeof s['uses'] === 'string' ? s['uses'] : '';
        const m = uses.match(/^actions\/setup-(node|python|java)@/);
        if (m && !(isObj(s['with']) && (s['with'] as Doc)['cache'])) missing.add(`setup-${m[1]}`);
      }
    }
    if (missing.size && (cost.get(`${w.repo}:${w.path}`) ?? 0) > 0) {
      const name = a.byWorkflow.find((b) => b.key === `${w.repo}:${w.path}`)?.label ?? w.path;
      items.push({ repo: w.repo, workflow: name, path: w.path, detail: `${[...missing].join(', ')} without cache`, savings: 0, feeSavings: 0 });
    }
  }
  items.sort((x, y) => (cost.get(`${y.repo}:${y.path}`) ?? 0) - (cost.get(`${x.repo}:${x.path}`) ?? 0));
  return finding({
    id: 'dependency-cache',
    title: 'Cache dependencies in setup actions',
    summary:
      'These jobs install dependencies from scratch on every run. The setup actions can cache them with one line; the saving depends on the dependency tree.',
    confidence: 'medium',
    items,
    estimate: false,
    fix: ['- uses: actions/setup-node@v5', '  with:', '    node-version: 24', '    cache: npm  # or pip, maven, gradle'].join('\n'),
  });
}

export const RULES = [cancelSuperseded, jobTimeouts, (d: Dataset, a: Analysis) => platformMove(d, a, 'macos'), (d: Dataset, a: Analysis) => platformMove(d, a, 'windows'), linuxArm, slimRunner, reruns, idleSchedules, dependencyCache];

const ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

export function runRules(data: Dataset, a: Analysis): Finding[] {
  return RULES.map((r) => r(data, a))
    .filter((f): f is Finding => f !== null)
    .sort((x, y) => ORDER[x.severity] - ORDER[y.severity] || (y.savings ?? 0) + y.feeSavings - ((x.savings ?? 0) + x.feeSavings));
}

/**
 * Savings that can be added up without double counting: arm64 and ubuntu-slim both target
 * Linux x64 minutes, so only the larger of the two is counted.
 */
export function totalSavings(findings: Finding[]): { savings: number; feeSavings: number } {
  const exclusive = ['linux-arm64', 'ubuntu-slim'];
  const best = findings.filter((f) => exclusive.includes(f.id)).sort((x, y) => (y.savings ?? 0) - (x.savings ?? 0))[0];
  return findings
    .filter((f) => !exclusive.includes(f.id) || f === best)
    .reduce((t, f) => ({ savings: t.savings + (f.savings ?? 0), feeSavings: t.feeSavings + f.feeSavings }), { savings: 0, feeSavings: 0 });
}
