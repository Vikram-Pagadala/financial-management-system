import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
const base='2026-12-26',month='2026-12',sample=()=>M.seed(base);
test('exact cent parsing and malformed amounts',()=>{
 assert.equal(M.parseCents('0.01'),1);assert.equal(M.parseCents('12.3'),1230);assert.equal(M.parseCents('0.29'),29);
 for(const value of ['-0.01','1e2','a','12.333','','1.'])assert.throws(()=>M.parseCents(value),/amount|whole number/i);
 assert.equal(M.money(12345),'₹123.45');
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
 assert.match(csv,/date,id,account,kind,category,label,cents,signedCents/);assert.ok(csv.includes(',285000,285000'));assert.match(csv,/currency,amount_paise,signed_paise/);assert.match(csv,/"INR",285000,285000/);assert.ok(csv.endsWith('\r\n'));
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
 try{await import('./app.js');assert.match(el('content').innerHTML,/A clearer money picture/);for(const [view,check] of [['accounts','Demo daily wallet'],['ledger','Sample monthly income'],['cashflow','Six-month sample comparison'],['budgets','Category budgets'],['bills','Simulated obligations'],['goals','Demo rainy-day fund'],['debt','Demo training balance'],['reports','Exact-paise ledger report'],['activity','Local data inventory']]){location.hash='#'+view;events.hashchange();assert.match(el('content').innerHTML,new RegExp(check))}}
 finally{delete globalThis.document;delete globalThis.location;delete globalThis.window}
});

test('public workspace entry and sample slot rules',async()=>{
 const M=await import('./workspace.mjs');
 assert.equal(M.credentialsMatch(' Admin@pennyscope.com ','Admin#9999','pennyscope'),true);
 assert.equal(M.credentialsMatch('admin@pennyscope.com','Admin#3696','pennyscope'),false);
 assert.equal(M.credentialsMatch('admin@pennyscope.com','wrong','pennyscope'),false);
 assert.equal(M.credentialsMatch('person@example.com','Admin#9999','pennyscope'),false);
 const topics=['First review','Second review','Third review'],now=new Date(2027,2,1,10),today=M.dayOffset(0,now);
 const rows=M.seedReviews(topics,now);
 assert.equal(today,'2027-03-01');assert.equal(rows.length,3);
 assert.deepEqual(M.reviewCounts(rows,today),{upcoming:2,scheduled:2,completed:1,cancelled:0});
 assert.equal(M.validDate('2027-02-29'),false);
 const added=M.scheduleReview(rows,{topic:topics[0],date:'2027-03-05',time:'09:00',channel:'Online review'},topics,today);
 assert.equal(added.length,4);assert.equal(rows.length,3);
 assert.throws(()=>M.scheduleReview(added,{topic:topics[1],date:'2027-03-05',time:'09:00',channel:'Online review'},topics,today),/reserved/);
 assert.throws(()=>M.scheduleReview(rows,{topic:topics[1],date:'2027-02-28',time:'09:00',channel:'Online review'},topics,today),/Choose/);
 const cancelled=M.setReviewStatus(added,added[3].id,'Cancelled');
 assert.equal(cancelled[3].status,'Cancelled');
 assert.throws(()=>M.setReviewStatus(cancelled,added[3].id,'Completed'),/no longer/);
 assert.deepEqual(M.restoreReviews(JSON.stringify(cancelled),topics,now),cancelled);
 assert.deepEqual(M.restoreReviews('[{"id":1,"topic":"<script>"}]',topics,now),rows);
});
test('workspace form, sign-out, planner transitions, persistence and reset via DOM controls',async()=>{
 const {initWorkspace}=await import('./workspace.mjs');
 class El{
   constructor(id=''){this.id=id;this.hidden=false;this.value='';this.children=[];this.dataset={};this.events={};this.textContent='';this.classList={toggle(){}};}
   setAttribute(){} addEventListener(type,fn){this.events[type]=fn} focus(){} scrollIntoView(){} append(...children){this.children.push(...children)}
   replaceChildren(...children){this.children=children;if(children[0]?.value)this.value=children[0].value}
   fire(type){this.events[type]?.({preventDefault(){}})}
 }
 const ids=['access-home','workspace-shell','access-form','access-fill','access-reveal','access-fill-status','access-email','access-password','access-error','access-signout','main','review-topic','review-channel','review-time','review-date','review-status','review-counts','review-list','review-form','review-reset','review-planner','planner-link'];
 const els=new Map(ids.map(id=>[id,new El(id)])),el=id=>els.get(id);
 el('access-home').dataset={product:'pennyscope',topics:'["A","B","C"]'};el('workspace-shell').hidden=true;
 let eventCount=0;
 const doc={getElementById:el,createElement:()=>new El(),querySelector:()=>null,dispatchEvent(){eventCount++;}};
 const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
 const win={localStorage:memory(),sessionStorage:memory(),location:{hash:''},addEventListener(){},confirm:()=>true,scrollTo(){},setTimeout(){}};
 initWorkspace(doc,win);
 assert.equal(el('workspace-shell').hidden,true);assert.equal(el('access-home').hidden,false);
 assert.equal(el('access-password').type,'password');el('access-reveal').fire('click');assert.equal(el('access-password').type,'text');assert.equal(el('access-reveal').textContent,'Hide password');el('access-reveal').fire('click');assert.equal(el('access-password').type,'password');
 el('access-error').textContent='Previous validation message';
 el('access-fill').fire('click');
 assert.equal(el('access-email').value,'admin@pennyscope.com');assert.equal(el('access-password').value,'Admin#9999');
 assert.equal(el('access-error').textContent,'');assert.equal(el('access-fill-status').hidden,false);assert.equal(el('access-fill-status').textContent,'Sample account details filled.');assert.equal(el('workspace-shell').hidden,true);
 el('access-email').fire('input');assert.equal(el('access-fill-status').hidden,true);
 assert.equal(win.sessionStorage.getItem('pennyscope-public-access-v1'),null);assert.equal(eventCount,0);
 el('access-email').value='admin@pennyscope.com';el('access-password').value='Invalid';el('access-form').fire('submit');
 assert.equal(el('workspace-shell').hidden,true);assert.match(el('access-error').textContent,/public workspace account/);
 el('access-password').value='Admin#9999';el('access-form').fire('submit');
 assert.equal(el('workspace-shell').hidden,false);assert.equal(el('access-home').hidden,true);assert.equal(el('access-password').value,'');assert.equal(eventCount,1);
 assert.equal(win.sessionStorage.getItem('pennyscope-public-access-v1'),'1');
 assert.ok(el('review-list').children.length>=3);
 el('review-form').fire('submit');
 assert.equal(el('review-list').children.length,4);
 assert.match(el('review-status').textContent,/No invitation sent/);
 assert.equal(JSON.parse(win.localStorage.getItem('pennyscope-reviews-v1')).length,4);
 el('review-form').fire('submit');
 assert.equal(el('review-list').children.length,4);assert.match(el('review-status').textContent,/already reserved/);
 const scheduled=el('review-list').children.find(row=>row.children[1]);
 scheduled.children[1].children[0].fire('click');
 assert.match(el('review-status').textContent,/Completed local review/);
 el('review-reset').fire('click');assert.equal(el('review-list').children.length,3);
 el('access-signout').fire('click');
 assert.equal(el('workspace-shell').hidden,true);assert.equal(el('access-home').hidden,false);assert.equal(win.sessionStorage.getItem('pennyscope-public-access-v1'),null);
 const stored=win.localStorage.getItem('pennyscope-reviews-v1');assert.ok(stored);assert.doesNotMatch(stored,/Admin#9999|admin@/i);
});

test("INR formatting is Indian grouped and exact to paise",()=>{assert.equal(M.money(12345678),"₹1,23,456.78");assert.equal(M.money(-1),"-₹0.01");});

test("inclusive report dates across months and CSV rows",()=>{const s=sample(),m=M.monthOf();const rows=M.rangeReportRows(s,m,"2026-01-01","2027-12-31");assert.ok(rows.length);const first=rows[0].date,exact=M.rangeReportRows(s,m,first,first);assert.ok(exact.length>0);assert.ok(exact.every(r=>r.date===first));assert.equal(M.csvReport(exact).trim().split(/\r?\n/).length,exact.length+1);assert.equal(M.rangeReportRows(s,m,"2035-01-01","2035-01-01").length,0);assert.throws(()=>M.rangeReportRows(s,m,"2026-12-31","2026-01-01"));assert.throws(()=>M.rangeReportRows(s,m,"2026-02-30",""));});

test("native print is scoped to report markup",async()=>{const fs=await import('node:fs');const css=fs.readFileSync('apple-ui.css','utf8'),html=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');assert.match(css,/body\.report-printing>\*:not\(\.report-print-root\)/);assert.match(css,/@media print/);assert.match(html,/id="report-print"/);assert.match(app,/window\.print\(\)/);assert.match(app,/preview\.innerHTML/);assert.match(app,/afterprint/);assert.match(fs.readFileSync("apple-ui.js","utf8"),/closest\(\x27\.report-preview\x27\)/);});
