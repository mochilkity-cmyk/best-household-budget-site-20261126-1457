// HearthLedger charts — one file, one job: turn numbers into inline SVG.
// No chart library, no images: the donut and the bars are drawn from the
// household's own figures, so they always agree with the tables beside them.

/** Format a number as dollars, with cents only when they matter. */
export function money(n) {
  const abs = Math.abs(n);
  const body = abs >= 1000
    ? abs.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
    : abs.toFixed(2);
  return (n < 0 ? '-$' : '$') + body;
}

/**
 * A donut of spending by category. `items` are { name, spent, color }.
 * Returns an SVG string plus a legend list, sized for a card.
 */
export function donutChart(items, size = 190) {
  const total = items.reduce((sum, item) => sum + item.spent, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  let angle = -Math.PI / 2;
  let slices = '';
  for (const item of items) {
    const frac = total === 0 ? 0 : item.spent / total;
    const sweep = frac * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep);
    const y2 = cy + r * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    slices += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${item.color}"/>`;
    angle += sweep;
  }
  const pct = (n) => total === 0 ? '0%' : `${Math.round((n / total) * 100)}%`;
  const legend = items.map((item) =>
    `<li><span class="swatch" style="background:${item.color}"></span>${item.name} — ${money(item.spent)}<span class="pct">${pct(item.spent)}</span></li>`).join('');
  return `<div class="chart-wrap">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, ${money(total)} in total">
      ${slices}
      <circle cx="${cx}" cy="${cy}" r="${inner}" fill="#fffdf7"/>
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="13" fill="#5b6b62">Spent so far</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="21" font-weight="700" fill="#143527">${money(total)}</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

/**
 * A bar chart of monthly spending. `months` are { month, spent }.
 * Returns an SVG string, 100% wide, with a dashed line at the average.
 */
export function barChart(months) {
  const width = 640;
  const height = 260;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 16;
  const max = Math.max(...months.map((m) => m.spent)) * 1.08;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const slot = plotW / months.length;
  const barW = Math.min(64, slot * 0.58);
  const avg = months.reduce((sum, m) => sum + m.spent, 0) / months.length;
  const avgY = padTop + plotH - (avg / max) * plotH;
  let bars = '';
  months.forEach((m, i) => {
    const h = (m.spent / max) * plotH;
    const x = padLeft + i * slot + (slot - barW) / 2;
    const y = padTop + plotH - h;
    const current = i === months.length - 1;
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="4" fill="${current ? '#e8a33d' : '#2e6b52'}"/>`
      + `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="12" fill="#22302a">${money(m.spent)}</text>`
      + `<text x="${(x + barW / 2).toFixed(1)}" y="${(height - 10).toFixed(1)}" text-anchor="middle" font-size="13" fill="#5b6b62">${m.month}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly spending, June to November 2026">
    <line x1="${padLeft}" y1="${avgY.toFixed(1)}" x2="${width - 16}" y2="${avgY.toFixed(1)}" stroke="#b3402e" stroke-dasharray="5 4" stroke-width="1.5"/>
    <text x="${width - 18}" y="${(avgY - 6).toFixed(1)}" text-anchor="end" font-size="12" fill="#b3402e">6-month average ${money(Math.round(avg))}</text>
    ${bars}
  </svg>`;
}
