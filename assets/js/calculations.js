// Pure, easy-to-test calculations shared by independently owned feature pages.
export function breakEven(fixed,price,variable){
 if(![fixed,price,variable].every(Number.isFinite)||fixed<0||price<=0||variable<0||price<=variable)throw new Error('Use nonnegative costs and a selling price greater than variable cost.');
 const contribution=price-variable;
 return {contribution,units:Math.ceil(fixed/contribution)};
}
export function profitAtUnits(fixed,price,variable,units){return (price-variable)*units-fixed;}
export function cashProjection(starting,inflow,outflow,startMonth='2026-12'){
 if(![starting,inflow,outflow].every(Number.isFinite)||[starting,inflow,outflow].some(n=>n<0))throw new Error('Cash and monthly amounts must be zero or greater.');
 const [y,m]=startMonth.split('-').map(Number);let cash=starting;
 return Array.from({length:6},(_,i)=>{const d=new Date(y,m-1+i,1),beginning=cash;cash=beginning+inflow-outflow;
 return {month:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,beginning,inflow,outflow,ending:cash};});
}
export function adjustedProjection(base,revenuePct,costPct){
 if(!base || ![revenuePct,costPct].every(Number.isFinite)||revenuePct< -100||revenuePct>100||costPct< -100||costPct>200)throw new Error('Scenario changes must stay within the allowed ranges.');
 return cashProjection(base.starting,base.inflow*(1+revenuePct/100),base.outflow*(1+costPct/100),base.startMonth);
}
export function firstNegativeMonth(rows){return rows.find(r=>r.ending<0)?.month||null;}
export function calculateSupplierCost(invoiceAmount,rate,shipping){
 if(![invoiceAmount,rate,shipping].every(Number.isFinite)||invoiceAmount<=0||rate<=0||shipping<0)throw new Error('Enter a positive invoice amount and valid live rate; shipping cannot be negative.');
 return {invoiceEGP:invoiceAmount*rate,totalEGP:invoiceAmount*rate+shipping};
}
