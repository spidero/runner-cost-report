import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    {
      name: 'woff2-base64',
      enforce: 'pre',
      load(id) {
        if (id.endsWith('.woff2')) return `export default ${JSON.stringify(readFileSync(id).toString('base64'))};`;
        return null;
      },
    },
  ],
  test: { include: ['test/**/*.test.ts'] },
});
