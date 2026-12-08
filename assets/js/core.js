// Team 15 shared application utilities.
// All financial records are DEMO data saved in this browser's localStorage.
export const APP_KEY = 'profitpulse.team15.v1';
export const FORECAST_KEY = 'profitpulse.team15.forecast.v1';
export const START_MONTH = '2026-11';
export const DEMO_FORECAST = {starting:180000,inflow:90000,outflow:112000,startMonth:'2026-12'};
export const LINKS = [
  ['index.html', 'Overview', 'layout-dashboard'],
  ['health.html', 'Financial health', 'activity'],
  ['revenue.html', 'Revenue', 'wallet'],
  ['expense-entry.html', 'Record expense', 'receipt'],
  ['spending-review.html', 'Spending review', 'chart-pie'],
  ['break-even.html', 'Break-even', 'calculator'],
  ['cash-runway.html', 'Cash runway', 'trending-up'],
  ['scenarios.html', 'Scenarios', 'sliders'],
  ['supplier-fx.html', 'Supplier FX', 'globe']
];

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

export function makeDemoStore(){return {revenues:structuredClone(demoRevenue),expenses:structuredClone(demoExpense),demo:true};}
export function getStore(){
  try {
    const raw=localStorage.getItem(APP_KEY);
    if(raw){const o=JSON.parse(raw);return {revenues:Array.isArray(o.revenues)?o.revenues:[],expenses:Array.isArray(o.expenses)?o.expenses:[],demo:!!o.demo};}
  } catch(e){console.warn('Browser storage not available:',e);}
  const data=makeDemoStore();
  saveStore(data); try{localStorage.setItem(FORECAST_KEY,JSON.stringify(DEMO_FORECAST));}catch{} return data;
}
export function saveStore(s){try{localStorage.setItem(APP_KEY,JSON.stringify(s));}catch(e){console.error('Unable to save records',e);throw new Error('Unable to save to this browser. Check browser storage settings.');}}
export function replaceCollection(key,arr){const s=getStore();s[key]=arr;saveStore(s);}
export function uid(){return crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;}
export function safe(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function money(n){return 'EGP '+Number(n||0).toLocaleString('en-EG',{maximumFractionDigits:2,minimumFractionDigits:0});}
export function shortMoney(n){const a=Math.abs(n);return a>=1000000?(n/1000000).toFixed(1)+'m':a>=1000?(n/1000).toFixed(a>=100000?0:1)+'k':Number(n).toFixed(0);}
export function dateLabel(s){return new Date(`${s}T12:00:00`).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
export function monthLabel(s){return new Date(`${s}-01T12:00:00`).toLocaleDateString('en-GB',{month:'long',year:'numeric'});}
export function monthOf(s){return String(s||'').slice(0,7);}
export function sum(items){return items.reduce((n,i)=>n+(Number(i.amount)||0),0);}
export function monthRecords(items,month){return items.filter(x=>monthOf(x.date)===month);}
export function statsForMonth(month){const s=getStore(), revenues=monthRecords(s.revenues,month), expenses=monthRecords(s.expenses,month);const revenue=sum(revenues),expense=sum(expenses);return {revenues,expenses,revenue,expense,profit:revenue-expense,hasData:revenues.length+expenses.length>0};}
export function inputNumber(raw,{allowZero=false,label='Value'}={}){const s=String(raw??'').trim();const n=Number(s);if(!s||!Number.isFinite(n)||(allowZero?n<0:n<=0))throw new Error(`${label} must be ${allowZero?'zero or greater':'greater than zero'}.`);return n;}
export function chartBars(data,{height=142}={}){
  if(!data.length)return '<p class="muted">No records available.</p>';
  const highest=Math.max(1,...data.map(d=>Math.max(0,d.value||0,d.secondary||0)));
  return `<div class="bar-chart" style="--chart-height:${height}px">${data.map(d=>`<div class="bar-group"><div class="bar-stack"><div class="bar bar-primary" style="height:${Math.max(2,100*Math.max(0,d.value||0)/highest)}%" title="${safe(d.label)}: ${safe(money(d.value))}"></div>${d.secondary===undefined?'':`<div class="bar bar-secondary" style="height:${Math.max(2,100*Math.max(0,d.secondary)/highest)}%" title="Expenses: ${safe(money(d.secondary))}"></div>`}</div><span>${safe(d.label)}</span></div>`).join('')}</div>`;
}
export function rowsForChart(months,src){return months.map(month=>({label:new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB',{month:'short'}),value:sum(monthRecords(src,month))}));}
export function sixMonthsEnding(month){let [y,m]=month.split('-').map(Number);return Array.from({length:6},(_,i)=>{let d=new Date(y,m-1-(5-i),1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;});}
export function alertBox(text,type='info'){return `<div class="alert alert-${type}" role="status">${safe(text)}</div>`;}
export function badge(text,type='neutral'){return `<span class="status status-${type}">${safe(text)}</span>`;}

function icon(name){const paths={
 'layout-dashboard':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 'activity':'<path d="M3 12h4l3-7 4 14 3-7h4"/>', 'wallet':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M16 12h5M3 9h18"/>',
 'receipt':'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8"/>',
 'chart-pie':'<path d="M21 12A9 9 0 1 1 12 3v9zM13 3v8h8a9 9 0 0 0-8-8"/>',
 'calculator':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
 'trending-up':'<path d="m3 17 7-7 4 4 7-7M15 7h6v6"/>','sliders':'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
 'globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c6 5 6 13 0 18M12 3c-6 5-6 13 0 18"/>'};return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths['layout-dashboard']}</svg>`;}
export function renderShell({active,title,subtitle,owner='',content}){
 const root=document.getElementById('app');
 const navigation=LINKS.map(([url,label,key])=>`<a class="side-link ${active===url?'active':''}" href="./${url}" ${active===url?'aria-current="page"':''}>${icon(key)}<span>${label}</span></a>`).join('');
 root.innerHTML=`<aside class="sidebar" id="sidebar"><div class="brand"><img src="./assets/img/profitpulse-logo.png" width="38" height="38" alt="ProfitPulse"/><div><strong>ProfitPulse</strong><small>FINANCIAL WORKSPACE</small></div></div><div class="workspace"><span class="eyebrow">WORKSPACE</span><strong>North Star Café</strong><small>EGP · Egypt</small></div><div class="nav-title">WORKSPACE TOOLS</div><nav class="side-nav" aria-label="Main navigation">${navigation}</nav><div class="sidebar-bottom"><strong>TEAM 15 · BINF301</strong><span>Illustrative financial figures</span><div class="sidebar-bottom-actions"><button class="text-button" id="reset-demo" type="button">Restore demo data</button></div></div></aside>
 <div class="backdrop" id="backdrop"></div><main class="main"><header class="topbar"><button type="button" id="mobile-menu" class="mobile-menu" aria-label="Open navigation">☰</button><span>North Star Café <b>/</b> ${safe(title)}</span><div class="topbar-meta">NOV 2026 <span class="demo-pill">DEMO</span></div></header>
 <section class="main-inner"><div class="page-heading"><div><div class="breadcrumb">WORKSPACE <span>/</span> ${safe(title)}</div><h1>${safe(title)}</h1><p>${safe(subtitle)}</p></div>${owner?`<div class="owner">${safe(owner)}</div>`:'<div class="owner">Team 15 · Shared</div>'}</div>${content}</section></main>`;
 const sidebar=document.getElementById('sidebar'),backdrop=document.getElementById('backdrop');
 const close=()=>{sidebar.classList.remove('open');backdrop.classList.remove('active');};
 document.getElementById('mobile-menu').addEventListener('click',()=>{sidebar.classList.toggle('open');backdrop.classList.toggle('active');});
 backdrop.addEventListener('click',close);
 document.getElementById('reset-demo').addEventListener('click',()=>{if(confirm('Replace your saved records with illustrative demo data?')){saveStore(makeDemoStore());localStorage.setItem(FORECAST_KEY,JSON.stringify(DEMO_FORECAST));location.reload();}});
}
