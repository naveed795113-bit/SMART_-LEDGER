import fs from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import vm from 'node:vm';
const app=fs.readFileSync('index.html','utf8');
const v88=fs.readFileSync('smartledger-v88-vyapar-navigation-dashboard.js','utf8');
const v89=fs.readFileSync('smartledger-v89-operational-completion.js','utf8');
const v81=fs.readFileSync('smartledger-v81-complete-vyapar.js','utf8');
assert.ok(app.includes('smartledger-v89-operational-completion.js?v=89.0'),'v89 script must load after the existing app modules');
for(const feature of ['function manufacturingPage','function posPage','POS Billing','sl89BomForm','sl89ProductionForm','sl_v89_boms','sl_v89_production','function importPage','sl89CommitImport','sl89Template','sl89ExportSelected','function gstPage','sl89ExportGST','function bankPage','sl89PostBank','function cashPage','function bankAccountsPage','function expenseCategoriesPage','sl89BankAccountForm','convertStoreOrder','function rewardsPage','function helpPage']) assert.ok(v89.includes(feature),'Missing operational workflow: '+feature);
assert.ok(v89.includes('typeof get==="function"?get(k):[]'),'Use account-scoped application storage');
assert.ok(v89.includes('typeof put==="function")put(k,v)'),'Write through account-scoped application storage');
assert.ok(v89.includes('x.status!=="Matched"'),'Reconciliation must filter unmatched statement lines');
assert.ok(v89.includes('x.status!=="Matched"')&&v89.includes('Created cashbook entry'),'Unmatched bank posting must create a cashbook record');
assert.ok(v89.includes('Only accepted orders can be converted'),'Online order conversion must require accepted status');
assert.ok(v89.includes('This online order has already been imported'),'Online order invoice conversion must prevent duplicate imports');
assert.ok(v81.includes('data-order-id=')&&v81.includes('E(o.id)'),'Store order UI must expose order ID for conversion');
assert.ok(v88.includes("['Manufacturing','Manufacturing']"),'Manufacturing must be reachable from Inventory');
assert.ok(v88.includes("['GST Reports','GST Reports']"),'GST reports must be reachable from Reports');
console.log('v89 manufacturing, data import/export, GST working, bank reconciliation, store-order invoice conversion, rewards and support integration checks passed.');

const dom = new JSDOM('<!doctype html><html><body><div id="view"></div><div id="modal"></div><div id="pagetitle"></div></body></html>', {url:'https://smartledger.test/', runScripts:'outside-only'});
const storage=dom.window.localStorage;
const initialItems=[
 {name:'Rice Raw',qty:20,unit:'kg',purchasePrice:10,price:15},
 {name:'Finished Pack',qty:1,unit:'bag',purchasePrice:50,price:80}
];
storage.setItem('sl_items',JSON.stringify(initialItems));
storage.setItem('sl_ent_settings',JSON.stringify([{location:'Main Shop'}]));
storage.setItem('sl_ent_location_stock',JSON.stringify([
 {item:'Rice Raw',location:'Main Shop',qty:20},
 {item:'Finished Pack',location:'Main Shop',qty:1}
]));
const appGet=k=>JSON.parse(storage.getItem(({items:'sl_items',customers:'sl_customers',suppliers:'sl_suppliers',sales:'sl_sales',purchases:'sl_purchases',expenses:'sl_expenses',cash:'sl_cash',payments:'sl_payments'}[k]||k))||'[]');
const appPut=(k,v)=>storage.setItem(({items:'sl_items',customers:'sl_customers',suppliers:'sl_suppliers',sales:'sl_sales',purchases:'sl_purchases',expenses:'sl_expenses',cash:'sl_cash',payments:'sl_payments'}[k]||k),JSON.stringify(v));
const modalStub=(title,html)=>{dom.window.document.querySelector('#modal').innerHTML='<h2>'+title+'</h2>'+html};
const closeStub=()=>{dom.window.document.querySelector('#modal').innerHTML=''};
dom.window.modal=modalStub;dom.window.closeModal=closeStub;dom.window.toast=()=>{};dom.window.alert=()=>{};dom.window.confirm=()=>true;
const context=vm.createContext({window:dom.window,document:dom.window.document,localStorage:storage,page:'Dashboard',get:appGet,put:appPut,modal:modalStub,closeModal:closeStub,toast:()=>{},alert:()=>{},confirm:()=>true,console,TextDecoder,Blob:dom.window.Blob,URL:dom.window.URL});
vm.runInContext(v89,context,{filename:'smartledger-v89-operational-completion.js'});
dom.window.sl89BomForm();
const bomForm=dom.window.document.querySelector('#sl89-bom');
dom.window.document.querySelector('#sbname').value='Rice packing BOM';
dom.window.document.querySelector('#sbfinished').value='Finished Pack';
dom.window.document.querySelector('#sboutput').value='1';
dom.window.document.querySelector('.sl89-comp').value='Rice Raw';
dom.window.document.querySelector('.sl89-qty').value='2';
bomForm.dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
const bomData=JSON.parse(storage.getItem('sl_v89_boms')||'[]');
assert.equal(bomData.length,1,'BOM should be saved');
dom.window.sl89ProductionForm(bomData[0].id);
dom.window.document.querySelector('#spcount').value='3';
dom.window.document.querySelector('#sl89-production').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
const afterItems=appGet('items'),afterStock=JSON.parse(storage.getItem('sl_ent_location_stock')||'[]');
assert.equal(afterStock.find(x=>x.item==='Rice Raw'&&x.location==='Main Shop').qty,14,'Production consumes 6 kg raw material');
assert.equal(afterStock.find(x=>x.item==='Finished Pack'&&x.location==='Main Shop').qty,4,'Production adds 3 finished units');
assert.equal(afterItems.find(x=>x.name==='Finished Pack').purchasePrice,27.5,'Finished goods weighted purchasePrice includes existing stock and produced cost');
assert.equal(afterItems.find(x=>x.name==='Finished Pack').purchase,27.5,'Legacy purchase field remains synchronized');
const csvRows=dom.window.sl89ParseCSVImport('Name,Purchase Price,Description\\n\"Rice, premium\",\"1,250\",\"Bag of \\\"best\\\" rice\"');
assert.equal(csvRows[1][0],'Rice, premium','CSV item names with commas remain intact');
assert.equal(csvRows[1][2],'Bag of "best" rice','CSV escaped quotes remain intact');
assert.equal(JSON.parse(storage.getItem('sl_v89_production')||'[]').length,1,'Production run is recorded');
console.log('PASS v89 manufacturing runtime: BOM creation, raw-material consumption, finished-stock increase and weighted cost.');
