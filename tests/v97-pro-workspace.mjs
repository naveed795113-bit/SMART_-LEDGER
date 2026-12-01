import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";

const source=fs.readFileSync(new URL("../smartledger-v97-unified-pro-workspace.js",import.meta.url),"utf8");
const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
const sw=fs.readFileSync(new URL("../sw.js",import.meta.url),"utf8");
assert.ok(html.includes('smartledger-v97-unified-pro-workspace.js?v=98.0'),"v97 workspace is loaded by the app");
assert.ok(sw.includes('smartledger-v97-unified-pro-workspace.js?v=98.0'),"v97 workspace is precached for offline use");

const dom=new JSDOM("<!doctype html><html><head></head><body><header class='top'><strong id='pagetitle'>Dashboard</strong><div class='topright'></div></header><nav id='nav'></nav><main id='view'></main></body></html>",{url:"https://smartledger.test/",runScripts:"outside-only",pretendToBeVisual:true});
const w=dom.window;
const records={
  items:[{name:"Rice",code:"R-01",hsn:"1006",qty:18,unit:"kg",purchase:55,price:62}],
  customers:[{name:"Test Customer",phone:"9990001111"}],
  suppliers:[{name:"Test Supplier",phone:"9990002222"}],
  sales:[{id:1,date:"2026-11-15",invoice:"S-101",party:"Test Customer",total:620,paid:200,dueDate:"2099-12-31",taxable:590,tax:30}],
  purchases:[{id:2,date:"2026-11-16",invoice:"P-101",party:"Test Supplier",total:400,paid:150,taxable:380,tax:20}],
  expenses:[{id:3,date:"2026-11-17",category:"Fuel",note:"Delivery",amount:80}],
  payments:[{id:4,date:"2026-11-18",type:"Customer",party:"Test Customer",mode:"Cash",amount:50,reference:"RC-1"}],
  cash:[{id:5,date:"2026-11-19",type:"Money In",method:"Cash",note:"Receipt",amount:50}]
};
for(const [k,v] of Object.entries(records))w.localStorage.setItem("sl_"+k,JSON.stringify(v));
w.get=k=>{try{return JSON.parse(w.localStorage.getItem("sl_"+k)||"[]")}catch{return[]}};
w.toast=m=>{w.lastToast=m};
w.render=()=>{w.document.querySelector("#view").innerHTML="<p>Base route: "+w.document.querySelector("#pagetitle").textContent+"</p>"};
w.go=p=>{w.document.querySelector("#pagetitle").textContent=p;w.render()};
w.eval(source);
w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
await new Promise(r=>setTimeout(r,0));

assert.equal(w.smartLedgerV97.version,"98.0");
assert.ok(w.document.querySelector("#sl97-search-trigger"),"global search control is installed");
assert.ok(w.document.querySelector('#nav [data-page="Report Centre"]'),"Report Centre is added to desktop navigation");

w.document.querySelector("#sl97-search-trigger").click();
const input=w.document.querySelector("#sl97-search-input");
input.value="Rice";input.dispatchEvent(new w.Event("input",{bubbles:true}));
assert.match(w.document.querySelector("#sl97-search-results").textContent,/Rice/,"global search finds inventory records");
w.document.querySelector("#sl97-search-results button").click();
assert.equal(w.document.querySelector("#pagetitle").textContent,"Items","search result opens the correct module");

w.go("Report Centre");
assert.match(w.document.querySelector("#view").textContent,/Report Centre/,"Report Centre route renders");
w.document.querySelector("#sl97-report").value="Sales summary";
w.document.querySelector("#sl97-from").value="2026-11-01";w.document.querySelector("#sl97-to").value="2026-11-30";
w.document.querySelector("#sl97-apply").click();
assert.match(w.document.querySelector("#sl97-output").textContent,/S-101/,"filtered sales report uses saved invoice data");

assert.match(w.document.querySelector("#sl97-output").textContent,/Test Customer/,"sales report includes customer");
// Report filters must only constrain dimensions represented by the selected report.
w.document.querySelector("#sl97-category").value="Fuel";
w.document.querySelector("#sl97-category").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.match(w.document.querySelector("#sl97-output").textContent,/S-101/,"expense category filter does not erase unrelated sales rows");
w.document.querySelector("#sl97-category").value="";
w.document.querySelector("#sl97-category").dispatchEvent(new w.Event("input",{bubbles:true}));
w.document.querySelector("#sl97-party").value="Test Supplier";
w.document.querySelector("#sl97-party").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.doesNotMatch(w.document.querySelector("#sl97-output").textContent,/S-101/,"party filter is scoped to the selected report's party column");
w.document.querySelector("#sl97-party").value="";
w.document.querySelector("#sl97-party").dispatchEvent(new w.Event("input",{bubbles:true}));
w.document.querySelector("#sl97-from").value="2026-11-20";
w.document.querySelector("#sl97-to").value="2026-11-01";
w.document.querySelector("#sl97-from").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.match(w.document.querySelector("#sl97-output").textContent,/start date must be on or before the end date/i,"invalid date ranges are rejected visibly");
w.document.querySelector("#sl97-from").value="2026-11-01";
w.document.querySelector("#sl97-to").value="2026-11-30";
w.document.querySelector("#sl97-to").dispatchEvent(new w.Event("input",{bubbles:true}));
w.document.querySelector("#sl97-report").value="Payment register";
w.document.querySelector("#sl97-report").dispatchEvent(new w.Event("change",{bubbles:true}));
w.document.querySelector("#sl97-method").value="Cash";
w.document.querySelector("#sl97-method").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.match(w.document.querySelector("#sl97-output").textContent,/RC-1/,"payment mode filter matches payment register method");
assert.match(w.document.querySelector("#sl97-output").textContent,/Cash/,"legacy mode field is displayed as the payment method");


w.go("Receivables Aging");
w.document.querySelector("#sl97-from").value="2026-11-01";w.document.querySelector("#sl97-to").value="2026-11-30";w.document.querySelector("#sl97-to").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.equal(w.document.querySelector("#sl97-report").value,"Receivables Aging","receivables aging route selects its matching report");
assert.match(w.document.querySelector("#sl97-output").textContent,/Test Customer/,"receivables aging report renders customer balances");
assert.equal(w.smartLedgerV97.aging(true)[0].bucket,"Not due","future-due receivables are not misclassified as overdue");
w.go("Payables Aging");
w.document.querySelector("#sl97-from").value="2026-11-01";w.document.querySelector("#sl97-to").value="2026-11-30";w.document.querySelector("#sl97-to").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.equal(w.document.querySelector("#sl97-report").value,"Payables Aging","payables aging route selects its matching report");
assert.match(w.document.querySelector("#sl97-output").textContent,/Test Supplier/,"payables aging report renders supplier balances");
w.go("Daybook");
w.document.querySelector("#sl97-from").value="2026-11-01";w.document.querySelector("#sl97-to").value="2026-11-30";w.document.querySelector("#sl97-to").dispatchEvent(new w.Event("input",{bubbles:true}));
assert.equal(w.document.querySelector("#sl97-report").value,"Daybook","daybook route selects its matching report");
assert.match(w.document.querySelector("#sl97-output").textContent,/Money In|Sale|Purchase/,"daybook renders chronological transaction activity");

dom.window.close();
console.log("PASS v98 unified workspace, global search, report centre, aging reports, daybook and offline cache wiring");
