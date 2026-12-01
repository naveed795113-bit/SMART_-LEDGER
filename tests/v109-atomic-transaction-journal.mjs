import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { JSDOM, VirtualConsole } from "jsdom";

const alerts=[],errors=[];
const vc=new VirtualConsole();
vc.on("jsdomError",e=>errors.push(e.message));
const dom=new JSDOM(readFileSync("index.html","utf8"),{
  url:"https://smartledger.test/",
  runScripts:"dangerously",
  pretendToBeVisual:true,
  virtualConsole:vc,
  beforeParse(w){
    w.matchMedia=()=>({matches:false,addEventListener(){}});
    w.alert=m=>alerts.push(String(m));
    w.confirm=()=>true;
    w.URL.createObjectURL=()=>"blob:test";
    w.URL.revokeObjectURL=()=>{};
    w.HTMLAnchorElement.prototype.click=function(){};
  }
});
const w=dom.window;
await new Promise(resolve=>setTimeout(resolve,50));
w.localStorage.setItem("sl_items",JSON.stringify([{name:"Rice",code:"R-01",qty:10,unit:"kg",purchase:10,price:20,gst:0,minStock:0}]));
w.localStorage.setItem("sl_batches","[]");
w.localStorage.setItem("sl_sales","[]");
w.localStorage.setItem("sl_cash","[]");
w.localStorage.setItem("sl_customers","[]");
w.localStorage.setItem("sl_account_journals","[]");
w.eval(readFileSync("smartledger-v86-parity-engine.js","utf8"));

function submitSale(invoice){
  w.transactionForm("sales");
  const row=w.document.querySelector(".txnline");
  const select=row.querySelector(".txitem");
  select.value="0";
  w.txnRate(select);
  row.querySelector(".txqty").value="1";
  row.querySelector(".txrate").value="20";
  row.querySelector(".txgst").value="0";
  w.document.querySelector("#tdate").value="2026-12-01";
  w.document.querySelector("#tinvoice").value=invoice;
  w.document.querySelector("#tparty").value="Walk-in";
  w.document.querySelector("#tpaid").value="0";
  w.updateTxnTotals();
  w.document.querySelector("#modalbody form").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
}
const originalSetItem=w.Storage.prototype.setItem;
let failJournalOnce=true;
w.Storage.prototype.setItem=function(key,value){
  if(key==="sl_account_journals"&&failJournalOnce){failJournalOnce=false;throw new Error("simulated journal storage failure")}
  return originalSetItem.call(this,key,value);
};
submitSale("ATOMIC-FAIL");
w.Storage.prototype.setItem=originalSetItem;
assert.equal(failJournalOnce,false,"journal write failure was actually injected");
assert.deepEqual(JSON.parse(w.localStorage.getItem("sl_sales")),[],"sale record is rolled back when journal posting fails");
assert.equal(JSON.parse(w.localStorage.getItem("sl_items"))[0].qty,10,"stock quantity is rolled back when journal posting fails");
assert.deepEqual(JSON.parse(w.localStorage.getItem("sl_batches")),[],"batch stock is restored when journal posting fails");
assert.deepEqual(JSON.parse(w.localStorage.getItem("sl_cash")),[],"cashbook is restored when journal posting fails");
assert.deepEqual(JSON.parse(w.localStorage.getItem("sl_account_journals")),[],"failed journal does not leave a partial entry");
assert.ok(alerts.some(x=>/accounting journal could not be posted/i.test(x)),"user is told the sale was not saved");

submitSale("ATOMIC-OK");
assert.equal(JSON.parse(w.localStorage.getItem("sl_sales")).length,1,"normal sale still saves after a failed attempt");
assert.equal(JSON.parse(w.localStorage.getItem("sl_items"))[0].qty,9,"successful sale updates stock once");
assert.equal(JSON.parse(w.localStorage.getItem("sl_account_journals")).length,1,"successful sale posts exactly one balanced journal");
assert.equal(errors.length,0,"no runtime errors: "+errors.join("; "));
console.log("PASS sale, stock, batch, cashbook and accounting journal rollback on journal storage failure.");
dom.window.close();