import { filterAndSortDeals } from './deal-scoring.js';
import {
  renderCompareTray,
  renderDealGrid,
  renderEvidenceModal,
  renderFilterControls,
  renderKpis,
} from './render.js';

const WATCHLIST_KEY = 'clearcart_bf2026_watchlist_v1';

const state = {
  query: '',
  category: 'All',
  store: 'All',
  verdict: 'All',
  minDiscount: 0,
  sort: 'score',
  watchlist: [],
  trayOpen: false,
  modalDealId: null,
};

let allDeals = [];
let allCategories = [];
let allStores = [];

const dom = {
  kpiBar: document.getElementById('kpi-bar'),
  searchInput: document.getElementById('search-input'),
  storeSelect: document.getElementById('store-select'),
  sortSelect: document.getElementById('sort-select'),
  discountSlider: document.getElementById('discount-slider'),
  minDiscountLabel: document.getElementById('min-discount-label'),
  categoryPills: document.getElementById('category-pills'),
  verdictPills: document.getElementById('verdict-pills'),
  resultsSummary: document.getElementById('results-summary'),
  resetBtn: document.getElementById('reset-filters-btn'),
  dealGrid: document.getElementById('deal-grid'),
  watchlistBadge: document.getElementById('watchlist-badge'),
  compareOpenBtn: document.getElementById('compare-open-btn'),
  compareTray: document.getElementById('compare-tray'),
  compareTitle: document.getElementById('compare-title'),
  compareTableWrap: document.getElementById('compare-table-wrap'),
  compareClearBtn: document.getElementById('compare-clear-btn'),
  compareCloseBtn: document.getElementById('compare-close-btn'),
  modal: document.getElementById('evidence-modal'),
  modalCloseBtn: document.getElementById('modal-close-btn'),
  modalBadge: document.getElementById('modal-verdict-badge'),
  modalTitle: document.getElementById('modal-title'),
  modalSpecs: document.getElementById('modal-specs'),
  modalBody: document.getElementById('modal-body'),
};

function loadWatchlist() {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function saveWatchlist() {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(state.watchlist));
  } catch {
    // Ignore storage quota or sandbox restrictions.
  }
}

function syncControls() {
  const hasFilters = state.query !== ''
    || state.category !== 'All'
    || state.store !== 'All'
    || state.verdict !== 'All'
    || state.minDiscount > 0;
  dom.resetBtn.hidden = !hasFilters;
  dom.searchInput.value = state.query;
  dom.sortSelect.value = state.sort;
  dom.discountSlider.value = String(state.minDiscount);
  dom.minDiscountLabel.textContent = `${state.minDiscount}%`;
  dom.watchlistBadge.textContent = String(state.watchlist.length);
}

function updateView() {
  const visible = filterAndSortDeals(allDeals, state);
  renderKpis(dom.kpiBar, allDeals, state.watchlist);
  renderFilterControls({
    categories: allCategories,
    stores: allStores,
    state,
    categoryEl: dom.categoryPills,
    verdictEl: dom.verdictPills,
    storeEl: dom.storeSelect,
  });
  syncControls();
  dom.resultsSummary.textContent = `Showing ${visible.length} of ${allDeals.length} verified Black Friday & Cyber Monday 2026 deals`;
  renderDealGrid(dom.dealGrid, visible, state.watchlist);

  dom.compareTray.hidden = !state.trayOpen;
  if (state.trayOpen) {
    renderCompareTray(dom.compareTray, dom.compareTableWrap, dom.compareTitle, allDeals, state.watchlist);
  }

  if (state.modalDealId) {
    const found = allDeals.find((d) => d.id === state.modalDealId);
    if (found) {
      renderEvidenceModal(found, {
        badgeEl: dom.modalBadge,
        titleEl: dom.modalTitle,
        specsEl: dom.modalSpecs,
        bodyEl: dom.modalBody,
      });
      dom.modal.hidden = false;
    } else {
      dom.modal.hidden = true;
    }
  } else {
    dom.modal.hidden = true;
  }
}

function toggleWatch(dealId) {
  if (state.watchlist.includes(dealId)) {
    state.watchlist = state.watchlist.filter((id) => id !== dealId);
  } else {
    state.watchlist = [...state.watchlist, dealId];
    state.trayOpen = true;
  }
  saveWatchlist();
  updateView();
}

function bindEvents() {
  dom.searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    updateView();
  });

  dom.storeSelect.addEventListener('change', (e) => {
    state.store = e.target.value;
    updateView();
  });

  dom.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    updateView();
  });

  dom.discountSlider.addEventListener('input', (e) => {
    state.minDiscount = Number(e.target.value) || 0;
    updateView();
  });

  dom.categoryPills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    updateView();
  });

  dom.verdictPills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-verdict]');
    if (!btn) return;
    state.verdict = btn.dataset.verdict;
    updateView();
  });

  dom.resetBtn.addEventListener('click', () => {
    state.query = '';
    state.category = 'All';
    state.store = 'All';
    state.verdict = 'All';
    state.minDiscount = 0;
    state.sort = 'score';
    updateView();
  });

  dom.dealGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'evidence') {
      state.modalDealId = id;
      updateView();
    } else if (action === 'watch') {
      toggleWatch(id);
    }
  });

  dom.compareOpenBtn.addEventListener('click', () => {
    state.trayOpen = !state.trayOpen;
    updateView();
  });

  dom.compareCloseBtn.addEventListener('click', () => {
    state.trayOpen = false;
    updateView();
  });

  dom.compareClearBtn.addEventListener('click', () => {
    state.watchlist = [];
    saveWatchlist();
    updateView();
  });

  dom.compareTableWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-remove-watch]');
    if (!btn) return;
    toggleWatch(btn.dataset.removeWatch);
  });

  dom.modalCloseBtn.addEventListener('click', () => {
    state.modalDealId = null;
    updateView();
  });

  dom.modal.addEventListener('click', (e) => {
    if (e.target === dom.modal) {
      state.modalDealId = null;
      updateView();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modalDealId) {
      state.modalDealId = null;
      updateView();
    }
  });
}

async function init() {
  window.__radarReady = false;
  const dataMod = await import('./deals-data.js');
  allDeals = dataMod.DEALS;
  allCategories = dataMod.CATEGORIES;
  allStores = [...new Set(allDeals.map((d) => d.store))].sort();
  state.watchlist = loadWatchlist();
  bindEvents();
  updateView();
  window.__radarReady = true;
}

init();
