// Each chart has six month groups already in its HTML.
function updateChart(months, primary, secondary, labels) {
  const minimumHeight = document.querySelector("#cash-chart, #scenario-chart") ? 3 : 2;
  const groups = document.querySelectorAll(".bar-group");
  let highest = 1;
  for (let i = 0; i < 6; i++) {
    highest = Math.max(highest, Math.abs(primary[i]));
    if (secondary) highest = Math.max(highest, Math.abs(secondary[i]));
  }

  for (let i = 0; i < 6; i++) {
    const date = new Date(months[i] + "-01T12:00:00");
    groups[i].querySelector("span").textContent = date.toLocaleDateString("en-GB", { month: "short" });
    const bars = groups[i].querySelectorAll(".bar");
    for (let j = 0; j < bars.length; j++) {
      const amount = j === 0 ? primary[i] : secondary[i];
      const height = Math.abs(amount) / highest * 100;
      bars[j].style.height = Math.max(minimumHeight, height) + "%";
      bars[j].title = labels[j] + " · " + monthLabel(months[i]) + " · " + money(amount);
      bars[j].classList.toggle("bar-negative", amount < 0);
    }
  }
}

function showHistory(endMonth, sales, expenses) {
  const months = [];
  const income = [];
  const costs = [];
  for (let i = -5; i <= 0; i++) {
    const month = monthOffset(endMonth, i);
    months.push(month);
    income.push(sum(forMonth(sales, month)));
    if (expenses) costs.push(sum(forMonth(expenses, month)));
  }
  updateChart(months, income, expenses ? costs : null, ["Revenue", "Expenses"]);
}

// Carry each closing balance forward. Work in piastres to avoid rounding drift.
function cashProjection(plan) {
  const rows = [];
  let balance = cents(plan.starting);
  for (let i = 0; i < 6; i++) {
    const opening = balance;
    balance = opening + cents(plan.inflow) - cents(plan.outflow);
    if (!Number.isSafeInteger(balance)) throw new Error("Cash balance is too large.");
    rows.push({
      month: monthOffset(plan.startMonth, i),
      beginning: opening / 100,
      ending: balance / 100
    });
  }
  return rows;
}
