// GitHub Actions per-minute rates in USD.
// Source: https://docs.github.com/en/billing/reference/actions-runner-pricing
// Update RATES_CHECKED whenever the table is verified against the source.

import type { Arch, Os, Plan } from './types.js';

export const RATES_SOURCE = 'https://docs.github.com/en/billing/reference/actions-runner-pricing';
export const RATES_EFFECTIVE = '2026-01-01';
export const RATES_CHECKED = '2026-11-28';

/** Proposed platform fee for self-hosted runners in private repositories (announced 2025-12-16, postponed). */
export const PROPOSED_SELF_HOSTED_FEE = 0.002;
export const FEE_SOURCE =
  'https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/';

export interface Sku {
  id: string;
  name: string;
  os: Os;
  arch: Arch;
  cores: number;
  perMinute: number;
  larger: boolean;
  gpu?: boolean;
}

const sku = (
  id: string,
  name: string,
  os: Os,
  arch: Arch,
  cores: number,
  perMinute: number,
  larger = false,
  gpu = false,
): Sku => ({ id, name, os, arch, cores, perMinute, larger, ...(gpu ? { gpu } : {}) });

export const SKUS: Record<string, Sku> = Object.fromEntries(
  [
    // Standard runners
    sku('linux_1', 'Linux 1-core x64 (slim)', 'linux', 'x64', 1, 0.002),
    sku('linux_2', 'Linux 2-core x64', 'linux', 'x64', 2, 0.006),
    sku('linux_2_arm', 'Linux 2-core arm64', 'linux', 'arm64', 2, 0.005),
    sku('windows_2', 'Windows 2-core x64', 'windows', 'x64', 2, 0.01),
    sku('windows_2_arm', 'Windows 2-core arm64', 'windows', 'arm64', 2, 0.01),
    sku('macos', 'macOS 3/4-core', 'macos', 'arm64', 4, 0.062),
    // Larger runners, x64
    sku('linux_4', 'Linux 4-core x64', 'linux', 'x64', 4, 0.012, true),
    sku('linux_8', 'Linux 8-core x64', 'linux', 'x64', 8, 0.022, true),
    sku('linux_16', 'Linux 16-core x64', 'linux', 'x64', 16, 0.042, true),
    sku('linux_32', 'Linux 32-core x64', 'linux', 'x64', 32, 0.082, true),
    sku('linux_64', 'Linux 64-core x64', 'linux', 'x64', 64, 0.162, true),
    sku('linux_96', 'Linux 96-core x64', 'linux', 'x64', 96, 0.252, true),
    sku('windows_4', 'Windows 4-core x64', 'windows', 'x64', 4, 0.022, true),
    sku('windows_8', 'Windows 8-core x64', 'windows', 'x64', 8, 0.042, true),
    sku('windows_16', 'Windows 16-core x64', 'windows', 'x64', 16, 0.082, true),
    sku('windows_32', 'Windows 32-core x64', 'windows', 'x64', 32, 0.162, true),
    sku('windows_64', 'Windows 64-core x64', 'windows', 'x64', 64, 0.322, true),
    sku('windows_96', 'Windows 96-core x64', 'windows', 'x64', 96, 0.552, true),
    sku('macos_l', 'macOS 12-core (large)', 'macos', 'x64', 12, 0.077, true),
    // Larger runners, arm64
    sku('linux_4_arm', 'Linux 4-core arm64', 'linux', 'arm64', 4, 0.008, true),
    sku('linux_8_arm', 'Linux 8-core arm64', 'linux', 'arm64', 8, 0.014, true),
    sku('linux_16_arm', 'Linux 16-core arm64', 'linux', 'arm64', 16, 0.026, true),
    sku('linux_32_arm', 'Linux 32-core arm64', 'linux', 'arm64', 32, 0.05, true),
    sku('linux_64_arm', 'Linux 64-core arm64', 'linux', 'arm64', 64, 0.098, true),
    sku('windows_4_arm', 'Windows 4-core arm64', 'windows', 'arm64', 4, 0.014, true),
    sku('windows_8_arm', 'Windows 8-core arm64', 'windows', 'arm64', 8, 0.026, true),
    sku('windows_16_arm', 'Windows 16-core arm64', 'windows', 'arm64', 16, 0.05, true),
    sku('windows_32_arm', 'Windows 32-core arm64', 'windows', 'arm64', 32, 0.098, true),
    sku('windows_64_arm', 'Windows 64-core arm64', 'windows', 'arm64', 64, 0.194, true),
    sku('macos_xl', 'macOS 5-core M2 Pro (xlarge)', 'macos', 'arm64', 5, 0.102, true),
    // GPU
    sku('linux_4_gpu', 'Linux 4-core GPU', 'linux', 'x64', 4, 0.052, true, true),
    sku('windows_4_gpu', 'Windows 4-core GPU', 'windows', 'x64', 4, 0.102, true, true),
  ].map((s) => [s.id, s]),
);

export function rate(id: string): Sku {
  const s = SKUS[id];
  if (!s) throw new Error(`Unknown runner SKU "${id}". Known: ${Object.keys(SKUS).join(', ')}`);
  return s;
}

/** The standard (non-larger) SKU for a platform: used to price self-hosted minutes "as if hosted". */
export function standardSku(os: Os, arch: Arch): string {
  if (os === 'macos') return 'macos';
  if (os === 'windows') return arch === 'arm64' ? 'windows_2_arm' : 'windows_2';
  return arch === 'arm64' ? 'linux_2_arm' : 'linux_2';
}

/** Monthly minutes included in each plan (private repositories, standard runners). */
export const PLAN_INCLUDED_MINUTES: Record<Plan, number> = {
  free: 2000,
  pro: 3000,
  team: 3000,
  enterprise: 50000,
  none: 0,
};

/** Included minutes are consumed with an OS multiplier. */
export const INCLUDED_MULTIPLIER: Record<Os, number> = { linux: 1, windows: 2, macos: 10 };
