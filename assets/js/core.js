// Team 15 shared application utilities.
// All financial records are DEMO data saved in this browser's localStorage.
const APP_KEY = 'profitpulse.team15.v1';
const FORECAST_KEY = 'profitpulse.team15.forecast.v1';
const START_MONTH = '2026-11';
const DEMO_FORECAST = {starting:180000,inflow:90000,outflow:112000,startMonth:'2026-12'};


const demoRevenue = [
  {id:'r1',date:'2026-11-27',source:'In-store',reference:'INV-208',amount:12500,notes:'Payment received in cash'},
  {id:'r2',date:'2026-11-23',source:'Online',reference:'ORD-447',amount:8700,notes:'Website orders'},
  {id:'r3',date:'2026-11-19',source:'Wholesale',reference:'WS-120',amount:18000,notes:'B2B customer'},
  {id:'r4',date:'2026-11-15',source:'In-store',reference:'INV-201',amount:10200,notes:'Storefront'},
  {id:'r5',date:'2026-11-04',source:'In-store',reference:'INV-198',amount:95600,notes:'Other November sales'},
  {id:'r6',date:'2026-10-17',source:'In-store',reference:'OCT-01',amount:134000,notes:''},
  {id:'r7',date:'2026-09-15',source:'In-store',reference:'SEP-01',amount:128000,notes:''},
  {id:'r8',date:'2026-08-15',source:'In-store',reference:'AUG-01',amount:110000,notes:''},
  {id:'r9',date:'2026-07-15',source:'In-store',reference:'JUL-01',amount:101000,notes:''},
  {id:'r10',date:'2026-06-15',source:'In-store',reference:'JUN-01',amount:95000,notes:''}
];
const demoExpense = [
  {id:'e1',date:'2026-11-26',description:'Office supplies',category:'Supplies',type:'Variable',vendor:'Stationery shop',payment:'Cash',amount:2500,notes:'Printer paper and folders'},
  {id:'e2',date:'2026-11-24',description:'Utility bill',category:'Utilities',type:'Variable',vendor:'Utility provider',payment:'Bank transfer',amount:4200,notes:''},
  {id:'e3',date:'2026-11-23',description:'Transportation',category:'Transport',type:'Variable',vendor:'Delivery company',payment:'Cash',amount:1800,notes:''},
  {id:'e4',date:'2026-11-01',description:'Monthly rent',category:'Rent',type:'Fixed',vendor:'Property owner',payment:'Bank transfer',amount:20000,notes:''},
  {id:'e5',date:'2026-11-02',description:'Staff wages',category:'Payroll',type:'Fixed',vendor:'Team payroll',payment:'Bank transfer',amount:50000,notes:''},
  {id:'e6',date:'2026-11-10',description:'Ingredients and inventory',category:'Supplies',type:'Variable',vendor:'Wholesaler',payment:'Bank transfer',amount:33500,notes:''},
  {id:'e7',date:'2026-10-17',description:'October expenses',category:'Other',type:'Variable',vendor:'Multiple',payment:'Cash',amount:109000,notes:''},
  {id:'e8',date:'2026-09-15',description:'September expenses',category:'Other',type:'Variable',vendor:'Multiple',payment:'Cash',amount:103000,notes:''},
  {id:'e9',date:'2026-08-15',description:'August expenses',category:'Other',type:'Variable',vendor:'Multiple',payment:'Cash',amount:92000,notes:''},
  {id:'e10',date:'2026-07-15',description:'July expenses',category:'Other',type:'Variable',vendor:'Multiple',payment:'Cash',amount:88000,notes:''},
  {id:'e11',date:'2026-06-15',description:'June expenses',category:'Other',type:'Variable',vendor:'Multiple',payment:'Cash',amount:85000,notes:''}
];

// Read the same records on every page. Only a new workspace starts with samples.
const demoRecords = { revenues: demoRevenue, expenses: demoExpense, demo: true };
const storageWarning = document.querySelector("#storage-warning");

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    storageWarning.hidden = false;
    storageWarning.textContent = "Could not save changes. Check your browser storage settings.";
    return false;
  }
}

function validRecord(item) {
  return item && typeof item.id === "string" && /^\d{4}-\d\d-\d\d$/.test(item.date)
    && Number.isFinite(item.amount) && item.amount > 0;
}

function readRecords() {
  try {
    const stored = localStorage.getItem(APP_KEY);
    if (stored === null) {
      if (saveData(APP_KEY, demoRecords) && localStorage.getItem(FORECAST_KEY) === null) {
        saveData(FORECAST_KEY, DEMO_FORECAST);
      }
      return JSON.parse(JSON.stringify(demoRecords));
    }
    const data = JSON.parse(stored);
    if (Array.isArray(data.revenues) && data.revenues.every(validRecord) &&
        Array.isArray(data.expenses) && data.expenses.every(validRecord)) {
      return data;
    }
  } catch {
    // Keep unreadable records intact until a confirmed reset.
  }
  storageWarning.hidden = false;
  storageWarning.textContent = "Could not read saved records. Check browser storage or restore the demo to replace them.";
  return { revenues: [], expenses: [], unreadable: true };
}

function readForecast() {
  try {
    const plan = JSON.parse(localStorage.getItem(FORECAST_KEY));
    if (plan && validMonth(plan.startMonth) &&
        [plan.starting, plan.inflow, plan.outflow].every(function (value) {
          return Number.isFinite(value) && value >= 0;
        })) {
      return plan;
    }
  } catch {
    // Runway can save new assumptions even if the previous forecast is unreadable.
  }
  return null;
}

function validMonth(value) {
  return typeof value === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
}

function money(amount) {
  return "EGP " + amount.toLocaleString("en-EG", { maximumFractionDigits: 2 });
}

function cents(value) {
  return Math.round(value * 100);
}

function dateLabel(date) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function monthLabel(month) {
  return new Date(month + "-01T12:00:00").toLocaleDateString("en-GB", {
    month: "long", year: "numeric"
  });
}

function monthOffset(month, offset) {
  const date = new Date(month + "-01T12:00:00");
  date.setMonth(date.getMonth() + offset);
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}

function forMonth(items, month) {
  return items.filter(item => !month || item.date.slice(0, 7) === month);
}

function newestFirst(a, b) {
  return b.date.localeCompare(a.date);
}

function sum(items) {
  let total = 0;
  for (const item of items) {
    total += cents(item.amount);
  }
  return total / 100;
}

// The label and constraints come from the form in the HTML.
function readAmount(selector) {
  const input = document.querySelector(selector);
  const label = input.labels[0].textContent.replace(" *", "");
  if (!input.value || !input.validity.valid || !Number.isSafeInteger(cents(input.valueAsNumber))) {
    let rule = "zero or greater, with up to two decimals";
    if (input.min === "0.01") rule = "positive, with up to two decimals";
    if (input.step === "1") rule = "a nonnegative whole number";
    if (input.step === "any") rule = "greater than zero";
    throw new Error(label + " must be " + rule + ".");
  }
  return input.valueAsNumber;
}

function showMessage(element, text, type) {
  element.className = "alert alert-" + type;
  element.textContent = text;
}

// Only the data rows change. Table headings stay in the HTML.
function addRow(body, values) {
  const row = body.insertRow();
  for (const value of values) {
    row.insertCell().textContent = value;
  }
  return row;
}

function emptyRow(body, message) {
  const cell = body.insertRow().insertCell();
  cell.colSpan = body.closest("table").tHead.rows[0].cells.length;
  cell.className = "empty";
  cell.textContent = message;
}

const menu = document.querySelector("#mobile-menu");
const sidebar = document.querySelector("#sidebar");
const backdrop = document.querySelector("#backdrop");

function toggleMenu() {
  const opened = sidebar.classList.toggle("open");
  backdrop.classList.toggle("active", opened);
  menu.setAttribute("aria-expanded", opened);
}

menu.addEventListener("click", toggleMenu);
backdrop.addEventListener("click", toggleMenu);
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && sidebar.classList.contains("open")) {
    toggleMenu();
    menu.focus();
  }
});

document.querySelector("#reset-demo").addEventListener("click", function () {
  if (confirm("Replace your saved records and forecast with illustrative demo data?")) {
    if (saveData(APP_KEY, demoRecords) && saveData(FORECAST_KEY, DEMO_FORECAST)) {
      location.reload();
    }
  }
});

window.addEventListener("pageshow", function (event) {
  if (event.persisted) location.reload();
});
