# Runner Cost Report

[![Test](https://github.com/spidero/runner-cost-report/actions/workflows/test.yml/badge.svg)](https://github.com/spidero/runner-cost-report/actions/workflows/test.yml)
[![GitHub Marketplace](https://img.shields.io/badge/Marketplace-Runner%20Cost%20Report-blue?logo=github)](https://github.com/marketplace/actions/runner-cost-report)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Know what GitHub Actions costs you, what the proposed self-hosted runner fee would add, and where to save.
One step in a workflow, no server, no sign-up. Your data never leaves the runner.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/report-dark.png">
  <img alt="HTML report for a fictional organization: monthly cost, self-hosted fee scenario, savings, daily spend chart and minutes by runner" src="docs/report-light.png">
</picture>

<sub>Sample report for a fictional organization. Generate it yourself with `npm run demo`.</sub>

## Why

GitHub announced a platform fee of $0.002 per minute for self-hosted runners in private repositories,
due in March 2026, and [postponed it](https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/)
a day later without a new date. Hosted runner prices dropped at the same time. Most teams cannot answer
three simple questions from the billing page:

- What do we pay for Actions, per repository, workflow and runner type?
- What would the self-hosted fee cost us, and would GitHub-hosted runners then be cheaper?
- Which changes to our workflows would save the most?

Runner Cost Report answers all three from your real workflow runs.

## Quick start

```yaml
# .github/workflows/cost-report.yml
name: Cost report
on:
  schedule:
    - cron: '0 6 * * 1'   # every Monday
  workflow_dispatch:

permissions:
  actions: read
  contents: read

jobs:
  report:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: spidero/runner-cost-report@v1
        with:
          plan: team
```

Run it once from the Actions tab. The report appears in the job summary, and the full HTML report,
JSON and CSV are attached to the run as an artifact.

## What you get

**Real billing math.** Every job is rounded up to the next whole minute and priced by its runner type,
the way GitHub bills it. Standard runners in public repositories are free, larger runners are not, and
your plan's included minutes are applied with the OS multipliers.

**The self-hosted fee scenario.** Private self-hosted minutes at $0.002 (or any rate you set), per runner
group, per month and per year, with a second figure for the case where unused plan minutes also cover
self-hosted jobs. Add `self-hosted-monthly-cost` and the report compares your machines plus the fee
with the same minutes on GitHub-hosted runners.

**Savings with a fix attached.** Each finding has a monthly figure in dollars, the affected workflows
and the YAML change:

| Check | What it looks for |
|---|---|
| Superseded runs | Pull request and branch runs that keep going after a newer push, without `cancel-in-progress` |
| Job timeouts | Jobs without `timeout-minutes` that ran far past their usual duration |
| macOS and Windows | Jobs on expensive platforms with no platform-specific steps |
| arm64 runners | Linux x64 minutes that would cost about 17% less on arm64 |
| ubuntu-slim | Short jobs without containers that fit the 1-core runner |
| Re-runs | Failed attempts paid for before a manual re-run |
| Idle schedules | Scheduled workflows in repositories without pushes in the period |
| Dependency cache | `setup-node`, `setup-python` and `setup-java` without caching |

<img alt="Savings opportunities section of the report" src="docs/findings.png">

**Every format you need.** Job summary, a self-contained HTML report for people who do not open
GitHub (light and dark, prints to PDF), JSON and a per-job CSV for spreadsheets and BI tools,
an SVG badge, and an optional tracking issue that is updated in place.

## Scan a whole organization

The default token only sees the current repository. For an organization, create a
[GitHub App](https://docs.github.com/en/apps/creating-github-apps) or a fine-grained token with
read access to **Actions**, **Contents** and **Metadata** on the repositories you want to include.

```yaml
    steps:
      - uses: actions/create-github-app-token@v2
        id: app
        with:
          app-id: ${{ vars.COST_REPORT_APP_ID }}
          private-key: ${{ secrets.COST_REPORT_APP_KEY }}
          owner: ${{ github.repository_owner }}
      - uses: spidero/runner-cost-report@v1
        with:
          github-token: ${{ steps.app.outputs.token }}
          organization: ${{ github.repository_owner }}
          exclude-repositories: sandbox-*, archive-*
          plan: enterprise
          self-hosted-monthly-cost: 1800
          issue: true
```

With `issue: true` the job also needs `issues: write`.

## Inputs

| Input | Default | Description |
|---|---|---|
| `github-token` | `github.token` | Token used to read workflow runs |
| `repositories` | current repository | Repositories to scan, `owner/name`, comma or newline separated |
| `organization` | | Scan every repository of an organization or user |
| `exclude-repositories` | | Names or patterns to skip, for example `docs-*` |
| `include-archived` | `false` | Include archived repositories |
| `include-forks` | `false` | Include forks |
| `days` | `30` | Days to analyze, 1 to 90. Monthly figures are scaled to 30 days |
| `plan` | `none` | `none`, `free`, `pro`, `team` or `enterprise`, for included minutes |
| `included-minutes` | | Override the included minutes per month |
| `self-hosted-fee` | `0.002` | Per-minute fee used by the scenario |
| `self-hosted-monthly-cost` | | Monthly cost of your runner machines in USD |
| `runner-map` | | `label: type` lines for custom `runs-on` labels, see below |
| `max-runs` | `3000` | Stop after this many runs to protect the API rate limit |
| `job-summary` | `true` | Write the report to the job summary |
| `artifact-name` | `runner-cost-report` | Artifact with all report files; empty to skip |
| `artifact-retention-days` | | Days to keep the artifact |
| `output-dir` | `$RUNNER_TEMP/runner-cost-report` | Where the files are written |
| `issue` | `false` | Create or update a tracking issue |
| `issue-title` | `Runner Cost Report` | Title of the tracking issue |
| `issue-repository` | current repository | Repository for the tracking issue |
| `budget` | | Monthly budget in USD; exceeding it adds a warning |
| `fail-on-budget` | `false` | Fail the step instead of warning |

## Outputs

`monthly-cost`, `monthly-net-cost`, `monthly-fee`, `annual-fee`, `monthly-savings`, `monthly-minutes`,
`self-hosted-minutes`, `findings`, `report-dir`, `html-file`, `json-file`, `csv-file`, `badge-file`,
`artifact-url`, `issue-url`.

```yaml
      - uses: spidero/runner-cost-report@v1
        id: cost
      - if: fromJSON(steps.cost.outputs.monthly-fee) > 100
        run: echo "::notice::The self-hosted fee would cost ${{ steps.cost.outputs.annual-fee }} USD a year"
```

## Runner types

Standard GitHub-hosted labels (`ubuntu-latest`, `ubuntu-24.04-arm`, `ubuntu-slim`, `windows-2025`,
`windows-11-arm`, `macos-15`, `macos-*-large`, `macos-*-xlarge`) are recognized automatically.
Self-hosted runners are recognized by the `self-hosted` label or a runner that is not GitHub-hosted.
Larger runners have custom labels; their size is inferred from names such as `linux-16-core`, and
`runner-map` makes it exact:

```yaml
        with:
          runner-map: |
            build-xl: linux_32
            win-big: windows_16
            gpu: linux_4_gpu
            on-prem: self-hosted
```

Types: `linux_1`, `linux_2`, `linux_2_arm`, `windows_2`, `windows_2_arm`, `macos`,
`linux_4` to `linux_96`, `windows_4` to `windows_96`, `linux_4_arm` to `linux_64_arm`,
`windows_4_arm` to `windows_64_arm`, `macos_l`, `macos_xl`, `linux_4_gpu`, `windows_4_gpu`.
Rates are in [src/rates.ts](src/rates.ts) with the date they were last checked against
[GitHub's pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing).

## Accuracy and limits

- Prices are list prices. Discounts, enterprise agreements and budgets set in GitHub are not visible to the API.
- Durations come from job start and end times as reported by the API, so totals can differ slightly from the invoice. Storage and artifacts are not included.
- The self-hosted fee is a scenario. GitHub has not set a date or final terms.
- Optimization checks read workflow files from the default branch. Findings marked medium confidence need a quick review before you change `runs-on`.
- The action reads at most the last 90 days of runs.

## Privacy and permissions

The action reads workflow runs, jobs and workflow files with the token you give it, writes files on the
runner and, if enabled, updates one issue. It makes no other network requests: the HTML report embeds
its fonts and has no external resources.

## Run it locally

```bash
npm ci && npm run build
node dist/cli.cjs --repo owner/name --plan team     # token from GITHUB_TOKEN or the gh CLI
node dist/cli.cjs --org my-org --days 14
node dist/cli.cjs --demo                            # sample data
```

## Support

Runner Cost Report is free and open source. If it helped you cut your CI bill or prepare for the
self-hosted runner fee, you can support its development:

- [GitHub Sponsors](https://github.com/sponsors/spidero)
- [PayPal](https://paypal.me/spidero)

Support is a voluntary donation and does not buy features or priority. Bug reports and ideas are just
as welcome in [issues](https://github.com/spidero/runner-cost-report/issues).

## License

[MIT](LICENSE). The HTML report embeds Source Serif 4, IBM Plex Sans and IBM Plex Mono under the
SIL Open Font License 1.1.
