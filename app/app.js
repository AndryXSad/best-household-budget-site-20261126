// HomeLedger app: state, router and actions. The site is a single page with hash
// routes; state lives in localStorage, seeded from data.js on first visit.
// No network calls anywhere — everything runs from the files in app/.

import {
  HOUSEHOLD,
  CATEGORIES,
  MONTHLY_BUDGETS,
  PLANNED_SAVINGS,
  SEED_TRANSACTIONS,
  SEED_GOALS,
  UPCOMING_BILLS,
  MONTHLY_HISTORY,
} from './data.js';
import {
  dashboardPage,
  transactionsPage,
  budgetsPage,
  goalsPage,
  reportsPage,
  notFoundPage,
} from './views.js';

const STORAGE_KEY = 'homeledger-v1';
const main = document.getElementById('main');
const navLinks = [...document.querySelectorAll('.site-nav a')];

let filter = { cat: '', q: '' };

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...MONTHLY_BUDGETS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object' || !Array.isArray(parsed.goals)) {
      return seedState();
    }
    return parsed;
  } catch {
    return seedState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page still works for this visit.
  }
}

/** The live model the views read: totals are always computed from transactions. */
function buildModel() {
  const spentByCat = new Map(CATEGORIES.map((c) => [c.id, 0]));
  let incomeTotal = 0;
  let spentTotal = 0;
  for (const t of state.transactions) {
    if (t.amount >= 0) {
      incomeTotal += t.amount;
    } else {
      spentTotal += -t.amount;
      if (spentByCat.has(t.cat)) spentByCat.set(t.cat, spentByCat.get(t.cat) + -t.amount);
    }
  }
  const categories = CATEGORIES.map((c) => ({
    ...c,
    spent: spentByCat.get(c.id) ?? 0,
    budget: state.budgets[c.id] ?? 0,
  }));
  const sorted = [...state.transactions].sort((a, b) =>
    a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date),
  );
  return {
    household: HOUSEHOLD,
    categories,
    transactions: sorted,
    goals: state.goals,
    bills: UPCOMING_BILLS,
    history: MONTHLY_HISTORY,
    incomeTotal,
    spentTotal,
    savedPlanned: PLANNED_SAVINGS,
    leftToBudget: incomeTotal - spentTotal - PLANNED_SAVINGS,
    totalBudget: categories.reduce((s, c) => s + c.budget, 0),
    colorOf(cat) {
      if (cat === 'income') return '#1e6b47';
      return categories.find((c) => c.id === cat)?.color ?? '#6b7c93';
    },
    recentTransactions(n) {
      return sorted.slice(0, n);
    },
    filteredTransactions(f) {
      const q = f.q.trim().toLowerCase();
      return sorted.filter((t) => {
        if (f.cat && t.cat !== f.cat) return false;
        if (q && !`${t.desc} ${t.date}`.toLowerCase().includes(q)) return false;
        return true;
      });
    },
    filteredSpent(f) {
      return this.filteredTransactions(f).reduce((s, t) => s + (t.amount < 0 ? -t.amount : 0), 0);
    },
  };
}

const TITLES = {
  '': 'HomeLedger — Household Budget Planner',
  transactions: 'Transactions | HomeLedger',
  budgets: 'Budgets | HomeLedger',
  goals: 'Savings Goals | HomeLedger',
  reports: 'Reports | HomeLedger',
};

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [name] = hash.split('?');
  return name;
}

function render() {
  const name = route();
  const model = buildModel();
  let html;
  if (name === '') html = dashboardPage(model);
  else if (name === 'transactions') html = transactionsPage(model, filter);
  else if (name === 'budgets') html = budgetsPage(model);
  else if (name === 'goals') html = goalsPage(model);
  else if (name === 'reports') html = reportsPage(model);
  else html = notFoundPage();
  main.innerHTML = html;
  document.title = TITLES[name] ?? 'HomeLedger — Household Budget Planner';
  for (const link of navLinks) {
    if (link.dataset.route === name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function nextId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

main.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'add-form') {
    const data = new FormData(form);
    const amount = Math.abs(Number(data.get('amount')));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const kind = data.get('kind') === 'in' ? 1 : -1;
    state.transactions.push({
      id: nextId('u'),
      date: String(data.get('date') || '2026-11-26'),
      desc: String(data.get('desc') || '').trim().slice(0, 80) || 'Untitled',
      cat: String(data.get('cat') || 'misc'),
      amount: kind * amount,
    });
    saveState();
    render();
  } else if (form.id === 'filter-form') {
    const data = new FormData(form);
    filter = { cat: String(data.get('cat') || ''), q: String(data.get('q') || '') };
    render();
  } else if (form.classList.contains('budget-edit')) {
    const data = new FormData(form);
    const value = Number(data.get('budget'));
    if (Number.isFinite(value) && value >= 0) {
      state.budgets[form.dataset.budget] = value;
      saveState();
      render();
    }
  } else if (form.classList.contains('goal-add')) {
    const data = new FormData(form);
    const value = Number(data.get('amount'));
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (goal && Number.isFinite(value) && value > 0) {
      goal.saved = Math.round((goal.saved + value) * 100) / 100;
      saveState();
      render();
    }
  } else if (form.id === 'goal-form') {
    const data = new FormData(form);
    const target = Number(data.get('target'));
    const saved = Number(data.get('saved') || 0);
    const name = String(data.get('name') || '').trim().slice(0, 60);
    if (!name || !Number.isFinite(target) || target <= 0) return;
    state.goals.push({
      id: nextId('g'),
      name,
      saved: Number.isFinite(saved) && saved > 0 ? saved : 0,
      target,
      note: 'A new goal — add savings whenever you can.',
    });
    saveState();
    render();
  }
});

main.addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  state.transactions = state.transactions.filter((t) => t.id !== button.dataset.delete);
  saveState();
  render();
});

document.getElementById('reset-data').addEventListener('click', () => {
  state = seedState();
  filter = { cat: '', q: '' };
  saveState();
  render();
});

window.addEventListener('hashchange', render);
render();
