// Youssef Omar · 19001258
const startingInput = document.querySelector("#cash-start");
const inflowInput = document.querySelector("#cash-in");
const outflowInput = document.querySelector("#cash-out");
const firstMonth = document.querySelector("#cash-month");
const cashMessage = document.querySelector("#cash-message");

function updateForecast() {
  const errorBox = document.querySelector("#cash-error");
  const table = document.querySelector("#cash-table");
  errorBox.textContent = "";
  table.textContent = "";
  try {
    const plan = {
      starting: readAmount("#cash-start"),
      inflow: readAmount("#cash-in"),
      outflow: readAmount("#cash-out"),
      startMonth: firstMonth.value
    };
    if (!validMonth(plan.startMonth)) throw new Error("Choose a valid first forecast month.");
    const rows = cashProjection(plan);
    saveData(FORECAST_KEY, plan);

    const burn = cents(plan.outflow) - cents(plan.inflow);
    let runway = "Sustainable";
    if (burn > 0) {
      runway = (cents(plan.starting) / burn).toFixed(1) + " months";
    }
    document.querySelector("#opening").textContent = money(plan.starting);
    document.querySelector("#inflow").textContent = money(plan.inflow);
    document.querySelector("#outflow").textContent = money(plan.outflow);
    document.querySelector("#runway").textContent = runway;
    updateChart(rows.map(row => row.month), rows.map(row => row.ending), null, ["Cash"]);

    for (const row of rows) {
      const line = addRow(table, [
        monthLabel(row.month), money(row.beginning), money(plan.inflow), money(plan.outflow), money(row.ending)
      ]);
      if (row.ending < 0) line.cells[4].className = "table-negative";
    }
    const firstLoss = rows.find(row => row.ending < 0);
    if (firstLoss) {
      showMessage(cashMessage, "Warning: projected cash first becomes negative in " + monthLabel(firstLoss.month) + ".", "error");
    } else {
      showMessage(cashMessage, "Projected month-six closing cash: " + money(rows[5].ending) +
        ". No negative month in this six-month window.", "success");
    }
  } catch (error) {
    errorBox.textContent = error.message;
    showMessage(cashMessage, "Invalid inputs. Forecast has not been recalculated.", "warning");
  }
  document.querySelector("#cash-metrics").hidden = errorBox.textContent !== "";
  document.querySelector("#cash-chart").hidden = errorBox.textContent !== "";
}

document.querySelector("#cash-form").addEventListener("submit", function (event) {
  event.preventDefault();
  updateForecast();
});

const saved = readForecast();
if (saved) {
  startingInput.value = saved.starting;
  inflowInput.value = saved.inflow;
  outflowInput.value = saved.outflow;
  firstMonth.value = saved.startMonth;
}
updateForecast();
