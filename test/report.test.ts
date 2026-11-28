import { afterEach, describe, expect, it, vi } from 'vitest';
import { GitHubApi, mapLimit, parseNext } from '../src/api.js';
import { analyze } from '../src/analyze.js';
import { collect } from '../src/collect.js';
import { demoDataset } from '../src/demo.js';
import { csvCell, renderBadge, renderCsv, renderJson } from '../src/report/exports.js';
import { renderHtml } from '../src/report/html.js';
import { renderMarkdown } from '../src/report/markdown.js';
import { buildReport } from '../src/report/model.js';
import { findJobDef, runRules, totalSavings } from '../src/rules.js';
import type { Settings } from '../src/types.js';

const settings: Settings = {
  feePerMinute: 0.002,
  plan: 'team',
  includedMinutes: null,
  selfHostedMonthlyCost: 900,
  runnerMap: {},
  currency: 'USD',
};

const demo = demoDataset(new Date('2026-11-28T12:00:00Z'));
const report = buildReport(demo, settings, '0.0.0-test');

describe('rules on the demo organization', () => {
  const ids = report.findings.map((f) => f.id);

  it('finds the problems planted in the demo data', () => {
    for (const id of ['macos-to-linux', 'windows-to-linux', 'cancel-superseded', 'job-timeouts', 'reruns', 'idle-schedules', 'linux-arm64', 'ubuntu-slim', 'dependency-cache']) {
      expect(ids).toContain(id);
    }
  });

  it('does not flag jobs that need their platform or already have guards', () => {
    const mac = report.findings.find((f) => f.id === 'macos-to-linux')!;
    // build-ios runs xcodebuild; only unit-tests may move.
    expect(mac.items.every((i) => i.workflow === 'iOS')).toBe(true);
    const cancel = report.findings.find((f) => f.id === 'cancel-superseded')!;
    // data-pipeline already cancels in progress.
    expect(cancel.items.some((i) => i.repo.endsWith('data-pipeline'))).toBe(false);
    const timeouts = report.findings.find((f) => f.id === 'job-timeouts')!;
    expect(timeouts.items.map((i) => i.workflow)).toEqual(['Build and test']);
  });

  it('orders findings by severity and counts overlapping savings once', () => {
    const order = { high: 0, medium: 1, low: 2 };
    for (let i = 1; i < report.findings.length; i++) {
      expect(order[report.findings[i]!.severity]).toBeGreaterThanOrEqual(order[report.findings[i - 1]!.severity]);
    }
    const naive = report.findings.reduce((s, f) => s + (f.savings ?? 0), 0);
    expect(report.savings.savings).toBeLessThan(naive);
    expect(totalSavings([]).savings).toBe(0);
  });

  it('is deterministic', () => {
    const again = runRules(demoDataset(new Date('2026-11-28T12:00:00Z')), analyze(demoDataset(new Date('2026-11-28T12:00:00Z')), settings));
    expect(again.map((f) => [f.id, f.savings])).toEqual(report.findings.map((f) => [f.id, f.savings]));
  });

  it('matches API job names to workflow jobs', () => {
    const doc = { jobs: { test: { name: 'Test ${{ matrix.node }}' }, build: {} } };
    expect(findJobDef(doc, 'Test 22')).toBe(doc.jobs.test);
    expect(findJobDef(doc, 'build (linux, x64)')).toBe(doc.jobs.build);
    expect(findJobDef(doc, 'deploy')).toBeNull();
  });
});

describe('renderers', () => {
  it('renders a self-contained HTML report', () => {
    const html = renderHtml(report);
    expect(html).toMatch(/^<!doctype html>/);
    expect(html).toContain('Sample data for a fictional organization');
    expect(html).not.toMatch(/<(script|link|img)[^>]+(src|href)="https?:/);
    expect(html).not.toMatch(/url\(https?:/);
    expect(html).toContain('@font-face');
  });

  it('escapes names in HTML and Markdown', () => {
    const evil = demoDataset(new Date('2026-11-28T12:00:00Z'), 3);
    for (const r of evil.runs) r.workflowName = '<img src=x onerror=alert(1)>|';
    const r = buildReport(evil, settings, 'test');
    expect(renderHtml(r)).not.toContain('<img src=x');
    expect(renderMarkdown(r)).not.toContain('<img src=x');
  });

  it('renders the markdown summary with headline figures', () => {
    const md = renderMarkdown(report, { artifactUrl: 'https://example.invalid/a', marker: 'm' });
    expect(md.startsWith('<!-- m -->')).toBe(true);
    expect(md).toContain('**GitHub-hosted runners**');
    expect(md).toContain('Self-hosted runner fee scenario');
    expect(md).toContain('[Full report (HTML)](https://example.invalid/a)');
  });

  it('writes valid JSON, CSV and badge output', () => {
    const json = JSON.parse(renderJson(report));
    expect(json.schema).toBe(1);
    expect(json.findings.length).toBe(report.findings.length);
    const csv = renderCsv(report).trim().split('\n');
    expect(csv.length).toBe(report.analysis.billed.length + 1);
    expect(renderBadge(report)).toContain('/mo');
  });

  it('neutralizes spreadsheet formulas in CSV cells', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('-12.5')).toBe('-12.5');
    expect(csvCell('-cmd')).toBe("'-cmd");
    expect(csvCell('a,b')).toBe('"a,b"');
  });
});

describe('api', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('parses Link headers and limits concurrency', async () => {
    expect(parseNext('<https://api.github.com/x?page=2>; rel="next", <https://api.github.com/x?page=5>; rel="last"')).toBe('https://api.github.com/x?page=2');
    expect(parseNext(null)).toBeNull();
    let active = 0;
    let peak = 0;
    const out = await mapLimit([1, 2, 3, 4, 5, 6], 2, async (n) => {
      active++;
      peak = Math.max(peak, active);
      await new Promise((r) => setTimeout(r, 5));
      active--;
      return n * 2;
    });
    expect(out).toEqual([2, 4, 6, 8, 10, 12]);
    expect(peak).toBe(2);
  });

  it('collects runs, jobs and workflow files from the REST API', async () => {
    const calls: string[] = [];
    const respond = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    vi.stubGlobal('fetch', async (url: string) => {
      calls.push(url);
      if (url.endsWith('/repos/acme/app')) return respond({ full_name: 'acme/app', private: true, archived: false, fork: false, default_branch: 'main', pushed_at: '2026-11-27T00:00:00Z' });
      if (url.includes('/actions/runs?')) {
        return respond({ total_count: 1, workflow_runs: [{ id: 7, name: 'CI', path: '.github/workflows/ci.yml', event: 'push', head_branch: 'main', run_attempt: 1, conclusion: 'success', created_at: '2026-11-27T10:00:00Z', run_started_at: '2026-11-27T10:00:00Z', updated_at: '2026-11-27T10:04:00Z' }] });
      }
      if (url.includes('/runs/7/jobs')) {
        return respond({ jobs: [{ id: 1, name: 'build', conclusion: 'success', run_attempt: 1, created_at: '2026-11-27T10:00:00Z', started_at: '2026-11-27T10:00:05Z', completed_at: '2026-11-27T10:02:05Z', labels: ['ubuntu-latest'], runner_name: 'GitHub Actions 3', runner_group_name: 'GitHub Actions' }] });
      }
      if (url.includes('/contents/')) return respond({ content: Buffer.from('on: push\njobs:\n  build:\n    runs-on: ubuntu-latest\n').toString('base64'), encoding: 'base64' });
      return new Response('{"message":"Not Found"}', { status: 404 });
    });
    const api = new GitHubApi({ token: 't' });
    const data = await collect(api, { repos: ['acme/app'], owner: 'acme', days: 7, exclude: [], includeArchived: false, includeForks: false, maxRuns: 100, concurrency: 2, now: new Date('2026-11-28T12:00:00Z') });
    expect(data.runs).toHaveLength(1);
    expect(data.runs[0]!.jobs[0]!.labels).toEqual(['ubuntu-latest']);
    expect(data.workflows[0]!.doc).toMatchObject({ jobs: { build: { 'runs-on': 'ubuntu-latest' } } });
    expect(calls.some((c) => c.includes('filter=all'))).toBe(true);
    const a = analyze(data, { ...settings, plan: 'none' });
    expect(a.totals.grossCost).toBeCloseTo(2 * 0.006, 6);
  });
});
