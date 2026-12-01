import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { JSDOM, VirtualConsole } from "jsdom";

const errors=[],alerts=[];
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
w.localStorage.setItem("sl_items",JSON.stringify([{name:"Rice",code:"R-01",qty:7,unit:"kg",purchase:8,price:20,wholesale:15,gst:0,minStock:0}]));
w.localStorage.setItem("sl_batches",JSON.stringify([
  {id:"EXPIRED-LOT",item:"Rice",batchNo:"OLD-01",expiryDate:"2020-01-01",remaining:2,qtyReceived:2,purchaseRate:6},
  {id:"VALID-LOT",item:"Rice",batchNo:"NEW-01",expiryDate:"2099-12-31",remaining:5,qtyReceived:5,purchaseRate:9}
]));
w.localStorage.setItem("sl_sales","[]");
w.localStorage.setItem("sl_cash","[]");
w.localStorage.setItem("sl_payments","[]");
w.localStorage.setItem("sl_account_journals","[]");
w.eval(readFileSync("smartledger-v86-parity-engine.js","utf8"));

function fillSale(quantity,invoice,expectedAvailable){
  w.transactionForm("sales");
  const row=w.document.querySelector(".txnline");
  const select=row.querySelector(".txitem");
  select.value="0";
  w.txnRate(select);
  assert.match(row.querySelector(".txn-selected-product").textContent,new RegExp(expectedAvailable+" kg"),"sales product picker displays only non-expired stock");
  row.querySelector(".txqty").value=String(quantity);
  row.querySelector(".txrate").value="20";
  row.querySelector(".txgst").value="0";
  w.document.querySelector("#tdate").value="2026-12-01";
  w.document.querySelector("#tinvoice").value=invoice;
  w.document.querySelector("#tparty").value="Walk-in";
  w.document.querySelector("#tpaid").value="0";
  w.updateTxnTotals();
  w.document.querySelector("#modalbody form").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
}
fillSale(3,"FEFO-001",5);
let sales=JSON.parse(w.localStorage.getItem("sl_sales"));
let batches=JSON.parse(w.localStorage.getItem("sl_batches"));
let item=JSON.parse(w.localStorage.getItem("sl_items"))[0];
assert.equal(sales.length,1,"sale against valid stock is saved");
assert.equal(item.qty,4,"only the sold quantity is removed from inventory");
assert.equal(batches.find(x=>x.id==="EXPIRED-LOT").remaining,2,"expired stock is not consumed by a sale");
assert.equal(batches.find(x=>x.id==="VALID-LOT").remaining,2,"sale consumes eligible stock");
assert.deepEqual(sales[0].batchAllocations,[{batchId:"VALID-LOT",qty:3}],"sale allocation contains only non-expired batches");
const journal=JSON.parse(w.localStorage.getItem("sl_account_journals")).find(x=>x.sourceId==="sales:"+sales[0].id);
assert.ok(journal,"saved sale posts its accounting journal");
assert.equal(journal.lines.find(x=>x.account==="5000")?.debit,24,"cost of goods sold uses the configured moving-average item cost");

fillSale(3,"FEFO-002",2);
sales=JSON.parse(w.localStorage.getItem("sl_sales"));
batches=JSON.parse(w.localStorage.getItem("sl_batches"));
item=JSON.parse(w.localStorage.getItem("sl_items"))[0];
assert.equal(sales.length,1,"sale exceeding non-expired stock is rejected");
assert.equal(item.qty,4,"rejected sale leaves inventory unchanged");
assert.equal(batches.find(x=>x.id==="EXPIRED-LOT").remaining,2,"rejected sale leaves expired stock unchanged");
assert.equal(batches.find(x=>x.id==="VALID-LOT").remaining,2,"rejected sale leaves valid batch balances unchanged");
assert.ok(alerts.some(x=>/non-expired stock/i.test(x)),"user receives a clear expired-stock availability warning");
assert.equal(errors.length,0,"no runtime errors: "+errors.join("; "));
console.log("PASS expired lots excluded from sales, valid batch consumption, stock balance protection and COGS journal posting.");
dom.window.close();