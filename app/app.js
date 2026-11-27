// HearthLedger app — one file, one job: hold the household's working state,
// route between the five pages, and wire every control to do what it says.
// State lives in this browser's local storage when it can, and in memory
// when it cannot; the seed data in data.js is only the starting point.

import { CATEGORIES, TRANSACTIONS, GOALS, MONTHLY_HISTORY } from './data.js';
import {
  renderDashboard,
  renderTransactions,
  renderBudgets,
  renderGoals,
  renderReports,
} from './views.js';

const STORAGE_KEY = 'hearthledger-november-2026';
const PAGES = {
  dashboard: { render: renderDashboard, nav: 'dashboard' },
  transactions: { render: renderTransactions, nav: 'transactions' },
  budgets: { render: renderBudgets, nav: 'budgets' },
  goals: { render: renderGoals, nav: 'goals' },
  reports: { render: renderReports, nav: 'reports' },
};

function seedState() {
  return {
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
    history: MONTHLY_HISTORY.map((m) => ({ ...m })),
    filter: 'all',
    flash: '',
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const saved = JSON.parse(raw);
    const state = seedState();
    if (Array.isArray(saved.categories)) state.categories = saved.categories;
    if (Array.isArray(saved.transactions)) state.transactions = saved.transactions;
    if (Array.isArray(saved.goals)) state.goals = saved.goals;
    return state;
  } catch {
    return seedState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      categories: state.categories,
      transactions: state.transactions,
      goals: state.goals,
    }));
  } catch {
    // Storage full or blocked: the site keeps working in memory instead.
  }
}

const state = loadState();
const view = document.getElementById('view');

function currentPage() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return PAGES[hash] ? hash : 'dashboard';
}

function render() {
  const page = currentPage();
  view.innerHTML = PAGES[page].render(state);
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === page);
  });
  const flash = state.flash;
  state.flash = '';
  if (flash) saveState(state);
  window.scrollTo(0, 0);
}

function moneyOf(text) {
  const n = Number.parseFloat(String(text).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/** Add a transaction and fold its amount into its category's spent total. */
function addTransaction(date, description, categoryId, amount) {
  state.transactions.unshift({ date, description, category: categoryId, amount });
  const cat = state.categories.find((c) => c.id === categoryId);
  if (cat && amount < 0) cat.spent = Math.round((cat.spent - amount) * 100) / 100;
  state.flash = `Added “${description}” for ${amount < 0 ? '-' : ''}$${Math.abs(amount).toFixed(2)} — the totals have updated.`;
  saveState(state);
  render();
}

view.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'add-form') {
    const amount = moneyOf(document.getElementById('f-amount').value);
    const description = document.getElementById('f-desc').value.trim();
    const date = document.getElementById('f-date').value.trim() || '26 Nov';
    const categoryId = document.getElementById('f-cat').value;
    if (amount === null || amount === 0 || !description) return;
    addTransaction(date, description, categoryId, amount);
  } else if (form.id === 'goal-form') {
    const name = document.getElementById('g-name').value.trim();
    const saved = moneyOf(document.getElementById('g-saved').value) || 0;
    const target = moneyOf(document.getElementById('g-target').value);
    if (!name || target === null || target <= 0) return;
    state.goals.push({
      id: `goal-${Date.now()}`,
      name,
      saved: Math.max(0, saved),
      target,
      note: 'Added by the household, November 2026.',
    });
    state.flash = `Goal “${name}” added — ${target <= saved ? 'already reached!' : `$${(target - saved).toFixed(2)} to go.`}`;
    saveState(state);
    render();
  } else if (form.classList.contains('budget-form')) {
    const categoryId = form.dataset.category;
    const cat = state.categories.find((c) => c.id === categoryId);
    const limit = moneyOf(form.querySelector('input').value);
    if (!cat || limit === null || limit < 0) return;
    cat.budget = limit;
    state.flash = `${cat.name} limit set to $${limit.toFixed(2)}.`;
    saveState(state);
    render();
  }
});

view.addEventListener('change', (event) => {
  if (event.target.id === 'filter') {
    state.filter = event.target.value;
    render();
  }
});

view.addEventListener('click', (event) => {
  const button = event.target.closest('[data-contribute]');
  if (!button) return;
  const goal = state.goals.find((g) => g.id === button.dataset.contribute);
  if (!goal) return;
  goal.saved = Math.round((goal.saved + 50) * 100) / 100;
  state.flash = `Added $50 to “${goal.name}” — now $${goal.saved.toFixed(2)} of $${goal.target.toFixed(2)}.`;
  saveState(state);
  render();
});

window.addEventListener('hashchange', render);
render();
