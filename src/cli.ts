// Local command line: run the report outside GitHub Actions.
//   node dist/cli.cjs --repo owner/name [--days 30] [--plan team] [--out dir]
//   node dist/cli.cjs --org my-org
//   node dist/cli.cjs --demo
// The token is read from GITHUB_TOKEN or GH_TOKEN, or from `gh auth token`.

import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { GitHubApi } from './api.js';
import { collect } from './collect.js';
import { demoDataset } from './demo.js';
import { usd } from './format.js';
import { buildReport } from './report/model.js';
import { InputError, VERSION, buildSettings, parseList, parseNumber } from './settings.js';
import { writeReport } from './write.js';

const HELP = `Runner Cost Report ${VERSION}

Usage:
  runner-cost-report --repo owner/name [options]
  runner-cost-report --org name [options]
  runner-cost-report --demo [options]

Options:
  --repo <list>              Repositories, comma separated
  --org <name>               Scan every repository of an organization or user
  --days <n>                 Window in days, 1 to 90 (default 30)
  --plan <plan>              free, pro, team, enterprise or none (default none)
  --included-minutes <n>     Override the plan's included minutes
  --fee <usd>                Self-hosted fee per minute (default 0.002)
  --self-hosted-cost <usd>   Monthly cost of your own runner machines
  --runner-map <map>         "label: sku" pairs, comma separated
  --exclude <list>           Repository patterns to skip
  --max-runs <n>             Stop after this many runs (default 3000)
  --out <dir>                Output directory (default ./runner-cost-report)
  --demo                     Use sample data for a fictional organization
  -h, --help                 Show this help
`;

function token(): string {
  const env = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) return env;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    throw new InputError('No token: set GITHUB_TOKEN or sign in with the GitHub CLI (gh auth login).');
  }
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      repo: { type: 'string' },
      org: { type: 'string' },
      days: { type: 'string' },
      plan: { type: 'string' },
      'included-minutes': { type: 'string' },
      fee: { type: 'string' },
      'self-hosted-cost': { type: 'string' },
      'runner-map': { type: 'string' },
      exclude: { type: 'string' },
      'max-runs': { type: 'string' },
      out: { type: 'string' },
      demo: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || (!values.repo && !values.org && !values.demo)) {
    process.stdout.write(HELP);
    return;
  }
  const days = parseNumber('days', values.days, { min: 1, max: 90, integer: true }) ?? 30;
  const settings = buildSettings({
    plan: values.plan,
    includedMinutes: values['included-minutes'],
    fee: values.fee,
    selfHostedMonthlyCost: values['self-hosted-cost'],
    runnerMap: values['runner-map'],
  });

  let data;
  if (values.demo) {
    data = demoDataset(new Date(), days);
  } else {
    const repos = parseList(values.repo);
    const api = new GitHubApi({ token: token(), userAgent: `runner-cost-report-cli/${VERSION}`, log: (m) => process.stderr.write(`${m}\n`) });
    data = await collect(api, {
      repos,
      owner: values.org ?? (repos[0] ?? '').split('/')[0]!,
      days,
      exclude: parseList(values.exclude),
      includeArchived: false,
      includeForks: false,
      maxRuns: parseNumber('max-runs', values['max-runs'], { min: 1, integer: true }) ?? 3000,
      concurrency: 6,
      log: (m) => process.stderr.write(`${m}\n`),
    });
    process.stderr.write(`${api.requests} API requests\n`);
  }

  const report = buildReport(data, settings, VERSION);
  const files = await writeReport(report, values.out ?? 'runner-cost-report');
  const m = report.analysis.monthly;
  process.stdout.write(
    [
      `Hosted runners       ${usd(m.grossCost)} / month`,
      `Self-hosted fee      ${usd(m.fee)} / month (scenario at $${settings.feePerMinute}/min)`,
      `Savings identified   ${usd(report.savings.savings)} / month in ${report.findings.length} findings`,
      `Report               ${files.html}`,
      '',
    ].join('\n'),
  );
}

main().catch((err: unknown) => {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
  process.exitCode = 1;
});
