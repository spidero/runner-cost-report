// Collect repositories, workflow runs, jobs and workflow files for the reporting window.

import { parse as parseYaml } from 'yaml';
import { ApiError, GitHubApi, RateLimitError, mapLimit } from './api.js';
import type { Dataset, JobData, RepoInfo, RunData, WorkflowFile } from './types.js';

export interface CollectOptions {
  /** Explicit repositories ("owner/name"); when empty, `owner` is scanned. */
  repos: string[];
  owner: string;
  days: number;
  exclude: string[];
  includeArchived: boolean;
  includeForks: boolean;
  maxRuns: number;
  concurrency: number;
  now?: Date;
  log?: (msg: string) => void;
}

interface ApiRepo {
  full_name: string;
  private: boolean;
  archived: boolean;
  fork: boolean;
  default_branch: string;
  pushed_at: string | null;
}

interface ApiRun {
  id: number;
  name: string | null;
  path: string;
  event: string;
  head_branch: string | null;
  run_attempt: number;
  conclusion: string | null;
  created_at: string;
  run_started_at: string | null;
  updated_at: string;
}

interface ApiJob {
  id: number;
  name: string;
  conclusion: string | null;
  run_attempt: number;
  created_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  labels: string[];
  runner_name: string | null;
  runner_group_name: string | null;
}

const DAY = 86_400_000;

/** Readable names for GitHub-managed workflows ("dynamic/dependabot/dependabot-updates"). */
export function dynamicWorkflowName(path: string): string | null {
  if (!path.startsWith('dynamic/')) return null;
  const kind = path.split('/')[1] ?? '';
  const known: Record<string, string> = {
    dependabot: 'Dependabot updates',
    pages: 'GitHub Pages',
    'github-code-scanning': 'Code scanning (default setup)',
    copilot: 'Copilot coding agent',
    'copilot-swe-agent': 'Copilot coding agent',
  };
  return known[kind] ?? `GitHub ${kind.replace(/[-_]/g, ' ')}`;
}

/** Simple glob: "*" matches any run of characters. Matches "owner/name" or just "name". */
export function matchesPattern(fullName: string, pattern: string): boolean {
  const re = new RegExp(`^${pattern.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`, 'i');
  return re.test(fullName) || re.test(fullName.split('/')[1] ?? '');
}

export async function listRepos(api: GitHubApi, opts: CollectOptions): Promise<{ repos: RepoInfo[]; scope: Dataset['scope'] }> {
  let raw: ApiRepo[];
  let scope: Dataset['scope'];
  if (opts.repos.length) {
    raw = await mapLimit(opts.repos, opts.concurrency, (r) => api.get<ApiRepo>(`/repos/${r}`));
    scope = opts.repos.length === 1 ? 'repo' : 'org';
  } else {
    try {
      raw = await api.paginate<ApiRepo>(`/orgs/${opts.owner}/repos?type=all&per_page=100`);
      scope = 'org';
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 404) throw err;
      raw = await api.paginate<ApiRepo>(`/users/${opts.owner}/repos?type=owner&per_page=100`);
      scope = 'user';
    }
  }
  const repos = raw
    .filter((r) => opts.repos.length > 0 || opts.includeArchived || !r.archived)
    .filter((r) => opts.repos.length > 0 || opts.includeForks || !r.fork)
    .filter((r) => !opts.exclude.some((p) => p && matchesPattern(r.full_name, p)))
    .map<RepoInfo>((r) => ({
      fullName: r.full_name,
      private: r.private,
      archived: r.archived,
      defaultBranch: r.default_branch,
      pushedAt: r.pushed_at,
    }));
  return { repos, scope };
}

/**
 * List completed runs created in [from, to). The runs endpoint returns at most 1000 results
 * for a filtered query, so larger ranges are split in half until they fit.
 */
async function listRuns(api: GitHubApi, repo: string, from: Date, to: Date, budget: { left: number }): Promise<ApiRun[]> {
  const range = `${from.toISOString().slice(0, 19)}Z..${new Date(to.getTime() - 1000).toISOString().slice(0, 19)}Z`;
  const base = `/repos/${repo}/actions/runs?status=completed&exclude_pull_requests=true&per_page=100&created=${encodeURIComponent(range)}`;
  const first = await api.get<{ total_count: number; workflow_runs: ApiRun[] }>(base);
  const span = to.getTime() - from.getTime();
  if (first.total_count > 1000 && span > 3_600_000) {
    const mid = new Date(from.getTime() + Math.floor(span / 2));
    const a = await listRuns(api, repo, from, mid, budget);
    const b = budget.left > 0 ? await listRuns(api, repo, mid, to, budget) : [];
    return [...a, ...b];
  }
  if (first.total_count <= first.workflow_runs.length) {
    const take = first.workflow_runs.slice(0, Math.max(0, budget.left));
    budget.left -= take.length;
    return take;
  }
  const all = await api.paginate<ApiRun, { workflow_runs: ApiRun[] }>(base, (p) => p.workflow_runs, Math.max(0, budget.left));
  budget.left -= all.length;
  return all;
}

async function listJobs(api: GitHubApi, repo: string, runId: number): Promise<JobData[]> {
  const jobs = await api.paginate<ApiJob, { jobs: ApiJob[] }>(
    `/repos/${repo}/actions/runs/${runId}/jobs?filter=all&per_page=100`,
    (p) => p.jobs,
  );
  return jobs.map((j) => ({
    id: j.id,
    name: j.name,
    conclusion: j.conclusion,
    runAttempt: j.run_attempt ?? 1,
    createdAt: j.created_at,
    startedAt: j.started_at,
    completedAt: j.completed_at,
    labels: j.labels ?? [],
    runnerName: j.runner_name,
    runnerGroup: j.runner_group_name,
  }));
}

async function readWorkflow(api: GitHubApi, repo: RepoInfo, path: string): Promise<WorkflowFile> {
  try {
    const file = await api.get<{ content?: string; encoding?: string }>(
      `/repos/${repo.fullName}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(repo.defaultBranch)}`,
    );
    const text = file.content ? Buffer.from(file.content, (file.encoding as BufferEncoding) ?? 'base64').toString('utf8') : '';
    return { repo: repo.fullName, path, doc: text ? parseYaml(text) : null };
  } catch {
    return { repo: repo.fullName, path, doc: null };
  }
}

export async function collect(api: GitHubApi, opts: CollectOptions): Promise<Dataset> {
  const log = opts.log ?? (() => {});
  const now = opts.now ?? new Date();
  const until = new Date(Math.floor(now.getTime() / DAY) * DAY + DAY); // end of today, UTC
  const since = new Date(until.getTime() - opts.days * DAY);

  const { repos, scope } = await listRepos(api, opts);
  log(`Scanning ${repos.length} ${repos.length === 1 ? 'repository' : 'repositories'} from ${since.toISOString().slice(0, 10)}`);

  const budget = { left: opts.maxRuns };
  let truncated: string | null = null;
  const runs: RunData[] = [];
  const workflows: WorkflowFile[] = [];

  try {
    for (const repo of repos) {
      if (budget.left <= 0) {
        truncated = `Stopped after ${opts.maxRuns} workflow runs (max-runs). Raise the limit for a complete picture.`;
        break;
      }
      let apiRuns: ApiRun[];
      try {
        apiRuns = await listRuns(api, repo.fullName, since, until, budget);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
          log(`Skipping ${repo.fullName}: ${err.message}`);
          continue;
        }
        throw err;
      }
      if (budget.left <= 0 && !truncated) {
        truncated = `Stopped after ${opts.maxRuns} workflow runs (max-runs). Raise the limit for a complete picture.`;
      }
      if (!apiRuns.length) continue;
      log(`${repo.fullName}: ${apiRuns.length} runs`);

      const jobs = await mapLimit(apiRuns, opts.concurrency, (r) => listJobs(api, repo.fullName, r.id));
      apiRuns.forEach((r, i) =>
        runs.push({
          id: r.id,
          repo: repo.fullName,
          workflowName: dynamicWorkflowName(r.path) ?? r.name ?? r.path,
          workflowPath: r.path,
          event: r.event,
          branch: r.head_branch,
          attempt: r.run_attempt ?? 1,
          conclusion: r.conclusion,
          createdAt: r.created_at,
          runStartedAt: r.run_started_at,
          updatedAt: r.updated_at,
          jobs: jobs[i] ?? [],
        }),
      );

      const paths = [...new Set(apiRuns.map((r) => r.path))].filter((p) => p.startsWith('.github/workflows/'));
      workflows.push(...(await mapLimit(paths, opts.concurrency, (p) => readWorkflow(api, repo, p))));
    }
  } catch (err) {
    if (!(err instanceof RateLimitError)) throw err;
    truncated = `${err.message}. The report covers the data collected before that.`;
    log(truncated);
  }

  return {
    owner: opts.owner,
    scope,
    since: since.toISOString(),
    until: until.toISOString(),
    days: opts.days,
    repos,
    runs,
    workflows,
    truncated,
    generatedAt: now.toISOString(),
  };
}
