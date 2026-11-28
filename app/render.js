import { categoryIconSvg, sparklineSvg } from './charts.js';
import { computeSavings, formatMoney, summarizeDataset, VERDICT_META } from './deal-scoring.js';

export function escHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderKpis(container, allDeals, watchlist) {
  const stats = summarizeDataset(allDeals, watchlist.length);
  container.innerHTML = `
    <div class="kpi-card"><dt>Verified Deals</dt><dd>${stats.total}</dd></div>
    <div class="kpi-card kpi-atl"><dt>All-Time Lows</dt><dd>${stats.allTimeLows}</dd></div>
    <div class="kpi-card kpi-warn"><dt>Routine / Inflated</dt><dd>${stats.warnings}</dd></div>
    <div class="kpi-card"><dt>Watchlist</dt><dd>${stats.watchlistCount}</dd></div>
  `;
}

export function renderFilterControls({ categories, stores, state, categoryEl, verdictEl, storeEl }) {
  categoryEl.innerHTML = categories.map((cat) => {
    const active = state.category === cat ? ' is-active' : '';
    return `<button type="button" class="filter-pill${active}" data-category="${escHtml(cat)}">${escHtml(cat)}</button>`;
  }).join('');

  const verdictButtons = [
    { key: 'All', label: 'All Verdicts', cls: '' },
    { key: 'ALL-TIME LOW', label: 'All-Time Low', cls: 'pill-atl' },
    { key: 'STRONG DEAL', label: 'Strong Deal', cls: 'pill-strong' },
    { key: 'WARNINGS', label: 'Routine / Inflated Alerts', cls: 'pill-warn' },
  ];
  verdictEl.innerHTML = verdictButtons.map((btn) => {
    const active = state.verdict === btn.key ? ' is-active' : '';
    return `<button type="button" class="filter-pill ${btn.cls}${active}" data-verdict="${escHtml(btn.key)}">${escHtml(btn.label)}</button>`;
  }).join('');

  if (storeEl.options.length === 0) {
    storeEl.innerHTML = ['All', ...stores].map((s) => `<option value="${escHtml(s)}">${escHtml(s === 'All' ? 'All Stores' : s)}</option>`).join('');
  }
  storeEl.value = state.store;
}

export function renderDealGrid(container, deals, watchlist) {
  if (deals.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <strong>No deals match the current filters.</strong>
        <p>Clear your search query or lower the minimum discount threshold to view all verified listings.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = deals.map((deal) => {
    const meta = VERDICT_META[deal.verdict] || VERDICT_META['STRONG DEAL'];
    const { dollarOff, pctOff } = computeSavings(deal);
    const saved = watchlist.includes(deal.id);
    const altHtml = deal.alternatives.length > 0
      ? `<div class="alt-stores">${deal.alternatives.map((alt) =>
          `<span class="alt-chip">Also ${escHtml(alt.store)}: ${formatMoney(alt.price)}</span>`
        ).join('')}</div>`
      : '';

    return `
      <article class="deal-card${meta.warn ? ' is-warn' : ''}" data-deal-id="${escHtml(deal.id)}">
        <div>
          <div class="card-top">
            <span class="verdict-badge ${meta.cls}">${escHtml(meta.label)}</span>
            <span class="score-pill">Score ${deal.score}/100</span>
          </div>
          <div class="card-cat-row">
            ${categoryIconSvg(deal.category)}
            <span>${escHtml(deal.category)}</span>
            <span>·</span>
            <strong>${escHtml(deal.store)}</strong>
          </div>
          <h2 class="card-title">${escHtml(deal.title)}</h2>
          <p class="card-specs">${escHtml(deal.specs)}</p>
        </div>

        <div>
          <div class="price-spark-row">
            <div class="price-block">
              <div class="price-now">${formatMoney(deal.salePrice)}</div>
              <div class="price-meta">
                <span class="price-was">${formatMoney(deal.usualPrice)}</span>
                <span class="price-save">-${pctOff}% (${formatMoney(dollarOff)})</span>
              </div>
            </div>
            <div class="spark-wrap">
              ${sparklineSvg(deal)}
              <span class="spark-caption">90d low ${formatMoney(deal.low90d)}</span>
            </div>
          </div>

          <p class="evidence-preview">${escHtml(deal.evidence)}</p>
          ${altHtml}

          <div class="meta-foot">
            <span>Checked ${escHtml(deal.checkedAt.replace('T', ' ').replace('Z', ' UTC'))}</span>
            <a href="${escHtml(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer">Source: ${escHtml(deal.sourceName)}</a>
          </div>

          <div class="card-actions">
            <a class="btn-store" href="${escHtml(deal.storeUrl)}" target="_blank" rel="noopener noreferrer">
              View at ${escHtml(deal.store)} ↗
            </a>
            <button type="button" class="btn-secondary" data-action="evidence" data-id="${escHtml(deal.id)}">Evidence</button>
            <button type="button" class="btn-watch${saved ? ' is-saved' : ''}" data-action="watch" data-id="${escHtml(deal.id)}">
              ${saved ? 'Saved ✓' : '+ Compare'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

export function renderEvidenceModal(deal, { badgeEl, titleEl, specsEl, bodyEl }) {
  const meta = VERDICT_META[deal.verdict] || VERDICT_META['STRONG DEAL'];
  const { dollarOff, pctOff } = computeSavings(deal);
  badgeEl.className = `verdict-badge ${meta.cls}`;
  badgeEl.textContent = `${meta.label} · Score ${deal.score}/100`;
  titleEl.textContent = deal.title;
  specsEl.textContent = `${deal.category} · ${deal.specs}`;

  const altRows = deal.alternatives.length > 0
    ? deal.alternatives.map((a) => `<li><strong>${escHtml(a.store)}:</strong> ${formatMoney(a.price)} — <a href="${escHtml(a.url)}" target="_blank" rel="noopener noreferrer">Open store listing ↗</a></li>`).join('')
    : '<li>No matching lower or identical offer observed across checked retailers.</li>';

  bodyEl.innerHTML = `
    <div class="audit-stats">
      <div class="audit-stat"><span>Sale Price (${escHtml(deal.store)})</span><strong>${formatMoney(deal.salePrice)}</strong></div>
      <div class="audit-stat"><span>Usual / List</span><strong>${formatMoney(deal.usualPrice)}</strong></div>
      <div class="audit-stat"><span>Verified Savings</span><strong>-${pctOff}% (${formatMoney(dollarOff)})</strong></div>
      <div class="audit-stat"><span>90-Day Low</span><strong>${formatMoney(deal.low90d)}</strong></div>
    </div>

    <div class="chart-panel">
      <div class="chart-panel-head">
        <span>90-Day Price Trajectory vs. Typical Street Baseline</span>
        <span>${escHtml(meta.summary)}</span>
      </div>
      ${sparklineSvg(deal, { width: 620, height: 86, detailed: true })}
    </div>

    <div class="audit-block">
      <h3>Price-History Audit &amp; Verdict Reasoning</h3>
      <p>${escHtml(deal.evidence)}</p>
      <ul class="audit-meta-list">
        <li><strong>Shopper Action Note:</strong> ${escHtml(deal.actionNote)}</li>
        <li><strong>Verification Timestamp:</strong> ${escHtml(deal.checkedAt)}</li>
        <li><strong>Editorial Source Cited:</strong> <a href="${escHtml(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escHtml(deal.sourceName)} verification report ↗</a></li>
        <li><strong>Retailer Store Link:</strong> <a href="${escHtml(deal.storeUrl)}" target="_blank" rel="noopener noreferrer">${escHtml(deal.store)} product page ↗</a></li>
      </ul>
    </div>

    <div class="audit-block">
      <h3>Cross-Store Price Check</h3>
      <ul class="audit-meta-list">
        <li><strong>${escHtml(deal.store)} (Primary):</strong> ${formatMoney(deal.salePrice)}</li>
        ${altRows}
      </ul>
    </div>
  `;
}

export function renderCompareTray(trayEl, wrapEl, titleEl, deals, watchlist) {
  const savedDeals = watchlist
    .map((id) => deals.find((d) => d.id === id))
    .filter(Boolean);

  if (savedDeals.length === 0) {
    wrapEl.innerHTML = '<p class="results-summary">Save 2 or more deals using "+ Compare" to compare prices, 90-day lows, and verdict scores side by side.</p>';
    titleEl.textContent = 'Saved Deals Comparison (0)';
    return;
  }

  titleEl.textContent = `Saved Deals Comparison (${savedDeals.length})`;
  wrapEl.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Store</th>
          <th>Sale</th>
          <th>Usual</th>
          <th>Savings</th>
          <th>90d Low</th>
          <th>Verdict</th>
          <th>Score</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${savedDeals.map((d) => {
          const { dollarOff, pctOff } = computeSavings(d);
          const meta = VERDICT_META[d.verdict] || VERDICT_META['STRONG DEAL'];
          return `
            <tr>
              <td><strong>${escHtml(d.title)}</strong></td>
              <td>${escHtml(d.store)}</td>
              <td><strong>${formatMoney(d.salePrice)}</strong></td>
              <td>${formatMoney(d.usualPrice)}</td>
              <td>-${pctOff}% (${formatMoney(dollarOff)})</td>
              <td>${formatMoney(d.low90d)}</td>
              <td><span class="verdict-badge ${meta.cls}">${escHtml(meta.label)}</span></td>
              <td>${d.score}/100</td>
              <td>
                <a href="${escHtml(d.storeUrl)}" target="_blank" rel="noopener noreferrer">Open ↗</a>
                ·
                <button type="button" class="text-btn" data-remove-watch="${escHtml(d.id)}">Remove</button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}
