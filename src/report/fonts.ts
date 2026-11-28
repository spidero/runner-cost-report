// Fonts embedded in the HTML report (SIL Open Font License 1.1), latin subset.
// The build inlines the files as base64 so the report has no external requests.
import serif from '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2';
import sans from '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2';
import mono from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2';

const face = (family: string, data: string, weight: string) =>
  `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight};font-style:normal;font-display:swap}`;

export function fontFaces(): string {
  return [face('RCR Serif', serif, '200 900'), face('RCR Sans', sans, '100 700'), face('RCR Mono', mono, '400')].join('\n');
}
