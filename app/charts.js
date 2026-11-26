// Hand-rolled SVG charts for HomeLedger: a donut of spending by category and a
// grouped bar chart of income vs spending. Pure functions returning SVG strings;
// no library, no network, no canvas.

import { moneyWhole } from './format.js';

/** Donut chart: slices = [{label, value, color}]. Centre shows the total. */
export function donutChart(slices, total, size = 230) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 14;
  const inner = radius * 0.62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const parts = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const len = Math.max(frac * circumference - 2, 0.5);
      const dash = `${len.toFixed(1)} ${(circumference - len).toFixed(1)}`;
      const dashOffset = (-offset * circumference).toFixed(1);
      offset += frac;
      return `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${s.color}" stroke-width="${radius - inner}" stroke-dasharray="${dash}" stroke-dashoffset="${dashOffset}" />`;
    })
    .join('');
  const legend = slices
    .filter((s) => s.value > 0)
    .map(
      (s) =>
        `<li><span class="dot" style="background:${s.color}"></span>${s.label}<strong>${moneyWhole(s.value)}</strong></li>`,
    )
    .join('');
  return `<div class="chart-wrap">
    <svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, total ${moneyWhole(total)}">
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#ece5d8" stroke-width="${radius - inner}" />
      ${parts}
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${moneyWhole(total)}</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-caption">spent in November</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

/**
 * Grouped bar chart: rows = [{label, income, spent}], one pair of bars each.
 * Bars are scaled to the largest value; values are printed on the bars.
 */
export function barsChart(rows, width = 640, height = 300) {
  const padLeft = 8;
  const padBottom = 30;
  const padTop = 26;
  const plotW = width - padLeft * 2;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent]), 1);
  const slot = plotW / rows.length;
  const barW = Math.min(34, (slot - 26) / 2);
  const gap = 4;
  const bars = rows
    .map((r, i) => {
      const x = padLeft + i * slot + (slot - (barW * 2 + gap)) / 2;
      const hIn = (r.income / max) * plotH;
      const hSp = (r.spent / max) * plotH;
      const yIn = padTop + (plotH - hIn);
      const ySp = padTop + (plotH - hSp);
      return `<g>
        <rect x="${x.toFixed(1)}" y="${yIn.toFixed(1)}" width="${barW}" height="${hIn.toFixed(1)}" rx="3" fill="#1e6b47"><title>${r.label} income ${moneyWhole(r.income)}</title></rect>
        <rect x="${(x + barW + gap).toFixed(1)}" y="${ySp.toFixed(1)}" width="${barW}" height="${hSp.toFixed(1)}" rx="3" fill="#c77d1a"><title>${r.label} spent ${moneyWhole(r.spent)}</title></rect>
        <text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" class="axis-label">${r.label}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${(yIn - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${moneyWhole(r.income)}</text>
        <text x="${(x + barW + gap + barW / 2).toFixed(1)}" y="${(ySp - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${moneyWhole(r.spent)}</text>
      </g>`;
    })
    .join('');
  return `<svg class="bars" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income versus spending, June to November 2026">
    <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padLeft}" y2="${padTop + plotH}" stroke="#d8d0bf" stroke-width="1" />
    ${bars}
  </svg>
  <p class="chart-key"><span class="dot" style="background:#1e6b47"></span>Income
  <span class="dot" style="background:#c77d1a"></span>Spent</p>`;
}
