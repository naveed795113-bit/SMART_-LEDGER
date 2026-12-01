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
w.eval(readFileSync("smartledger-v86-parity-engine.js","utf8"));

function seedExpense(id,amount=25){
  const expense={id,date:"2026-12-01",category:"Fuel",note:"Delivery",amount};
  w.localStorage.setItem("sl_expenses",JSON.stringify([expense]));
  w.localStorage.setItem("sl_cash",JSON.stringify([{id:"EXP-"+id,source:"expense",sourceId:id,date:expense.date,type:"Money Out",method:"Cash",note:"Expense: Fuel — Delivery",amount}]));
  w.localStorage.setItem("sl_account_journals",JSON.stringify([{
    id:"J-EXP-"+id,date:expense.date,reference:"EXP-"+id,sourceId:"expense:"+id,narration:"Expense Fuel",
    lines:[{account:"6030",debit:amount,credit:0},{account:"1000",debit:0,credit:amount}],
    status:"posted",postedAt:"2026-12-01T00:00:00.000Z"
  }]));
}
seedExpense(501);
w.deleteExpense(0);
let expenses=JSON.parse(w.localStorage.getItem("sl_expenses"));
let cash=JSON.parse(w.localStorage.getItem("sl_cash"));
let journals=JSON.parse(w.localStorage.getItem("sl_account_journals"));
assert.deepEqual(expenses,[],"successful expense deletion removes the expense record");
assert.deepEqual(cash,[],"successful expense deletion removes its linked cashbook movement");
assert.equal(journals.find(x=>x.sourceId==="expense:501").status,"reversed","expense deletion reverses its original journal");
assert.ok(journals.some(x=>x.sourceId.startsWith("reversal:expense:501:")),"expense deletion records a balanced reversal journal");

seedExpense(502);
const originalSetItem=w.Storage.prototype.setItem;
let failJournalOnce=true;
w.Storage.prototype.setItem=function(key,value){
  if(key==="sl_account_journals"&&failJournalOnce){failJournalOnce=false;throw new Error("simulated journal reversal failure")}
  return originalSetItem.call(this,key,value);
};
w.deleteExpense(0);
w.Storage.prototype.setItem=originalSetItem;
expenses=JSON.parse(w.localStorage.getItem("sl_expenses"));
cash=JSON.parse(w.localStorage.getItem("sl_cash"));
journals=JSON.parse(w.localStorage.getItem("sl_account_journals"));
assert.equal(failJournalOnce,false,"journal reversal failure was actually injected");
assert.equal(expenses.length,1,"failed expense deletion restores the expense");
assert.equal(cash.length,1,"failed expense deletion restores the cashbook movement");
assert.equal(journals.length,1,"failed expense deletion leaves no partial reversal journal");
assert.equal(journals[0].status,"posted","failed expense deletion preserves the original journal");
assert.ok(alerts.some(x=>/accounting reversal failed/i.test(x)),"failed expense deletion explains the rollback");

seedExpense(503);
w.editExpense(0);
w.document.querySelector("#exdate").value="2026-12-02";
w.document.querySelector("#excategory").value="Transport / Fuel";
w.document.querySelector("#exnote").value="Restock delivery";
w.document.querySelector("#examount").value="30";
w.document.querySelector("#modalbody form").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
expenses=JSON.parse(w.localStorage.getItem("sl_expenses"));
cash=JSON.parse(w.localStorage.getItem("sl_cash"));
journals=JSON.parse(w.localStorage.getItem("sl_account_journals"));
assert.equal(expenses[0].amount,30,"expense edit saves the new amount");
assert.equal(expenses[0].category,"Transport / Fuel","expense edit saves the new category");
assert.equal(cash[0].amount,30,"expense edit updates the linked cashbook amount");
assert.equal(cash[0].date,"2026-12-02","expense edit updates the linked cashbook date");
assert.equal(cash[0].note,"Expense: Transport / Fuel — Restock delivery","expense edit updates the linked cashbook description");
assert.equal(journals.find(x=>x.sourceId==="expense:503").status,"reversed","expense edit reverses the prior journal");
const editedJournal=journals.find(x=>x.sourceId.startsWith("expense-edit:503:"));
assert.ok(editedJournal,"expense edit posts a replacement journal");
assert.equal(editedJournal.lines.find(x=>x.debit>0)?.debit,30,"replacement journal reflects the edited amount");
assert.equal(errors.length,0,"no runtime errors: "+errors.join("; "));
console.log("PASS expense save/edit/delete keeps expense records, cashbook movements and journal reversals consistent.");
dom.window.close();