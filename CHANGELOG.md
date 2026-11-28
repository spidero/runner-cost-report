# Changelog

## 1.0.0 - 2026-11-28

First release.

- Cost per runner type, repository and workflow, priced per job the way GitHub bills it.
- Self-hosted runner fee scenario with plan allowance variant and own-machine comparison.
- Optimization checks: superseded runs, missing timeouts, macOS and Windows jobs that could run on Linux,
  arm64 and ubuntu-slim runners, re-runs, scheduled workflows in inactive repositories, dependency caching.
- Job summary, HTML report, JSON, per-job CSV, SVG badge, tracking issue, budget warning.
