// Minimal GitHub REST client: pagination, retries and rate-limit awareness, no dependencies.

export class RateLimitError extends Error {
  constructor(public resetAt: Date) {
    super(`GitHub API rate limit reached; it resets at ${resetAt.toISOString()}`);
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public path: string,
    message: string,
  ) {
    super(`GitHub API ${status} on ${path}: ${message}`);
  }
}

export interface ApiOptions {
  token: string;
  baseUrl?: string;
  userAgent?: string;
  /** Wait for a rate-limit reset when it is at most this many seconds away. */
  maxRateLimitWait?: number;
  log?: (msg: string) => void;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class GitHubApi {
  private baseUrl: string;
  requests = 0;
  remaining: number | null = null;

  constructor(private opts: ApiOptions) {
    this.baseUrl = (opts.baseUrl ?? 'https://api.github.com').replace(/\/$/, '');
  }

  async request<T>(path: string, attempt = 0, method = 'GET', body?: unknown): Promise<{ data: T; headers: Headers }> {
    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
    this.requests++;
    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${this.opts.token}`,
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': this.opts.userAgent ?? 'runner-cost-report',
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
    } catch (err) {
      if (attempt < 3 && method === 'GET') {
        await sleep(1000 * 2 ** attempt);
        return this.request<T>(path, attempt + 1, method, body);
      }
      throw err;
    }

    const remaining = res.headers.get('x-ratelimit-remaining');
    if (remaining !== null) this.remaining = Number(remaining);

    if (res.ok) return { data: (await res.json()) as T, headers: res.headers };

    const text = await res.text();
    const limited = (res.status === 403 || res.status === 429) && (remaining === '0' || res.headers.has('retry-after'));
    if (limited) {
      const retryAfter = Number(res.headers.get('retry-after') ?? 0);
      const reset = Number(res.headers.get('x-ratelimit-reset') ?? 0) * 1000;
      const waitMs = retryAfter ? retryAfter * 1000 : Math.max(0, reset - Date.now()) + 1000;
      const max = (this.opts.maxRateLimitWait ?? 120) * 1000;
      if (waitMs <= max && attempt < 5) {
        this.opts.log?.(`Rate limited, waiting ${Math.ceil(waitMs / 1000)} s`);
        await sleep(waitMs);
        return this.request<T>(path, attempt + 1, method, body);
      }
      throw new RateLimitError(new Date(reset || Date.now() + waitMs));
    }
    if (res.status >= 500 && attempt < 3 && method === 'GET') {
      await sleep(1000 * 2 ** attempt);
      return this.request<T>(path, attempt + 1, method, body);
    }
    let message = text.slice(0, 300);
    try {
      message = (JSON.parse(text) as { message?: string }).message ?? message;
    } catch {
      // keep raw text
    }
    throw new ApiError(res.status, path, message);
  }

  async get<T>(path: string): Promise<T> {
    return (await this.request<T>(path)).data;
  }

  async send<T>(method: 'POST' | 'PATCH', path: string, body: unknown): Promise<T> {
    return (await this.request<T>(path, 0, method, body)).data;
  }

  /**
   * Follow Link headers. `pick` extracts the items from list endpoints that wrap them
   * (e.g. { workflow_runs: [...] }). `limit` caps the number of items.
   */
  async paginate<T, R = T[]>(path: string, pick?: (page: R) => T[], limit = Infinity): Promise<T[]> {
    const items: T[] = [];
    let next: string | null = path;
    while (next && items.length < limit) {
      const { data, headers }: { data: R; headers: Headers } = await this.request<R>(next);
      const page = pick ? pick(data) : (data as unknown as T[]);
      items.push(...page);
      next = parseNext(headers.get('link'));
    }
    return items.slice(0, limit === Infinity ? undefined : limit);
  }
}

export function parseNext(link: string | null): string | null {
  if (!link) return null;
  for (const part of link.split(',')) {
    const m = part.match(/<([^>]+)>;\s*rel="next"/);
    if (m?.[1]) return m[1];
  }
  return null;
}

/** Run `fn` over `items` with at most `concurrency` promises in flight. */
export async function mapLimit<T, R>(items: T[], concurrency: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]!, idx);
    }
  });
  await Promise.all(workers);
  return out;
}
