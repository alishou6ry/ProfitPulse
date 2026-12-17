// Shared overview for the November demo workspace
const records = readRecords();
const forecast = readForecast();
const sales = forMonth(records.revenues, START_MONTH);
const expenses = forMonth(records.expenses, START_MONTH);
const profit = sum(sales) - sum(expenses);
const movement = document.querySelector("#movement");

document.querySelector("#available-cash").textContent = forecast ? money(forecast.starting) : "Unavailable";
movement.textContent = (profit < 0 ? "− " : "+ ") + money(Math.abs(profit));
movement.className = profit < 0 ? "danger" : "positive";

const activity = document.querySelector("#recent-activity");
const latest = sales.concat(expenses).sort(newestFirst).slice(0, 6);
for (const item of latest) {
  const sale = Boolean(item.source);
  const row = addRow(activity, [
    dateLabel(item.date),
    sale ? item.source + " sales" : item.description,
    sale ? "Revenue" : "Expense",
    (sale ? "+ " : "− ") + money(item.amount)
  ]);
  row.cells[3].className = sale ? "positive" : "danger";
}
if (!latest.length) emptyRow(activity, "No recent activity.");
