# Security policy

Report vulnerabilities privately through
[GitHub security advisories](https://github.com/spidero/runner-cost-report/security/advisories/new).
Please do not open a public issue. You will get an answer within a week.

The action only reads workflow runs, jobs and workflow files through the GitHub API with the token
you give it. It writes files on the runner and, if enabled, one issue. It sends nothing anywhere else.
