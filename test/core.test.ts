import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { analyze, billableMinutes, jobSeconds } from '../src/analyze.js';
import { classify, hostedSkuForLabel } from '../src/classify.js';
import { dynamicWorkflowName, matchesPattern } from '../src/collect.js';
import { RATES_CHECKED, SKUS } from '../src/rates.js';
import { InputError, VERSION, buildSettings, parseRunnerMap } from '../src/settings.js';
import type { Dataset, JobData, RunData, Settings } from '../src/types.js';

const job = (over: Partial<JobData> = {}): JobData => ({
  id: 1,
  name: 'build',
  conclusion: 'success',
  runAttempt: 1,
  createdAt: '2026-11-10T10:00:00Z',
  startedAt: '2026-11-10T10:00:10Z',
  completedAt: '2026-11-10T10:03:11Z',
  labels: ['ubuntu-latest'],
  runnerName: 'GitHub Actions 12',
  runnerGroup: 'GitHub Actions',
  ...over,
});

const run = (jobs: JobData[], over: Partial<RunData> = {}): RunData => ({
  id: 10,
  repo: 'acme/app',
  workflowName: 'CI',
  workflowPath: '.github/workflows/ci.yml',
  event: 'push',
  branch: 'main',
  attempt: 1,
  conclusion: 'success',
  createdAt: '2026-11-10T10:00:00Z',
  runStartedAt: '2026-11-10T10:00:00Z',
  updatedAt: '2026-11-10T10:05:00Z',
  jobs,
  ...over,
});

const dataset = (runs: RunData[], isPrivate = true): Dataset => ({
  owner: 'acme',
  scope: 'repo',
  since: '2026-10-30T00:00:00.000Z',
  until: '2026-11-29T00:00:00.000Z',
  days: 30,
  repos: [{ fullName: 'acme/app', private: isPrivate, archived: false, defaultBranch: 'main', pushedAt: '2026-11-20T00:00:00Z' }],
  runs,
  workflows: [],
  truncated: null,
  generatedAt: '2026-11-28T12:00:00Z',
});

const settings = (over: Partial<Settings> = {}): Settings => ({
  feePerMinute: 0.002,
  plan: 'none',
  includedMinutes: null,
  selfHostedMonthlyCost: null,
  runnerMap: {},
  currency: 'USD',
  ...over,
});

describe('classify', () => {
  it.each([
    ['ubuntu-latest', 'linux_2'],
    ['ubuntu-24.04', 'linux_2'],
    ['ubuntu-24.04-arm', 'linux_2_arm'],
    ['ubuntu-slim', 'linux_1'],
    ['windows-2025', 'windows_2'],
    ['windows-11-arm', 'windows_2_arm'],
    ['macos-15', 'macos'],
    ['macos-latest-large', 'macos_l'],
    ['macos-14-xlarge', 'macos_xl'],
  ])('maps %s to %s', (label, sku) => {
    expect(hostedSkuForLabel(label)).toBe(sku);
    expect(classify(job({ labels: [label] })).sku).toBe(sku);
  });

  it('recognizes self-hosted runners by label', () => {
    const r = classify(job({ labels: ['self-hosted', 'Linux', 'ARM64'], runnerName: 'farm-3', runnerGroup: 'arm-pool' }));
    expect(r).toMatchObject({ kind: 'self-hosted', os: 'linux', arch: 'arm64', sku: 'linux_2_arm', label: 'arm-pool' });
  });

  it('treats unknown labels on non-GitHub runners as self-hosted', () => {
    const r = classify(job({ labels: ['gpu-box'], runnerName: 'box-1', runnerGroup: 'Default' }));
    expect(r.kind).toBe('self-hosted');
  });

  it('infers larger runner sizes from custom labels', () => {
    const r = classify(job({ labels: ['linux-16-core'] }));
    expect(r).toMatchObject({ kind: 'larger', sku: 'linux_16', guessed: true });
    expect(classify(job({ labels: ['windows-8-cores-arm'] })).sku).toBe('windows_8_arm');
  });

  it('lets runner-map override detection', () => {
    expect(classify(job({ labels: ['big-runner'] }), { 'big-runner': 'linux_32' }).sku).toBe('linux_32');
    expect(classify(job({ labels: ['ubuntu-latest'] }), { 'ubuntu-latest': 'self-hosted' }).kind).toBe('self-hosted');
  });
});

describe('billing', () => {
  it('rounds each job up to the next minute', () => {
    expect(billableMinutes(0)).toBe(0);
    expect(billableMinutes(1)).toBe(1);
    expect(billableMinutes(60)).toBe(1);
    expect(billableMinutes(61)).toBe(2);
    expect(jobSeconds(job({ conclusion: 'skipped' }))).toBe(0);
    expect(jobSeconds(job({ completedAt: null }))).toBe(0);
  });

  it('prices private hosted jobs and leaves public standard jobs free', () => {
    const jobs = [job(), job({ id: 2, labels: ['macos-15'] })];
    const priv = analyze(dataset([run(jobs)]), settings());
    // 3:01 -> 4 minutes each
    expect(priv.totals.grossCost).toBeCloseTo(4 * 0.006 + 4 * 0.062, 6);
    const pub = analyze(dataset([run(jobs)], false), settings());
    expect(pub.totals.grossCost).toBe(0);
    expect(pub.totals.freeMinutes).toBe(8);
    expect(pub.totals.freeValue).toBeCloseTo(4 * 0.006 + 4 * 0.062, 6);
  });

  it('bills larger runners in public repositories', () => {
    const a = analyze(dataset([run([job({ labels: ['linux-8-core'] })])], false), settings());
    expect(a.totals.grossCost).toBeCloseTo(4 * 0.022, 6);
  });

  it('computes the self-hosted fee only for private repositories', () => {
    const sh = job({ labels: ['self-hosted', 'linux'], runnerName: 'box', runnerGroup: 'Default' });
    expect(analyze(dataset([run([sh])]), settings()).totals.fee).toBeCloseTo(4 * 0.002, 6);
    expect(analyze(dataset([run([sh])], false), settings()).totals.fee).toBe(0);
    expect(analyze(dataset([run([sh])]), settings({ feePerMinute: 0.005 })).totals.fee).toBeCloseTo(0.02, 6);
  });

  it('applies included minutes with OS multipliers', () => {
    // 4 macOS minutes weigh 40; 30 included minutes cover 75% of standard cost.
    const a = analyze(dataset([run([job({ labels: ['macos-15'] })])]), settings({ plan: 'pro', includedMinutes: 30 }));
    expect(a.monthly.coveredShare).toBeCloseTo(0.75, 6);
    expect(a.monthly.netCost).toBeCloseTo(4 * 0.062 * 0.25, 6);
  });

  it('applies leftover included minutes to the fee in the allowance variant', () => {
    const sh = job({ labels: ['self-hosted'], runnerName: 'box', runnerGroup: 'Default' });
    const a = analyze(dataset([run([sh])]), settings({ plan: 'free' }));
    expect(a.monthly.fee).toBeCloseTo(0.008, 6);
    expect(a.monthly.feeAfterAllowance).toBe(0);
  });

  it('scales shorter windows to a 30-day month', () => {
    const d = { ...dataset([run([job()])]), days: 10 };
    expect(analyze(d, settings()).monthly.grossCost).toBeCloseTo(4 * 0.006 * 3, 6);
  });
});

describe('settings', () => {
  it('parses runner maps and rejects unknown SKUs', () => {
    expect(parseRunnerMap('gpu: linux_4_gpu\nmine: self-hosted')).toEqual({ gpu: 'linux_4_gpu', mine: 'self-hosted' });
    expect(() => parseRunnerMap('x: linux_3')).toThrow(InputError);
    expect(() => parseRunnerMap('nolabel')).toThrow(InputError);
  });

  it('validates numbers and plans', () => {
    expect(buildSettings({}).feePerMinute).toBe(0.002);
    expect(buildSettings({ plan: 'Enterprise-Cloud' }).plan).toBe('enterprise');
    expect(buildSettings({ selfHostedMonthlyCost: '$450' }).selfHostedMonthlyCost).toBe(450);
    expect(() => buildSettings({ plan: 'gold' })).toThrow(InputError);
    expect(() => buildSettings({ fee: 'abc' })).toThrow(InputError);
    expect(() => buildSettings({ fee: '-1' })).toThrow(InputError);
  });
});

describe('helpers', () => {
  it('matches repository patterns', () => {
    expect(matchesPattern('acme/docs-site', 'docs-*')).toBe(true);
    expect(matchesPattern('acme/docs-site', 'acme/*')).toBe(true);
    expect(matchesPattern('acme/app', 'docs-*')).toBe(false);
  });

  it('names GitHub-managed workflows', () => {
    expect(dynamicWorkflowName('dynamic/dependabot/dependabot-updates')).toBe('Dependabot updates');
    expect(dynamicWorkflowName('.github/workflows/ci.yml')).toBeNull();
  });

  it('keeps the version and rate table consistent', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
    expect(VERSION).toBe(pkg.version);
    expect(RATES_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const s of Object.values(SKUS)) expect(s.perMinute).toBeGreaterThan(0);
  });
});

describe('action.yml', () => {
  it('is valid YAML with a description for every input and output', async () => {
    const { parse } = await import('yaml');
    const action = parse(readFileSync('action.yml', 'utf8'), { strict: true }) as {
      runs: { using: string; main: string };
      inputs: Record<string, { description?: string }>;
      outputs: Record<string, { description?: string }>;
    };
    expect(action.runs).toEqual({ using: 'node24', main: 'dist/index.cjs' });
    for (const [name, def] of [...Object.entries(action.inputs), ...Object.entries(action.outputs)]) {
      expect(def.description, name).toBeTruthy();
    }
  });
});
