# Contributing

```bash
npm ci
npm run all          # typecheck, tests, build
npm run demo         # sample report in ./demo
node dist/cli.cjs --repo owner/name   # real data, uses GITHUB_TOKEN or the gh CLI
```

- Source is in `src/`, the bundled action in `dist/`. Rebuild and commit `dist/` with every change; CI checks it.
- Runner rates live in `src/rates.ts`. When GitHub changes prices, update the table and `RATES_CHECKED`.
- A new optimization check goes in `src/rules.ts` with a test in `test/` and, if possible, a case in the demo data.
- Keep reports free of anything that could identify private repositories beyond what the user already sees.
