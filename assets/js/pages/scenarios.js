// Selim Tamer · 19001522
const revenueChange = document.querySelector("#sc-revenue");
const costChange = document.querySelector("#sc-cost");
const warning = document.querySelector("#scenario-warning");
const scenarioMessage = document.querySelector("#scenario-alert");

function showBalance(selector, amount) {
  const output = document.querySelector(selector);
  output.textContent = money(amount);
  output.classList.toggle("danger", amount < 0);
  output.classList.toggle("positive", selector === "#difference" && amount > 0);
}

function signedPercent(value) {
  return (value >= 0 ? "+" : "") + value + "%";
}

function compareScenarios() {
  const plan = readForecast();
  const table = document.querySelector("#scenario-table");
  const errorBox = document.querySelector("#scenario-error");
  table.textContent = "";
  errorBox.textContent = "";
  warning.hidden = true;

  try {
    if (!plan) throw new Error("No valid base cash forecast found. Open Cash runway and calculate a forecast first.");
    if (!revenueChange.value || !costChange.value) throw new Error("Enter both scenario percentages.");
    if (!revenueChange.validity.valid || !costChange.validity.valid) {
      throw new Error("Scenario changes must stay within the allowed ranges.");
    }

    // Change only the monthly flows. Never overwrite the saved runway.
    const sales = revenueChange.valueAsNumber;
    const costs = costChange.valueAsNumber;
    const base = cashProjection(plan);
    const changed = cashProjection({
      starting: plan.starting,
      startMonth: plan.startMonth,
      inflow: plan.inflow * (1 + sales / 100),
      outflow: plan.outflow * (1 + costs / 100)
    });

    showBalance("#base-final", base[5].ending);
    showBalance("#adjusted-final", changed[5].ending);
    showBalance("#difference", changed[5].ending - base[5].ending);
    document.querySelector("#changes").textContent = "Revenue " + signedPercent(sales) + " · costs " + signedPercent(costs);
    updateChart(base.map(row => row.month), base.map(row => row.ending),
      changed.map(row => row.ending), ["Base", "Scenario"]);

    for (let i = 0; i < 6; i++) {
      const original = base[i].ending;
      const adjusted = changed[i].ending;
      const row = addRow(table, [monthLabel(base[i].month), money(original), money(adjusted), money(adjusted - original)]);
      if (original < 0) row.cells[1].className = "table-negative";
      if (adjusted < 0) row.cells[2].className = "table-negative";
      if (adjusted < original) row.cells[3].className = "table-negative";
    }

    const firstLoss = changed.find(row => row.ending < 0);
    if (firstLoss) {
      showMessage(scenarioMessage, "Warning: cash becomes negative in " + monthLabel(firstLoss.month) + " in this scenario.", "error");
    } else {
      showMessage(scenarioMessage, "Scenario balances remain nonnegative over the six-month forecast.", "success");
    }
  } catch (error) {
    warning.hidden = false;
    warning.textContent = plan ? "Invalid scenario. No results shown." : error.message;
    if (plan) errorBox.textContent = error.message;
  }
  document.querySelector("#scenario-metrics").hidden = !warning.hidden;
  document.querySelector("#scenario-chart").hidden = !warning.hidden;
  scenarioMessage.hidden = !warning.hidden;
}

document.querySelector("#scenario-form").addEventListener("submit", function (event) {
  event.preventDefault();
  compareScenarios();
});
document.querySelector("#scenario-reset").addEventListener("click", function () {
  revenueChange.value = "0";
  costChange.value = "0";
  compareScenarios();
});
compareScenarios();
