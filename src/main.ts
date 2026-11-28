// GitHub Action entry point.

import * as core from '@actions/core';
import { DefaultArtifactClient } from '@actions/artifact';
import { join } from 'node:path';
import { ApiError, GitHubApi } from './api.js';
import { collect } from './collect.js';
import { usd } from './format.js';
import { renderMarkdown } from './report/markdown.js';
import { buildReport, type Report } from './report/model.js';
import { InputError, VERSION, buildSettings, parseList, parseNumber } from './settings.js';
import { writeReport } from './write.js';

const MARKER = 'runner-cost-report:tracking-issue';
const ISSUE_LIMIT = 65_000;

const bool = (name: string, fallback: boolean) => {
  const v = core.getInput(name).trim().toLowerCase();
  if (!v) return fallback;
  if (['true', 'yes', '1', 'on'].includes(v)) return true;
  if (['false', 'no', '0', 'off'].includes(v)) return false;
  throw new InputError(`${name} must be true or false, got "${v}"`);
};

async function run(): Promise<void> {
  const token = core.getInput('github-token', { required: true });
  core.setSecret(token);
  const currentRepo = process.env.GITHUB_REPOSITORY ?? '';
  const server = process.env.GITHUB_SERVER_URL ?? 'https://github.com';
  const runId = process.env.GITHUB_RUN_ID;

  const organization = core.getInput('organization').trim();
  let repos = parseList(core.getInput('repositories'));
  if (!repos.length && !organization) repos = currentRepo ? [currentRepo] : [];
  if (!repos.length && !organization) throw new InputError('Set repositories or organization (GITHUB_REPOSITORY is not available).');
  for (const r of repos) if (!/^[\w.-]+\/[\w.-]+$/.test(r)) throw new InputError(`"${r}" is not an owner/name repository`);

  const days = parseNumber('days', core.getInput('days'), { min: 1, max: 90, integer: true }) ?? 30;
  const settings = buildSettings({
    plan: core.getInput('plan'),
    includedMinutes: core.getInput('included-minutes'),
    fee: core.getInput('self-hosted-fee'),
    selfHostedMonthlyCost: core.getInput('self-hosted-monthly-cost'),
    runnerMap: core.getInput('runner-map'),
  });
  const budget = parseNumber('budget', core.getInput('budget'), { min: 0 });
  const failOnBudget = bool('fail-on-budget', false);

  const api = new GitHubApi({
    token,
    baseUrl: process.env.GITHUB_API_URL,
    userAgent: `runner-cost-report/${VERSION}`,
    log: (m) => core.info(m),
  });

  const data = await core.group('Collecting workflow runs', () =>
    collect(api, {
      repos,
      owner: organization || (repos[0] ?? '').split('/')[0]!,
      days,
      exclude: parseList(core.getInput('exclude-repositories')),
      includeArchived: bool('include-archived', false),
      includeForks: bool('include-forks', false),
      maxRuns: parseNumber('max-runs', core.getInput('max-runs'), { min: 1, integer: true }) ?? 3000,
      concurrency: 6,
      log: (m) => core.info(m),
    }),
  );
  core.info(`Collected ${data.runs.length} runs with ${api.requests} API requests`);
  if (data.truncated) core.warning(data.truncated);

  const report = buildReport(data, settings, VERSION);
  const dir = core.getInput('output-dir').trim() || join(process.env.RUNNER_TEMP ?? '.', 'runner-cost-report');
  const files = await writeReport(report, dir);

  let artifactUrl: string | null = null;
  const artifactName = core.getInput('artifact-name').trim();
  if (artifactName) {
    try {
      const client = new DefaultArtifactClient();
      const res = await client.uploadArtifact(artifactName, [files.html, files.markdown, files.json, files.csv, files.badge], dir, {
        retentionDays: parseNumber('artifact-retention-days', core.getInput('artifact-retention-days'), { min: 1, max: 90, integer: true }) ?? undefined,
      });
      if (res.id && runId && currentRepo) artifactUrl = `${server}/${currentRepo}/actions/runs/${runId}/artifacts/${res.id}`;
    } catch (err) {
      core.warning(`Could not upload the report artifact: ${(err as Error).message}`);
    }
  }

  if (bool('job-summary', true)) {
    await core.summary.addRaw(renderMarkdown(report, { artifactUrl }), true).write();
  }

  let issueUrl = '';
  if (bool('issue', false)) {
    const target = core.getInput('issue-repository').trim() || currentRepo;
    try {
      issueUrl = await upsertIssue(api, target, core.getInput('issue-title').trim() || 'Runner Cost Report', report, artifactUrl);
      core.info(`Tracking issue: ${issueUrl}`);
    } catch (err) {
      const hint = err instanceof ApiError && err.status === 403 ? ' Grant "issues: write" to the workflow.' : '';
      core.warning(`Could not update the tracking issue: ${(err as Error).message}.${hint}`);
    }
  }

  const m = report.analysis.monthly;
  const outputs: Record<string, string | number> = {
    'monthly-cost': m.grossCost.toFixed(2),
    'monthly-net-cost': m.netCost.toFixed(2),
    'monthly-fee': m.fee.toFixed(2),
    'annual-fee': (m.fee * 12).toFixed(2),
    'monthly-savings': report.savings.savings.toFixed(2),
    'monthly-minutes': Math.round((report.analysis.totals.minutes.standard + report.analysis.totals.minutes.larger + report.analysis.totals.minutes['self-hosted']) * m.factor),
    'self-hosted-minutes': Math.round(m.selfHostedMinutes),
    findings: report.findings.length,
    'report-dir': files.dir,
    'html-file': files.html,
    'json-file': files.json,
    'csv-file': files.csv,
    'badge-file': files.badge,
    'artifact-url': artifactUrl ?? '',
    'issue-url': issueUrl,
  };
  for (const [k, v] of Object.entries(outputs)) core.setOutput(k, String(v));

  core.info(
    `Hosted runners ${usd(m.grossCost)}/month, self-hosted fee scenario ${usd(m.fee)}/month, savings identified ${usd(report.savings.savings)}/month`,
  );

  if (budget !== null && m.grossCost + m.fee > budget) {
    const msg = `Projected monthly cost ${usd(m.grossCost)}${m.fee ? ` plus ${usd(m.fee)} fee scenario` : ''} exceeds the budget of ${usd(budget)}.`;
    if (failOnBudget) core.setFailed(msg);
    else core.warning(msg);
  }
}

async function upsertIssue(api: GitHubApi, repo: string, title: string, report: Report, artifactUrl: string | null): Promise<string> {
  let body = renderMarkdown(report, { artifactUrl, marker: MARKER });
  if (body.length > ISSUE_LIMIT) body = renderMarkdown(report, { artifactUrl, marker: MARKER, maxRows: 5 });
  if (body.length > ISSUE_LIMIT) body = body.slice(0, ISSUE_LIMIT - 200) + '\n\n_Truncated. See the full report in the workflow artifact._\n';

  interface Issue { number: number; html_url: string; body: string | null; pull_request?: unknown }
  const open = await api.paginate<Issue>(`/repos/${repo}/issues?state=open&per_page=100`, undefined, 500);
  const existing = open.find((i) => !i.pull_request && (i.body ?? '').includes(MARKER));
  if (existing) {
    const updated = await api.send<Issue>('PATCH', `/repos/${repo}/issues/${existing.number}`, { title, body });
    return updated.html_url;
  }
  const created = await api.send<Issue>('POST', `/repos/${repo}/issues`, { title, body });
  return created.html_url;
}

run().catch((err: unknown) => {
  if (err instanceof InputError) core.setFailed(`Invalid input: ${err.message}`);
  else if (err instanceof ApiError && (err.status === 401 || err.status === 403 || err.status === 404)) {
    core.setFailed(
      `${err.message}. The token cannot read this data: the default GITHUB_TOKEN needs "actions: read" and only sees the current repository; ` +
        'scanning an organization needs a GitHub App or fine-grained token with Actions and Metadata read access.',
    );
  } else core.setFailed(err instanceof Error ? (err.stack ?? err.message) : String(err));
});
