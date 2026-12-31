/** PennyScope educational mock finances. INR integer paise; no bank connections. */
export const VERSION=1, KEY='pennyscope.demo.v1';
export const INCOME=['Sample salary','Sample freelance','Sample gift','Other income'];
export const EXPENSE=['Housing','Food','Transport','Utilities','Entertainment','Education','Other expense'];
export const ACCOUNT_TYPES=['Sample cash','Sample savings','Sample checking'];
const fail=msg=>{throw new Error(msg)};
const clone=s=>JSON.parse(JSON.stringify(s));
const get=(arr,id,type)=>arr.find(r=>r.id===id)||fail(type+' does not exist.');
const choose=(s,list,label)=>list.includes(s)?s:fail('Choose a valid '+label+'.');
const str=(v,label,max=70)=>{const text=String(v??'').trim();if(!text||text.length>max)fail(label+' is required (maximum '+max+' characters).');return text};
function integer(value,label,min=0,max=1000000000){
 if(typeof value!=='number' && (typeof value!=='string'||!/^[0-9]+$/.test(value)))fail(label+' must be a whole number.');
 const n=Number(value);if(!Number.isSafeInteger(n)||n<min||n>max)fail(label+' must be between '+min+' and '+max+' whole units.');return n;
}
export function parseCents(v,label='Amount'){
 const s=String(v??'').trim();if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(s))fail(label+' must be a non-negative amount with at most two decimal places.');
 const [whole,fraction='']=s.split('.');return integer(Number(whole)*100+Number(fraction.padEnd(2,'0')),label,0,100000000);
}
export function amountInput(cents){return (integer(cents,'Paise',0,100000000)/100).toFixed(2)}
export const money=cents=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(cents/100);
export function validateDate(v){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v??'')))fail('Enter a valid calendar date.');
 try{if(new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)fail('Enter a valid calendar date.')}catch{fail('Enter a valid calendar date.')}return v
}
export const today=()=>new Date().toISOString().slice(0,10);
export function monthOf(date=today()){validateDate(date);return date.slice(0,7)}
export function validateMonth(m){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m??''))fail('Enter a valid year and month.');return m}
export function shiftMonth(m,n){validateMonth(m);const d=new Date(m+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)}
const id=(s,p)=>p+'-'+String(s.sequence++).padStart(3,'0');
const demo=(v,label)=>{const x=str(v,label,50);if(!/^Demo\b/i.test(x))fail('Use a sample nickname beginning with Demo.');return x};
const cents=(v,label='Amount',min=0)=>integer(v,label,min,100000000);
const event=(s,kind,recordId,verb)=>{s.history=[{at:new Date().toISOString(),kind,id:recordId,verb},...(s.history||[])].slice(0,120);return s}
export function seed(base=today()){
 const month=monthOf(base),prev=shiftMonth(month,-1);
 return {version:VERSION,sequence:50,
 accounts:[
 {id:'ACC-001',name:'Demo daily wallet',type:'Sample checking',openingCents:85000},
 {id:'ACC-002',name:'Demo rainy-day jar',type:'Sample savings',openingCents:120000},
 {id:'ACC-003',name:'Demo pocket cash',type:'Sample cash',openingCents:6500}],
 ledger:[
 {id:'TXN-004',accountId:'ACC-001',date:month+'-01',kind:'Income',category:'Sample salary',label:'Sample monthly income',cents:285000,billId:null,billMonth:null},
 {id:'TXN-005',accountId:'ACC-001',date:month+'-02',kind:'Expense',category:'Housing',label:'Sample housing',cents:85000,billId:'BILL-017',billMonth:month},
 {id:'TXN-006',accountId:'ACC-001',date:month+'-03',kind:'Expense',category:'Food',label:'Sample groceries',cents:7600,billId:null,billMonth:null},
 {id:'TXN-007',accountId:'ACC-003',date:month+'-04',kind:'Expense',category:'Transport',label:'Sample travel',cents:1800,billId:null,billMonth:null},
 {id:'TXN-008',accountId:'ACC-001',date:month+'-05',kind:'Expense',category:'Utilities',label:'Sample phone bill',cents:2800,billId:'BILL-018',billMonth:month},
 {id:'TXN-009',accountId:'ACC-002',date:month+'-06',kind:'Income',category:'Sample gift',label:'Sample gift contribution',cents:15000,billId:null,billMonth:null},
 {id:'TXN-010',accountId:'ACC-001',date:month+'-07',kind:'Expense',category:'Entertainment',label:'Sample cinema',cents:2400,billId:null,billMonth:null},
 {id:'TXN-011',accountId:'ACC-001',date:prev+'-02',kind:'Income',category:'Sample salary',label:'Previous sample pay',cents:270000,billId:null,billMonth:null},
 {id:'TXN-012',accountId:'ACC-001',date:prev+'-03',kind:'Expense',category:'Housing',label:'Previous sample housing',cents:85000,billId:null,billMonth:null}],
 budgets:[{id:'BUD-013',month,category:'Housing',limitCents:90000},{id:'BUD-014',month,category:'Food',limitCents:30000},{id:'BUD-015',month,category:'Transport',limitCents:12000},{id:'BUD-016',month,category:'Entertainment',limitCents:10000}],
 bills:[{id:'BILL-017',name:'Demo housing bill',accountId:'ACC-001',category:'Housing',cents:85000,day:2,status:'Active'},{id:'BILL-018',name:'Demo phone bill',accountId:'ACC-001',category:'Utilities',cents:2800,day:5,status:'Active'},{id:'BILL-019',name:'Demo learning bill',accountId:'ACC-001',category:'Education',cents:3900,day:18,status:'Active'}],
 goals:[{id:'GOAL-020',name:'Demo rainy-day fund',targetCents:150000,savedCents:105000,due:shiftMonth(month,5)+'-15'},{id:'GOAL-021',name:'Demo course fund',targetCents:35000,savedCents:10000,due:shiftMonth(month,2)+'-18'}],
 debts:[{id:'DEBT-022',name:'Demo training balance',originalCents:75000,currentCents:45000,asOf:base}],
 history:[{at:base+'T00:00:00.000Z',kind:'Workspace',id:'DEMO',verb:'Samples initialized'}]};
}
export function saveAccount(state,fields,recordId){
 const s=clone(state),name=demo(fields.name,'Account nickname');
 if(s.accounts.some(a=>a.name.toLowerCase()===name.toLowerCase()&&a.id!==recordId))fail('Use a unique demo nickname.');
 const record={name,type:choose(fields.type,ACCOUNT_TYPES,'account type'),openingCents:cents(fields.openingCents,'Opening balance')};
 if(recordId){Object.assign(get(s.accounts,recordId,'Account'),record)}else{recordId=id(s,'ACC');s.accounts.push({id:recordId,...record})}
 return event(s,'Account',recordId,state.accounts.some(a=>a.id===recordId)?'Updated':'Created');
}
export function deleteAccount(state,recordId){get(state.accounts,recordId,'Account');if(state.ledger.some(t=>t.accountId===recordId)||state.bills.some(b=>b.accountId===recordId))fail('Account has linked transactions or recurring bills.');const s=clone(state);s.accounts=s.accounts.filter(x=>x.id!==recordId);return event(s,'Account',recordId,'Deleted')}
export function saveTransaction(state,fields,recordId){
 const s=clone(state),kind=choose(fields.kind,['Income','Expense'],'transaction type');
 get(s.accounts,fields.accountId,'Account');
 const record={accountId:fields.accountId,kind,category:choose(fields.category,kind==='Income'?INCOME:EXPENSE,'category'),date:validateDate(fields.date),label:str(fields.label,'Sample description'),cents:cents(fields.cents,'Amount',1),billId:null,billMonth:null};
 if(recordId){const existing=get(s.ledger,recordId,'Transaction');if(existing.billId)fail('Bill-generated records are locked; reverse the sample bill record instead.');Object.assign(existing,record)}
 else{recordId=id(s,'TXN');s.ledger.push({id:recordId,...record})}
 return event(s,'Transaction',recordId,state.ledger.some(x=>x.id===recordId)?'Updated':'Created')
}
export function deleteTransaction(state,recordId){const old=get(state.ledger,recordId,'Transaction');const s=clone(state);s.ledger=s.ledger.filter(x=>x.id!==recordId);return event(s,'Transaction',recordId,old.billId?'Sample bill record reversed':'Deleted')}
export const accountBalance=(state,accountId)=>get(state.accounts,accountId,'Account').openingCents+state.ledger.filter(t=>t.accountId===accountId).reduce((a,t)=>a+(t.kind==='Income'?t.cents:-t.cents),0);
export function cashflow(state,month){validateMonth(month);const ledger=state.ledger.filter(t=>t.date.slice(0,7)===month);const income=ledger.filter(t=>t.kind==='Income').reduce((a,t)=>a+t.cents,0),expenses=ledger.filter(t=>t.kind==='Expense').reduce((a,t)=>a+t.cents,0);return {income,expenses,net:income-expenses,count:ledger.length}}
export function categorySpend(state,month,category){validateMonth(month);return state.ledger.filter(t=>t.kind==='Expense'&&t.category===category&&t.date.slice(0,7)===month).reduce((a,t)=>a+t.cents,0)}
export function saveBudget(state,fields,recordId){
 const s=clone(state),month=validateMonth(fields.month),category=choose(fields.category,EXPENSE,'expense category');
 if(s.budgets.some(b=>b.month===month&&b.category===category&&b.id!==recordId))fail('A budget already exists for this month and category.');
 const record={month,category,limitCents:cents(fields.limitCents,'Budget limit',1)};
 if(recordId)Object.assign(get(s.budgets,recordId,'Budget'),record);else{recordId=id(s,'BUD');s.budgets.push({id:recordId,...record})}
 return event(s,'Budget',recordId,state.budgets.some(x=>x.id===recordId)?'Updated':'Created');
}
export function remove(state,key,recordId){
 const allowed={budgets:'Budget',goals:'Goal',debts:'Debt snapshot',bills:'Recurring bill'};if(!allowed[key])fail('Unknown collection.');get(state[key],recordId,allowed[key]);
 if(key==='bills'&&state.ledger.some(t=>t.billId===recordId))fail('Reverse linked bill sample records before removing the bill; or pause it.');
 const s=clone(state);s[key]=s[key].filter(x=>x.id!==recordId);return event(s,allowed[key],recordId,'Deleted');
}
export function saveBill(state,fields,recordId){
 const s=clone(state);get(s.accounts,fields.accountId,'Account');
 const record={name:demo(fields.name,'Bill nickname'),accountId:fields.accountId,category:choose(fields.category,EXPENSE,'expense category'),cents:cents(fields.cents,'Sample bill amount',1),day:integer(fields.day,'Recurring day',1,28),status:choose(fields.status,['Active','Paused'],'bill status')};
 if(recordId)Object.assign(get(s.bills,recordId,'Recurring bill'),record);else{recordId=id(s,'BILL');s.bills.push({id:recordId,...record})}
 return event(s,'Recurring bill',recordId,state.bills.some(x=>x.id===recordId)?'Updated':'Created');
}
export function billRecorded(state,billId,month){validateMonth(month);return state.ledger.some(t=>t.billId===billId&&t.billMonth===month)}
export function billDue(state,billId,asOf=today()){
 validateDate(asOf);const bill=get(state.bills,billId,'Recurring bill'),month=monthOf(asOf);
 if(bill.status==='Paused')return {date:null,status:'Paused'};
 if(billRecorded(state,billId,month)){let next=shiftMonth(month,1);while(billRecorded(state,billId,next))next=shiftMonth(next,1);return {date:next+'-'+String(bill.day).padStart(2,'0'),status:'Recorded this month'}};
 const due=month+'-'+String(bill.day).padStart(2,'0');return {date:due,status:due<asOf?'Overdue':due===asOf?'Due today':'Upcoming'};
}
export function recordSampleBill(state,billId,month){
 validateMonth(month);const bill=get(state.bills,billId,'Recurring bill');if(bill.status!=='Active')fail('Resume this bill before recording a sample.');
 if(billRecorded(state,billId,month))fail('This bill already has a sample record for the month.');
 const s=clone(state);const txnId=id(s,'TXN');
 s.ledger.push({id:txnId,accountId:bill.accountId,date:month+'-'+String(bill.day).padStart(2,'0'),kind:'Expense',category:bill.category,label:'Sample record: '+bill.name,cents:bill.cents,billId:bill.id,billMonth:month});
 return event(s,'Recurring bill',billId,'Sample expense recorded');
}
export function saveGoal(state,fields,recordId){
 const s=clone(state);const targetCents=cents(fields.targetCents,'Target',1),savedCents=cents(fields.savedCents,'Saved snapshot');if(savedCents>targetCents)fail('Saved snapshot cannot exceed the sample target.');
 const record={name:demo(fields.name,'Goal nickname'),targetCents,savedCents,due:validateDate(fields.due)};
 if(recordId)Object.assign(get(s.goals,recordId,'Goal'),record);else{recordId=id(s,'GOAL');s.goals.push({id:recordId,...record})}
 return event(s,'Goal',recordId,state.goals.some(x=>x.id===recordId)?'Updated':'Created');
}
export function saveDebt(state,fields,recordId){
 const s=clone(state),originalCents=cents(fields.originalCents,'Original amount',1),currentCents=cents(fields.currentCents,'Outstanding snapshot');
 if(currentCents>originalCents)fail('This simple illustration requires outstanding amount to be at most original amount.');
 const record={name:demo(fields.name,'Debt nickname'),originalCents,currentCents,asOf:validateDate(fields.asOf)};
 if(recordId)Object.assign(get(s.debts,recordId,'Debt snapshot'),record);else{recordId=id(s,'DEBT');s.debts.push({id:recordId,...record})}
 return event(s,'Debt snapshot',recordId,state.debts.some(x=>x.id===recordId)?'Updated':'Created');
}
export function reportRows(state,month){validateMonth(month);return state.ledger.filter(t=>monthOf(t.date)===month).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)).map(t=>({date:t.date,id:t.id,account:get(state.accounts,t.accountId,'Account').name,kind:t.kind,category:t.category,label:t.label,cents:t.cents,signedCents:t.kind==='Income'?t.cents:-t.cents}))}
export function rangeReportRows(state,month,from='',to=''){
 if(from)validateDate(from);if(to)validateDate(to);if(from&&to&&from>to)fail('From date must not be after To date.');
 const rows=from||to?[...new Set(state.ledger.map(t=>monthOf(t.date)))].flatMap(m=>reportRows(state,m)):reportRows(state,month);
 return rows.filter(t=>(!from||t.date>=from)&&(!to||t.date<=to)).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
export function csvReport(rows){
 const keys=['date','id','account','kind','category','label','cents','signedCents'];
 const cell=v=>{if(typeof v==='number')return String(v);let s=String(v??'');if(/^\s*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 return [...keys,'currency','amount_paise','signed_paise'].join(',')+'\r\n'+rows.map(r=>[...keys.map(k=>r[k]),'INR',r.cents,r.signedCents].map(cell).join(',')).join('\r\n')+'\r\n';
}
export function load(storage){
 try{const s=JSON.parse(storage.getItem(KEY));if(s?.version!==VERSION||!Number.isSafeInteger(s.sequence)||!['accounts','ledger','budgets','bills','goals','debts','history'].every(k=>Array.isArray(s[k])))return seed();
 if(s.accounts.some(a=>!/^Demo\b/i.test(a.name)||!ACCOUNT_TYPES.includes(a.type)||!Number.isSafeInteger(a.openingCents)||a.openingCents<0))return seed();
 const match=(arr,id)=>arr.some(r=>r.id===id);
 if(s.ledger.some(t=>!match(s.accounts,t.accountId)||!['Income','Expense'].includes(t.kind)||!(t.kind==='Income'?INCOME:EXPENSE).includes(t.category)||!Number.isSafeInteger(t.cents)||t.cents<=0||(t.billId&&!match(s.bills,t.billId))))return seed();
 for(const t of s.ledger)validateDate(t.date);
 for(const b of s.budgets){validateMonth(b.month);choose(b.category,EXPENSE,'category');cents(b.limitCents,'Budget',1)}
 for(const b of s.bills){demo(b.name,'Bill');if(!match(s.accounts,b.accountId))return seed();integer(b.day,'Day',1,28);cents(b.cents,'Bill',1);choose(b.status,['Active','Paused'],'status')}
 for(const g of s.goals){demo(g.name,'Goal');validateDate(g.due);cents(g.targetCents,'Goal',1);cents(g.savedCents,'Saved');if(g.savedCents>g.targetCents)return seed()}
 for(const d of s.debts){demo(d.name,'Debt');validateDate(d.asOf);cents(d.originalCents,'Debt',1);cents(d.currentCents,'Outstanding');if(d.currentCents>d.originalCents)return seed()}
 return s;
 }catch{return seed()}
}
export function persist(state,storage){try{storage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
