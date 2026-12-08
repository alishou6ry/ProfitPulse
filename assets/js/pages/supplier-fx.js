// Feature 8: Supplier FX — Ali Shoukry, 19001391
// Key-authenticated currencyapi.com rates via secure local Python proxy.
import {renderShell, money, inputNumber, alertBox} from '../core.js';
import {calculateSupplierCost} from '../calculations.js';
import {loadEGPRates, getQuotedEGPRate, availableCurrencies, currencyLabel} from '../fx-api.js';

renderShell({active:'supplier-fx.html',title:'Supplier FX',subtitle:'Foreign supplier cost estimator',owner:'Ali Shoukry · 19001391',content:`
<div class="grid cols-form"><section class="card"><div class="card-heading"><div><h2>Supplier invoice</h2><p>Convert a supplier invoice to EGP using currencyapi.com data (API key kept on the server).</p></div></div>
<div class="field"><label for="fx-invoice">Invoice amount *</label><input id="fx-invoice" type="number" step="any" min="0" value="1000"></div>
<div class="field"><label for="fx-search">Find a currency</label><input id="fx-search" type="search" autocomplete="off" placeholder="Search by code or name, e.g. EUR, rupee…" aria-describedby="fx-count"></div>
<div class="field"><label for="fx-from">From currency *</label><select id="fx-from" disabled aria-describedby="fx-count"><option value="">Loading supported currencies…</option></select><div class="helper" id="fx-count">Retrieving available currencies from the live rate provider…</div></div>
<div class="field"><label for="fx-to">To currency</label><input id="fx-to" value="EGP — Egyptian Pound" disabled></div>
<div class="field"><label for="fx-fees">Shipping &amp; fees (EGP)</label><input id="fx-fees" type="number" step="0.01" min="0" value="1500"></div>
<div class="actions"><button id="fx-update" type="button" class="btn">Update rates</button><button id="fx-convert" type="button" class="btn primary" disabled>Estimate total cost</button></div>
<div class="gap-top" id="fx-status" role="status" aria-live="polite"></div><div class="helper">Rates depend on your currencyapi plan (daily, hourly or 60-second updates). Reference rates are not guaranteed bank quotes.</div></section>
<section class="card"><div class="card-heading"><h2>Estimated supplier cost</h2></div>
<div id="fx-results"><div class="big-number-card"><div class="large-value accent" style="font-size:26px">Awaiting live rates</div><p class="muted">Rates must load before conversion.</p></div></div>
<div class="line-divider"></div><div id="fx-updated" class="note">No rate data loaded.</div>
<div class="footer-attribution" id="fx-attribution"><a href="https://currencyapi.com" target="_blank" rel="noopener noreferrer">Live rate data: currencyapi.com</a> · Official provider timestamp shown above</div></section></div>`});

const $ = id => document.getElementById(id);
let quote = null, currentCurrency = 'USD', currentRate = null, requestId = 0;
const popular = ['USD','EUR','GBP','AED','SAR','KWD','QAR','BHD','OMR','CAD','AUD','CHF','JPY','CNY','INR','TRY'];

function clearResult(message = 'Rates must load before conversion.') {
  currentRate = null;
  $('fx-convert').disabled = true;
  $('fx-results').innerHTML = `<div class="big-number-card"><div class="large-value accent" style="font-size:26px">Rate unavailable</div><p class="muted">${message}</p></div>`;
}

function renderCurrencies() {
  if (!quote) return;
  const filter = $('fx-search').value.trim().toLowerCase();
  const codes = availableCurrencies(quote);
  const matching = codes.filter(code => !filter || code.toLowerCase().includes(filter) || currencyLabel(code).toLowerCase().includes(filter));
  const ranked = [...matching].sort((a,b) => {
    const ap = popular.indexOf(a), bp = popular.indexOf(b);
    return ap >= 0 && bp < 0 ? -1 : bp >= 0 && ap < 0 ? 1 : ap >= 0 && bp >= 0 ? ap-bp : a.localeCompare(b);
  });
  const select = $('fx-from');
  select.replaceChildren();
  if (!ranked.length) {
    select.add(new Option('No matching currencies', ''));
    select.disabled = true;
    clearResult('Try a different currency search.');
  } else {
    for (const code of ranked) select.add(new Option(currencyLabel(code), code));
    select.disabled = false;
    if (ranked.includes(currentCurrency)) select.value = currentCurrency;
    else { currentCurrency = ranked[0]; select.value = currentCurrency; }
  }
  $('fx-count').textContent = `${ranked.length} matching · ${codes.length} currencies available from ${quote.provider}.`;
  if (ranked.length) displayCurrentQuote();
}

function displayCurrentQuote() {
  if (!quote || !currentCurrency) return;
  try {
    currentRate = getQuotedEGPRate(quote.rates, currentCurrency);
    $('fx-convert').disabled = false;
    const fmt = currentRate.toLocaleString('en-EG',{maximumSignificantDigits:10});
    $('fx-updated').textContent = `1 ${currentCurrency} = ${fmt} EGP · Source: ${quote.provider} · Published: ${quote.updated} · Retrieved: ${new Date(quote.fetchedAt).toLocaleString('en-GB')}`;
    calculate();
  } catch(error) {
    clearResult(error.message);
    $('fx-status').innerHTML = alertBox(error.message, 'error');
  }
}

function calculate() {
  if (!quote || !currentRate || !$('fx-from').value) {
    $('fx-status').innerHTML = alertBox('No live rate is available. Press Update rates first.', 'error');
    return;
  }
  try {
    const invoice = inputNumber($('fx-invoice').value,{label:'Invoice amount'});
    const shipping = inputNumber($('fx-fees').value,{allowZero:true,label:'Shipping and fees'});
    const result = calculateSupplierCost(invoice,currentRate,shipping);
    if (!Number.isFinite(result.totalEGP) || !Number.isFinite(result.invoiceEGP)) throw new Error('The total is too large to calculate.');
    $('fx-results').innerHTML = `<div class="big-number-card"><div class="large-value accent">${money(result.totalEGP)}</div><div class="muted">Includes ${money(shipping)} estimated shipping and fees</div></div><div class="between gap-bottom"><span>Exchange rate used</span><strong>1 ${currentCurrency} = ${currentRate.toLocaleString('en-EG',{maximumSignificantDigits:9})} EGP</strong></div><div class="between gap-bottom"><span>Invoice amount</span><strong>${money(result.invoiceEGP)}</strong></div><div class="between"><span>Shipping and fees</span><strong>${money(shipping)}</strong></div>`;
    $('fx-status').innerHTML = alertBox(`Estimated with ${quote.provider} reference rates (published ${quote.updated}).`, 'success');
  } catch(error) {
    $('fx-results').innerHTML = '<p class="muted">Enter valid amounts to calculate the invoice.</p>';
    $('fx-status').innerHTML = alertBox(error.message, 'error');
  }
}

async function updateRates(){
  const id = ++requestId;
  $('fx-update').disabled = true;
  $('fx-update').textContent = 'Fetching…';
  $('fx-status').innerHTML = alertBox('Requesting currencyapi.com rates using the server-held API key…','info');
  try {
    const latest = await loadEGPRates();
    if (id !== requestId) return;
    quote = latest;
    if (!availableCurrencies(quote).includes(currentCurrency)) currentCurrency = 'USD';
    renderCurrencies();
    $('fx-status').innerHTML = alertBox(`Rates retrieved from ${quote.provider} (updated ${quote.updated}). Choose a supported currency.`, 'success');
  } catch(error) {
    if (id !== requestId) return;
    quote = null;
    $('fx-from').replaceChildren(new Option('Rate service unavailable',''));
    $('fx-from').disabled = true;
    $('fx-count').textContent = 'Currency list unavailable. Check your currencyapi key and server.';
    clearResult('No authenticated rate is available. Check your API key and local Python server.');
    $('fx-updated').textContent = 'No live rate available. Nothing was calculated.';
    $('fx-status').innerHTML = alertBox(error.message + (error.failures?.length ? ' Details: ' + error.failures.join(' | ') : ''),'error');
  } finally {
    if (id === requestId) {
      $('fx-update').disabled = false;
      $('fx-update').textContent = 'Update rates';
    }
  }
}

$('fx-search').addEventListener('input',renderCurrencies);
$('fx-from').addEventListener('change', () => {currentCurrency = $('fx-from').value;displayCurrentQuote();});
$('fx-update').addEventListener('click',updateRates);
$('fx-convert').addEventListener('click',calculate);
$('fx-invoice').addEventListener('input', () => {if(quote) calculate();});
$('fx-fees').addEventListener('input', () => {if(quote) calculate();});
void updateRates();
