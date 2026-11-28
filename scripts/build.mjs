// Bundle the action and the local CLI into single self-contained files.
import { build } from 'esbuild';

const common = {
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  minify: false,
  legalComments: 'none',
  logLevel: 'info',
  loader: { '.woff2': 'base64' },
  // Some dependencies reference import.meta.url; map it to a CJS equivalent.
  define: { 'import.meta.url': 'importMetaUrl' },
  banner: { js: "const importMetaUrl = require('url').pathToFileURL(__filename).href;" },
};

await build({ ...common, minify: true, entryPoints: ['src/main.ts'], outfile: 'dist/index.cjs' });
await build({ ...common, entryPoints: ['src/cli.ts'], outfile: 'dist/cli.cjs' });
