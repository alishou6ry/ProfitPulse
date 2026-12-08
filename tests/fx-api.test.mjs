import test from 'node:test';
import assert from 'node:assert/strict';
import {loadEGPRates,getQuotedEGPRate,availableCurrencies,currencyLabel} from '../assets/js/fx-api.js';
const payload={base:'EGP',provider:'currencyapi.com',updated:'2026-12-08T18:00:00Z',
  rates:{EGP:1,USD:0.0185,EUR:0.0171,JPY:2.88,SAR:0.069}};
const fetchFn=async(url)=>({ok:true,json:async()=>payload});
test('Uses authenticated server proxy and supports all returned codes',async()=>{
  const q=await loadEGPRates({fetchFn});
  assert.equal(q.provider,'currencyapi.com');
  assert.ok(availableCurrencies(q).includes('JPY'));
  assert.equal(availableCurrencies(q).length,5);
  assert.ok(Math.abs(getQuotedEGPRate(q.rates,'USD')-54.05405405)<0.000001);
  assert.equal(getQuotedEGPRate(q.rates,'EGP'),1);
  assert.ok(currencyLabel('SAR').includes('SAR'));
});
test('No fake quote if server says missing key',async()=>{
  await assert.rejects(loadEGPRates({fetchFn:async()=>({ok:false,status:503,json:async()=>({error:'Missing API key'})})}),/Missing API key/);
});
test('Unsupported rates cannot convert',()=>{
  assert.throws(()=>getQuotedEGPRate(payload.rates,'BAD'),/No provider rate/);
});
