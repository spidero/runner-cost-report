// Self-contained HTML report: no external requests, light and dark themes, printable.

import { day, duration, escapeHtml as e, int, pct, usd } from '../format.js';
import type { Finding } from '../rules.js';
import type { RunnerKind } from '../types.js';
import { horizontalBars, inlineBar, stackedColumns, type Series } from './charts.js';
import { fontFaces } from './fonts.js';
import { PLAN_NAMES, type Report } from './model.js';

const money = (n: number) => usd(n, { cents: n < 100 });

const KIND_COLOR: Record<RunnerKind, string> = {
  standard: 'var(--s-standard)',
  larger: 'var(--s-larger)',
  'self-hosted': 'var(--s-fee)',
};

const SEVERITY_LABEL = { high: 'High impact', medium: 'Medium impact', low: 'Low impact' } as const;

export function renderHtml(r: Report): string {
  const { analysis: a, data } = r;
  const m = a.monthly;
  const s = a.settings;
  const f = m.factor;

  const series: Series[] = [
    { key: 'standard', label: 'Standard runners', color: 'var(--s-standard)' },
    { key: 'larger', label: 'Larger runners', color: 'var(--s-larger)' },
    { key: 'fee', label: `Self-hosted fee (scenario)`, color: 'var(--s-fee)', hatch: true },
  ];
  const standardDaily = new Map<string, number>();
  const largerDaily = new Map<string, number>();
  for (const b of a.billed) {
    const d = (b.job.startedAt ?? b.run.createdAt).slice(0, 10);
    if (b.runner.kind === 'standard') standardDaily.set(d, (standardDaily.get(d) ?? 0) + b.cost);
    if (b.runner.kind === 'larger') largerDaily.set(d, (largerDaily.get(d) ?? 0) + b.cost);
  }
  const columns = a.daily.map((d) => ({
    label: new Date(d.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
    tip: new Date(d.day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }),
    values: [standardDaily.get(d.day) ?? 0, largerDaily.get(d.day) ?? 0, d.fee],
  }));
  const usedSeries = series.filter((_, k) => columns.some((c) => (c.values[k] ?? 0) > 0));

  const runnerRows = a.byRunner.slice(0, 10).map((b) => {
    const kind: RunnerKind = b.key.startsWith('self-hosted') ? 'self-hosted' : a.billed.find((x) => x.runner.sku === b.key && x.runner.kind !== 'self-hosted')?.runner.kind ?? 'standard';
    const cost = b.cost * f;
    const fee = b.fee * f;
    return {
      label: b.label,
      value: b.minutes * f,
      color: KIND_COLOR[kind],
      valueLabel: `${int(b.minutes * f)} min`,
      tip: `<strong>${e(b.label)}</strong>${int(b.minutes * f)} minutes a month<br>${kind === 'self-hosted' ? `Fee scenario <b>${money(fee)}</b>` : `Cost <b>${money(cost)}</b>`}`,
    };
  });

  const repoCount = data.repos.length;
  const head = `
<header class="masthead">
  <div class="wrap">
    <p class="eyebrow">Runner Cost Report</p>
    <h1>${e(r.title)}</h1>
    <p class="meta">${day(r.period.since)} to ${day(r.period.until)} <span>&middot;</span> ${r.period.days} days <span>&middot;</span> ${repoCount} ${repoCount === 1 ? 'repository' : 'repositories'} <span>&middot;</span> ${int(a.totals.jobs)} jobs in ${int(a.totals.runs)} runs</p>
    <button class="theme" type="button" aria-label="Switch color theme" data-theme-toggle>Theme</button>
  </div>
</header>`;

  const notes: string[] = [];
  if (data.demo) notes.push('<p class="note">Sample data for a fictional organization, generated for demonstration. No real repositories are shown.</p>');
  if (data.truncated) notes.push(`<p class="note warn">${e(data.truncated)}</p>`);

  const tiles = `
<section class="tiles" aria-label="Summary">
  <div class="tile">
    <p class="tile-label">GitHub-hosted runners</p>
    <p class="tile-value">${money(m.grossCost)}<small>/month</small></p>
    <p class="tile-sub">${money(m.grossCost * 12)} a year at list price${m.includedMinutes ? `; ${money(m.netCost)} after ${PLAN_NAMES[s.plan]} plan minutes` : ''}</p>
  </div>
  <div class="tile tile-fee">
    <p class="tile-label"><span class="key hatch" aria-hidden="true"></span>Self-hosted fee, if introduced</p>
    <p class="tile-value">${money(m.fee)}<small>/month</small></p>
    <p class="tile-sub">${money(m.fee * 12)} a year at $${s.feePerMinute}/min for ${int(m.feeMinutes)} private minutes</p>
  </div>
  <div class="tile">
    <p class="tile-label">Savings identified</p>
    <p class="tile-value">${money(r.savings.savings)}<small>/month</small></p>
    <p class="tile-sub">${r.findings.length} ${r.findings.length === 1 ? 'change' : 'changes'}; ${m.grossCost > 0 ? `${pct(r.savings.savings / m.grossCost)} of hosted spend` : 'no hosted spend'}</p>
  </div>
  <div class="tile">
    <p class="tile-label">Minutes per month</p>
    <p class="tile-value">${compact((a.totals.minutes.standard + a.totals.minutes.larger + a.totals.minutes['self-hosted']) * f)}</p>
    <p class="tile-sub">${pct(share(a.totals.minutes['self-hosted'], a.totals))} self-hosted, ${pct(share(a.totals.minutes.larger, a.totals))} larger runners</p>
  </div>
</section>`;

  const legend = `<ul class="legend">${usedSeries
    .map((x) => `<li><span class="key${x.hatch ? ' hatch' : ''}" style="--c:${x.color}"></span>${e(x.label)}</li>`)
    .join('')}</ul>`;

  const daily = `
<section class="panel">
  <div class="panel-head">
    <h2>Daily spend</h2>
    <p>List price of GitHub-hosted jobs per day, with the self-hosted fee scenario stacked on top.</p>
  </div>
  ${legend}
  <div class="chart-wrap">${stackedColumns(columns, series)}</div>
</section>`;

  const groupRows = a.bySelfHostedGroup
    .slice(0, 8)
    .map((g) => `<tr><td>${e(g.label)}</td><td class="num">${int(g.minutes * f)}</td><td class="num">${money(g.fee * f)}</td></tr>`)
    .join('');
  const q = a.queue['self-hosted'];
  const shTotal = a.totals.feeMinutes + a.totals.publicSelfHostedMinutes;
  const compare =
    m.ownCost !== null
      ? horizontalBars([
          { label: 'Your machines', value: m.ownCost, color: 'var(--s-neutral)', valueLabel: money(m.ownCost), tip: `<strong>Your machines</strong>As configured in self-hosted-monthly-cost` },
          { label: 'Machines + fee', value: m.ownCost + m.fee, color: 'var(--s-fee)', valueLabel: money(m.ownCost + m.fee), tip: `<strong>Machines + fee</strong>${money(m.ownCost)} + ${money(m.fee)}` },
          { label: 'GitHub-hosted', value: m.hostedEquivalent, color: 'var(--s-standard)', valueLabel: money(m.hostedEquivalent), tip: `<strong>Same minutes on GitHub-hosted</strong>Standard runner list price` },
        ])
      : horizontalBars([
          { label: 'Fee scenario', value: m.fee, color: 'var(--s-fee)', valueLabel: money(m.fee), tip: `<strong>Fee scenario</strong>${int(m.feeMinutes)} min at $${s.feePerMinute}` },
          { label: 'GitHub-hosted', value: m.hostedEquivalent, color: 'var(--s-standard)', valueLabel: money(m.hostedEquivalent), tip: `<strong>Same minutes on GitHub-hosted</strong>Standard runner list price` },
        ]);

  const scenario =
    shTotal === 0
      ? `<section class="panel"><div class="panel-head"><h2>Self-hosted fee scenario</h2></div><p class="lede">No jobs ran on self-hosted runners in this period, so the proposed fee would not change your bill.</p></section>`
      : `
<section class="panel">
  <div class="panel-head">
    <h2>Self-hosted fee scenario</h2>
    <p>GitHub announced a $0.002 per minute platform fee for self-hosted runners in private repositories, then <a href="${e(r.meta.feeSource)}">postponed it</a> without a new date.</p>
  </div>
  <p class="lede">At <b>$${s.feePerMinute}/min</b> you would pay <b>${money(m.fee)} a month</b>, ${money(m.fee * 12)} a year.${
    m.includedMinutes && m.fee - m.feeAfterAllowance >= 0.01 ? ` If unused plan minutes counted towards it: ${money(m.feeAfterAllowance)} a month.` : ''
  }</p>
  ${groupRows ? `<table class="data compact"><thead><tr><th>Runner group</th><th class="num">Minutes/month</th><th class="num">Fee/month</th></tr></thead><tbody>${groupRows}</tbody></table>` : ''}
  <h3>Compared with GitHub-hosted runners</h3>
  ${compare}
  ${
    m.ownCost === null
      ? '<p class="small">Set <code>self-hosted-monthly-cost</code> to include what your machines cost.</p>'
      : `<p class="small">About $${(m.ownCostPerMinute ?? 0).toFixed(4)} per busy minute on your own machines before the fee.</p>`
  }
  ${q ? `<p class="small">Queue time for self-hosted runners: ${duration(q.p50)} median, ${duration(q.p95)} at the 95th percentile.</p>` : ''}
</section>`;

  const runners = `
<section class="panel">
  <div class="panel-head">
    <h2>Minutes by runner</h2>
    <p>Billable minutes per month, each job rounded up to the minute.</p>
  </div>
  <ul class="legend">${(['standard', 'larger', 'self-hosted'] as RunnerKind[])
    .filter((k) => a.totals.minutes[k] > 0)
    .map((k) => `<li><span class="key" style="--c:${KIND_COLOR[k]}"></span>${k === 'standard' ? 'Standard' : k === 'larger' ? 'Larger' : 'Self-hosted'}</li>`)
    .join('')}</ul>
  ${horizontalBars(runnerRows)}
</section>`;

  const findings = `
<section class="findings" aria-labelledby="findings-title">
  <div class="section-head">
    <h2 id="findings-title">Savings opportunities</h2>
    <p>${r.findings.length ? `${r.findings.length} ${r.findings.length === 1 ? 'change' : 'changes'}, about <b>${money(r.savings.savings)} a month</b> at today's prices${r.savings.feeSavings >= 0.01 ? ` and ${money(r.savings.feeSavings)} more under the fee` : ''}. Overlapping suggestions are counted once.` : 'Nothing worth changing was found in this period.'}</p>
  </div>
  <ol class="finding-list">${r.findings.map(renderFinding).join('')}</ol>
</section>`;

  const maxWf = Math.max(...a.byWorkflow.map((w) => w.cost + w.fee), 0.0001);
  const workflows = `
<section class="panel wide">
  <div class="panel-head"><h2>Top workflows</h2><p>Per month. The fee column is the scenario, not a current charge.</p></div>
  <div class="table-wrap"><table class="data">
    <thead><tr><th>Workflow</th><th>Repository</th><th class="num">Runs</th><th class="num">Minutes</th><th class="num">Cost</th><th class="num">Fee scenario</th><th class="bar-col"><span class="sr">Share</span></th></tr></thead>
    <tbody>${a.byWorkflow
      .slice(0, 15)
      .map(
        (w) =>
          `<tr><td>${e(w.label)}</td><td class="muted">${e(w.repo ?? '')}</td><td class="num">${int(w.runs * f)}</td><td class="num">${int(w.minutes * f)}</td><td class="num">${money(w.cost * f)}</td><td class="num">${w.fee ? money(w.fee * f) : '<span class="muted">&ndash;</span>'}</td><td class="bar-col">${inlineBar((w.cost + w.fee) / maxWf)}</td></tr>`,
      )
      .join('')}</tbody>
  </table></div>
</section>`;

  const vis = new Map(data.repos.map((x) => [x.fullName, x.private]));
  const repos =
    a.byRepo.length > 1
      ? `
<section class="panel wide">
  <div class="panel-head"><h2>Repositories</h2><p>Per month. Standard runners in public repositories are free.</p></div>
  <div class="table-wrap"><table class="data">
    <thead><tr><th>Repository</th><th>Visibility</th><th class="num">Runs</th><th class="num">Minutes</th><th class="num">Cost</th><th class="num">Fee scenario</th></tr></thead>
    <tbody>${a.byRepo
      .map(
        (b) =>
          `<tr><td>${e(b.label)}</td><td class="muted">${vis.get(b.key) ? 'Private' : 'Public'}</td><td class="num">${int(b.runs * f)}</td><td class="num">${int(b.minutes * f)}</td><td class="num">${money(b.cost * f)}</td><td class="num">${b.fee ? money(b.fee * f) : '<span class="muted">&ndash;</span>'}</td></tr>`,
      )
      .join('')}</tbody>
  </table></div>
</section>`
      : '';

  const method = `
<section class="method">
  <h2>How this is calculated</h2>
  <ul>
    <li>Data comes from the GitHub REST API: workflow runs, their jobs (all attempts) and the workflow files on the default branch. Nothing leaves your GitHub Actions runner.</li>
    <li>Each job is rounded up to the next whole minute and priced by its runner type, as GitHub bills it. Standard runners in public repositories are free; larger runners are always billed.</li>
    ${a.totals.freeMinutes > 0 ? `<li>${int(a.totals.freeMinutes * f)} minutes a month on standard runners in public repositories are free; at private-repository rates they would cost ${money(a.totals.freeValue * f)}.</li>` : ''}
    <li>Monthly figures scale the ${r.period.days}-day window to 30 days. Included plan minutes (${int(m.includedMinutes)}, ${PLAN_NAMES[s.plan]}) are applied with the OS multipliers: Linux 1, Windows 2, macOS 10.</li>
    <li>Self-hosted jobs are recognized by the <code>self-hosted</code> label or a runner that is not GitHub-hosted. The fee scenario applies to private repositories only.</li>
    <li>Rates: <a href="${e(r.meta.ratesSource)}">GitHub Actions runner pricing</a>, effective ${e(r.meta.ratesEffective)}, checked ${e(r.meta.ratesChecked)}. List prices; discounts and contracts are not visible to the API.</li>
    ${a.guessedRunners.length ? `<li>Larger runner sizes were inferred from labels: ${a.guessedRunners.map((g) => `<code>${e(g)}</code>`).join(', ')}. Set <code>runner-map</code> for exact prices.</li>` : ''}
  </ul>
  <p class="colophon">Runner Cost Report ${e(r.meta.version)} &middot; generated ${day(data.generatedAt)}</p>
</section>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Runner Cost Report: ${e(r.title)}</title>
<style>
${fontFaces()}
${CSS}
</style>
</head>
<body>
${head}
<main class="wrap">
${notes.join('\n')}
${tiles}
${daily}
<div class="grid-2">
${runners}
${scenario}
</div>
${findings}
${workflows}
${repos}
${method}
</main>
<div class="tooltip" role="tooltip" hidden></div>
<script>${SCRIPT}</script>
</body>
</html>
`;
}

function renderFinding(fd: Finding, i: number): string {
  const save =
    fd.savings === null
      ? '<span class="save-na">Depends on setup</span>'
      : `${money(fd.savings)}<small>/month</small>`;
  const rows = fd.items
    .slice(0, 8)
    .map(
      (it) =>
        `<tr><td>${e(it.workflow)}</td><td class="muted">${e(it.repo)}</td><td>${e(it.detail)}</td><td class="num">${fd.savings === null ? '<span class="muted">&ndash;</span>' : money(it.savings + it.feeSavings)}</td></tr>`,
    )
    .join('');
  const more = fd.items.length > 8 ? `<p class="small">and ${fd.items.length - 8} more in the JSON and CSV output.</p>` : '';
  return `
<li class="finding sev-${fd.severity}">
  <div class="finding-head">
    <span class="finding-n">${String(i + 1).padStart(2, '0')}</span>
    <div class="finding-title">
      <h3>${e(fd.title)}</h3>
      <p class="tags"><span class="sev"><span class="sev-mark" aria-hidden="true"></span>${SEVERITY_LABEL[fd.severity]}</span><span>Confidence: ${fd.confidence}</span>${fd.feeSavings >= 0.01 ? `<span>+${money(fd.feeSavings)}/month under the fee</span>` : ''}</p>
    </div>
    <p class="finding-save">${save}</p>
  </div>
  <p class="finding-summary">${e(fd.summary)}</p>
  <div class="table-wrap"><table class="data compact"><thead><tr><th>Workflow</th><th>Repository</th><th>Finding</th><th class="num">Per month</th></tr></thead><tbody>${rows}</tbody></table></div>
  ${more}
  <details class="fix"><summary>Suggested change</summary><pre><code>${e(fd.fix)}</code></pre>${fd.docs ? `<p class="small"><a href="${e(fd.docs)}">GitHub documentation</a></p>` : ''}</details>
</li>`;
}

function share(n: number, t: { minutes: Record<RunnerKind, number> }): number {
  const all = t.minutes.standard + t.minutes.larger + t.minutes['self-hosted'];
  return all ? n / all : 0;
}

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}K`;
  return int(n);
}

const CSS = `
:root{
  color-scheme:light;
  --bg:#f6f5f1;--surface:#ffffff;--ink:#1c2026;--ink-2:#545b66;--ink-3:#7b828c;--rule:#e3e0d8;--rule-2:#efece5;
  --s-standard:#257de0;--s-larger:#f47230;--s-fee:#00a383;--s-neutral:#8d949e;
  --sev-high:#c2410c;--sev-medium:#a16207;--sev-low:#6b7280;
  --link:#1b5fb4;--code-bg:#f1efe9;
  --serif:"RCR Serif",Georgia,"Times New Roman",serif;
  --sans:"RCR Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"RCR Mono",ui-monospace,"SFMono-Regular",Menlo,monospace;
}
@media (prefers-color-scheme:dark){
  :root:where(:not([data-theme="light"])){
    color-scheme:dark;
    --bg:#111317;--surface:#191c21;--ink:#ecebe7;--ink-2:#a9afb8;--ink-3:#868d97;--rule:#2b2f36;--rule-2:#22262c;
    --s-standard:#338ced;--s-larger:#e76624;--s-fee:#00a888;--s-neutral:#6f7680;
    --sev-high:#f08a5d;--sev-medium:#e0b341;--sev-low:#9aa1ab;--link:#7fb3f5;--code-bg:#22262c;
  }
}
:root[data-theme="dark"]{
  color-scheme:dark;
  --bg:#111317;--surface:#191c21;--ink:#ecebe7;--ink-2:#a9afb8;--ink-3:#868d97;--rule:#2b2f36;--rule-2:#22262c;
  --s-standard:#338ced;--s-larger:#e76624;--s-fee:#00a888;--s-neutral:#6f7680;
  --sev-high:#f08a5d;--sev-medium:#e0b341;--sev-low:#9aa1ab;--link:#7fb3f5;--code-bg:#22262c;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.55 var(--sans);font-feature-settings:"tnum" 1}
a{color:var(--link);text-underline-offset:2px}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid var(--link);outline-offset:2px;border-radius:2px}
code{font:13px/1.4 var(--mono);background:var(--code-bg);padding:.08em .35em;border-radius:3px}
h1,h2,h3{text-wrap:balance}
.wrap{max-width:76rem;margin:0 auto;padding:0 24px}
.masthead{border-bottom:1px solid var(--rule);background:var(--surface)}
.masthead .wrap{position:relative;padding-top:40px;padding-bottom:30px}
.eyebrow{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-2)}
h1{margin:0;font:600 clamp(30px,4.4vw,46px)/1.08 var(--serif);letter-spacing:-.01em;word-break:break-word}
.meta{margin:12px 0 0;color:var(--ink-2)}
.meta span{color:var(--ink-3);padding:0 .2em}
.theme{position:absolute;top:40px;right:24px;font:500 12px var(--sans);color:var(--ink-2);background:transparent;border:1px solid var(--rule);border-radius:999px;padding:5px 12px;cursor:pointer}
.theme:hover{color:var(--ink);border-color:var(--ink-3)}
main{padding-top:28px;padding-bottom:64px}
.note{margin:0 0 20px;padding:12px 16px;border-left:3px solid var(--s-standard);background:var(--surface);color:var(--ink-2)}
.note.warn{border-left-color:var(--sev-high)}
.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--rule);background:var(--surface);border-radius:6px;margin-bottom:24px}
.tile{padding:22px 22px 20px;border-left:1px solid var(--rule)}
.tile:first-child{border-left:0}
.tile-label{margin:0;font-size:13px;font-weight:500;color:var(--ink-2);display:flex;align-items:center;gap:8px}
.tile-value{margin:8px 0 6px;font:600 34px/1.05 var(--serif);letter-spacing:-.01em;font-variant-numeric:tabular-nums lining-nums}
.tile-value small{font:400 14px var(--sans);color:var(--ink-3);margin-left:4px;letter-spacing:0}
.tile-sub{margin:0;font-size:13px;color:var(--ink-2)}
.panel{background:var(--surface);border:1px solid var(--rule);border-radius:6px;padding:24px;margin-bottom:24px;min-width:0}
.panel-head{margin-bottom:16px}
.panel-head h2,.section-head h2,.method h2{margin:0 0 4px;font:600 21px/1.25 var(--serif)}
.panel-head p,.section-head p{margin:0;color:var(--ink-2);max-width:68ch}
.panel h3{margin:22px 0 10px;font-size:14px;font-weight:600}
.lede{margin:0 0 14px;font-size:16px;max-width:60ch}
.small{margin:10px 0 0;font-size:13px;color:var(--ink-2)}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;align-items:start}
.grid-2 .panel{margin-bottom:24px}
.legend{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;margin:0 0 10px;padding:0;font-size:13px;color:var(--ink-2)}
.legend li{display:flex;align-items:center;gap:7px}
.key{display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--c,var(--s-fee))}
.key.hatch{background:repeating-linear-gradient(45deg,var(--c,var(--s-fee)) 0 2px,color-mix(in srgb,var(--c,var(--s-fee)) 28%,transparent) 2px 5px)}
.chart-wrap{overflow-x:auto}
.chart{display:block;width:100%;min-width:560px;height:auto;overflow:visible}
.chart .grid{stroke:var(--rule-2);stroke-width:1}
.chart .axis{stroke:var(--rule);stroke-width:1}
.chart .tick{fill:var(--ink-3);font:11px var(--sans)}
.chart .hit{fill:transparent;cursor:default}
.chart .hit:hover{fill:var(--ink);fill-opacity:.04}
.hbars{display:grid;gap:10px}
.hbar{display:grid;grid-template-columns:minmax(120px,38%) 1fr auto;align-items:center;gap:12px;font-size:13px}
.hbar-label{color:var(--ink);overflow-wrap:anywhere}
.hbar-track{height:12px;position:relative}
.hbar-fill{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0}
.hbar-value{color:var(--ink-2);font-variant-numeric:tabular-nums;min-width:5.5em;text-align:right}
.hbar:hover .hbar-label{text-decoration:underline;text-decoration-color:var(--ink-3)}
.table-wrap{overflow-x:auto}
table.data{width:100%;border-collapse:collapse;font-size:13.5px}
table.data th{font-weight:600;text-align:left;color:var(--ink-2);font-size:12px;padding:0 10px 8px;border-bottom:1px solid var(--rule);white-space:nowrap}
table.data td{padding:9px 10px;border-bottom:1px solid var(--rule-2);vertical-align:top}
table.data tr:last-child td{border-bottom:0}
table.data th:first-child,table.data td:first-child{padding-left:0}
table.data th:last-child,table.data td:last-child{padding-right:0}
table.compact td{padding-top:7px;padding-bottom:7px}
.num{text-align:right!important;font-variant-numeric:tabular-nums;white-space:nowrap}
.muted{color:var(--ink-2)}
.bar-col{width:18%;min-width:90px}
.ibar{display:block;height:8px;margin-top:6px}
.ibar span{display:block;height:100%;border-radius:0 4px 4px 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.findings{margin:8px 0 24px}
.section-head{margin:0 0 14px}
.finding-list{list-style:none;margin:0;padding:0;background:var(--surface);border:1px solid var(--rule);border-radius:6px}
.finding{padding:22px 24px;border-top:1px solid var(--rule)}
.finding:first-child{border-top:0}
.finding-head{display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:start}
.finding-n{width:28px;font:500 13px var(--mono);color:var(--ink-3);padding-top:4px}
.finding-title h3{margin:0;font:600 18px/1.3 var(--serif)}
.tags{display:flex;flex-wrap:wrap;gap:4px 16px;margin:6px 0 0;font-size:12.5px;color:var(--ink-2)}
.sev{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--ink)}
.sev-mark{width:8px;height:8px;border-radius:50%;background:var(--sev-low)}
.sev-high .sev-mark{background:var(--sev-high)}
.sev-medium .sev-mark{background:var(--sev-medium)}
.finding-save{margin:0;font:600 24px/1.1 var(--serif);white-space:nowrap;font-variant-numeric:tabular-nums lining-nums}
.finding-save small{font:400 13px var(--sans);color:var(--ink-3);margin-left:3px}
.save-na{font:500 13px var(--sans);color:var(--ink-2)}
.finding-summary{margin:12px 0 14px 0;max-width:72ch;color:var(--ink-2)}
.finding .table-wrap,.finding .fix,.finding-summary,.finding>.small{margin-left:44px}
.fix{margin-top:12px}
.fix summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--link)}
.fix pre{margin:10px 0 0;padding:14px 16px;background:var(--code-bg);border-radius:4px;overflow-x:auto}
.fix pre code{background:none;padding:0}
.wide{margin-bottom:24px}
.method{padding:8px 0 0;color:var(--ink-2);font-size:13.5px;max-width:80ch}
.method h2{color:var(--ink);font-size:18px;margin-bottom:8px}
.method ul{padding-left:18px;margin:0}
.method li{margin:4px 0}
.colophon{margin-top:18px;color:var(--ink-3);font-size:12.5px}
.tooltip{position:fixed;z-index:10;pointer-events:none;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:8px 10px;font-size:12.5px;line-height:1.5;box-shadow:0 4px 18px rgb(0 0 0 / .12);max-width:260px}
.tooltip strong{display:block;margin-bottom:2px}
.tooltip b{float:right;margin-left:16px;font-weight:600;font-variant-numeric:tabular-nums}
.tooltip .k{display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--c);margin-right:6px}
@media (max-width:980px){
  .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
  .tile:nth-child(3){border-left:0}
  .tile:nth-child(n+3){border-top:1px solid var(--rule)}
  .grid-2{grid-template-columns:1fr;gap:0}
}
@media (max-width:620px){
  .wrap{padding:0 16px}
  .tiles{grid-template-columns:1fr}
  .tile{border-left:0;border-top:1px solid var(--rule)}
  .tile:first-child{border-top:0}
  .theme{top:16px;right:16px}
  .masthead .wrap{padding-top:48px}
  .panel{padding:18px}
  .finding{padding:18px}
  .finding-head{grid-template-columns:1fr;gap:6px}
  .finding-n{display:none}
  .finding .table-wrap,.finding .fix,.finding-summary,.finding>.small{margin-left:0}
  .table-wrap table.data{min-width:520px}
  .hbar{grid-template-columns:1fr auto}
  .hbar-track{grid-column:1/-1;order:3}
}
@media print{
  body{background:#fff;font-size:12px}
  .theme,.tooltip{display:none!important}
  .panel,.tiles,.finding-list{break-inside:avoid;border-color:#ccc}
  details.fix{display:none}
  .masthead{border:0}
}
@media (prefers-reduced-motion:no-preference){
  .hbar-fill,.ibar span{transition:opacity .15s}
}
`;

const SCRIPT = `
(function(){
  var root=document.documentElement,key='rcr-theme';
  try{var saved=localStorage.getItem(key);if(saved)root.dataset.theme=saved;}catch(e){}
  var btn=document.querySelector('[data-theme-toggle]');
  if(btn)btn.addEventListener('click',function(){
    var dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme=dark?'light':'dark';
    try{localStorage.setItem(key,root.dataset.theme);}catch(e){}
  });
  var tip=document.querySelector('.tooltip');
  function place(ev){
    var w=tip.offsetWidth,h=tip.offsetHeight,x=ev.clientX+14,y=ev.clientY+14;
    if(x+w>innerWidth-8)x=ev.clientX-w-14;
    if(y+h>innerHeight-8)y=ev.clientY-h-14;
    tip.style.left=x+'px';tip.style.top=y+'px';
  }
  document.addEventListener('pointermove',function(ev){
    var t=ev.target.closest&&ev.target.closest('[data-tip]');
    if(!t){tip.hidden=true;return;}
    if(tip.dataset.src!==t.dataset.tip){tip.innerHTML=t.dataset.tip;tip.dataset.src=t.dataset.tip;}
    tip.hidden=false;place(ev);
  });
  document.addEventListener('pointerleave',function(){tip.hidden=true;});
})();
`;
