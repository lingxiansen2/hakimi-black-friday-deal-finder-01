export const VERDICT_META = {
  'ALL-TIME LOW': {
    label: 'ALL-TIME LOW',
    cls: 'verdict-atl',
    warn: false,
    summary: 'Matches or beats the lowest verified 90-day / all-time price.',
  },
  'STRONG DEAL': {
    label: 'STRONG DEAL',
    cls: 'verdict-strong',
    warn: false,
    summary: 'Substantially below typical 90-day street pricing.',
  },
  'ROUTINE SALE': {
    label: 'ROUTINE SALE',
    cls: 'verdict-routine',
    warn: true,
    summary: 'Repeats frequently across Prime Day & seasonal promos; no urgency.',
  },
  'INFLATED MSRP': {
    label: 'INFLATED MSRP',
    cls: 'verdict-inflated',
    warn: true,
    summary: 'Discount anchored to an inflated list price or undercut elsewhere.',
  },
};

export function computeSavings(deal) {
  const dollarOff = Math.max(0, Number((deal.usualPrice - deal.salePrice).toFixed(2)));
  const pctOff = deal.usualPrice > 0
    ? Math.round(((deal.usualPrice - deal.salePrice) / deal.usualPrice) * 100)
    : 0;
  return { dollarOff, pctOff };
}

export function formatMoney(value) {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function filterAndSortDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  const filtered = deals.filter((deal) => {
    const { pctOff } = computeSavings(deal);
    if (state.category !== 'All' && deal.category !== state.category) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (state.verdict === 'WARNINGS') {
      if (deal.verdict !== 'ROUTINE SALE' && deal.verdict !== 'INFLATED MSRP') return false;
    } else if (state.verdict !== 'All' && deal.verdict !== state.verdict) {
      return false;
    }
    if (pctOff < state.minDiscount) return false;
    if (q) {
      const haystack = `${deal.title} ${deal.specs} ${deal.category} ${deal.store} ${deal.verdict} ${deal.sourceName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (state.verdict === 'WARNINGS') {
      const rankWarn = (v) => (v === 'INFLATED MSRP' ? 0 : 1);
      if (rankWarn(a.verdict) !== rankWarn(b.verdict)) {
        return rankWarn(a.verdict) - rankWarn(b.verdict);
      }
      return a.score - b.score;
    }
    if (state.sort === 'pct') {
      return computeSavings(b).pctOff - computeSavings(a).pctOff || b.score - a.score;
    }
    if (state.sort === 'dollars') {
      return computeSavings(b).dollarOff - computeSavings(a).dollarOff || b.score - a.score;
    }
    if (state.sort === 'price-asc') {
      return a.salePrice - b.salePrice || b.score - a.score;
    }
    return b.score - a.score || computeSavings(b).pctOff - computeSavings(a).pctOff;
  });

  return sorted;
}

export function summarizeDataset(deals, watchlistCount) {
  const allTimeLows = deals.filter((d) => d.verdict === 'ALL-TIME LOW').length;
  const warnings = deals.filter((d) => d.verdict === 'ROUTINE SALE' || d.verdict === 'INFLATED MSRP').length;
  return {
    total: deals.length,
    allTimeLows,
    warnings,
    watchlistCount,
  };
}
