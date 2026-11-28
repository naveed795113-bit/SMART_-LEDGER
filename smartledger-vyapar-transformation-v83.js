/* SmartLedger v83 Vyapar workflow transformation; dashboard renderer intentionally untouched. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const groups=[
["WORKSPACE",[["Dashboard","Dashboard"],["Sales invoices","Sales"],["Purchase bills","Purchases"],["Quotations","Enterprise Quotations"],["Sales orders","Enterprise Sales Orders"],["Purchase orders","Enterprise Purchase Orders"],["Delivery challans","Delivery Challans"]]],
["INVENTORY",[["Items & services","Items"],["Stock summary","Stock Summary"],["Item insights","Item Insights"],["Stock alerts","Stock Alerts"],["Units & conversions","Units"],["Batch & expiry","Batch & Expiry"],["Godowns","Enterprise Inventory"],["Stock transfers","Enterprise Transfers"],["Stock valuation","Enterprise Valuation"],["Smart reorder","Enterprise Reorder"]]],
["PARTIES",[["Customers","Customers"],["Suppliers","Suppliers"],["Sales team","Enterprise Sales Team"],["Credit control & ageing","Enterprise Credit"],["Payment allocation","Enterprise Allocations"],["Party reminders","Enterprise Reminders"]]],
["ACCOUNTS",[["Cash & bank","Cash & Bank"],["Receipts & payments","Ledgers"],["Expenses","Expenses"],["Other income","Other Income"],["Cheque register","Cheque Register"],["Loan accounts","Loan Accounts"],["Bank reconciliation","Enterprise Bank"],["Cash flow","Enterprise Finance"],["Chart of accounts","Accounts"]]],
["REPORTS & TAX",[["Business reports","Reports"],["GST reports","Tax Reports"],["GST working","Enterprise GST"],["Product profitability","Enterprise Profit"],["Sales forecast","Enterprise Forecast"],["Audit trail","Enterprise Audit"]]],
["BUSINESS TOOLS",[["Online store","Online Store"],["Document centre","Enterprise Documents"],["Recurring expenses","Enterprise Automation"],["Staff & roles","Enterprise Team"],["Backup & restore","Enterprise Backup"],["E-invoice / e-way drafts","Enterprise Tax Docs"],["AI business advisor","Enterprise Insights"],["Enterprise workspace","Enterprise Suite"],["Settings","Settings"]]]
];
const actionMap={
Sales:[["＋ New sales invoice",()=>window.saleForm?.(),1],["Quotations",()=>window.go("Enterprise Quotations")],["Sales orders",()=>window.go("Enterprise Sales Orders")],["Delivery challans",()=>window.go("Delivery Challans")],["Sales return / credit note",()=>window.salesReturnForm?.()],["Receipts & allocation",()=>window.go("Enterprise Allocations")]],
Purchases:[["＋ New purchase bill",()=>window.purchaseForm?.(),1],["Purchase orders",()=>window.go("Enterprise Purchase Orders")],["Purchase return / debit note",()=>window.purchaseReturnForm?.()],["Supplier payments",()=>window.go("Ledgers")],["Supplier comparison",()=>window.go("Enterprise Suppliers")]],
Items:[["＋ Add item / service",()=>window.itemForm?.(),1],["Stock summary",()=>window.go("Stock Summary")],["Units & conversions",()=>window.go("Units")],["Batch & expiry",()=>window.go("Batch & Expiry")],["Godowns & transfers",()=>window.go("Enterprise Inventory")],["Stock valuation",()=>window.go("Enterprise Valuation")]],
Customers:[["＋ Add customer",()=>window.partyForm?.("customers"),1],["Customer ledger",()=>window.go("Ledgers")],["Credit control",()=>window.go("Enterprise Credit")],["Payment allocation",()=>window.go("Enterprise Allocations")]],
Suppliers:[["＋ Add supplier",()=>window.partyForm?.("suppliers"),1],["Supplier ledger",()=>window.go("Ledgers")],["Purchase orders",()=>window.go("Enterprise Purchase Orders")],["Supplier comparison",()=>window.go("Enterprise Suppliers")]],
"Cash & Bank":[["＋ Cash / bank entry",()=>window.cashForm?.(),1],["Receipts & payments",()=>window.go("Ledgers")],["Bank reconciliation",()=>window.go("Enterprise Bank")],["Cash-flow forecast",()=>window.go("Enterprise Finance")],["Cheque register",()=>window.go("Cheque Register")]],
Reports:[["GST reports",()=>window.go("Tax Reports"),1],["GST working",()=>window.go("Enterprise GST")],["Product profitability",()=>window.go("Enterprise Profit")],["Stock valuation",()=>window.go("Enterprise Valuation")],["Audit trail",()=>window.go("Enterprise Audit")]]
};
actionMap.Expenses=[["＋ Add expense",()=>window.expenseForm?.(),1],["Expense reports",()=>window.go("Reports")],["Cash & bank",()=>window.go("Cash & Bank")],["Other income",()=>window.go("Other Income")]];
actionMap.Ledgers=[["＋ Receipt / payment",()=>window.paymentForm?.(),1],["Customer ledger",()=>window.ledgerPage?.()],["Supplier ledger",()=>window.ledgerPage?.()],["Invoice allocation",()=>window.go("Enterprise Allocations")],["Cheque register",()=>window.go("Cheque Register")]];
actionMap["Tax Reports"]=[["GST summary",()=>window.go("Tax Reports"),1],["GST working",()=>window.go("Enterprise GST")],["E-invoice / e-way drafts",()=>window.go("Enterprise Tax Docs")],["Business reports",()=>window.go("Reports")]];
actionMap.Settings=[["Business profile",()=>window.go("Settings"),1],["Backup & restore",()=>window.go("Enterprise Backup")],["Staff & roles",()=>window.go("Enterprise Team")],["Online store",()=>window.go("Online Store")]];
actionMap["Stock Summary"]=[["＋ Add item",()=>window.itemForm?.(),1],["Stock alerts",()=>window.go("Stock Alerts")],["Godowns",()=>window.go("Enterprise Inventory")],["Stock transfers",()=>window.go("Enterprise Transfers")],["Stock valuation",()=>window.go("Enterprise Valuation")]];
actionMap["Stock Alerts"]=[["＋ Add item",()=>window.itemForm?.(),1],["Smart reorder",()=>window.go("Enterprise Reorder")],["Stock summary",()=>window.go("Stock Summary")],["Batch & expiry",()=>window.go("Batch & Expiry")]];
actionMap["Item Insights"]=[["Stock summary",()=>window.go("Stock Summary"),1],["Product profitability",()=>window.go("Enterprise Profit")],["Sales forecast",()=>window.go("Enterprise Forecast")],["Smart reorder",()=>window.go("Enterprise Reorder")]];
actionMap.Units=[["＋ Add item / service",()=>window.itemForm?.(),1],["Inventory",()=>window.go("Items")],["Stock summary",()=>window.go("Stock Summary")]];

function css(){
 if($("#sl83-style"))return;
 const s=document.createElement("style");s.id="sl83-style";
 s.textContent=[
"body:not(.module-dashboard) #nav .sl83-label{padding:14px 13px 6px;color:#87939e;font-size:10px;font-weight:800;letter-spacing:1.1px}",
"body:not(.module-dashboard) #nav .sl83-link{display:flex;align-items:center;gap:9px;width:100%;min-height:39px;padding:9px 13px;border:0;border-radius:8px;background:transparent;color:var(--text,#35424e);font-size:13px;font-weight:600;text-align:left}",
"body:not(.module-dashboard) #nav .sl83-link:before{content:'';width:6px;height:6px;border:1.5px solid currentColor;border-radius:2px;opacity:.65}",
"body:not(.module-dashboard) #nav .sl83-link.active{background:var(--accent-soft,#e9f1f7);color:var(--accent,#315f7c);box-shadow:inset 3px 0 currentColor}",
"#view .sl83-actions{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px;padding:11px;background:var(--card,#fff);border:1px solid var(--line,#dce2e7);border-radius:12px}",
"#view .sl83-actions button{min-height:38px;padding:8px 12px;border:1px solid var(--line,#dce2e7);border-radius:8px;background:var(--card,#fff);color:var(--text,#263442);font-weight:650;font-size:12px}",
"#view .sl83-actions button.primary{background:var(--accent,#315f7c);border-color:var(--accent,#315f7c);color:#fff}",
"#view .sl83-filters{display:grid;grid-template-columns:2fr 1fr 1fr;gap:7px;margin:0 0 12px}",
"#view .sl83-filters input{min-width:0;padding:9px;border:1px solid #d7e0e8;border-radius:7px;background:#fff;color:#263442}",
"@media(max-width:600px){#view .sl83-filters{grid-template-columns:1fr 1fr}#view .sl83-filters input:first-child{grid-column:1/-1}}",
"@media(max-width:600px){#view .sl83-actions button{flex:1 1 calc(50% - 6px);min-width:0}}",
"#view .sl83-moregrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0 18px}",
"#view .sl83-moregrid button{min-width:0;padding:13px;text-align:left;border:1px solid var(--line,#dce2e7);border-radius:10px;background:var(--card,#fff);color:var(--text,#263442);font-weight:650;font-size:12px}",
"#view .sl83-moregrid small{display:block;margin-top:5px;color:var(--muted,#78838e);font-size:10px;font-weight:400}",
"#view .sl83-moregroup{margin:14px 0}#view .sl83-moregroup h2{font-size:13px;letter-spacing:.6px;margin:0 0 8px}",
"body:not(.module-dashboard) .main .top{background:#fff!important;border-bottom:1px solid #e5eaf0!important;color:#263442!important}",
"body:not(.module-dashboard) .main .content{background:#f5f7fa!important}",
"body:not(.module-dashboard) #view{color:#263442}",
"body:not(.module-dashboard) #view .welcome h1{font-size:21px;font-weight:750;color:#202b36}",
"body:not(.module-dashboard) #view :is(.card,.section.card,.sales-panel,.sales-kpi,.tablewrap,.more-link,.more-grid button){background:#fff;border:1px solid #e2e8ee;border-radius:10px;box-shadow:0 2px 8px #182b3a08;color:#263442}",
"body:not(.module-dashboard) #view :is(h1,h2,h3,strong,b,label,td){color:#263442}",
"body:not(.module-dashboard) #view :is(.muted,small,.statlabel){color:#687787}",
"body:not(.module-dashboard) #view :is(input,select,textarea){background:#fff;border:1px solid #d7e0e8;border-radius:7px;color:#263442;min-height:40px}",
"body:not(.module-dashboard) #view .btn.primary{background:#2879b9;border-color:#2879b9;color:#fff}",
"body:not(.module-dashboard) #view .btn:not(.primary){background:#fff;border:1px solid #d7e0e8;color:#34485a}",
"body.theme-dark:not(.module-dashboard) .main .top{background:#202a33!important;color:#edf3f7!important;border-color:#394956!important}",
"body.theme-dark:not(.module-dashboard) .main .content{background:#171e25!important}",
"body.theme-dark:not(.module-dashboard) #view :is(.card,.section.card,.sales-panel,.sales-kpi,.tablewrap,.more-link,.more-grid button){background:#202a33;border-color:#394956;color:#edf3f7}",
"body.theme-dark:not(.module-dashboard) #view :is(h1,h2,h3,strong,b,label,td){color:#edf3f7}",
"body.theme-dark:not(.module-dashboard) #view :is(input,select,textarea){background:#17212a;border-color:#485967;color:#edf3f7}",
"body.theme-dark #nav .sl83-link{color:#dce5ec}body.theme-dark #nav .sl83-link.active{background:#293b49;color:#d7eafa}"
 ].join("");
 document.head.appendChild(s);
}
function buildNav(){
 const n=$("#nav");if(!n||n.dataset.sl83==="1")return;const logout=$("#slSidebarLogout");n.innerHTML="";
 groups.forEach(([label,links])=>{const h=document.createElement("div");h.className="sl83-label";h.textContent=label;n.appendChild(h);links.forEach(([name,page])=>{const b=document.createElement("button");b.type="button";b.className="sl83-link";b.dataset.page=page;b.textContent=name;b.onclick=()=>window.go(page);n.appendChild(b)})});
 if(logout)n.appendChild(logout);n.dataset.sl83="1";
}
function decorate(page){
 const v=$("#view");if(!v||page==="Dashboard"||v.dataset.sl83===page)return;v.dataset.sl83=page;
 const rows=actionMap[page];if(!rows)return;
 const bar=document.createElement("div");bar.className="sl83-actions";bar.setAttribute("aria-label",page+" workflows");
 rows.forEach(([label,fn,primary])=>{const b=document.createElement("button");b.type="button";b.textContent=label;if(primary)b.className="primary";b.onclick=fn;bar.appendChild(b)});
 v.prepend(bar);
 if(page==="Purchases"){
  const wrap=v.querySelector(".tablewrap"),table=wrap?.querySelector("table");
  if(table){
   const filters=document.createElement("div");filters.className="sl83-filters";filters.innerHTML='<input id="sl83PurchaseSearch" type="search" placeholder="Search bill or supplier"><input id="sl83PurchaseFrom" type="date" aria-label="From date"><input id="sl83PurchaseTo" type="date" aria-label="To date">';
   bar.after(filters);
   const trs=[...table.querySelectorAll("tbody tr")];trs.forEach(tr=>{const d=tr.cells[0]?.textContent?.trim()||"";tr.dataset.sl83Date=d;const action=tr.querySelector("button[onclick*=\"deleteTransaction\"]");const m=action?.getAttribute("onclick")?.match(/deleteTransaction\('purchases',\s*(\d+)\)/);if(m&&!tr.querySelector("[data-sl83-view]")){const b=document.createElement("button");b.type="button";b.className="btn";b.dataset.sl83View="1";b.textContent="View / PDF";b.onclick=()=>window.showPurchaseBill?.(Number(m[1]));action.parentElement?.prepend(b)}});
   const apply=()=>{const q=filters.querySelector("#sl83PurchaseSearch").value.toLowerCase(),from=filters.querySelector("#sl83PurchaseFrom").value,to=filters.querySelector("#sl83PurchaseTo").value;trs.forEach(tr=>{const d=tr.dataset.sl83Date||"",okText=tr.textContent.toLowerCase().includes(q),okFrom=!from||d>=from,okTo=!to||d<=to;tr.hidden=!(okText&&okFrom&&okTo)})};
   filters.addEventListener("input",apply);filters.addEventListener("change",apply);
  }
 }
 if(page==="Expenses"){
  const table=v.querySelector(".tablewrap table");if(table){const trs=[...table.querySelectorAll("tbody tr")],f=document.createElement("input");f.type="search";f.placeholder="Search expense, category or payment mode";f.className="search";f.style.cssText="width:100%;margin:0 0 12px;padding:10px;border:1px solid #d7e0e8;border-radius:7px";bar.after(f);f.addEventListener("input",()=>{const q=f.value.toLowerCase();trs.forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(q))})}
 }
}
function activate(p){document.querySelectorAll("#nav [data-page],#mobileNav [data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===p||(b.dataset.page==="More"&&!["Dashboard","Sales","Purchases","Items"].includes(p))))}
function renderMore(){
 const v=$("#view");if(!v)return;
 v.innerHTML='<div class="welcome"><div><h1>All business modules</h1><div class="muted">Choose a workflow to continue</div></div></div>'+groups.map(([label,links])=>'<section class="sl83-moregroup"><h2>'+label+'</h2><div class="sl83-moregrid">'+links.filter(x=>x[1]!=="Dashboard").map(([name,page])=>'<button type="button" onclick="go('+JSON.stringify(page)+')">'+name+'<small>Open '+name.toLowerCase()+'</small></button>').join("")+'</div></section>').join("");
}
function init(){
 css();buildNav();window.morePage=renderMore;
 const original=window.go;
 if(typeof original==="function"&&!original.__sl83){const wrapped=function(p){const r=original.apply(this,arguments);activate(p);if(p==="Dashboard"){const v=$("#view");if(v)delete v.dataset.sl83;document.body.classList.add("module-dashboard")}else{document.body.classList.remove("module-dashboard");requestAnimationFrame(()=>decorate(p))}return r};wrapped.__sl83=true;window.go=wrapped}
 const view=$("#view");
 if(view)new MutationObserver(()=>{const p=$("#pagetitle")?.textContent||"";if(p==="Dashboard"){delete view.dataset.sl83;document.body.classList.add("module-dashboard")}else if(p){document.body.classList.remove("module-dashboard");decorate(p)}}).observe(view,{childList:true});
 if($("#pagetitle")?.textContent==="Dashboard")document.body.classList.add("module-dashboard");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
window.smartLedgerVyaparV83={version:"83.0",dashboardPreserved:true,modules:groups};
})();