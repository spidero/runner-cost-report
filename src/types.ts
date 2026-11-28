// Shared data model. Everything the collector produces and the reports consume.

export type Os = 'linux' | 'windows' | 'macos';
export type Arch = 'x64' | 'arm64';
export type RunnerKind = 'standard' | 'larger' | 'self-hosted';

export interface RepoInfo {
  fullName: string;
  private: boolean;
  archived: boolean;
  defaultBranch: string;
  pushedAt: string | null;
}

export interface JobData {
  id: number;
  name: string;
  conclusion: string | null;
  runAttempt: number;
  createdAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  labels: string[];
  runnerName: string | null;
  runnerGroup: string | null;
}

export interface RunData {
  id: number;
  repo: string;
  workflowName: string;
  workflowPath: string;
  event: string;
  branch: string | null;
  attempt: number;
  conclusion: string | null;
  createdAt: string;
  runStartedAt: string | null;
  updatedAt: string;
  jobs: JobData[];
}

/** A workflow file as read from the default branch; `doc` is the parsed YAML or null when unreadable. */
export interface WorkflowFile {
  repo: string;
  path: string;
  doc: unknown;
}

export interface Dataset {
  owner: string;
  scope: 'repo' | 'org' | 'user';
  since: string;
  until: string;
  days: number;
  repos: RepoInfo[];
  runs: RunData[];
  workflows: WorkflowFile[];
  /** Set when collection stopped early (run limit or rate limit). */
  truncated: string | null;
  generatedAt: string;
  demo?: boolean;
}

export interface Runner {
  kind: RunnerKind;
  /** Key into the rate table. For self-hosted jobs: the equivalent standard hosted SKU. */
  sku: string;
  os: Os;
  arch: Arch;
  /** Human readable name, e.g. "Linux 2-core x64" or the self-hosted group. */
  label: string;
  /** True when the size or platform was guessed rather than read from a known label. */
  guessed: boolean;
}

export interface Settings {
  feePerMinute: number;
  plan: Plan;
  includedMinutes: number | null;
  selfHostedMonthlyCost: number | null;
  runnerMap: Record<string, string>;
  currency: string;
}

export type Plan = 'free' | 'pro' | 'team' | 'enterprise' | 'none';
