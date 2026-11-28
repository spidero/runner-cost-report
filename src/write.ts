// Write every report format to a directory.

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderBadge, renderCsv, renderJson } from './report/exports.js';
import { renderHtml } from './report/html.js';
import { renderMarkdown } from './report/markdown.js';
import type { Report } from './report/model.js';

export interface WrittenFiles {
  dir: string;
  html: string;
  markdown: string;
  json: string;
  csv: string;
  badge: string;
}

export async function writeReport(r: Report, dir: string): Promise<WrittenFiles> {
  await mkdir(dir, { recursive: true });
  const files: WrittenFiles = {
    dir,
    html: join(dir, 'report.html'),
    markdown: join(dir, 'report.md'),
    json: join(dir, 'report.json'),
    csv: join(dir, 'jobs.csv'),
    badge: join(dir, 'badge.svg'),
  };
  await Promise.all([
    writeFile(files.html, renderHtml(r)),
    writeFile(files.markdown, renderMarkdown(r)),
    writeFile(files.json, renderJson(r)),
    writeFile(files.csv, renderCsv(r)),
    writeFile(files.badge, renderBadge(r)),
  ]);
  return files;
}
