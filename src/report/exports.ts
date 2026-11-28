// Machine-readable outputs: JSON summary, per-job CSV and an SVG badge.

import { rate } from '../rates.js';
import type { Bucket } from '../analyze.js';
import type { Report } from './model.js';

const round = (n: number, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

export function renderJson(r: Report): string {
  const { analysis: a } = r;
  const m = a.monthly;
  const f = m.factor;
  const bucket = (b: Bucket) => ({
    key: b.key,
    label: b.label,
    ...(b.repo ? { repository: b.repo } : {}),
    runs: b.runs,
    jobs: b.jobs,
    minutes: b.minutes,
    cost: round(b.cost),
    feeScenario: round(b.fee),
    monthly: { minutes: round(b.minutes * f, 1), cost: round(b.cost * f, 2), feeScenario: round(b.fee * f, 2) },
  });
  return JSON.stringify(
    {
      schema: 1,
      generator: `runner-cost-report ${r.meta.version}`,
      generatedAt: r.data.generatedAt,
      demo: r.data.demo ?? false,
      scope: { owner: r.data.owner, type: r.data.scope, repositories: r.data.repos.map((x) => x.fullName) },
      period: r.period,
      truncated: r.data.truncated,
      settings: a.settings,
      rates: { source: r.meta.ratesSource, effective: r.meta.ratesEffective, checked: r.meta.ratesChecked },
      totals: { ...a.totals, grossCost: round(a.totals.grossCost), fee: round(a.totals.fee), hostedEquivalent: round(a.totals.hostedEquivalent) },
      monthly: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'number' ? round(v, 2) : v])),
      savings: { monthly: round(r.savings.savings, 2), monthlyUnderFee: round(r.savings.feeSavings, 2) },
      findings: r.findings.map((x) => ({
        ...x,
        savings: x.savings === null ? null : round(x.savings, 2),
        feeSavings: round(x.feeSavings, 2),
        items: x.items.map((i) => ({ ...i, savings: round(i.savings, 2), feeSavings: round(i.feeSavings, 2) })),
      })),
      byRunner: a.byRunner.map(bucket),
      byRepository: a.byRepo.map(bucket),
      byWorkflow: a.byWorkflow.map(bucket),
      bySelfHostedGroup: a.bySelfHostedGroup.map(bucket),
      queueSeconds: a.queue,
      daily: a.daily.map((d) => ({ ...d, cost: round(d.cost), fee: round(d.fee) })),
    },
    null,
    2,
  );
}

export function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  // Prefix text that spreadsheets would evaluate as a formula. Plain negative numbers stay as they are.
  const formula = /^[=+@\t\r]/.test(s) || (/^-/.test(s) && !/^-\d+(\.\d+)?$/.test(s));
  const safe = formula ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

const HEADER = [
  'repository', 'visibility', 'workflow', 'workflow_path', 'event', 'branch', 'run_id', 'run_attempt', 'job_id', 'job_name',
  'conclusion', 'started_at', 'completed_at', 'seconds', 'billable_minutes', 'runner_kind', 'runner', 'sku', 'rate_per_minute',
  'cost_usd', 'fee_scenario_usd', 'hosted_equivalent_usd', 'queue_seconds', 'labels',
];

export function renderCsv(r: Report): string {
  const lines = [HEADER.join(',')];
  for (const b of r.analysis.billed) {
    lines.push(
      [
        b.run.repo, b.private ? 'private' : 'public', b.run.workflowName, b.run.workflowPath, b.run.event, b.run.branch, b.run.id,
        b.job.runAttempt, b.job.id, b.job.name, b.job.conclusion, b.job.startedAt, b.job.completedAt, Math.round(b.seconds), b.minutes,
        b.runner.kind, b.runner.label, b.runner.sku, rate(b.runner.sku).perMinute, round(b.cost), round(b.fee), round(b.hostedEquivalent),
        b.queueSeconds === null ? '' : Math.round(b.queueSeconds), b.job.labels.join(' '),
      ]
        .map(csvCell)
        .join(','),
    );
  }
  return lines.join('\n') + '\n';
}

/** A flat badge: "CI cost | $1,234/mo". */
export function renderBadge(r: Report, label = 'CI cost'): string {
  const value = `$${Math.round(r.analysis.monthly.grossCost).toLocaleString('en-US')}/mo`;
  const width = (s: string) => Math.round(s.length * 6.6 + 14);
  const lw = width(label);
  const vw = width(value);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lw + vw}" height="20" role="img" aria-label="${esc(label)}: ${esc(value)}">
<title>${esc(label)}: ${esc(value)}</title>
<clipPath id="r"><rect width="${lw + vw}" height="20" rx="3"/></clipPath>
<g clip-path="url(#r)"><rect width="${lw}" height="20" fill="#3b4048"/><rect x="${lw}" width="${vw}" height="20" fill="#1f6fc5"/></g>
<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
<text x="${lw / 2}" y="14">${esc(label)}</text><text x="${lw + vw / 2}" y="14">${esc(value)}</text></g>
</svg>
`;
}
