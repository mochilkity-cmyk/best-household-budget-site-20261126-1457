// HearthLedger views — one file, one job: turn the household's state into
// the HTML of each page. Every page is a function of the same state, so a
// transaction added on one page changes the totals on every other page.

import { money, donutChart, barChart } from './charts.js';
import { HOUSEHOLD, INCOME_SOURCES, SAVINGS_MONTHLY, TIPS } from './data.js';

/** Escape text a person typed, so it can never break the page. */
export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The month's headline figures, derived from the working state. */
export function totals(state) {
  const income = INCOME_SOURCES.reduce((sum, s) => sum + s.amount, 0);
  const spent = state.categories.reduce((sum, c) => sum + c.spent, 0);
  const saved = SAVINGS_MONTHLY;
  return { income, spent, saved, left: income - spent - saved };
}

function categoryName(state, id) {
  if (id === 'income') return 'Income';
  if (id === 'savings') return 'Savings';
  const found = state.categories.find((c) => c.id === id);
  return found ? found.name : id;
}

function budgetBar(cat, named = true) {
  const pct = cat.budget === 0 ? 0 : Math.min(100, Math.round((cat.spent / cat.budget) * 100));
  const status = cat.spent > cat.budget ? 'over' : cat.spent / cat.budget >= 0.85 ? 'near' : '';
  const rowClass = (cat.spent > cat.budget ? 'bar-row over' : 'bar-row') + (named ? '' : ' noname');
  return `<div class="${rowClass}">
    ${named ? `<span class="cat">${esc(cat.name)}</span>` : ''}
    <span class="bar-track"><span class="bar-fill ${status}" style="width:${pct}%"></span></span>
    <span class="amt">${money(cat.spent)} / ${money(cat.budget)}</span>
  </div>`;
}

function transactionRows(state, list) {
  return list.map((t) => {
    const pill = t.amount > 0 ? 'pill income' : 'pill';
    return `<tr>
      <td>${esc(t.date)}</td>
      <td>${esc(t.description)}</td>
      <td><span class="${pill}">${esc(categoryName(state, t.category))}</span></td>
      <td class="num">${money(t.amount)}</td>
    </tr>`;
  }).join('');
}

function goalBlock(goal, withButton) {
  const pct = goal.target === 0 ? 0 : Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const remaining = Math.max(0, goal.target - goal.saved);
  return `<div class="goal">
    <div class="goal-head"><h3>${esc(goal.name)}</h3><span class="num">${money(goal.saved)} <span class="note">of ${money(goal.target)}</span></span></div>
    <div class="bar-track"><span class="bar-fill" style="width:${pct}%"></span></div>
    <div class="meta"><span>${pct}% saved — ${money(remaining)} to go</span>${withButton ? `<button class="small ghost" data-contribute="${goal.id}">Add $50</button>` : ''}</div>
    <p class="note" style="margin:8px 0 0">${esc(goal.note)}</p>
  </div>`;
}

/* ---------------- Dashboard ---------------- */

export function renderDashboard(state) {
  const t = totals(state);
  const planned = state.categories.reduce((sum, c) => sum + c.budget, 0);
  const recent = state.transactions.slice(0, 6);
  return `
  <h1>November 2026 — where the money stands</h1>
  <p class="lede">One month, one household, every dollar accounted for. ${esc(HOUSEHOLD.members)} brought in ${money(t.income)} this month; ${money(t.spent)} is spent and ${money(t.saved)} is already saved.</p>
  <div class="grid grid-3">
    <div class="card stat"><div class="label">Income in</div><div class="num">${money(t.income)}</div><div class="sub">Maya ${money(INCOME_SOURCES[0].amount)} &middot; Tom ${money(INCOME_SOURCES[1].amount)}</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="num">${money(t.spent)}</div><div class="sub">of ${money(planned)} planned spending</div></div>
    <div class="card stat good"><div class="label">Left to spend</div><div class="num">${money(t.left)}</div><div class="sub">${money(t.saved)} already moved to savings</div></div>
  </div>
  <div class="grid grid-main" style="margin-top:18px">
    <section class="card">
      <h2>Where it went <span class="hint">by category</span></h2>
      ${donutChart(state.categories)}
    </section>
    <section class="card">
      <h2>Budget check <span class="hint"><a href="#/budgets">edit budgets</a></span></h2>
      ${state.categories.map(budgetBar).join('')}
    </section>
  </div>
  <div class="grid grid-main" style="margin-top:18px">
    <section class="card">
      <h2>Savings goals <span class="hint"><a href="#/goals">all goals</a></span></h2>
      ${state.goals.map((g) => goalBlock(g, false)).join('')}
    </section>
    <section class="card">
      <h2>Recent spending <span class="hint"><a href="#/transactions">all transactions</a></span></h2>
      <table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((t2) => `<tr><td>${esc(t2.date)}</td><td>${esc(t2.description)}</td><td class="num">${money(t2.amount)}</td></tr>`).join('')}</tbody></table>
    </section>
  </div>`;
}

/* ---------------- Transactions ---------------- */

export function renderTransactions(state) {
  const options = state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const filter = state.filter || 'all';
  const shown = filter === 'all' ? state.transactions : state.transactions.filter((t) => t.category === filter);
  const filterOptions = `<option value="all">All categories</option>` + state.categories.map((c) =>
    `<option value="${c.id}"${filter === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')
    + `<option value="income"${filter === 'income' ? ' selected' : ''}>Income</option>`;
  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out in November 2026, newest first. Add one below and the dashboard, budgets and reports all update.</p>
  ${state.flash ? `<p class="success">${esc(state.flash)}</p>` : ''}
  <div class="grid grid-main">
    <section class="card">
      <h2>All transactions <span class="hint">${shown.length} shown</span></h2>
      <p><label for="filter">Show only</label>
      <select id="filter" style="max-width:260px">${filterOptions}</select></p>
      <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${transactionRows(state, shown)}</tbody></table>
    </section>
    <section class="card">
      <h2>Add a transaction</h2>
      <form id="add-form" class="inline-form">
        <div><label for="f-date">Date</label><input id="f-date" required maxlength="12" placeholder="e.g. 26 Nov" value="26 Nov"></div>
        <div><label for="f-amount">Amount ($)</label><input id="f-amount" type="number" step="0.01" required placeholder="e.g. -42.50 or 120"></div>
        <div class="full"><label for="f-desc">What was it?</label><input id="f-desc" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart"></div>
        <div class="full"><label for="f-cat">Category</label><select id="f-cat">${options}</select></div>
        <div class="full"><button type="submit">Add transaction</button>
        <p class="note">Use a negative amount for spending, a positive one for money in. The category total updates at once.</p></div>
      </form>
    </section>
  </div>`;
}

/* ---------------- Budgets ---------------- */

export function renderBudgets(state) {
  const t = totals(state);
  const planned = state.categories.reduce((sum, c) => sum + c.budget, 0) + SAVINGS_MONTHLY;
  return `
  <h1>Budgets for November</h1>
  <p class="lede">The plan for the month is ${money(planned)}: ${money(t.income)} coming in, ${money(state.categories.reduce((s, c) => s + c.budget, 0))} planned for spending and ${money(SAVINGS_MONTHLY)} straight to savings. Change a limit and the bar moves immediately.</p>
  ${state.flash ? `<p class="success">${esc(state.flash)}</p>` : ''}
  <div class="grid grid-main">
    <section class="card">
      <h2>Monthly limits</h2>
      ${state.categories.map((cat) => {
        const remaining = cat.budget - cat.spent;
        const status = remaining < 0
          ? `<span class="pill over">${money(-remaining)} over</span>`
          : remaining < cat.budget * 0.15
            ? `<span class="pill soon">${money(remaining)} left</span>`
            : `<span class="pill ok">${money(remaining)} left</span>`;
        return `<div class="goal">
          <div class="goal-head"><h3>${esc(cat.name)}</h3><span>${status}</span></div>
          ${budgetBar(cat, false)}
          <form class="budget-form" data-category="${cat.id}" style="display:flex;gap:8px;margin-top:10px;align-items:end">
            <div style="flex:1"><label for="limit-${cat.id}">Monthly limit ($)</label><input id="limit-${cat.id}" type="number" min="0" step="10" value="${cat.budget}"></div>
            <button type="submit" class="small">Save limit</button>
          </form>
        </div>`;
      }).join('')}
    </section>
    <section class="card">
      <h2>How the plan is built</h2>
      <p>The Alders set the month&rsquo;s limits together on the first Sunday of the month, from last month&rsquo;s real spending — never from a guess. Housing is fixed; groceries flex with the meal plan; fun money is capped so it never eats the savings transfer.</p>
      <table><thead><tr><th>Part of the plan</th><th class="num">Amount</th></tr></thead><tbody>
        <tr><td>Planned spending</td><td class="num">${money(state.categories.reduce((s, c) => s + c.budget, 0))}</td></tr>
        <tr><td>To savings</td><td class="num">${money(SAVINGS_MONTHLY)}</td></tr>
        <tr><td><strong>Total planned</strong></td><td class="num"><strong>${money(planned)}</strong></td></tr>
        <tr><td>Income</td><td class="num">${money(t.income)}</td></tr>
        <tr><td><strong>Unplanned cushion</strong></td><td class="num"><strong>${money(t.income - planned)}</strong></td></tr>
      </tbody></table>
      <p class="note">The ${money(t.income - planned)} cushion is not spare cash to spend — it is the buffer for the boiler, the car, or a slow month of driving work.</p>
    </section>
  </div>`;
}

/* ---------------- Savings goals ---------------- */

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals. Every goal has a reason and a date; tap &ldquo;Add $50&rdquo; to move money in and watch the bar move.</p>
  ${state.flash ? `<p class="success">${esc(state.flash)}</p>` : ''}
  <div class="grid grid-main">
    <section class="card">
      <h2>The goals</h2>
      ${state.goals.map((g) => goalBlock(g, true)).join('')}
    </section>
    <section class="card">
      <h2>Start a new goal</h2>
      <form id="goal-form" class="inline-form">
        <div class="full"><label for="g-name">What are you saving for?</label><input id="g-name" required maxlength="60" placeholder="e.g. Milo’s bike"></div>
        <div><label for="g-saved">Already saved ($)</label><input id="g-saved" type="number" min="0" step="10" value="0"></div>
        <div><label for="g-target">Target ($)</label><input id="g-target" type="number" min="1" step="10" required placeholder="e.g. 300"></div>
        <div class="full"><button type="submit" class="amber">Add goal</button></div>
      </form>
      <h2 style="margin-top:22px">How saving works here</h2>
      <p>The ${money(SAVINGS_MONTHLY)} monthly transfer lands on the 1st, before any spending. It is split by hand: $400 to the emergency fund, $250 to the holiday, $150 to the fridge. A goal is done when its bar hits 100% — then the money moves to the next goal on the list, not back into spending.</p>
    </section>
  </div>`;
}

/* ---------------- Reports ---------------- */

export function renderReports(state) {
  const history = state.history;
  const best = history.reduce((a, b) => (b.spent < a.spent ? b : a));
  const avg = Math.round(history.reduce((sum, m) => sum + m.spent, 0) / history.length);
  const november = history[history.length - 1];
  const dearest = history.reduce((a, b) => (b.spent > a.spent ? b : a));
  const sorted = [...state.categories].sort((a, b) => b.spent - a.spent);
  return `
  <h1>Reports — six months of spending</h1>
  <p class="lede">November is the cheapest month in half a year at ${money(november.spent)}, against a six-month average of ${money(avg)}. The chart counts only household spending — rent, food, transport and the rest — not the savings transfer.</p>
  <section class="card">
    <h2>Spending by month <span class="hint">Jun – Nov 2026</span></h2>
    ${barChart(history)}
    <p class="note">${esc(dearest.month)} was the dearest month (${money(dearest.spent)}): the summer holiday and a car repair landed together. September was the cheapest before November, helped by a no-spend week.</p>
  </section>
  <div class="grid grid-main" style="margin-top:18px">
    <section class="card">
      <h2>November by category <span class="hint">largest first</span></h2>
      <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Share</th></tr></thead><tbody>
      ${sorted.map((c) => `<tr><td>${esc(c.name)}</td><td class="num">${money(c.spent)}</td><td class="num">${money(c.budget)}</td><td class="num">${Math.round((c.spent / totals(state).spent) * 100)}%</td></tr>`).join('')}
      </tbody></table>
    </section>
    <section class="card">
      <h2>Three things the numbers say</h2>
      <ul class="tips">
        ${TIPS.map((tip) => `<li><strong>${esc(tip.title)}.</strong> ${esc(tip.body)}</li>`).join('')}
      </ul>
      <p class="note" style="margin-top:14px">Best month in the half-year: <strong>${esc(best.month)}</strong> at ${money(best.spent)}. Keeping November&rsquo;s pace into December would put another ${money(avg - november.spent)} toward the holiday goal.</p>
    </section>
  </div>`;
}
