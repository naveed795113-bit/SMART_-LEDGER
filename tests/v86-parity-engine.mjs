import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {JSDOM,VirtualConsole} from "jsdom";
const dom=new JSDOM('<!doctype html><html><body><div id="pagetitle"></div><div id="view"></div><div id="modal"><div id="modaltitle"></div><div id="modalbody"></div></div></body></html>',{url:"https://smartledger.test",runScripts:"dangerously",pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
 w.get=k=>{try{return JSON.parse(w.localStorage.getItem("sl_"+k)||"[]")}catch{return[]}};
 w.toast=()=>{};w.alert=()=>{};w.confirm=()=>true;w.closeModal=()=>{};w.saveReturn=(e,k)=>{w.localStorage.setItem("sl_"+(k==="sales"?"salesReturns":"purchaseReturns"),JSON.stringify([{id:"ret1",date:"2026-11-28",amount:40,tax:2,cost:25,settlement:"balance",kind:"Sales return",invoice:"INV-1"}]))};w.saveAdjustment=()=>{w.localStorage.setItem("sl_adjustments",JSON.stringify([{id:"adj1",date:"2026-11-28",item:"Rice",before:20,after:18}]))};w.saveEditExpense=(e,i)=>{let a=JSON.parse(w.localStorage.getItem("sl_expenses")||"[]");a[i]={...a[i],amount:200};w.localStorage.setItem("sl_expenses",JSON.stringify(a))};w.deleteExpense=i=>{let a=JSON.parse(w.localStorage.getItem("sl_expenses")||"[]");a.splice(i,1);w.localStorage.setItem("sl_expenses",JSON.stringify(a))};w.deleteTransaction=(k,id)=>{let a=JSON.parse(w.localStorage.getItem("sl_"+k)||"[]").filter(x=>String(x.id)!==String(id));w.localStorage.setItem("sl_"+k,JSON.stringify(a))};w.saveTransaction=(e,k)=>{let a=JSON.parse(w.localStorage.getItem("sl_"+k)||"[]");a.push({id:k==="sales"?"auto-sale":"auto-purchase",date:"2026-11-28",invoice:k==="sales"?"AUTO-SI":"AUTO-PI",total:105,taxable:100,tax:5,paid:25,method:"UPI",cost:k==="sales"?60:0});w.localStorage.setItem("sl_"+k,JSON.stringify(a))};w.savePayment=()=>{let a=JSON.parse(w.localStorage.getItem("sl_payments")||"[]");a.push({id:"auto-pay",date:"2026-11-28",type:"Customer",party:"Customer A",amount:50,mode:"UPI",reference:"AUTO-R"});w.localStorage.setItem("sl_payments",JSON.stringify(a))};w.saveExpense=()=>{let a=JSON.parse(w.localStorage.getItem("sl_expenses")||"[]");a.push({id:"auto-exp",date:"2026-11-28",category:"Rent",amount:20});w.localStorage.setItem("sl_expenses",JSON.stringify(a))};w.saveCash=()=>{let a=JSON.parse(w.localStorage.getItem("sl_cash")||"[]");a.push({id:"auto-cash",date:"2026-11-28",type:"Money In",method:"Bank",amount:10,note:"Unclassified"});w.localStorage.setItem("sl_cash",JSON.stringify(a))};w.entGenerateRecurring=()=>{let a=JSON.parse(w.localStorage.getItem("sl_expenses")||"[]");a.push({id:"rec1",date:"2026-11-28",category:"Rent",note:"Recurring: shop rent",amount:30});w.localStorage.setItem("sl_expenses",JSON.stringify(a))};w.go=p=>{w.document.querySelector("#view").textContent=p};
}});
const w=dom.window,ls=w.localStorage;
const put=(k,v)=>ls.setItem("sl_"+k,JSON.stringify(v));
put("items",[{name:"Rice",qty:20,purchase:70,price:100,gst:5,unit:"kg"},{name:"Oil",qty:10,purchase:120,price:150,gst:5,unit:"ltr"}]);
put("customers",[{name:"Customer A"}]);put("suppliers",[{name:"Supplier A"}]);
put("payments",[{id:"pay1",type:"Customer",party:"Customer A",amount:150,reference:"R-1",date:"2026-11-28",mode:"UPI"}]);
put("sales",[{id:11,invoice:"INV-1",party:"Customer A",date:"2026-11-28",total:300,paid:50,balanceDue:250}]);
put("cash",[{id:"cash1",date:"2026-11-28",type:"Money In",method:"UPI",note:"Receipt",amount:150}]);
ls.setItem("sl_ent_bank_entries",JSON.stringify([{id:"bank1",date:"2026-11-28",description:"UPI receipt",amount:150,direction:"Credit",status:"Unmatched"}]));
w.eval(readFileSync("smartledger-v86-parity-engine.js","utf8"));
assert.equal(w.smartLedgerV86.version,86);
w.go("Workflow Centre");w.document.querySelector("#qnew").click();assert.equal(w.document.querySelector("#modal").classList.contains("show"),true,"document modal opens visibly");
w.document.querySelector("#sl86-party").value="Customer A";
let rows=[...w.document.querySelectorAll("#sl86-lines .sl86-line")];
rows[0].querySelector(".sl86-item").value="0";rows[0].querySelector(".sl86-qty").value="2";rows[0].querySelector(".sl86-rate").value="100";rows[0].querySelector(".sl86-gst").value="5";
w.document.querySelector("#sl86-add").click();rows=[...w.document.querySelectorAll("#sl86-lines .sl86-line")];
rows[1].querySelector(".sl86-item").value="1";rows[1].querySelector(".sl86-qty").value="1";rows[1].querySelector(".sl86-rate").value="150";rows[1].querySelector(".sl86-gst").value="5";
w.document.querySelector("#sl86-form").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
let quote=JSON.parse(ls.getItem("sl_ent_quotes"))[0];assert.equal(quote.lines.length,2);assert.equal(quote.total,367.5);
function createMultiDoc(open,storage,party){open();w.document.querySelector("#sl86-party").value=party;let rr=[...w.document.querySelectorAll("#sl86-lines .sl86-line")];rr[0].querySelector(".sl86-item").value="0";rr[0].querySelector(".sl86-qty").value="1";rr[0].querySelector(".sl86-rate").value="100";w.document.querySelector("#sl86-add").click();rr=[...w.document.querySelectorAll("#sl86-lines .sl86-line")];rr[1].querySelector(".sl86-item").value="1";rr[1].querySelector(".sl86-qty").value="2";rr[1].querySelector(".sl86-rate").value="150";w.document.querySelector("#sl86-form").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));let saved=JSON.parse(ls.getItem(storage));assert.equal(saved.at(-1).lines.length,2,storage+" supports multiple item lines");}
createMultiDoc(w.entOrderForm,"sl_ent_sales_orders","Customer A");
createMultiDoc(w.entPOForm,"sl_ent_purchase_orders","Supplier A");
w.sl86AllocationForm();w.document.querySelector("#sl86-amount").value="100";
w.document.querySelector("#sl86-alloc").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
let sales=JSON.parse(ls.getItem("sl_sales"));assert.equal(sales[0].paid,50,"payment allocation does not duplicate receipt posting");assert.equal(sales[0].balanceDue,150);
assert.equal(JSON.parse(ls.getItem("sl_ent_allocations")).length,1);
w.sl86MatchBank("bank1");assert.equal(JSON.parse(ls.getItem("sl_ent_bank_entries"))[0].status,"Matched");assert.equal(JSON.parse(ls.getItem("sl_ent_reconciliations")).length,1);
const csv="Date,Description,Debit,Credit,Reference\n28/11/2026,\"ATM, withdrawal\",25,0,TXN-1";assert.equal(JSON.stringify(w.sl86ImportBankCsv(csv)),JSON.stringify({added:1,skipped:0}));assert.equal(JSON.stringify(w.sl86ImportBankCsv(csv)),JSON.stringify({added:0,skipped:1}),"duplicate statement rows are skipped");assert.equal(JSON.parse(ls.getItem("sl_ent_bank_entries")).length,2);
let book=JSON.parse(ls.getItem("sl_cash"));book.push({id:"cash2",date:"2026-11-27",type:"Money Out",method:"Bank",note:"ATM withdrawal",amount:25});ls.setItem("sl_cash",JSON.stringify(book));let imported=JSON.parse(ls.getItem("sl_ent_bank_entries"))[1];w.sl86MatchBank(imported.id,"cash2");assert.equal(JSON.parse(ls.getItem("sl_ent_bank_entries"))[1].status,"Matched","manual match permits bank posting-date differences");assert.equal(JSON.parse(ls.getItem("sl_ent_reconciliations")).length,2);
const ok=w.smartLedgerV86.postJournal("test-source","2026-11-28","Test journal",[{account:"1000",debit:100,credit:0},{account:"4000",debit:0,credit:100}]);
assert.equal(ok,true);assert.equal(w.smartLedgerV86.postJournal("test-source","2026-11-28","Duplicate",[{account:"1000",debit:100,credit:0},{account:"4000",debit:0,credit:100}]),false);
assert.equal(JSON.parse(ls.getItem("sl_account_journals")).length,1);
w.saveReturn({}, "sales");assert.equal(JSON.parse(ls.getItem("sl_account_journals")).length,2,"sales return posts balanced reversals");
w.saveAdjustment({});assert.equal(JSON.parse(ls.getItem("sl_account_journals")).length,3,"stock adjustment posts inventory and variance entries");
put("expenses",[{id:"ex1",date:"2026-11-28",category:"Rent",amount:100}]);
assert.equal(w.smartLedgerV86.postJournal("expense:ex1","2026-11-28","Expense Rent",[{account:"6000",debit:100,credit:0},{account:"1000",debit:0,credit:100}]),true);
w.saveEditExpense({},0);let journals=JSON.parse(ls.getItem("sl_account_journals"));assert.equal(journals.filter(x=>x.status==="reversed").length,1,"expense edit reverses the old posting");assert.equal(journals.filter(x=>x.status==="posted").length,5,"expense edit posts its new amount");
w.deleteExpense(0);journals=JSON.parse(ls.getItem("sl_account_journals"));assert.equal(journals.find(x=>x.sourceId.startsWith("expense-edit:ex1:"))?.status,"reversed","expense deletion reverses the active expense posting");assert.ok(journals.some(x=>x.sourceId.startsWith("reversal:expense-edit:ex1:")),"expense deletion creates a reversal journal");
put("sales",[{id:77,invoice:"INV-DEL",party:"Customer A",total:100,paid:0,date:"2026-11-28"}]);
assert.equal(w.smartLedgerV86.postJournal("sales:77","2026-11-28","Sales invoice INV-DEL",[{account:"1100",debit:100,credit:0},{account:"4000",debit:0,credit:100}]),true);
w.deleteTransaction("sales",77);journals=JSON.parse(ls.getItem("sl_account_journals"));assert.equal(journals.some(x=>x.sourceId.startsWith("reversal:sales:77:")) ,true,"deleted invoices receive a reversal journal");
w.saveTransaction({},"sales");w.saveTransaction({},"purchases");w.savePayment();w.saveExpense();w.saveCash();journals=JSON.parse(ls.getItem("sl_account_journals"));
for(const source of ["sales:auto-sale","purchases:auto-purchase","payment:auto-pay","expense:auto-exp","cash:auto-cash"]){let j=journals.find(x=>x.sourceId===source);assert.ok(j,"automatic journal exists for "+source);let d=j.lines.reduce((s,x)=>s+Number(x.debit||0),0),cr=j.lines.reduce((s,x)=>s+Number(x.credit||0),0);assert.equal(d,cr,"automatic journal balances for "+source)}
w.entGenerateRecurring();journals=JSON.parse(ls.getItem("sl_account_journals"));let recurring=journals.find(x=>x.sourceId==="recurring-expense:rec1");assert.ok(recurring,"generated recurring expenses are posted as accrued expenses");assert.equal(recurring.lines.reduce((s,x)=>s+Number(x.debit||0),0),recurring.lines.reduce((s,x)=>s+Number(x.credit||0),0));


console.log("PASS SmartLedger v86: multi-item quotation and sales/purchase orders, allocation balance update, bank reconciliation CSV import, balanced/idempotent journals, returns, stock adjustments, and journal reversals on edits/deletions and automatic posting for sales, purchases, receipts, expenses, recurring expenses and cash.");