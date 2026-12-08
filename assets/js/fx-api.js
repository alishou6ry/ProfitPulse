/** Paid/keyed FX integration: rates fetched by local Python proxy, not public feeds.
 * API key never appears in browser code. All values are provider-reported.
 */
const validRate = x => typeof x === 'number' && Number.isFinite(x) && x > 0;
const validCode = s => /^[A-Z0-9]{2,12}$/.test(s);

export async function loadEGPRates({fetchFn = fetch, timeoutMs = 16000} = {}) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),timeoutMs);
  try {
    const res = await fetchFn('/api/fx/latest', {signal:controller.signal,cache:'no-store'});
    const payload = await res.json().catch(()=>({}));
    if (!res.ok) throw new Error(payload.error || `Currency API server HTTP ${res.status}.`);
    if (payload.base !== 'EGP' || !payload.updated || !payload.rates || typeof payload.rates !== 'object') {
      throw new Error('Currency API returned an invalid EGP rate table.');
    }
    const rates = {};
    for (const [code,value] of Object.entries(payload.rates)) {
      if (validCode(code) && validRate(value)) rates[code]=value;
    }
    if (!validRate(rates.USD) || !validRate(rates.EUR) || !validRate(rates.EGP)) {
      throw new Error('Currency API returned incomplete rates.');
    }
    return {...payload,rates};
  } finally { clearTimeout(timer); }
}

export function getQuotedEGPRate(rates, currency) {
  const code = String(currency || '').toUpperCase();
  const unitPerEGP = rates?.[code];
  if (!validRate(unitPerEGP)) throw new Error(`No provider rate for ${code || 'selected currency'}.`);
  return 1 / unitPerEGP;
}
export function availableCurrencies(quote) {return Object.keys(quote?.rates||{}).filter(validCode).sort();}
export function currencyLabel(code) {
  try {
    const n=new Intl.DisplayNames(['en'],{type:'currency'}).of(code);
    return n&&n!==code ? `${code} — ${n}` : code;
  } catch {return code;}
}
