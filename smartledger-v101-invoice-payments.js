/* SmartLedger v101 — invoice-wise receipt/payment allocation. */
(function(){
"use strict";
if(window.__SL_V101__)return;window.__SL_V101__=true;
const $=s=>document.querySelector(s),num=v=>Number.isFinite(Number(v))?Number(v):0;
function invoiceOutstanding(type,tx){
 if(!tx)return 0;const sales=type==="Customer",returns=get(sales?"salesReturns":"purchaseReturns").filter(x=>String(x.originalId)===String(tx.id)&&(!x.settlement||x.settlement==="balance"));
 const returnTotal=returns.reduce((s,x)=>s+num(x.amount)+(typeof returnMetric==="function"?num(returnMetric(x,tx,"tax")):0),0);
 const allocated=get("payments").filter(x=>x.type===type&&x.party===tx.party&&String(x.invoiceId||"")===String(tx.id)).reduce((s,x)=>s+num(x.amount),0);
 return Math.max(0,num(tx.total)-num(tx.paid)-returnTotal-allocated);
}
function invoiceRows(type,party){const sales=type==="Customer",tx=get(sales?"sales":"purchases");return tx.filter(x=>x.party===party).map(x=>({tx:x,due:invoiceOutstanding(type,x)})).filter(x=>x.due>.004).sort((a,b)=>String(a.tx.date||"").localeCompare(String(b.tx.date||"")))}
window.refreshPayInvoices=function(){
 const type=$("#paytype")?.value||"Customer",party=$("#payparty")?.value||"",select=$("#payinvoice");if(!select)return;
 const rows=invoiceRows(type,party);select.innerHTML='<option value="">On-account payment · no invoice allocation</option>'+rows.map(x=>'<option value="'+String(x.tx.id).replace(/"/g,"&quot;")+'">'+String(x.tx.invoice||"Invoice").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+' · Due '+money(x.due)+'</option>').join("");
 window.showPaymentInvoiceDue();
};
window.showPaymentInvoiceDue=function(){
 const type=$("#paytype")?.value||"Customer",id=$("#payinvoice")?.value||"",party=$("#payparty")?.value||"",box=$("#payInvoiceDue");if(!box)return;
 if(!id){box.textContent="This payment will remain on the party account and will not be assigned to a specific invoice.";return}
 const tx=get(type==="Customer"?"sales":"purchases").find(x=>String(x.id)===String(id)&&x.party===party);
 box.textContent=tx?"Outstanding on "+(tx.invoice||"invoice")+": "+money(invoiceOutstanding(type,tx)):"Selected invoice is no longer available.";
};
window.refreshPayParties=function(){
 const type=$("#paytype")?.value||"Customer",select=$("#payparty");if(!select)return;
 const list=get(type==="Customer"?"customers":"suppliers"),current=select.value;
 select.innerHTML=list.map(x=>'<option value="'+String(x.name||"").replace(/"/g,"&quot;")+'">'+itemEscape(x.name||"")+'</option>').join("");
 if(list.some(x=>x.name===current))select.value=current;
 window.refreshPayInvoices();
};
window.paymentForm=function(){
 const customers=get("customers");
 modal("Record receipt / payment",'<form onsubmit="savePayment(event)"><div class="formgrid">'+field("Date","paydate","date",'value="'+today+'"')+'<div class="field"><label>Entry type</label><select id="paytype" onchange="refreshPayParties()"><option>Customer</option><option>Supplier</option></select></div><div class="field full"><label>Party</label><select id="payparty" onchange="refreshPayInvoices()">'+customers.map(x=>'<option value="'+itemEscape(x.name)+'">'+itemEscape(x.name)+'</option>').join("")+'</select></div><div class="field full"><label>Allocate to invoice (optional)</label><select id="payinvoice" onchange="showPaymentInvoiceDue()"><option value="">On-account payment · no invoice allocation</option></select><small id="payInvoiceDue" class="muted">Choose an invoice to allocate this receipt or payment.</small></div>'+field("Amount (₹)","payamount","number",'step="any" min="0.01"')+'<div class="field"><label>Payment mode</label><select id="paymode"><option>Cash</option><option>UPI</option><option>Bank</option><option>Cheque</option></select></div>'+field("Receipt / reference number","payref")+'</div><p><button class="btn primary">Save payment</button></p></form>');
 window.refreshPayInvoices();
};
window.savePayment=function(e){
 e.preventDefault();const amount=num($("#payamount")?.value),party=$("#payparty")?.value||"",date=$("#paydate")?.value||"",type=$("#paytype")?.value||"Customer",invoiceId=$("#payinvoice")?.value||"";
 if(!date)return alert("Select a payment date");if(amount<=0)return alert("Enter a valid amount");if(!party)return alert("Select a customer or supplier");
 let tx=null;if(invoiceId){tx=get(type==="Customer"?"sales":"purchases").find(x=>String(x.id)===String(invoiceId)&&x.party===party);if(!tx)return alert("The selected invoice no longer belongs to this party.");const due=invoiceOutstanding(type,tx);if(amount>due+.004)return alert("Payment exceeds the invoice outstanding balance of "+money(due)+".");}
 const mode=$("#paymode")?.value||"Cash",reference=$("#payref")?.value.trim()||"",record={id:Date.now(),date,type,party,amount,mode,method:mode,reference,invoiceId:tx?String(tx.id):"",invoice:tx?(tx.invoice||""):"",allocation:tx?"Invoice":"On-account"};
 const payments=get("payments");payments.push(record);const cash=get("cash");cash.push({date,type:type==="Customer"?"Money In":"Money Out",method:mode,note:type+" payment "+(record.invoice?"for "+record.invoice+" ":"")+reference,amount});
 const cashAccount=/bank|upi|cheque/i.test(mode)?"1010":"1000";
 const journalLines=type==="Customer"?[{account:cashAccount,debit:amount,credit:0},{account:"1100",debit:0,credit:amount}]:[{account:"2000",debit:amount,credit:0},{account:cashAccount,debit:0,credit:amount}];
 const accounting=window.smartLedgerV86;let journal=null,updates=new Map([[db.payments,JSON.stringify(payments)],[db.cash,JSON.stringify(cash)]]);
 if(typeof accounting?.prepareJournal==="function"){journal=accounting.prepareJournal("payment:"+record.id,date,(type==="Customer"?"Customer receipt ":"Supplier payment ")+reference,journalLines);if(!journal)return alert("Payment was not saved: its accounting entry failed validation. Check the date, amount and ledger data.");const existing=JSON.parse(localStorage.getItem("sl_account_journals")||"[]");if(!Array.isArray(existing))return alert("Payment was not saved: the accounting journal store is damaged.");existing.push(journal);updates.set("sl_account_journals",JSON.stringify(existing));}
 if(!commitLocalUpdates(updates,"Payment"))return;
 if(!journal&&accounting?.postJournal&&!accounting.postJournal("payment:"+record.id,date,(type==="Customer"?"Customer receipt ":"Supplier payment ")+reference,journalLines))return alert("Payment was saved, but its journal could not be posted. Reconcile this entry before closing the books.");
 closeModal();render();
};
window.SmartLedgerV101={version:"101.0",invoiceOutstanding};
})();