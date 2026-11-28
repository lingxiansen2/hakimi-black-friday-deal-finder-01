const CATEGORY_PATHS = {
  'Laptops & PCs': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 19h20"/>',
  'Audio & Headphones': '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',
  'TVs & Monitors': '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 20h8M12 17v3"/>',
  'Gaming': '<rect x="3" y="7" width="18" height="11" rx="4"/><path d="M7.5 12.5h3M9 11v3"/><circle cx="15.5" cy="11.5" r="0.8"/><circle cx="17" cy="13.5" r="0.8"/>',
  'Smart Home & Kitchen': '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-6h6v6"/>',
  'Wearables & Accessories': '<rect x="7" y="6" width="10" height="12" rx="2.5"/><path d="M9 3h6M9 21h6"/>',
};

export function categoryIconSvg(category) {
  const shape = CATEGORY_PATHS[category] || '<circle cx="12" cy="12" r="8"/>';
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
}

export function sparklineSvg(deal, { width = 108, height = 38, detailed = false } = {}) {
  const pts = deal.history90d;
  const maxVal = Math.max(...pts, deal.usualPrice);
  const minVal = Math.min(...pts, deal.low90d);
  const span = Math.max(1, maxVal - minVal);
  const padX = detailed ? 26 : 5;
  const padY = detailed ? 14 : 5;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const coords = pts.map((val, idx) => {
    const x = padX + (idx / Math.max(1, pts.length - 1)) * plotW;
    const y = padY + (1 - (val - minVal) / span) * plotH;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), val };
  });

  const linePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const last = coords[coords.length - 1];
  const typicalY = Number((padY + (1 - (deal.typical90d - minVal) / span) * plotH).toFixed(1));
  const strokeColor = deal.verdict === 'INFLATED MSRP'
    ? '#BE123C'
    : deal.verdict === 'ROUTINE SALE'
      ? '#B45309'
      : deal.verdict === 'STRONG DEAL'
        ? '#1D4ED8'
        : '#0D7A5F';

  if (!detailed) {
    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="90-day price history sparkline">
      <line x1="${padX}" y1="${typicalY}" x2="${width - padX}" y2="${typicalY}" stroke="#CEC5AD" stroke-dasharray="2 2" stroke-width="1"/>
      <polyline fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${linePoints}"/>
      <circle cx="${last.x}" cy="${last.y}" r="3" fill="${strokeColor}"/>
    </svg>`;
  }

  const labels = ['90d', '75d', '60d', '45d', '30d', 'Pre-BF', 'Now'];
  const xLabels = coords.map((c, idx) =>
    `<text x="${c.x}" y="${height - 2}" text-anchor="middle" font-size="10" fill="#6A7482" font-family="ui-monospace, monospace">${labels[idx] || ''}</text>`
  ).join('');
  const dots = coords.map((c) =>
    `<circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="2"/>`
  ).join('');

  return `<svg width="100%" viewBox="0 0 ${width} ${height + 14}" role="img" aria-label="Detailed 90-day price chart">
    <line x1="${padX}" y1="${typicalY}" x2="${width - padX}" y2="${typicalY}" stroke="#9AA3B0" stroke-dasharray="4 4" stroke-width="1.2"/>
    <text x="${width - padX}" y="${Math.max(11, typicalY - 4)}" text-anchor="end" font-size="10" fill="#6A7482" font-family="ui-monospace, monospace">Typical 90d: $${deal.typical90d}</text>
    <polyline fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${linePoints}"/>
    ${dots}
    <circle cx="${last.x}" cy="${last.y}" r="4.8" fill="${strokeColor}"/>
    ${xLabels}
  </svg>`;
}
