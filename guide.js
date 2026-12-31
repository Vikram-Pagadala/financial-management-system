
(function(){
 'use strict';
 const steps=[["Start with the monthly overview", "Choose a month to review sample income, expenses, net cash flow, category spending and bill status.", "overview", "Overview"], ["Explore sample accounts and ledger", "Create a sample account using a nickname beginning with Demo, then enter sample income or expense records. Account balances are calculated from opening amounts and stored entries.", "accounts", "Sample accounts"], ["Compare cash flow and track budgets", "Review rolling monthly cash flow, then use Budgets & spend to set one sample limit per category and month. Observe over-limit indicators as expense records change.", "budgets", "Budgets & spend"], ["Manage recurring bills", "Set an active or paused sample bill and due day. Record one sample bill expense in the selected month; this logs a local entry and never performs a real payment.", "bills", "Recurring bills"], ["Review goals and debt snapshots", "Track manually entered target/saved values and sample debt outstanding snapshots. They are independent of ledger balances and do not model interest or recommend actions.", "goals", "Goals and debt"], ["Download reports and review history", "Open Reports & exports. Choose From date and To date, adjust Search and Type, then click Download filtered CSV or Print / Save as PDF. Reset report dates returns to Month. Review local activity and export a workspace JSON for inspection. Reset recreates sample records; import is not implemented.", "reports", "Reports and activity"]];
/* Safe, non-modal spotlight. Only workflow navigation is automated. */
function createSpotlight(doc,win,dialog){
 let target=null,badge=null,timer=null,serial=0;
 const clear=()=>{serial++;if(timer!=null)win.clearTimeout?.(timer);target?.classList?.remove('guide-spotlight-target');badge?.remove?.();target=null;badge=null;};
 const position=()=>{if(!target||!badge)return;const r=target.getBoundingClientRect();if(r.bottom<0||r.top>win.innerHeight){badge.hidden=true;return}badge.hidden=false;badge.style.left=Math.max(8,Math.min(win.innerWidth-115,r.left+Math.min(30,r.width/2)))+'px';badge.style.top=(r.top>=42?Math.max(5,r.top-34):Math.min(win.innerHeight-34,r.bottom+6))+'px';badge.textContent=r.top>=42?'↓ Click here':'↑ Click here'};
 const show=(selector)=>{clear();const stamp=serial;timer=win.setTimeout(()=>{if(stamp!==serial||!dialog.open)return;const node=doc.querySelector?.(selector);if(!node||!node.getBoundingClientRect||node.getClientRects().length===0)return;target=node;target.classList.add('guide-spotlight-target');if(doc.createElement){badge=doc.createElement('span');badge.className='guide-spotlight-arrow';badge.setAttribute('aria-hidden','true');doc.body.append(badge)}target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const bounds=target.getBoundingClientRect(),panel=dialog.getBoundingClientRect?.();if(panel&&bounds.bottom>panel.top-12&&bounds.top<panel.bottom&&win.scrollBy){win.scrollBy({top:bounds.bottom-panel.top+30,behavior:'instant'})}position();},100)};
 win.addEventListener?.('scroll',position,true);win.addEventListener?.('resize',position);
 return {show,clear,focus(){target?.focus?.({preventScroll:true})},get target(){return target}};
}

 const targets=[["#month", "Click the Month selector to choose a sample reporting month."], ["[data-action=\"new-account\"]", "Click Add demo account to open the sample account form."], ["[data-action=\"new-budget\"]", "Click Add budget to open the category limit form."], ["[data-action=\"new-bill\"]", "Click Add bill to open a sample recurring bill form."], ["[data-action=\"new-goal\"]", "Click Add goal to open a sample goal form."], ["[data-action=\"export-csv\"]", "Click Export CSV to download the currently filtered sample ledger."]];
 const brand="PennyScope";
 const intro="Explore personal finance workflows using sample records only. This browser-local educational workspace does not connect to banks, offer financial advice or perform real payments.";
 const key='workspace-guide-seen-v1:'+brand;
 const dialog=document.getElementById('workspace-guide'),trigger=document.getElementById('workspace-guide-open');
 const title=document.getElementById('workspace-guide-title'),description=document.getElementById('workspace-guide-description');
 const progress=document.getElementById('workspace-guide-progress'),back=document.getElementById('workspace-guide-back');
 const next=document.getElementById('workspace-guide-next'),explore=document.getElementById('workspace-guide-explore');
 let index=0,opener=null;
 const spotlight=createSpotlight(document,window,dialog);
 function navigate(){if(index<1){spotlight.clear();return;}const step=steps[index-1];window.location.hash=step[2];spotlight.show(targets[index-1][0]);}
 function remember(){try{window.localStorage.setItem(key,'1');}catch(_){}}
 function seen(){try{return window.localStorage.getItem(key)==='1';}catch(_){return false;}}
 function render(){
   if(index===0){
     title.textContent='Welcome to '+brand;
     description.textContent=intro;
     progress.textContent='Quick tour · '+steps.length+' steps';
     explore.hidden=true;back.hidden=true;next.textContent='Start tour';
   }else{
     const step=steps[index-1];title.textContent=step[0];description.textContent=step[1]+" "+targets[index-1][1];
     progress.textContent='Step '+index+' of '+steps.length;
     explore.hidden=false;explore.textContent='Explore '+step[3];back.hidden=false;next.textContent=index===steps.length?'Finish':'Next';
   }
 }
 function open(){if(dialog.open||typeof dialog.showModal!=='function')return;opener=document.activeElement;index=0;render();(dialog.show?dialog.show():dialog.showModal());next.focus();}
 function close(){spotlight.clear();if(dialog.open)dialog.close();}
 trigger.addEventListener('click',open);
 document.getElementById('workspace-guide-close').addEventListener('click',close);
 document.getElementById('workspace-guide-skip').addEventListener('click',close);
 back.addEventListener('click',()=>{index=Math.max(0,index-1);render();if(dialog.show)navigate();next.focus();});
 next.addEventListener('click',()=>{if(index===steps.length){close();return;}index++;render();if(dialog.show)navigate();next.focus();});
 explore.addEventListener('click',()=>{
   if(index<1)return;const target=spotlight.target;const id=steps[index-1][2];if(target)opener=target;close();
   if(target&&dialog.show){target.focus({preventScroll:true});return;}
   window.location.hash=id;
   window.setTimeout(()=>{const target=document.getElementById(id)||document.getElementById('main');
     if(!target)return;if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
     target.focus({preventScroll:false});
   },60);
 });
 dialog.addEventListener('close',()=>{spotlight.clear();remember();const focus=opener&&opener!==document.body&&opener.isConnected?opener:trigger;focus?.focus();});
 document.getElementById('access-signout')?.addEventListener('click',close);
 document.addEventListener?.('keydown',event=>{if(dialog.open&&event.key==='Escape'){event.preventDefault();close();}});
 if(!seen()){if(document.getElementById('workspace-shell')?.hidden&&typeof document.addEventListener==='function')document.addEventListener('workspace:enter',open,{once:true});else open();}
})();
