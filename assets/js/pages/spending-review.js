// Fady Samuel · 19001977
const spendMonth = document.querySelector("#spend-month");
const spendType = document.querySelector("#spend-type");

function summarize(items) {
  const categories = [];
  for (const item of items) {
    let group = categories.find(category => category.name === item.category);
    if (!group) {
      group = { name: item.category, count: 0, total: 0 };
      categories.push(group);
    }
    group.count++;
    group.total += cents(item.amount);
  }
  return categories.sort((a, b) => b.total - a.total);
}

function showCategories(categories) {
  const table = document.querySelector("#category-rows");
  const bars = document.querySelector("#category-bars");
  table.textContent = "";
  bars.textContent = "";
  document.querySelector("#no-categories").hidden = categories.length > 0;
  if (!categories.length) emptyRow(table, "No expense records for this month.");
  for (const category of categories) {
    const amount = money(category.total / 100);
    addRow(table, [category.name, category.count, amount]);
    const bar = document.querySelector("#category-bar").content.cloneNode(true);
    bar.querySelector("span").textContent = category.name;
    bar.querySelector("strong").textContent = amount;
    bar.querySelector(".horizontal-fill").style.width = category.total / categories[0].total * 100 + "%";
    bars.appendChild(bar);
  }
}

function deleteExpense(id) {
  if (!confirm("Delete this expense? This action cannot be undone.")) return;
  const data = readRecords();
  if (data.unreadable) return;
  data.expenses = data.expenses.filter(item => item.id !== id);
  if (saveData(APP_KEY, data)) updateSpending();
}

function updateSpending() {
  const items = forMonth(readRecords().expenses, spendMonth.value);
  const categories = summarize(items);
  document.querySelector("#total-spend").textContent = money(sum(items));
  document.querySelector("#fixed-spend").textContent = money(sum(items.filter(item => item.type === "Fixed")));
  document.querySelector("#variable-spend").textContent = money(sum(items.filter(item => item.type === "Variable")));
  document.querySelector("#category-count").textContent = categories.length;
  for (const note of document.querySelectorAll(".metric-note")) {
    note.textContent = spendMonth.value || "All months";
  }
  showCategories(categories);

  // Cost type narrows the detail list. The cards always compare the whole month.
  const filtered = items.filter(item => !spendType.value || item.type === spendType.value);
  const table = document.querySelector("#spend-rows");
  table.textContent = "";
  if (!filtered.length) emptyRow(table, "No matching expense records.");
  for (const item of filtered.sort(newestFirst)) {
    const row = addRow(table, [
      dateLabel(item.date), item.description, item.category, item.type, money(item.amount)
    ]);
    const action = document.querySelector("#delete-action").content.cloneNode(true);
    action.querySelector("button").addEventListener("click", function () {
      deleteExpense(item.id);
    });
    row.insertCell().appendChild(action);
  }
}

spendMonth.addEventListener("change", updateSpending);
spendType.addEventListener("change", updateSpending);
updateSpending();
