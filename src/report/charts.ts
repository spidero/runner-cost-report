// Inline SVG charts for the HTML report. Colors come from CSS custom properties
// (--s-standard, --s-larger, --s-fee) so light and dark themes are handled by the page.

import { escapeHtml, int, usd } from '../format.js';

export interface Series {
  key: string;
  label: string;
  color: string; // CSS var reference
  hatch?: boolean;
}

export interface Column {
  label: string; // x label (e.g. "Nov 3")
  tip: string; // tooltip HTML title
  values: number[]; // one per series, stacked bottom-up
}

function niceStep(max: number, ticks = 4): number {
  if (max <= 0) return 1;
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return step * mag;
}

const axisMoney = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 ? 1 : 0)}K` : `$${n % 1 ? n.toFixed(2) : n}`);

/** Path for a rect with only the top corners rounded. */
function topRounded(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

export function stackedColumns(columns: Column[], series: Series[], opts: { height?: number; labelEvery?: number } = {}): string {
  const W = 760;
  const H = opts.height ?? 240;
  const pad = { l: 52, r: 8, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const totals = columns.map((c) => c.values.reduce((s, v) => s + v, 0));
  const step = niceStep(Math.max(...totals, 0));
  const top = Math.max(step, Math.ceil(Math.max(...totals, 0) / step) * step);
  const slot = iw / Math.max(1, columns.length);
  const bw = Math.min(24, slot * 0.62);
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const every = opts.labelEvery ?? Math.ceil(columns.length / 6);

  const parts: string[] = [];
  parts.push(`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily cost by runner type" preserveAspectRatio="xMidYMid meet">`);
  parts.push('<defs>');
  for (const s of series.filter((x) => x.hatch)) {
    parts.push(
      `<pattern id="hatch-${s.key}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${s.color}" opacity="0.28"/><rect width="2.2" height="6" fill="${s.color}"/></pattern>`,
    );
  }
  parts.push('</defs>');
  for (let v = 0; v <= top + 1e-9; v += step) {
    const yy = y(v).toFixed(1);
    parts.push(`<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}"/>`);
    parts.push(`<text class="tick" x="${pad.l - 8}" y="${yy}" dy="0.32em" text-anchor="end">${axisMoney(Number(v.toFixed(2)))}</text>`);
  }
  columns.forEach((c, i) => {
    const cx = pad.l + slot * i + slot / 2;
    const x = cx - bw / 2;
    let base = 0;
    const visible = c.values.map((v, k) => ({ v, k })).filter((s) => s.v > 0);
    visible.forEach(({ v, k }, idx) => {
      const s = series[k]!;
      const y0 = y(base);
      const y1 = y(base + v);
      const gap = idx > 0 ? 2 : 0; // surface gap between stacked segments
      const h = Math.max(0, y0 - y1 - gap);
      const fill = s.hatch ? `url(#hatch-${s.key})` : s.color;
      if (h > 0) {
        parts.push(
          idx === visible.length - 1
            ? `<path d="${topRounded(x, y1, bw, h, 4)}" fill="${fill}"/>`
            : `<rect x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}"/>`,
        );
      }
      base += v;
    });
    const tipRows = series
      .map((s, k) => ({ s, v: c.values[k] ?? 0 }))
      .filter((r) => r.v > 0)
      .map((r) => `<span class="k" style="--c:${r.s.color}"></span>${escapeHtml(r.s.label)}<b>${usd(r.v)}</b>`)
      .join('<br>');
    const tip = `<strong>${escapeHtml(c.tip)}</strong>${tipRows || 'No paid usage'}`;
    parts.push(
      `<rect class="hit" x="${(pad.l + slot * i).toFixed(1)}" y="${pad.t}" width="${slot.toFixed(1)}" height="${ih}" data-tip="${escapeHtml(tip)}"/>`,
    );
    if (i % every === 0) {
      parts.push(`<text class="tick" x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle">${escapeHtml(c.label)}</text>`);
    }
  });
  parts.push(`<line class="axis" x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}"/>`);
  parts.push('</svg>');
  return parts.join('');
}

export interface HBar {
  label: string;
  value: number;
  color: string;
  valueLabel: string;
  tip: string;
}

/** Horizontal bars, one per row, as HTML so labels wrap and align with the text grid. */
export function horizontalBars(rows: HBar[]): string {
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  return `<div class="hbars">${rows
    .map(
      (r) =>
        `<div class="hbar" data-tip="${escapeHtml(r.tip)}"><span class="hbar-label">${escapeHtml(r.label)}</span>` +
        `<span class="hbar-track"><span class="hbar-fill" style="width:${Math.max(0.6, (r.value / max) * 100).toFixed(2)}%;background:${r.color}"></span></span>` +
        `<span class="hbar-value">${escapeHtml(r.valueLabel)}</span></div>`,
    )
    .join('')}</div>`;
}

/** Inline bar for table cells. */
export function inlineBar(share: number, color = 'var(--s-standard)'): string {
  return `<span class="ibar"><span style="width:${Math.max(0, Math.min(100, share * 100)).toFixed(1)}%;background:${color}"></span></span>`;
}

export const minutes = (n: number) => `${int(n)} min`;
