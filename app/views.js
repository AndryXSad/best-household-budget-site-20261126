// Page renderers for HomeLedger. Each function takes the live model (see app.js)
// and returns an HTML string for <main>. Nothing here touches the network or the
// DOM directly; app.js wires the buttons and forms after render.

import { money, moneyWhole, moneySigned, shortDate, percent, escapeHtml } from './format.js';
import { donutChart, barsChart } from './charts.js';

function categoryLabel(model, id) {
  if (id === 'income') return 'Income';
  const found = model.categories.find((c) => c.id === id);
  return found ? found.label : id;
}

function transactionRows(model, list) {
  return list
    .map(
      (t) => `<tr>
        <td>${shortDate(t.date)}</td>
        <td>${escapeHtml(t.desc)}</td>
        <td><span class="cat-chip" style="--chip:${model.colorOf(t.cat)}">${escapeHtml(categoryLabel(model, t.cat))}</span></td>
        <td class="amount ${t.amount < 0 ? 'out' : 'in'}">${moneySigned(t.amount)}</td>
        <td><button type="button" class="delete-button" data-delete="${t.id}" aria-label="Delete ${escapeHtml(t.desc)}">Delete</button></td>
      </tr>`,
    )
    .join('');
}

function budgetBar(spent, budget) {
  const ratio = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const over = spent > budget;
  return `<div class="bar-track" role="img" aria-label="${percent(ratio)} of budget used">
    <div class="bar-fill ${over ? 'over' : ''}" style="width:${(ratio * 100).toFixed(1)}%"></div>
  </div>`;
}

/** Dashboard: month at a glance, donut, budget snapshot, bills, recent activity. */
export function dashboardPage(model) {
  const top = [...model.categories].sort((a, b) => b.spent - a.spent).slice(0, 5);
  const donut = donutChart(
    model.categories.map((c) => ({ label: c.label, value: c.spent, color: c.color })),
    model.spentTotal,
  );
  const bills = model.bills
    .map(
      (b) => `<li><span>${shortDate(b.date)} — ${escapeHtml(b.desc)}</span><strong>${money(b.amount)}</strong></li>`,
    )
    .join('');
  const recent = transactionRows(model, model.recentTransactions(5));
  const budgetRows = top
    .map(
      (c) => `<li class="budget-mini">
        <span class="budget-mini-label">${escapeHtml(c.label)}</span>
        ${budgetBar(c.spent, c.budget)}
        <span class="budget-mini-figures">${moneyWhole(c.spent)} of ${moneyWhole(c.budget)}</span>
      </li>`,
    )
    .join('');
  return `<h1>November at a glance</h1>
  <p class="lede">Income, spending and savings for ${escapeHtml(model.household.name)} — every figure comes from the transactions below.</p>
  <section class="stat-grid" aria-label="Month summary">
    <article class="stat-card"><h2>Income</h2><p class="stat-value">${money(model.incomeTotal)}</p><p class="stat-note">Salary + freelance</p></article>
    <article class="stat-card"><h2>Spent</h2><p class="stat-value">${money(model.spentTotal)}</p><p class="stat-note">Across ${model.categories.length} categories</p></article>
    <article class="stat-card"><h2>Saved</h2><p class="stat-value">${money(model.savedPlanned)}</p><p class="stat-note">${percent(model.savedPlanned / model.incomeTotal)} of income, as planned</p></article>
    <article class="stat-card highlight"><h2>Left to budget</h2><p class="stat-value">${money(model.leftToBudget)}</p><p class="stat-note">Still unassigned for November</p></article>
  </section>
  <div class="two-col">
    <section class="card" aria-labelledby="where-heading">
      <h2 id="where-heading">Where the money went</h2>
      ${donut}
    </section>
    <section class="card" aria-labelledby="budgets-heading">
      <h2 id="budgets-heading">Biggest budgets</h2>
      <ul class="budget-list">${budgetRows}</ul>
      <p><a class="button-link" href="#/budgets">See all budgets →</a></p>
    </section>
  </div>
  <div class="two-col">
    <section class="card" aria-labelledby="bills-heading">
      <h2 id="bills-heading">Upcoming bills</h2>
      <ul class="bill-list">${bills}</ul>
    </section>
    <section class="card" aria-labelledby="recent-heading">
      <h2 id="recent-heading">Recent transactions</h2>
      <table class="txn-table compact">
        <thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead>
        <tbody>${model.recentTransactions(5).map((t) => `<tr><td>${shortDate(t.date)}</td><td>${escapeHtml(t.desc)}</td><td class="amount ${t.amount < 0 ? 'out' : 'in'}">${moneySigned(t.amount)}</td></tr>`).join('')}</tbody>
      </table>
      <p><a class="button-link" href="#/transactions">See all ${model.transactions.length} transactions →</a></p>
    </section>
  </div>`;
}

/** Transactions: filter, search, add form, full table with delete. */
export function transactionsPage(model, filter) {
  const cats = model.categories;
  const options = ['<option value="">All categories</option>']
    .concat(cats.map((c) => `<option value="${c.id}" ${filter.cat === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`))
    .join('');
  const list = model.filteredTransactions(filter);
  const shown = list.length;
  const total = model.transactions.length;
  return `<h1>Transactions</h1>
  <p class="lede">Every dollar in and out in November 2026. Add one, or delete a row — the dashboard, budgets and reports update at once.</p>
  <form id="filter-form" class="filter-row" action="#/transactions" method="get">
    <label>Category
      <select name="cat" id="filter-cat">${options}</select>
    </label>
    <label>Search
      <input type="search" name="q" id="filter-q" value="${escapeHtml(filter.q)}" placeholder="e.g. GreenMart">
    </label>
    <button type="submit" class="button">Filter</button>
    <a class="button-link" href="#/transactions">Clear</a>
  </form>
  <p class="count-line" role="status">Showing ${shown} of ${total} transactions · ${money(model.filteredSpent(filter))} spent in this view</p>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-form" class="add-form">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Description <input type="text" name="desc" maxlength="80" placeholder="e.g. GreenMart weekly shop" required></label>
      <label>Category
        <select name="cat">
          ${cats.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}
          <option value="income">Income</option>
        </select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type
        <select name="kind">
          <option value="out">Spending</option>
          <option value="in">Income</option>
        </select>
      </label>
      <button type="submit" class="button">Add transaction</button>
    </form>
  </section>
  <table class="txn-table">
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th><span class="visually-hidden">Actions</span></th></tr></thead>
    <tbody>${transactionRows(model, list)}</tbody>
  </table>
  ${shown === 0 ? '<p class="empty-note">No transactions match this filter. <a href="#/transactions">Clear the filter</a> to see them all.</p>' : ''}`;
}

/** Budgets: every category with progress, remaining, and an inline editor. */
export function budgetsPage(model) {
  const rows = model.categories
    .map((c) => {
      const remaining = c.budget - c.spent;
      const state = remaining < 0 ? `<strong class="over-text">Over by ${money(-remaining)}</strong>` : `${money(remaining)} left`;
      return `<article class="budget-card">
        <div class="budget-head">
          <h2><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}</h2>
          <p class="budget-figures">${money(c.spent)} of ${money(c.budget)}</p>
        </div>
        ${budgetBar(c.spent, c.budget)}
        <p class="budget-state">${percent(c.budget > 0 ? c.spent / c.budget : 0)} used · ${state}</p>
        <form class="budget-edit" data-budget="${c.id}">
          <label>Monthly budget ($)
            <input type="number" name="budget" min="0" step="1" value="${c.budget}" required>
          </label>
          <button type="submit" class="button small">Save budget</button>
        </form>
      </article>`;
    })
    .join('');
  return `<h1>Monthly budgets</h1>
  <p class="lede">Budgeted ${money(model.totalBudget)} for November, spent ${money(model.spentTotal)} so far — ${money(model.totalBudget - model.spentTotal)} of the plan is still unspent. Change any budget and the bars move.</p>
  <section class="budget-grid">${rows}</section>
  <p class="tip">Tip: housing takes ${percent(model.categories.find((c) => c.id === 'housing').spent / model.spentTotal)} of November spending — the one number that moves the month most.</p>`;
}

/** Goals: savings goals with progress, add-savings forms, create-goal form. */
export function goalsPage(model) {
  const totalSaved = model.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = model.goals.reduce((s, g) => s + g.target, 0);
  const cards = model.goals
    .map((g) => {
      const ratio = g.target > 0 ? Math.min(g.saved / g.target, 1) : 0;
      const done = g.saved >= g.target;
      return `<article class="goal-card">
        <h2>${escapeHtml(g.name)}</h2>
        <p class="goal-note">${escapeHtml(g.note)}</p>
        <div class="bar-track" role="img" aria-label="${percent(ratio)} of goal saved">
          <div class="bar-fill" style="width:${(ratio * 100).toFixed(1)}%"></div>
        </div>
        <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${percent(ratio)}</p>
        ${done ? '<p class="goal-done">Goal reached — nicely done.</p>' : `<p class="goal-remaining">${money(g.target - g.saved)} to go</p>`}
        <form class="goal-add" data-goal="${g.id}">
          <label>Add savings ($)
            <input type="number" name="amount" min="1" step="1" value="50" required>
          </label>
          <button type="submit" class="button small">Add to goal</button>
        </form>
      </article>`;
    })
    .join('');
  return `<h1>Savings goals</h1>
  <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals — ${percent(totalTarget > 0 ? totalSaved / totalTarget : 0)} of the way there. Add savings to any goal, or start a new one.</p>
  <section class="goal-grid">${cards}</section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="add-form">
      <label>Goal name <input type="text" name="name" maxlength="60" placeholder="e.g. New sofa" required></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
      <button type="submit" class="button">Create goal</button>
    </form>
  </section>`;
}

/** Reports: 6-month chart, category table, computed insights. */
export function reportsPage(model) {
  const biggest = [...model.categories].sort((a, b) => b.spent - a.spent)[0];
  const kept = model.incomeTotal - model.spentTotal;
  const dining = model.categories.find((c) => c.id === 'dining');
  const rows = [...model.categories]
    .sort((a, b) => b.spent - a.spent)
    .map(
      (c) => `<tr>
        <td><span class="dot" style="background:${c.color}"></span> ${escapeHtml(c.label)}</td>
        <td class="amount">${money(c.spent)}</td>
        <td>${percent(model.spentTotal > 0 ? c.spent / model.spentTotal : 0)}</td>
        <td>${money(c.budget)}</td>
        <td class="${c.spent > c.budget ? 'over-text' : ''}">${c.spent > c.budget ? 'Over by ' + money(c.spent - c.budget) : money(c.budget - c.spent) + ' left'}</td>
      </tr>`,
    )
    .join('');
  return `<h1>Reports</h1>
  <p class="lede">Six months of income against spending, and where November's money went — all computed from your transactions.</p>
  <section class="card" aria-labelledby="trend-heading">
    <h2 id="trend-heading">Income vs spending — June to November 2026</h2>
    ${barsChart(model.history.map((h) => ({ label: h.month, income: h.income, spent: h.spent })))}
  </section>
  <section class="card" aria-labelledby="insights-heading">
    <h2 id="insights-heading">What the numbers say</h2>
    <ul class="insights">
      <li><strong>${escapeHtml(biggest.label)}</strong> is the biggest cost: ${money(biggest.spent)}, ${percent(biggest.spent / model.spentTotal)} of November spending.</li>
      <li>November keeps <strong>${money(kept)}</strong> of its ${money(model.incomeTotal)} income — ${percent(kept / model.incomeTotal)} unspent, including the ${money(model.savedPlanned)} planned saving.</li>
      <li>Dining out is at ${money(dining.spent)} of its ${money(dining.budget)} budget — ${percent(dining.spent / dining.budget)} used, with ${money(dining.budget - dining.spent)} still to spend.</li>
    </ul>
  </section>
  <section class="card" aria-labelledby="breakdown-heading">
    <h2 id="breakdown-heading">November breakdown by category</h2>
    <table class="txn-table">
      <thead><tr><th>Category</th><th>Spent</th><th>Share</th><th>Budget</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th>Total</th><th class="amount">${money(model.spentTotal)}</th><th>100%</th><th>${money(model.totalBudget)}</th><th></th></tr></tfoot>
    </table>
  </section>`;
}

/** Simple 404 for unknown hash routes. */
export function notFoundPage() {
  return `<h1>Page not found</h1>
  <p class="lede">That section does not exist. Try one of the sections above.</p>
  <p><a class="button-link" href="#/">Back to the dashboard →</a></p>`;
}
