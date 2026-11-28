// Markdown report for the job summary, the tracking issue and the markdown file output.

import { cell, day, duration, int, pct, usd } from '../format.js';
import type { Finding } from '../rules.js';
import { PLAN_NAMES, type Report } from './model.js';

const bar = (share: number, width = 16): string => {
  const units = Math.max(0, Math.min(width * 8, Math.round(share * width * 8)));
  const full = '█'.repeat(Math.floor(units / 8));
  const part = units % 8 ? String.fromCodePoint(0x2590 - (units % 8)) : '';
  return full + part || '▏';
};

const money = (n: number) => usd(n, { cents: n < 100 });

export interface MarkdownOptions {
  /** Link to the full HTML report artifact, when uploaded. */
  artifactUrl?: string | null;
  maxRows?: number;
  /** Hidden marker for finding the tracking issue. */
  marker?: string;
}

export function renderMarkdown(r: Report, opts: MarkdownOptions = {}): string {
  const { analysis: a, data } = r;
  const m = a.monthly;
  const s = a.settings;
  const rows = opts.maxRows ?? 10;
  const out: string[] = [];
  const push = (...l: string[]) => out.push(...l);

  if (opts.marker) push(`<!-- ${opts.marker} -->`);
  push(`## Runner Cost Report`, '');
  const repoCount = data.repos.length;
  push(
    `**${cell(r.title)}** &middot; ${repoCount} ${repoCount === 1 ? 'repository' : 'repositories'} &middot; ` +
      `${day(r.period.since)} to ${day(r.period.until)} (${r.period.days} days) &middot; ${int(a.totals.jobs)} jobs in ${int(a.totals.runs)} runs`,
    '',
  );
  if (data.demo) push('> [!NOTE]', '> Sample data for a fictional organization, generated for demonstration.', '');
  if (data.truncated) push('> [!WARNING]', `> ${data.truncated}`, '');

  // Headline table
  const annual = (n: number) => money(n * 12);
  push('| | Per month | Per year |', '|:--|--:|--:|');
  push(`| **GitHub-hosted runners**, list price | **${money(m.grossCost)}** | ${annual(m.grossCost)} |`);
  if (m.includedMinutes > 0) {
    push(`| After ${int(m.includedMinutes)} included minutes (${PLAN_NAMES[s.plan]} plan) | ${money(m.netCost)} | ${annual(m.netCost)} |`);
  }
  push(
    `| **Self-hosted runner fee** at $${s.feePerMinute}/min, if introduced | **${money(m.fee)}** | ${annual(m.fee)} |`,
    `| **Savings identified** below | **${money(r.savings.savings)}** | ${annual(r.savings.savings)} |`,
    '',
  );
  push(
    `<sub>${r.period.days === 30 ? 'Monthly figures cover the last 30 days.' : `Monthly figures are the ${r.period.days}-day window scaled to 30 days.`} Prices are GitHub list prices checked ${r.meta.ratesChecked}; your invoice can differ with discounts or contracts.` +
      (a.totals.freeMinutes > 0
        ? ` ${int(a.totals.freeMinutes * m.factor)} minutes a month on standard runners in public repositories are free (worth ${money(a.totals.freeValue * m.factor)} at private-repository rates).`
        : '') +
      '</sub>',
    '',
  );

  // Self-hosted fee scenario
  push('### Self-hosted runner fee scenario', '');
  if (a.totals.feeMinutes + a.totals.publicSelfHostedMinutes === 0) {
    push('No jobs ran on self-hosted runners in this period, so the proposed fee would not change your bill.', '');
  } else {
    push(
      `GitHub announced a platform fee of $0.002 per minute for self-hosted runners in private repositories and then [postponed it](${r.meta.feeSource}) without a new date. ` +
        `At **$${s.feePerMinute}/min**, your **${int(m.feeMinutes)} private self-hosted minutes** a month would cost **${money(m.fee)} a month** (${annual(m.fee)} a year).`,
      '',
    );
    const extra: string[] = [];
    if (m.includedMinutes > 0 && m.fee - m.feeAfterAllowance >= 0.01) {
      extra.push(`If unused included minutes also covered self-hosted jobs, it would be ${money(m.feeAfterAllowance)} a month.`);
    }
    if (a.totals.publicSelfHostedMinutes > 0) {
      extra.push(`${int(a.totals.publicSelfHostedMinutes * m.factor)} self-hosted minutes in public repositories are exempt.`);
    }
    if (extra.length) push(extra.join(' '), '');
    if (a.bySelfHostedGroup.length) {
      push('| Runner group | Minutes | Fee per month | |', '|:--|--:|--:|:--|');
      const max = Math.max(...a.bySelfHostedGroup.map((g) => g.fee), 0.0001);
      for (const g of a.bySelfHostedGroup.slice(0, rows)) {
        push(`| ${cell(g.label)} | ${int(g.minutes * m.factor)} | ${money(g.fee * m.factor)} | ${bar(g.fee / max, 12)} |`);
      }
      push('');
    }
    if (m.ownCost !== null && m.ownCostPerMinute !== null) {
      const total = m.ownCost + m.fee;
      push(
        `Your own runners cost ${money(m.ownCost)} a month, about $${m.ownCostPerMinute.toFixed(4)} per busy minute. ` +
          `With the fee that becomes ${money(total)}. The same private minutes on GitHub-hosted runners would cost ${money(m.hostedEquivalent)} at list price` +
          (total > m.hostedEquivalent ? ', so moving them to GitHub-hosted runners would be cheaper.' : ', so self-hosting stays cheaper.'),
        '',
      );
    } else {
      push(
        `For comparison, the same private minutes on GitHub-hosted runners would cost ${money(m.hostedEquivalent)} a month at list price. ` +
          'Set `self-hosted-monthly-cost` to compare with what your machines cost.',
        '',
      );
    }
    const q = a.queue['self-hosted'];
    if (q) push(`Jobs waited ${duration(q.p50)} for a self-hosted runner at the median and ${duration(q.p95)} at the 95th percentile.`, '');
  }

  // Where the money goes
  push('### Where the money goes', '');
  const runnerTotal = a.byRunner.reduce((t, b) => t + b.minutes, 0) || 1;
  push('| Runner | Minutes | Share | Cost per month | Fee scenario |', '|:--|--:|:--|--:|--:|');
  for (const b of a.byRunner.slice(0, rows)) {
    push(
      `| ${cell(b.label)} | ${int(b.minutes * m.factor)} | ${bar(b.minutes / runnerTotal)} ${pct(b.minutes / runnerTotal)} | ${money(b.cost * m.factor)} | ${b.fee ? money(b.fee * m.factor) : '&ndash;'} |`,
    );
  }
  push('');

  push('<details><summary>Top workflows</summary>', '');
  push('| Workflow | Repository | Runs | Minutes | Cost per month | Fee scenario |', '|:--|:--|--:|--:|--:|--:|');
  for (const w of a.byWorkflow.slice(0, rows)) {
    push(`| ${cell(w.label)} | ${cell(w.repo ?? '')} | ${int(w.runs * m.factor)} | ${int(w.minutes * m.factor)} | ${money(w.cost * m.factor)} | ${w.fee ? money(w.fee * m.factor) : '&ndash;'} |`);
  }
  push('', '</details>', '');

  if (a.byRepo.length > 1) {
    push('<details><summary>By repository</summary>', '');
    push('| Repository | Visibility | Minutes | Cost per month | Fee scenario |', '|:--|:--|--:|--:|--:|');
    const vis = new Map(data.repos.map((x) => [x.fullName, x.private ? 'private' : 'public']));
    for (const b of a.byRepo.slice(0, rows * 2)) {
      push(`| ${cell(b.label)} | ${vis.get(b.key) ?? ''} | ${int(b.minutes * m.factor)} | ${money(b.cost * m.factor)} | ${b.fee ? money(b.fee * m.factor) : '&ndash;'} |`);
    }
    push('', '</details>', '');
  }

  // Findings
  push('### Savings opportunities', '');
  if (!r.findings.length) push('Nothing worth changing was found in this period.', '');
  r.findings.forEach((f, i) => push(...renderFinding(f, i + 1, rows)));

  // Method
  push('### How this is calculated', '');
  push(
    `- Every job is rounded up to the next whole minute and priced by its runner type, as GitHub bills it. Standard runners in public repositories are free.`,
    `- Rates: [GitHub runner pricing](${r.meta.ratesSource}), effective ${r.meta.ratesEffective}, checked ${r.meta.ratesChecked}. Included minutes use the OS multipliers (Linux 1, Windows 2, macOS 10).`,
    `- Self-hosted jobs are recognized by the \`self-hosted\` label or a non-GitHub runner. The fee applies to private repositories only.`,
  );
  if (a.guessedRunners.length) {
    push(`- Larger runner sizes were inferred from labels (${a.guessedRunners.map((g) => `\`${cell(g)}\``).join(', ')}). Set \`runner-map\` for exact prices.`);
  }
  push('');
  const links: string[] = [];
  if (opts.artifactUrl) links.push(`[Full report (HTML)](${opts.artifactUrl})`);
  links.push(`Runner Cost Report ${r.meta.version}`);
  push(`<sub>${links.join(' &middot; ')}</sub>`, '');
  return out.join('\n');
}

function renderFinding(f: Finding, n: number, rows: number): string[] {
  const out: string[] = [];
  const save =
    f.savings === null
      ? 'saving depends on your setup'
      : `save about ${money(f.savings)} a month` + (f.feeSavings >= 0.01 ? ` (plus ${money(f.feeSavings)} under the fee)` : '');
  out.push(`#### ${n}. ${f.title}`, '', `**${capitalize(f.severity)} impact**, ${save}. ${f.summary}`, '');
  out.push('| Workflow | Repository | Finding | Per month |', '|:--|:--|:--|--:|');
  for (const i of f.items.slice(0, rows)) {
    const val = f.savings === null ? '&ndash;' : money(i.savings + i.feeSavings);
    out.push(`| ${cell(i.workflow)} | ${cell(i.repo)} | ${cell(i.detail)} | ${val} |`);
  }
  if (f.items.length > rows) out.push(`| | | and ${f.items.length - rows} more | |`);
  out.push('', '<details><summary>Suggested change</summary>', '', '```yaml', f.fix, '```', '');
  if (f.docs) out.push(`[Documentation](${f.docs})`, '');
  out.push('</details>', '');
  return out;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

