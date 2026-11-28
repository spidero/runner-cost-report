// Parse and validate user settings. Shared by the action and the CLI.

import { PROPOSED_SELF_HOSTED_FEE, SKUS } from './rates.js';
import type { Plan, Settings } from './types.js';

export const VERSION = '1.0.0';

const PLANS: Plan[] = ['free', 'pro', 'team', 'enterprise', 'none'];

export class InputError extends Error {}

export function parseList(value: string | undefined): string[] {
  return (value ?? '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseNumber(name: string, value: string | undefined, opts: { min?: number; max?: number; integer?: boolean } = {}): number | null {
  const v = (value ?? '').trim();
  if (!v) return null;
  const n = Number(v.replace(/^\$/, ''));
  if (!Number.isFinite(n)) throw new InputError(`${name} must be a number, got "${v}"`);
  if (opts.integer && !Number.isInteger(n)) throw new InputError(`${name} must be a whole number, got "${v}"`);
  if (opts.min !== undefined && n < opts.min) throw new InputError(`${name} must be at least ${opts.min}, got ${n}`);
  if (opts.max !== undefined && n > opts.max) throw new InputError(`${name} must be at most ${opts.max}, got ${n}`);
  return n;
}

/** "label: sku" pairs, one per line or comma separated. */
export function parseRunnerMap(value: string | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  for (const entry of parseList(value)) {
    const i = entry.lastIndexOf(':');
    if (i <= 0) throw new InputError(`runner-map entry "${entry}" must look like "label: sku"`);
    const label = entry.slice(0, i).trim();
    const sku = entry.slice(i + 1).trim();
    if (sku !== 'self-hosted' && !SKUS[sku]) {
      throw new InputError(`runner-map: unknown runner type "${sku}". Use "self-hosted" or one of: ${Object.keys(SKUS).join(', ')}`);
    }
    map[label] = sku;
  }
  return map;
}

export function parsePlan(value: string | undefined): Plan {
  const v = (value ?? '').trim().toLowerCase() || 'none';
  const alias: Record<string, Plan> = { 'enterprise-cloud': 'enterprise', ghec: 'enterprise', '': 'none' };
  const plan = (alias[v] ?? v) as Plan;
  if (!PLANS.includes(plan)) throw new InputError(`plan must be one of ${PLANS.join(', ')}, got "${value}"`);
  return plan;
}

export interface RawSettings {
  plan?: string;
  includedMinutes?: string;
  fee?: string;
  selfHostedMonthlyCost?: string;
  runnerMap?: string;
}

export function buildSettings(raw: RawSettings): Settings {
  return {
    feePerMinute: parseNumber('self-hosted-fee', raw.fee, { min: 0, max: 1 }) ?? PROPOSED_SELF_HOSTED_FEE,
    plan: parsePlan(raw.plan),
    includedMinutes: parseNumber('included-minutes', raw.includedMinutes, { min: 0, integer: true }),
    selfHostedMonthlyCost: parseNumber('self-hosted-monthly-cost', raw.selfHostedMonthlyCost, { min: 0 }),
    runnerMap: parseRunnerMap(raw.runnerMap),
    currency: 'USD',
  };
}
