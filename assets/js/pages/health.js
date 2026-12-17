// Youssef Ghazy · 19001369
const monthInput = document.querySelector("#selected-month");
const positionMessage = document.querySelector("#health-status");

function updateHealth() {
  const month = monthInput.value;
  const data = readRecords();
  const table = document.querySelector("#health-table");
  table.textContent = "";
  document.querySelector("#health-count").textContent = "";
  const invalid = !validMonth(month) || data.unreadable;
  document.querySelector("#health-metrics").hidden = Boolean(invalid);
  document.querySelector("#health-chart").hidden = Boolean(invalid);
  if (invalid) {
    showMessage(positionMessage, "Choose a valid month with accessible records.", "warning");
    return;
  }

  const sales = forMonth(data.revenues, month);
  const expenses = forMonth(data.expenses, month);
  const transactions = sales.concat(expenses).sort(newestFirst);
  const income = sum(sales);
  const costs = sum(expenses);
  const profit = (cents(income) - cents(costs)) / 100;

  document.querySelector("#income").textContent = money(income);
  document.querySelector("#costs").textContent = money(costs);
  document.querySelector("#profit").textContent = money(profit);
  document.querySelector("#profit").classList.toggle("danger", profit < 0);
  document.querySelector("#records").textContent = transactions.length;
  document.querySelector("#health-count").textContent = transactions.length + " records";
  for (const label of document.querySelectorAll(".period")) {
    label.textContent = monthLabel(month);
  }
  showHistory(month, data.revenues, data.expenses);

  if (transactions.length === 0) {
    showMessage(positionMessage, "No records for this month. Insufficient data to assess financial health.", "info");
    emptyRow(table, "No records for this month.");
  } else if (profit < 0) {
    showMessage(positionMessage, "Loss warning: expenses exceed revenue by " + money(-profit) + ".", "error");
  } else if (profit === 0) {
    showMessage(positionMessage, "Break-even month: revenue covers expenses, with no operating surplus.", "success");
  } else {
    showMessage(positionMessage, "Profitable this month. Revenue exceeds expenses by " + money(profit) + ".", "success");
  }

  for (const item of transactions.slice(0, 8)) {
    const sale = Boolean(item.source);
    const row = addRow(table, [
      dateLabel(item.date), sale ? item.source : item.category,
      sale ? (item.reference || "Sale") : item.description,
      (sale ? "" : "−") + money(item.amount)
    ]);
    row.cells[3].className = sale ? "positive" : "danger";
  }
}

monthInput.addEventListener("change", updateHealth);
updateHealth();
