import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
const base='2026-12-26',month='2026-12',sample=()=>M.seed(base);
test('exact cent parsing and malformed amounts',()=>{
 assert.equal(M.parseCents('0.01'),1);assert.equal(M.parseCents('12.3'),1230);assert.equal(M.parseCents('0.29'),29);
 for(const value of ['-0.01','1e2','a','12.333','','1.'])assert.throws(()=>M.parseCents(value),/amount|whole number/i);
 assert.equal(M.money(12345),'$123.45');
});
test('sample accounts, balance derivation and protected deletes',()=>{
 let s=sample();assert.equal(M.accountBalance(s,'ACC-003'),4700);
 assert.throws(()=>M.saveAccount(s,{name:'Actual account',type:'Sample cash',openingCents:0}),/sample/);
 assert.throws(()=>M.deleteAccount(s,'ACC-001'),/linked/);
 s=M.saveAccount(s,{name:'Demo sample test',type:'Sample cash',openingCents:100});let a=s.accounts.at(-1);
 s=M.saveTransaction(s,{accountId:a.id,kind:'Income',category:'Other income',date:base,label:'Sample cents',cents:29});
 const t=s.ledger.at(-1);assert.equal(M.accountBalance(s,a.id),129);
 s=M.deleteTransaction(s,t.id);s=M.deleteAccount(s,a.id);assert.equal(s.accounts.length,3);
});
test('transaction validation and sample monthly cash flow',()=>{
 const s=sample(),t={accountId:'ACC-001',kind:'Expense',category:'Food',date:base,label:'Sample meal',cents:1};
 assert.deepEqual(M.cashflow(s,month),{income:300000,expenses:99600,net:200400,count:7});
 assert.equal(M.categorySpend(s,month,'Food'),7600);assert.equal(M.cashflow(s,'2026-11').net,185000);
 assert.throws(()=>M.saveTransaction(s,{...t,date:'2026-02-31'}),/calendar/);
 assert.throws(()=>M.saveTransaction(s,{...t,category:'Sample salary'}),/category/);
 assert.throws(()=>M.saveTransaction(s,{...t,cents:0}),/between/);
 let next=M.saveTransaction(s,t);assert.equal(M.cashflow(next,month).net,200399);
 next=M.saveTransaction(next,{...t,cents:2},next.ledger.at(-1).id);assert.equal(M.categorySpend(next,month,'Food'),7602);
});
test('budget uniqueness and actual category spend',()=>{
 let s=sample();assert.throws(()=>M.saveBudget(s,{month,category:'Food',limitCents:100}),/already exists/);
 s=M.saveBudget(s,{month:'2027-01',category:'Food',limitCents:100});assert.equal(s.budgets.length,5);
 assert.equal(M.categorySpend(s,'2027-01','Food'),0);
 assert.throws(()=>M.saveBudget(s,{month:'2026-13',category:'Housing',limitCents:100}),/valid/);
});
test('sample bills track overdue and next due, block duplicates, reverse safely',()=>{
 let s=sample();assert.deepEqual(M.billDue(s,'BILL-019',base),{date:'2026-12-18',status:'Overdue'});
 assert.deepEqual(M.billDue(s,'BILL-017',base),{date:'2027-01-02',status:'Recorded this month'});
 s=M.recordSampleBill(s,'BILL-019',month);assert.equal(M.cashflow(s,month).expenses,103500);
 assert.equal(M.billDue(s,'BILL-019',base).date,'2027-01-18');
 s=M.recordSampleBill(s,'BILL-019','2027-01');assert.equal(M.billDue(s,'BILL-019',base).date,'2027-02-18');
 assert.throws(()=>M.recordSampleBill(s,'BILL-019',month),/already/);
 const old=s.ledger.find(x=>x.billId==='BILL-019'&&x.billMonth===month);
 assert.throws(()=>M.saveTransaction(s,old,old.id),/locked/);
 assert.throws(()=>M.remove(s,'bills','BILL-019'),/linked/);
 s=M.deleteTransaction(s,old.id);assert.equal(M.cashflow(s,month).expenses,99600);assert.equal(M.billDue(s,'BILL-019',base).status,'Overdue');
});
test('goals and debt snapshots remain independent of ledger',()=>{
 let s=sample(),initial=M.cashflow(s,month);
 assert.throws(()=>M.saveGoal(s,{name:'Demo goal',targetCents:10,savedCents:11,due:base}),/cannot exceed/);
 s=M.saveGoal(s,{name:'Demo goal',targetCents:10,savedCents:9,due:base});assert.equal(s.goals.at(-1).savedCents,9);
 assert.throws(()=>M.saveDebt(s,{name:'Demo debt',originalCents:10,currentCents:11,asOf:base}),/at most/);
 s=M.saveDebt(s,{name:'Demo debt',originalCents:10,currentCents:0,asOf:base});assert.deepEqual(M.cashflow(s,month),initial);
});
test('report rows reconcile monthly net and CSV escapes formula-prefix text',()=>{
 let rows=M.reportRows(sample(),month);assert.equal(rows.reduce((sum,r)=>sum+r.signedCents,0),M.cashflow(sample(),month).net);
 rows[0].label='=1, "sample"';const csv=M.csvReport(rows);assert.ok(csv.includes("\"'=1, \"\"sample\"\"\""));
 assert.match(csv,/date,id,account,kind,category,label,cents,signedCents/);assert.ok(csv.includes(',285000,285000'));assert.ok(csv.endsWith('\r\n'));
});
test('bounded activity and persistence with corrupt storage fallback',()=>{
 let s=sample();for(let n=0;n<130;n++)s=M.saveGoal(s,{name:'Demo test '+n,targetCents:5,savedCents:1,due:base});
 assert.equal(s.history.length,120);assert.equal(s.history[0].kind,'Goal');
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};assert.equal(M.persist(s,storage),true);assert.deepEqual(M.load(storage),s);
 assert.equal(M.load({getItem:()=>'{'}).accounts.length,3);assert.equal(M.persist(s,null),false)
});
test('app entry renders all ten workflows',async()=>{
 const elements=new Map(),events={};function el(id){if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',addEventListener(){},setAttribute(){},removeAttribute(){}});return elements.get(id)}
 globalThis.document={getElementById:el,querySelectorAll:()=>[],title:''};globalThis.location={hash:'#overview'};globalThis.window={localStorage:{getItem:()=>null,setItem(){}},addEventListener:(n,f)=>events[n]=f};
 try{await import('./app.js');assert.match(el('content').innerHTML,/A clearer money picture/);for(const [view,check] of [['accounts','Demo daily wallet'],['ledger','Sample monthly income'],['cashflow','Six-month sample comparison'],['budgets','Category budgets'],['bills','Simulated obligations'],['goals','Demo rainy-day fund'],['debt','Demo training balance'],['reports','Exact-cent ledger report'],['activity','Local data inventory']]){location.hash='#'+view;events.hashchange();assert.match(el('content').innerHTML,new RegExp(check))}}
 finally{delete globalThis.document;delete globalThis.location;delete globalThis.window}
});
