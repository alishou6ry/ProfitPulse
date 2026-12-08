import test from 'node:test';
import assert from 'node:assert/strict';
import {breakEven,profitAtUnits,cashProjection,adjustedProjection,firstNegativeMonth,calculateSupplierCost} from '../assets/js/calculations.js';

test('break-even example from approved Figma',()=>{
  assert.deepEqual(breakEven(60000,200,80),{contribution:120,units:500});
  assert.equal(profitAtUnits(60000,200,80,530),3600);
  assert.equal(breakEven(60000,220,80).units,429);
});
test('break-even rejects zero contribution and negative inputs',()=>{
  assert.throws(()=>breakEven(60000,80,80));assert.throws(()=>breakEven(-1,200,80));
});
test('cash balances roll forward six months',()=>{
 const rows=cashProjection(180000,90000,112000,'2026-12');
 assert.equal(rows.length,6);assert.equal(rows[0].ending,158000);assert.equal(rows[5].ending,48000);
 assert.equal(rows[1].beginning,rows[0].ending);assert.equal(firstNegativeMonth(rows),null);
});
test('scenario is mathematically consistent and highlights negative cash',()=>{
 const base={starting:180000,inflow:90000,outflow:112000,startMonth:'2026-12'};
 assert.equal(adjustedProjection(base,10,-3)[5].ending,122160);
 assert.equal(adjustedProjection(base,-10,5)[5].ending,-39600);
 assert.equal(firstNegativeMonth(adjustedProjection(base,-10,5)),'2027-04');
 assert.throws(()=>adjustedProjection(base,-105,0));
});
test('currency conversion uses rate and shipping',()=>{
 assert.deepEqual(calculateSupplierCost(1000,48.9,1500),{invoiceEGP:48900,totalEGP:50400});
 assert.throws(()=>calculateSupplierCost(0,48.9,0));assert.throws(()=>calculateSupplierCost(1000,0,0));
});
