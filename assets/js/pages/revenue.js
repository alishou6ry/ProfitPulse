// Mohamed Adel · 19002015
const monthFilter = document.querySelector("#revenue-month");
const sourceFilter = document.querySelector("#revenue-source");
const revenueForm = document.querySelector("#revenue-form");

function updateLedger() {
  const sales = readRecords().revenues;
  const source = sourceFilter.value;
  const matching = sales.filter(sale => !source || sale.source === source);
  const filtered = forMonth(matching, monthFilter.value).sort(newestFirst);
  document.querySelector("#revenue-total").textContent = money(sum(filtered));
  document.querySelector("#revenue-subtitle").textContent = filtered.length + " matching sales records";
  showHistory(monthFilter.value || START_MONTH, matching);

  const table = document.querySelector("#revenue-rows");
  table.textContent = "";
  for (const sale of filtered) {
    const row = addRow(table, [
      dateLabel(sale.date), sale.source, sale.reference || "—", money(sale.amount)
    ]);
    row.cells[3].className = "positive";
  }
  if (!filtered.length) emptyRow(table, "No matching revenue records.");
}

monthFilter.addEventListener("change", updateLedger);
sourceFilter.addEventListener("change", updateLedger);
document.querySelector("#clear-filters").addEventListener("click", function () {
  monthFilter.value = "";
  sourceFilter.value = "";
  updateLedger();
});

revenueForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const message = document.querySelector("#revenue-error");
  message.textContent = "";
  try {
    const date = document.querySelector("#rev-date").value;
    const source = document.querySelector("#rev-source").value;
    if (!date || !validMonth(date.slice(0, -3))) throw new Error("Enter a valid date.");
    if (!source) throw new Error("Choose a revenue source.");
    const amount = readAmount("#rev-amount");
    const data = readRecords();
    if (data.unreadable) return;
    data.revenues.push({
      id: "sale-" + Date.now(),
      date: date,
      source: source,
      reference: document.querySelector("#rev-ref").value.trim(),
      amount: amount,
      notes: document.querySelector("#rev-notes").value.trim()
    });
    if (!saveData(APP_KEY, data)) return;
    monthFilter.value = date.slice(0, 7);
    sourceFilter.value = "";
    document.querySelector("#rev-amount").value = "";
    document.querySelector("#rev-ref").value = "";
    document.querySelector("#rev-notes").value = "";
    message.className = "form-success";
    message.textContent = "Revenue saved successfully.";
    updateLedger();
  } catch (error) {
    message.className = "form-error";
    message.textContent = error.message;
  }
});

updateLedger();
