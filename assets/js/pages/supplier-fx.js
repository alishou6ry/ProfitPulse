// Ali Shoukry · 19001391
const endpoint = "https://open.er-api.com/v6/latest/USD";
const rateKey = "profitpulse.team15.dailyUSD";
const updateButton = document.querySelector("#fx-update");
const convertButton = document.querySelector("#fx-convert");
const currency = document.querySelector("#fx-from");
const search = document.querySelector("#fx-search");
const invoice = document.querySelector("#fx-invoice");
const fees = document.querySelector("#fx-fees");
const statusBox = document.querySelector("#fx-status");
const updated = document.querySelector("#fx-updated");
const total = document.querySelector("#fx-total");
const summary = document.querySelector("#fx-summary");
const breakdown = document.querySelector("#fx-breakdown");
const count = document.querySelector("#fx-count");
const popular = ["USD", "EUR", "GBP", "AED", "SAR", "KWD", "QAR", "BHD", "OMR", "CAD", "AUD", "CHF", "JPY", "CNY", "INR", "TRY"];
let quote = null;
let selected = "USD";

function validRate(value) {
  return Number.isFinite(value) && value > 0;
}

function validQuote(data) {
  return data && data.result === "success" && data.base_code === "USD" &&
    data.rates && data.rates.USD === 1 && validRate(data.rates.EGP) &&
    typeof data.time_last_update_utc === "string" &&
    Date.parse(data.time_last_update_utc) === data.time_last_update_unix * 1000 &&
    validRate(data.time_last_update_unix) && validRate(data.time_next_update_unix) &&
    data.time_last_update_unix * 1000 <= Date.now() && data.time_next_update_unix * 1000 > Date.now();
}

function clearEstimate(title, message) {
  total.classList.add("placeholder");
  total.textContent = title;
  summary.textContent = message;
  breakdown.hidden = true;
}

function calculate() {
  const code = currency.value;
  if (!validQuote(quote) || !validRate(quote.rates[code])) {
    clearEstimate("Rate unavailable", "Choose a supported currency and update the rates.");
    updated.textContent = "No current rate selected.";
    convertButton.disabled = true;
    showMessage(statusBox, "Rate unavailable. Check the currency or update rates.", "error");
    return;
  }

  // Both rates are quoted per US dollar. Dividing cancels the USD units.
  const rate = quote.rates.EGP / quote.rates[code];
  const label = "1 " + code + " = " + rate.toLocaleString("en-EG", { maximumSignificantDigits: 10 }) + " EGP";
  updated.textContent = label + " · Source: ExchangeRate-API · Published: " + quote.time_last_update_utc;
  convertButton.disabled = false;

  try {
    const amount = readAmount("#fx-invoice");
    if (amount <= 0) throw new Error("Invoice amount must be greater than zero.");
    const shipping = readAmount("#fx-fees");
    const subtotal = amount * rate;
    if (!Number.isSafeInteger(cents(subtotal + shipping))) throw new Error("The total is too large.");
    total.classList.remove("placeholder");
    total.textContent = money(subtotal + shipping);
    summary.textContent = "Includes " + money(shipping) + " estimated shipping and fees";
    document.querySelector("#fx-rate").textContent = label;
    document.querySelector("#fx-subtotal").textContent = money(subtotal);
    document.querySelector("#fx-shipping").textContent = money(shipping);
    breakdown.hidden = false;
    showMessage(statusBox, "Estimated with ExchangeRate-API reference rates (published " +
      quote.time_last_update_utc + ").", "success");
  } catch (error) {
    clearEstimate("Check amounts", "Enter valid amounts to calculate the invoice.");
    showMessage(statusBox, error.message, "error");
  }
}

function showCurrencies() {
  if (!quote) return;
  const codes = Object.keys(quote.rates).filter(code => /^[A-Z]{3}$/.test(code) && validRate(quote.rates[code]));
  const others = codes.filter(code => !popular.includes(code)).sort();
  const ordered = popular.filter(code => codes.includes(code)).concat(others);
  const filter = search.value.trim().toLowerCase();
  const names = new Intl.DisplayNames(["en"], { type: "currency" });
  currency.textContent = "";
  for (const code of ordered) {
    const label = code + " — " + names.of(code);
    if (label.toLowerCase().includes(filter)) currency.add(new Option(label, code));
  }

  count.textContent = currency.length + " matching · " + codes.length + " currencies available from ExchangeRate-API.";
  currency.disabled = currency.length === 0;
  if (currency.disabled) {
    currency.add(new Option("No matching currencies", ""));
  } else {
    currency.value = selected;
    if (!currency.value) currency.selectedIndex = 0;
    selected = currency.value;
  }
  calculate();
}

async function updateRates() {
  quote = null;
  currency.disabled = true;
  convertButton.disabled = true;
  updateButton.disabled = true;
  updateButton.textContent = "Fetching…";
  updated.textContent = "Waiting for ExchangeRate-API.";
  clearEstimate("Awaiting live rates", "Rates must load before conversion.");
  showMessage(statusBox, "Requesting daily exchange rates…", "info");
  try {
    // An explicit refresh must reach the provider, even if Chrome has a cached response.
    const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (response.status === 429) throw new Error("Rate limit reached. Please retry in 20 minutes.");
    if (!response.ok) throw new Error("The rate service did not respond successfully.");
    const data = await response.json();
    if (!validQuote(data)) throw new Error("The provider did not return a valid current USD and EGP rate table.");
    quote = data;
    showCurrencies();
    // Reuse the daily table on return visits. Currency changes need no new request.
    try {
      sessionStorage.setItem(rateKey, JSON.stringify(data));
    } catch {
      // Conversion still works without browser caching.
    }
  } catch (error) {
    quote = null;
    try {
      sessionStorage.removeItem(rateKey);
    } catch {
      // Storage can be disabled in private browsing.
    }
    currency.textContent = "";
    currency.add(new Option("Rate service unavailable", ""));
    currency.disabled = true;
    convertButton.disabled = true;
    count.textContent = "Currency list unavailable. Check your connection and retry.";
    clearEstimate("Rate unavailable", "No current exchange rate is available. Try Update rates again.");
    updated.textContent = "No live rate available. Nothing was calculated.";
    showMessage(statusBox, "Rate unavailable. " + error.message, "error");
  } finally {
    updateButton.disabled = false;
    updateButton.textContent = "Update rates";
  }
}

updateButton.addEventListener("click", updateRates);
currency.addEventListener("change", function () {
  selected = currency.value;
  calculate();
});
search.addEventListener("input", showCurrencies);
invoice.addEventListener("input", function () {
  if (quote) calculate();
});
fees.addEventListener("input", function () {
  if (quote) calculate();
});
document.querySelector("#fx-form").addEventListener("submit", function (event) {
  event.preventDefault();
  calculate();
});

try {
  const saved = JSON.parse(sessionStorage.getItem(rateKey));
  if (validQuote(saved)) quote = saved;
} catch {
  // A missing or unreadable cache simply needs a new request.
}
if (quote && navigator.onLine) {
  showCurrencies();
  if (convertButton.disabled === false) {
    showMessage(statusBox, "Using the saved daily rates published " + quote.time_last_update_utc + ".", "info");
  }
} else {
  updateRates();
}
