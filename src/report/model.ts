// The report model: everything a renderer needs, computed once.

import { analyze, type Analysis } from '../analyze.js';
import { FEE_SOURCE, RATES_CHECKED, RATES_EFFECTIVE, RATES_SOURCE } from '../rates.js';
import { runRules, totalSavings, type Finding } from '../rules.js';
import type { Dataset, Settings } from '../types.js';

export interface Report {
  data: Dataset;
  analysis: Analysis;
  findings: Finding[];
  savings: { savings: number; feeSavings: number };
  title: string;
  period: { since: string; until: string; days: number };
  meta: { ratesSource: string; ratesEffective: string; ratesChecked: string; feeSource: string; version: string };
}

export function buildReport(data: Dataset, settings: Settings, version: string): Report {
  const analysis = analyze(data, settings);
  const findings = runRules(data, analysis);
  const title =
    data.scope === 'repo' && data.repos.length === 1 ? data.repos[0]!.fullName : `${data.owner}`;
  // `until` is exclusive (start of tomorrow); show the last included day.
  const lastDay = new Date(Date.parse(data.until) - 86_400_000).toISOString();
  return {
    data,
    analysis,
    findings,
    savings: totalSavings(findings),
    title,
    period: { since: data.since, until: lastDay, days: data.days },
    meta: {
      ratesSource: RATES_SOURCE,
      ratesEffective: RATES_EFFECTIVE,
      ratesChecked: RATES_CHECKED,
      feeSource: FEE_SOURCE,
      version,
    },
  };
}

export const PLAN_NAMES: Record<Settings['plan'], string> = {
  free: 'Free',
  pro: 'Pro',
  team: 'Team',
  enterprise: 'Enterprise Cloud',
  none: 'no plan allowance',
};
