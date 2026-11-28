// Map a job's runs-on labels and runner metadata to a runner type and a billing SKU.

import { SKUS, standardSku } from './rates.js';
import type { Arch, JobData, Os, Runner } from './types.js';

const HOSTED_GROUP = 'GitHub Actions';

/** Exact or pattern matches for GitHub-hosted standard and larger runner image labels. */
const HOSTED_LABELS: Array<[RegExp, string]> = [
  [/^ubuntu-slim$/, 'linux_1'],
  [/^ubuntu-(latest|\d+\.\d+)-arm$/, 'linux_2_arm'],
  [/^ubuntu-(latest|\d+\.\d+)$/, 'linux_2'],
  [/^windows-11-arm$/, 'windows_2_arm'],
  [/^windows-(latest|\d+)$/, 'windows_2'],
  [/^macos-(latest|\d+)-xlarge$/, 'macos_xl'],
  [/^macos-(latest|\d+)-large$/, 'macos_l'],
  [/^macos-(latest|\d+)(-intel)?$/, 'macos'],
];

export function hostedSkuForLabel(label: string): string | null {
  const l = label.toLowerCase();
  for (const [re, id] of HOSTED_LABELS) if (re.test(l)) return id;
  return null;
}

function detectOs(labels: string[]): Os | null {
  const all = labels.join(' ').toLowerCase();
  if (/\b(macos|osx|darwin|mac)\b/.test(all) || all.includes('macos')) return 'macos';
  if (all.includes('windows') || /\bwin\b/.test(all)) return 'windows';
  if (all.includes('linux') || all.includes('ubuntu') || all.includes('debian')) return 'linux';
  return null;
}

function detectArch(labels: string[]): Arch {
  const all = labels.join(' ').toLowerCase();
  return /\b(arm64|arm|aarch64)\b|-arm\b/.test(all) ? 'arm64' : 'x64';
}

/** Guess a larger-runner SKU from a custom label such as "linux-8-core" or "windows-16cores-arm". */
function guessLargerSku(labels: string[]): string | null {
  const all = labels.join(' ').toLowerCase();
  const os = detectOs(labels) ?? 'linux';
  const arch = detectArch(labels);
  const gpu = /\bgpu\b/.test(all);
  const m = all.match(/(\d+)[\s_-]*(?:core|cores|cpu|vcpu)\b/);
  if (gpu) return os === 'windows' ? 'windows_4_gpu' : 'linux_4_gpu';
  if (os === 'macos') return all.includes('xlarge') ? 'macos_xl' : 'macos_l';
  if (!m?.[1]) return null;
  const id = `${os}_${m[1]}${arch === 'arm64' ? '_arm' : ''}`;
  return SKUS[id] ? id : null;
}

/**
 * Classify a job. `runnerMap` maps a runs-on label to a SKU id or to "self-hosted",
 * and always wins over detection.
 */
export function classify(job: JobData, runnerMap: Record<string, string> = {}): Runner {
  const labels = job.labels ?? [];

  for (const label of labels) {
    const mapped = runnerMap[label] ?? runnerMap[label.toLowerCase()];
    if (!mapped) continue;
    if (mapped === 'self-hosted') return selfHosted(job, labels);
    const s = SKUS[mapped];
    if (s) {
      return { kind: s.larger ? 'larger' : 'standard', sku: s.id, os: s.os, arch: s.arch, label: s.name, guessed: false };
    }
  }

  if (labels.some((l) => l.toLowerCase() === 'self-hosted')) return selfHosted(job, labels);

  for (const label of labels) {
    const id = hostedSkuForLabel(label);
    if (id) {
      const s = SKUS[id]!;
      return { kind: s.larger ? 'larger' : 'standard', sku: id, os: s.os, arch: s.arch, label: s.name, guessed: false };
    }
  }

  // Not a known image label. GitHub-hosted larger runners report a "GitHub Actions" runner name.
  const hosted = (job.runnerName ?? '').startsWith('GitHub Actions') || job.runnerGroup === HOSTED_GROUP;
  if (hosted) {
    const id = guessLargerSku(labels);
    if (id) {
      const s = SKUS[id]!;
      return { kind: 'larger', sku: id, os: s.os, arch: s.arch, label: s.name, guessed: true };
    }
    const os = detectOs(labels) ?? 'linux';
    const arch = detectArch(labels);
    const fallback = standardSku(os, arch);
    return { kind: 'larger', sku: fallback, os, arch, label: `${labels.join(', ') || 'unknown'} (size unknown)`, guessed: true };
  }

  return selfHosted(job, labels);
}

function selfHosted(job: JobData, labels: string[]): Runner {
  const detected = detectOs(labels);
  const os = detected ?? 'linux';
  const arch = detectArch(labels);
  const group = job.runnerGroup && job.runnerGroup !== HOSTED_GROUP ? job.runnerGroup : null;
  const custom = labels.filter((l) => !['self-hosted', 'linux', 'windows', 'macos', 'x64', 'arm64', 'arm'].includes(l.toLowerCase()));
  const label = group ?? (custom.length ? custom.join(', ') : 'self-hosted');
  return { kind: 'self-hosted', sku: standardSku(os, arch), os, arch, label, guessed: detected === null };
}
