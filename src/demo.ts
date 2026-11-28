// Deterministic sample data for a fictional organization. Used by tests, the README
// screenshots and `--demo`. Every name here is made up.

import type { Dataset, JobData, RepoInfo, RunData, WorkflowFile } from './types.js';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

interface JobSpec {
  name: string;
  labels: string[];
  minutes: [number, number];
  group?: string;
  failRate?: number;
}

interface WorkflowSpec {
  repo: string;
  name: string;
  file: string;
  events: Array<[string, number]>;
  perDay: number;
  jobs: JobSpec[];
  yaml: Record<string, unknown>;
}

const OWNER = 'example-corp';

const repos: RepoInfo[] = [
  { fullName: `${OWNER}/storefront-api`, private: true, archived: false, defaultBranch: 'main', pushedAt: null },
  { fullName: `${OWNER}/storefront-web`, private: true, archived: false, defaultBranch: 'main', pushedAt: null },
  { fullName: `${OWNER}/mobile-app`, private: true, archived: false, defaultBranch: 'main', pushedAt: null },
  { fullName: `${OWNER}/data-pipeline`, private: true, archived: false, defaultBranch: 'main', pushedAt: null },
  { fullName: `${OWNER}/platform-infra`, private: true, archived: false, defaultBranch: 'main', pushedAt: null },
  { fullName: `${OWNER}/legacy-reports`, private: true, archived: false, defaultBranch: 'master', pushedAt: '2025-03-02T10:00:00Z' },
  { fullName: `${OWNER}/design-system`, private: false, archived: false, defaultBranch: 'main', pushedAt: null },
];

const steps = (...s: Array<Record<string, unknown>>) => s;
const checkout = { uses: 'actions/checkout@v5' };

const workflows: WorkflowSpec[] = [
  {
    repo: 'storefront-api',
    name: 'CI',
    file: 'ci.yml',
    events: [['pull_request', 0.7], ['push', 0.3]],
    perDay: 34,
    jobs: [
      { name: 'lint', labels: ['ubuntu-latest'], minutes: [1, 2] },
      { name: 'test (postgres-16)', labels: ['ubuntu-latest'], minutes: [9, 16], failRate: 0.12 },
      { name: 'test (postgres-17)', labels: ['ubuntu-latest'], minutes: [9, 16], failRate: 0.12 },
      { name: 'integration', labels: ['self-hosted', 'linux', 'x64'], minutes: [14, 24], group: 'build-farm', failRate: 0.05 },
    ],
    yaml: {
      on: { push: { branches: ['main'] }, pull_request: {} },
      jobs: {
        lint: { 'runs-on': 'ubuntu-latest', steps: steps(checkout, { uses: 'actions/setup-node@v5', with: { 'node-version': 24 } }, { run: 'npm ci && npm run lint' }) },
        test: {
          'runs-on': 'ubuntu-latest',
          strategy: { matrix: { db: ['postgres-16', 'postgres-17'] } },
          steps: steps(checkout, { uses: 'actions/setup-node@v5', with: { 'node-version': 24 } }, { run: 'npm ci && npm test' }),
        },
        integration: { 'runs-on': ['self-hosted', 'linux', 'x64'], steps: steps(checkout, { run: 'make integration' }) },
      },
    },
  },
  {
    repo: 'storefront-web',
    name: 'Build and test',
    file: 'build.yml',
    events: [['pull_request', 0.75], ['push', 0.25]],
    perDay: 26,
    jobs: [
      { name: 'build', labels: ['ubuntu-latest'], minutes: [6, 9] },
      { name: 'e2e', labels: ['ubuntu-latest'], minutes: [12, 22], failRate: 0.15 },
      { name: 'visual-regression', labels: ['windows-latest'], minutes: [8, 13] },
    ],
    yaml: {
      on: ['push', 'pull_request'],
      concurrency: { group: '${{ github.workflow }}-${{ github.ref }}' },
      jobs: {
        build: { 'runs-on': 'ubuntu-latest', 'timeout-minutes': 20, steps: steps(checkout, { uses: 'actions/setup-node@v5', with: { 'node-version': 24, cache: 'npm' } }, { run: 'npm ci && npm run build' }) },
        e2e: { 'runs-on': 'ubuntu-latest', steps: steps(checkout, { run: 'npx playwright test' }) },
        'visual-regression': { 'runs-on': 'windows-latest', steps: steps(checkout, { uses: 'actions/setup-node@v5', with: { 'node-version': 24 } }, { run: 'npm ci && npm run snapshots' }) },
      },
    },
  },
  {
    repo: 'storefront-web',
    name: 'Label pull request',
    file: 'labeler.yml',
    events: [['pull_request', 1]],
    perDay: 20,
    jobs: [{ name: 'label', labels: ['ubuntu-latest'], minutes: [1, 1] }],
    yaml: { on: { pull_request: {} }, jobs: { label: { 'runs-on': 'ubuntu-latest', steps: steps({ uses: 'actions/labeler@v6' }) } } },
  },
  {
    repo: 'mobile-app',
    name: 'iOS',
    file: 'ios.yml',
    events: [['pull_request', 0.8], ['push', 0.2]],
    perDay: 9,
    jobs: [
      { name: 'build-ios', labels: ['macos-15'], minutes: [16, 28], failRate: 0.1 },
      { name: 'unit-tests', labels: ['macos-15'], minutes: [7, 11] },
    ],
    yaml: {
      on: ['push', 'pull_request'],
      jobs: {
        'build-ios': { 'runs-on': 'macos-15', 'timeout-minutes': 45, steps: steps(checkout, { run: 'xcodebuild -scheme App build' }) },
        'unit-tests': { 'runs-on': 'macos-15', steps: steps(checkout, { uses: 'actions/setup-node@v5', with: { 'node-version': 24 } }, { run: 'npm ci && npm run test:unit' }) },
      },
    },
  },
  {
    repo: 'data-pipeline',
    name: 'Pipeline tests',
    file: 'tests.yml',
    events: [['pull_request', 0.6], ['push', 0.4]],
    perDay: 14,
    jobs: [
      { name: 'spark-tests', labels: ['linux-16-core'], minutes: [11, 19] },
      { name: 'dbt', labels: ['self-hosted', 'linux', 'arm64'], minutes: [5, 9], group: 'arm-pool' },
    ],
    yaml: {
      on: ['push', 'pull_request'],
      concurrency: { group: '${{ github.workflow }}-${{ github.ref }}', 'cancel-in-progress': true },
      jobs: {
        'spark-tests': { 'runs-on': 'linux-16-core', 'timeout-minutes': 40, steps: steps(checkout, { uses: 'actions/setup-java@v5', with: { 'java-version': 21, distribution: 'temurin' } }, { run: 'sbt test' }) },
        dbt: { 'runs-on': ['self-hosted', 'linux', 'arm64'], 'timeout-minutes': 20, steps: steps(checkout, { run: 'dbt build' }) },
      },
    },
  },
  {
    repo: 'platform-infra',
    name: 'Terraform plan',
    file: 'plan.yml',
    events: [['pull_request', 0.85], ['push', 0.15]],
    perDay: 30,
    jobs: [
      { name: 'plan (staging)', labels: ['self-hosted', 'linux', 'x64'], minutes: [4, 9], group: 'build-farm' },
      { name: 'plan (production)', labels: ['self-hosted', 'linux', 'x64'], minutes: [4, 9], group: 'build-farm' },
    ],
    yaml: {
      on: ['push', 'pull_request'],
      jobs: { plan: { 'runs-on': ['self-hosted', 'linux', 'x64'], strategy: { matrix: { env: ['staging', 'production'] } }, steps: steps(checkout, { run: 'terraform plan' }) } },
    },
  },
  {
    repo: 'storefront-api',
    name: 'Container images',
    file: 'images.yml',
    events: [['push', 0.5], ['pull_request', 0.5]],
    perDay: 22,
    jobs: [
      { name: 'build (amd64)', labels: ['self-hosted', 'linux', 'x64'], minutes: [16, 26], group: 'build-farm' },
      { name: 'build (arm64)', labels: ['self-hosted', 'linux', 'arm64'], minutes: [18, 30], group: 'arm-pool' },
    ],
    yaml: {
      on: ['push', 'pull_request'],
      jobs: {
        build: {
          'runs-on': ['self-hosted', 'linux', '${{ matrix.arch }}'],
          strategy: { matrix: { arch: ['x64', 'arm64'] } },
          steps: steps(checkout, { uses: 'docker/setup-buildx-action@v3' }, { uses: 'docker/build-push-action@v6' }),
        },
      },
    },
  },
  {
    repo: 'platform-infra',
    name: 'Nightly drift check',
    file: 'drift.yml',
    events: [['schedule', 1]],
    perDay: 1,
    jobs: [{ name: 'drift', labels: ['self-hosted', 'linux', 'x64'], minutes: [25, 40], group: 'build-farm' }],
    yaml: { on: { schedule: [{ cron: '0 2 * * *' }] }, jobs: { drift: { 'runs-on': ['self-hosted', 'linux', 'x64'], steps: steps(checkout, { run: 'terraform plan -detailed-exitcode' }) } } },
  },
  {
    repo: 'legacy-reports',
    name: 'Hourly export',
    file: 'export.yml',
    events: [['schedule', 1]],
    perDay: 24,
    jobs: [{ name: 'export', labels: ['ubuntu-latest'], minutes: [3, 5] }],
    yaml: { on: { schedule: [{ cron: '0 * * * *' }] }, jobs: { export: { 'runs-on': 'ubuntu-latest', steps: steps(checkout, { run: './export.sh' }) } } },
  },
  {
    repo: 'design-system',
    name: 'Storybook',
    file: 'storybook.yml',
    events: [['pull_request', 0.7], ['push', 0.3]],
    perDay: 11,
    jobs: [
      { name: 'build', labels: ['ubuntu-latest'], minutes: [5, 8] },
      { name: 'chromatic', labels: ['self-hosted', 'linux', 'x64'], minutes: [6, 10], group: 'build-farm' },
    ],
    yaml: { on: ['push', 'pull_request'], jobs: { build: { 'runs-on': 'ubuntu-latest', steps: steps(checkout, { run: 'npm ci && npm run build-storybook' }) } } },
  },
];

export function demoDataset(now = new Date('2026-11-28T12:00:00Z'), days = 30): Dataset {
  const rand = rng(20261128);
  const DAY = 86_400_000;
  const until = new Date(Math.floor(now.getTime() / DAY) * DAY + DAY);
  const since = new Date(until.getTime() - days * DAY);
  const runs: RunData[] = [];
  let runId = 900_000_000;
  let jobId = 50_000_000_000;

  const activeRepos = repos.map((r) => ({ ...r, pushedAt: r.pushedAt ?? new Date(now.getTime() - DAY).toISOString() }));

  for (let d = 0; d < days; d++) {
    const dayStart = since.getTime() + d * DAY;
    const weekday = new Date(dayStart).getUTCDay();
    const weekend = weekday === 0 || weekday === 6;
    for (const wf of workflows) {
      const scheduled = wf.events[0]![0] === 'schedule';
      const count = scheduled ? wf.perDay : Math.round(wf.perDay * (weekend ? 0.15 : 0.8 + rand() * 0.5));
      for (let i = 0; i < count; i++) {
        const roll = rand();
        let acc = 0;
        let event = wf.events[0]![0];
        for (const [e, p] of wf.events) {
          acc += p;
          if (roll <= acc) {
            event = e;
            break;
          }
        }
        const created = scheduled
          ? dayStart + (i * DAY) / count + 60_000
          : dayStart + (8 + rand() * 10) * 3_600_000;
        const branch = event === 'pull_request' ? `feature/${['checkout', 'search', 'auth', 'billing', 'cart'][Math.floor(rand() * 5)]}` : 'main';
        const attempt = rand() < 0.05 ? 2 : 1;
        const jobs: JobData[] = [];
        let end = created;
        for (let a = 1; a <= attempt; a++) {
          const attemptStart = a === 1 ? created : end + 600_000;
          for (const spec of wf.jobs) {
            const queue = spec.labels.includes('self-hosted') ? 20_000 + rand() * 240_000 : 5_000 + rand() * 25_000;
            const [lo, hi] = spec.minutes;
            let secs = (lo + rand() * (hi - lo)) * 60;
            let failed = a < attempt ? rand() < 0.8 : rand() < (spec.failRate ?? 0.03) * 0.5;
            // A few runaway jobs that hang until a much later cancellation.
            if (spec.name === 'e2e' && rand() < 0.02) {
              secs = 180 * 60;
              failed = true;
            }
            const start = attemptStart + queue;
            const stop = start + secs * 1000;
            end = Math.max(end, stop);
            jobs.push({
              id: jobId++,
              name: spec.name,
              conclusion: failed ? 'failure' : 'success',
              runAttempt: a,
              createdAt: new Date(attemptStart).toISOString(),
              startedAt: new Date(start).toISOString(),
              completedAt: new Date(stop).toISOString(),
              labels: spec.labels,
              runnerName: spec.labels.includes('self-hosted') ? `${spec.group}-${Math.floor(rand() * 8) + 1}` : `GitHub Actions ${Math.floor(rand() * 900) + 100}`,
              runnerGroup: spec.group ?? 'GitHub Actions',
            });
          }
        }
        if (created >= until.getTime()) continue;
        runs.push({
          id: runId++,
          repo: `${OWNER}/${wf.repo}`,
          workflowName: wf.name,
          workflowPath: `.github/workflows/${wf.file}`,
          event,
          branch,
          attempt,
          conclusion: jobs.some((j) => j.runAttempt === attempt && j.conclusion === 'failure') ? 'failure' : 'success',
          createdAt: new Date(created).toISOString(),
          runStartedAt: new Date(created).toISOString(),
          updatedAt: new Date(end).toISOString(),
          jobs,
        });
      }
    }
  }

  const files: WorkflowFile[] = workflows.map((w) => ({ repo: `${OWNER}/${w.repo}`, path: `.github/workflows/${w.file}`, doc: w.yaml }));
  return {
    owner: OWNER,
    scope: 'org',
    since: since.toISOString(),
    until: until.toISOString(),
    days,
    repos: activeRepos,
    runs,
    workflows: files,
    truncated: null,
    generatedAt: now.toISOString(),
    demo: true,
  };
}
