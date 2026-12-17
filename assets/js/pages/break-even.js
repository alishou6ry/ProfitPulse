// Youssef Lauaie · 19007964
function breakEven(fixed, price, variable) {
  const margin = cents(price) - cents(variable);
  if (margin <= 0) throw new Error("Selling price must be greater than variable cost.");
  return Math.ceil(cents(fixed) / margin);
}

function calculate() {
  const errorBox = document.querySelector("#be-error");
  const table = document.querySelector("#price-rows");
  table.textContent = "";
  errorBox.textContent = "";
  try {
    const fixed = readAmount("#be-fixed");
    const price = readAmount("#be-price");
    const variable = readAmount("#be-variable");
    const units = readAmount("#be-units");
    const trial = readAmount("#be-trial");
    const target = breakEven(fixed, price, variable);
    if (trial <= variable) throw new Error("Trial price must be greater than variable cost.");
    const margin = cents(price) - cents(variable);
    const profit = margin * units - cents(fixed);
    if (!Number.isSafeInteger(profit)) throw new Error("Expected profit is too large.");

    document.querySelector("#target").textContent = target.toLocaleString() + " units";
    document.querySelector("#contribution").textContent = money(margin / 100);
    document.querySelector("#profit-label").textContent = "Expected profit at " + units + " units";
    const output = document.querySelector("#expected-profit");
    output.textContent = money(profit / 100);
    output.className = profit < 0 ? "danger" : "positive";
    document.querySelector("#trial-label").textContent = "Trial price (" + money(trial) + ")";
    document.querySelector("#trial-target").textContent = breakEven(fixed, trial, variable) + " units to break even";

    // Compare a 10% discount with the current and trial prices.
    for (const value of [cents(price * 0.9) / 100, price, trial]) {
      const row = addRow(table, [money(value), money(variable)]);
      const cell = row.insertCell();
      if (value <= variable) {
        cell.textContent = "Not possible";
        cell.className = "danger";
      } else {
        cell.textContent = breakEven(fixed, value, variable).toLocaleString();
      }
    }
  } catch (error) {
    errorBox.textContent = error.message;
  }
  const invalid = errorBox.textContent !== "";
  document.querySelector("#be-results").hidden = invalid;
  document.querySelector("#be-table").hidden = invalid;
  document.querySelector("#be-warning").hidden = !invalid;
}

document.querySelector("#be-form").addEventListener("submit", function (event) {
  event.preventDefault();
  calculate();
});
calculate();
