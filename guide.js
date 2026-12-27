
(function(){
 'use strict';
 const steps=[["Start with the monthly overview", "Choose a month to review sample income, expenses, net cash flow, category spending and bill status.", "overview", "Overview"], ["Explore sample accounts and ledger", "Create a sample account using a nickname beginning with Demo, then enter sample income or expense records. Account balances are calculated from opening amounts and stored entries.", "accounts", "Sample accounts"], ["Compare cash flow and track budgets", "Review rolling monthly cash flow, then use Budgets & spend to set one sample limit per category and month. Observe over-limit indicators as expense records change.", "cashflow", "Cash flow"], ["Manage recurring bills", "Set an active or paused sample bill and due day. Record one sample bill expense in the selected month; this logs a local entry and never performs a real payment.", "bills", "Recurring bills"], ["Review goals and debt snapshots", "Track manually entered target/saved values and sample debt outstanding snapshots. They are independent of ledger balances and do not model interest or recommend actions.", "goals", "Goals and debt"], ["Download reports and review history", "Filter ledger rows, export CSV, then review local activity and export a workspace JSON for inspection. Reset recreates sample records; import is not implemented.", "reports", "Reports and activity"]];
 const brand="PennyScope";
 const intro="Explore personal finance workflows using sample records only. This browser-local educational workspace does not connect to banks, offer financial advice or perform real payments.";
 const key='workspace-guide-seen-v1:'+brand;
 const dialog=document.getElementById('workspace-guide'),trigger=document.getElementById('workspace-guide-open');
 const title=document.getElementById('workspace-guide-title'),description=document.getElementById('workspace-guide-description');
 const progress=document.getElementById('workspace-guide-progress'),back=document.getElementById('workspace-guide-back');
 const next=document.getElementById('workspace-guide-next'),explore=document.getElementById('workspace-guide-explore');
 let index=0,opener=null;
 function remember(){try{window.localStorage.setItem(key,'1');}catch(_){}}
 function seen(){try{return window.localStorage.getItem(key)==='1';}catch(_){return false;}}
 function render(){
   if(index===0){
     title.textContent='Welcome to '+brand;
     description.textContent=intro;
     progress.textContent='Quick tour · '+steps.length+' steps';
     explore.hidden=true;back.hidden=true;next.textContent='Start tour';
   }else{
     const step=steps[index-1];title.textContent=step[0];description.textContent=step[1];
     progress.textContent='Step '+index+' of '+steps.length;
     explore.hidden=false;explore.textContent='Explore '+step[3];back.hidden=false;next.textContent=index===steps.length?'Finish':'Next';
   }
 }
 function open(){if(dialog.open||typeof dialog.showModal!=='function')return;opener=document.activeElement;index=0;render();dialog.showModal();next.focus();}
 function close(){if(dialog.open)dialog.close();}
 trigger.addEventListener('click',open);
 document.getElementById('workspace-guide-close').addEventListener('click',close);
 document.getElementById('workspace-guide-skip').addEventListener('click',close);
 back.addEventListener('click',()=>{index=Math.max(0,index-1);render();next.focus();});
 next.addEventListener('click',()=>{if(index===steps.length){close();return;}index++;render();next.focus();});
 explore.addEventListener('click',()=>{
   if(index<1)return;const id=steps[index-1][2];close();
   window.location.hash=id;
   window.setTimeout(()=>{const target=document.getElementById(id)||document.getElementById('main');
     if(!target)return;if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
     target.focus({preventScroll:false});
   },60);
 });
 dialog.addEventListener('close',()=>{remember();const focus=opener&&opener!==document.body&&opener.isConnected?opener:trigger;focus?.focus();});
 if(!seen()){if(document.getElementById('workspace-shell')?.hidden&&typeof document.addEventListener==='function')document.addEventListener('workspace:enter',open,{once:true});else open();}
})();
