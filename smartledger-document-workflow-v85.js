/* SmartLedger v85 — transaction-backed document workflow control. */
(function(){
"use strict";
if(window.__SL_WORKFLOW_V85__)return;window.__SL_WORKFLOW_V85__=true;
const $=s=>document.querySelector(s),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),num=v=>Number(v)||0;
const read=k=>{try{let v=JSON.parse(localStorage.getItem("sl_ent_"+k)||"[]");return Array.isArray(v)?v:[]}catch(_){return[]}},write=(k,v)=>localStorage.setItem("sl_ent_"+k,JSON.stringify(v));
const get=k=>typeof window.get==="function"?window.get(k):[];
const notify=m=>typeof window.toast==="function"?window.toast(m):alert(m);
function reconcile(){
 const sales=get("sales"),purchases=get("purchases"),quotes=read("quotes"),orders=read("sales_orders"),pos=read("purchase_orders");let changed=0;
 quotes.forEach(q=>{if(q.status==="Preparing"){const tx=sales.find(t=>String(t.invoice)===String(q.invoice));if(tx){q.status="Converted";q.convertedAt=q.convertedAt||new Date().toISOString()}else{q.status="Draft";delete q.invoice;delete q.preparingAt}changed++}});
 orders.forEach(o=>{if(o.status==="Preparing"){const tx=sales.find(t=>String(t.invoice)===String(o.invoice));if(tx){o.status="Fulfilled";o.fulfilledAt=o.fulfilledAt||new Date().toISOString()}else{o.status="Open";delete o.invoice}changed++}});
 pos.forEach(p=>{if(p.status==="Receiving"){const tx=purchases.find(t=>String(t.invoice)===String(p.receivingInvoice));if(tx){p.status="Received";p.receivedInvoice=tx.invoice;p.receivedAt=p.receivedAt||new Date().toISOString()}else{p.status="Open";delete p.receivingInvoice}changed++}});
 if(changed){write("quotes",quotes);write("sales_orders",orders);write("purchase_orders",pos)}
 return changed;
}
function wrapSave(name,key,refSelector){
 const old=window[name];if(typeof old!=="function"||old.__v85)return;
 const fn=function(e){const ref=$(refSelector)?.value?.trim().toLowerCase();const list=read(key);if(ref&&list.some(x=>String(x.ref||"").trim().toLowerCase()===ref)){notify("This document number already exists. Use a unique number.");return}return old.apply(this,arguments)};
 fn.__v85=true;window[name]=fn;
}
function cancel(kind,id){
 const key=kind==="quote"?"quotes":kind==="order"?"sales_orders":"purchase_orders",a=read(key),x=a.find(z=>String(z.id)===String(id));if(!x)return;
 const linked=kind==="quote"?get("sales").some(t=>String(t.invoice)===String(x.invoice)):kind==="order"?get("sales").some(t=>String(t.invoice)===String(x.invoice)):get("purchases").some(t=>String(t.invoice)===String(x.receivingInvoice));
 if(linked)return notify("A posted transaction is linked. Use the original transaction's return/cancellation workflow; this document cannot be cancelled here.");
 if(!confirm("Cancel "+kind+" "+x.ref+"? This does not create or change stock, cash or ledger entries."))return;
 x.status="Cancelled";x.cancelledAt=new Date().toISOString();write(key,a);page();
}
function resume(kind,id){
 const key=kind==="quote"?"quotes":kind==="order"?"sales_orders":"purchase_orders",a=read(key),x=a.find(z=>String(z.id)===String(id));if(!x)return;
 if(kind==="quote"){if(x.status==="Converted")return notify("This quotation is already invoiced.");window.entConvertQuote(id)}
 if(kind==="order"){if(x.status==="Fulfilled")return notify("This order is already fulfilled.");window.entFulfilOrder(id)}
 if(kind==="po"){if(x.status==="Received")return notify("This purchase order is already received.");window.entReceivePO(id)}
}
function page(){
 const q=read("quotes"),o=read("sales_orders"),p=read("purchase_orders"),s=get("sales"),b=get("purchases"),all=[...q.map(x=>({...x,kind:"quote"})),...o.map(x=>({...x,kind:"order"})),...p.map(x=>({...x,kind:"po"}))],pending=all.filter(x=>["Preparing","Receiving"].includes(x.status)),open=all.filter(x=>["Draft","Open"].includes(x.status)),cancelled=all.filter(x=>x.status==="Cancelled"),done=all.filter(x=>["Converted","Fulfilled","Received"].includes(x.status));
 document.body.classList.remove("module-dashboard");document.body.classList.add("module-other");$("#pagetitle").textContent="Document Workflow";
 const row=x=>{let kind=x.kind,label=kind==="quote"?"Quotation":kind==="order"?"Sales order":"Purchase order",action=kind==="quote"?"entConvertQuote":kind==="order"?"entFulfilOrder":"entReceivePO";return '<tr><td>'+label+'</td><td>'+esc(x.ref)+'</td><td>'+esc(x.party)+'</td><td>'+esc(x.date)+'</td><td>'+esc(x.status)+'</td><td>'+(["Draft","Open","Preparing","Receiving"].includes(x.status)?'<button class="btn small" onclick="sl85Resume(\''+kind+'\',\''+esc(x.id)+'\')">Continue</button> <button class="btn small" onclick="sl85Cancel(\''+kind+'\',\''+esc(x.id)+'\')">Cancel</button>':'—')+'</td></tr>'};
 $("#view").innerHTML='<div class="welcome"><div><h1>Document workflow control</h1><div class="muted">Quotations, sales orders and purchase orders linked to posted invoices</div></div><button class="btn primary" onclick="sl85Reconcile()">↻ Reconcile statuses</button></div><div class="grid"><div class="card"><div class="statlabel">Open / draft</div><div class="stat">'+open.length+'</div></div><div class="card"><div class="statlabel">Pending conversion</div><div class="stat">'+pending.length+'</div></div><div class="card"><div class="statlabel">Completed</div><div class="stat">'+done.length+'</div></div><div class="card"><div class="statlabel">Cancelled</div><div class="stat">'+cancelled.length+'</div></div></div><div class="section card"><h2>All document workflows</h2><div class="tablewrap"><table><thead><tr><th>Type</th><th>Number</th><th>Party</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>'+all.slice().reverse().map(row).join("")+'</tbody></table></div></div><div class="section card"><h2>Posted transaction registers</h2><p>Sales invoices: <b>'+s.length+'</b> · Purchase bills: <b>'+b.length+'</b></p><p class="muted">A quotation/order is not a posted sale. A purchase order is not received stock. Only saving the corresponding invoice or bill changes inventory and accounting. Cancelling an unposted document never changes stock or balances.</p></div>';
}
function reconcileAndRender(){let n=reconcile();notify(n+" pending document status(es) reconciled.");page()}
window.sl85Resume=resume;window.sl85Cancel=cancel;window.sl85Reconcile=reconcileAndRender;window.sl85Render=page;
wrapSave("entSaveQuote","quotes","#eqref");wrapSave("entSaveOrder","sales_orders","#eoref");wrapSave("entSavePO","purchase_orders","#eporef");
const oldGo=window.go;if(typeof oldGo==="function"&&!oldGo.__v85){const fn=function(p){if(p==="Document Workflow"){reconcile();page();return}return oldGo.apply(this,arguments)};fn.__v85=true;window.go=fn}
const oldMore=window.morePage;if(typeof oldMore==="function"&&!oldMore.__v85){const fn=function(){let r=oldMore.apply(this,arguments),host=$("#view");if(host&&!host.querySelector("#sl85-workflow")){let b=document.createElement("button");b.id="sl85-workflow";b.className="more-link";b.innerHTML='<span class="more-icon">⇄</span><span><b>Document Workflow</b><small>Manage quotations, sales orders and purchase orders</small></span><span class="more-arrow">›</span>';b.onclick=()=>go("Document Workflow");host.querySelector(".more-grid")?.prepend(b)}return r};fn.__v85=true;window.morePage=fn}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",reconcile,{once:true});else reconcile();
})();