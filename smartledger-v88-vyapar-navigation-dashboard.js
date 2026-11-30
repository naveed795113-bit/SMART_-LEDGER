/* SmartLedger v88 — Vyapar-aligned navigation and business dashboard */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const menu=[
 ['Business Dashboard','Dashboard','▦'],
 ['Reports','Reports','▤'],
 ['Sale','Sale','▧'],
 ['Purchase','Purchase','▣'],
 ['Expense','Expense','₹'],
 ['Other Income','Other Income','＋'],
 ['Cash & Bank','Cash & Bank','▤'],
 ['Items (Inventory)','Items','▧'],
 ['Menu / Settings','Settings','☰'],
 ['My Online Store','My Online Store','⌂'],

 ['Backup / Restore','Backup / Restore','↻'],
 ['Utilities','Utilities','⚒'],
 ['Rewards','Rewards','✦'],
 ['Help & Support','Help & Support','?']
];
const aliases={
 'Parties':'Settings','Sale Invoices':'Sales','Payment In':'Ledgers','Sale Return':'Sales','Sale Order':'Sales','Delivery Challan':'Sales','Estimate / Quotation':'Quotations','Proforma Invoice':'Sales','POS Billing':'Sales',
 'Purchase Bills':'Purchases','Payment Out':'Ledgers','Purchase Return':'Purchases','Purchase Order':'Purchase Orders','Expense Bills':'Expenses',
 'Expense Categories':'Expenses','Expense Reports':'Reports','Party Ledger':'Ledgers','Outstanding':'Ledgers','Payment Reminder':'Customers','Party Groups':'Customers','Import Parties':'Utilities',
 'Item List':'Items','Add Item':'Items','Import Items':'Utilities','Bulk Actions':'Items','Item Categories':'Items','Barcode':'Items','Godown / Warehouse':'Godowns & Transfers','Stock Adjustment':'Items','Units & Conversions':'Units & Conversions',
 'Bank Reconciliation':'Bank Reconciliation','Cheque Management':'Cheque Register','Cash Account':'Cash & Bank','Bank Accounts':'Cash & Bank',
 'Stock Summary':'Stock Summary','Low Stock':'Stock Alerts','GST Reports':'Tax Reports','Backup':'Backup / Restore','Restore':'Backup / Restore','Import / Export':'Utilities'
};
const hubs={
 Sale:[['Sale Invoices','Sales'],['Payment In','Ledgers'],['Sale Return','Sales'],['Sale Order','Enterprise Sales Orders'],['Delivery Challan','Delivery Challans'],['Estimate / Quotation','Enterprise Quotations'],['Proforma Invoice','Enterprise Quotations'],['POS Billing','POS Billing']],
 Purchase:[['Purchase Bills','Purchases'],['Payment Out','Ledgers'],['Purchase Return','Purchases'],['Purchase Order','Enterprise Purchase Orders'],['Expense Bills','Expenses']],
 Expense:[['Add Expense','Expenses'],['Expense Categories','Expense Categories'],['Expense Reports','Reports']],
 'Other Income':[['Record Other Income','Other Income'],['Income Ledger','Ledgers'],['Income Reports','Reports']],
 'Cash & Bank':[['Cashbook','Cashbook'],['Bank Accounts','Bank Accounts'],['Bank Reconciliation','Bank Reconciliation'],['Cheque Management','Cheque Register']],
 Items:[['Item List','Items'],['Add Item','Add Item'],['Import Items','Utilities'],['Bulk Actions','Items'],['Item Categories','Items'],['Barcode','Items'],['Godown / Warehouse','Godowns & Transfers'],['Stock Adjustment','Items'],['Units & Conversions','Units & Conversions'],['Stock Summary','Stock Summary'],['Batch / Expiry','Batch & Expiry'],['Manufacturing','Manufacturing']],
 Parties:[['Customers','Customers'],['Suppliers','Suppliers'],['Party Ledger','Ledgers'],['Outstanding','Ledgers'],['Payment Reminder','Customers'],['Party Groups','Customers'],['Import Parties','Utilities']],
 'My Online Store':[['Online Store','Online Store'],['Store Catalogue','Online Store'],['Online Orders','Online Store']],
 'Backup / Restore':[['Create Backup','Backup / Restore'],['Restore Backup','Backup / Restore'],['Cloud Backup','Backup / Restore']],
 Utilities:[['Import Items','Utilities'],['Import Parties','Utilities'],['Export Data','Utilities'],['Manufacturing','Manufacturing'],['Barcode Tools','Items'],['Unit Converter','Units & Conversions']],
 Reports:[['Sale Reports','Reports'],['Purchase Reports','Reports'],['Inventory Reports','Stock Summary'],['Party / Ledger Reports','Ledgers'],['Financial Reports','Reports'],['GST Reports','GST Reports'],['Expense Reports','Reports'],['Discount Reports','Reports']],
 Settings:[['Business Details','Settings'],['Invoice / Print Settings','Settings'],['Item Settings','Settings'],['Party Settings','Settings'],['User & Access','Settings'],['GST Settings','Settings'],['Currency & Language','Settings'],['Customers','Customers'],['Suppliers','Suppliers'],['Party Ledger','Ledgers'],['Outstanding Balances','Ledgers'],['Party Groups','Customers'],['Payment Reminders','Customers']],
 'Help & Support':[['Help Centre','Help & Support'],['Contact Support','Help & Support'],['About SmartLedger','Help & Support']],
 Rewards:[['Rewards Centre','Rewards'],['Offers','Rewards']]
};
function navButton(label,key,icon){return '<button type="button" data-page="'+escape(key)+'" title="'+escape(label)+'"><span class="nav-icon">'+icon+'</span><span class="txt">'+escape(label)+'</span></button>'}
function buildNavigation(){
 const nav=$('#nav'); if(nav){const logout=nav.querySelector('#slSidebarLogout');nav.innerHTML='<div class="navlabel">BUSINESS</div>'+menu.map((m,i)=>navButton(m[0],m[1],m[2])).join('')+'<div class="navlabel">ACCOUNT</div>';if(logout)nav.appendChild(logout);}
 const mobile=$('#mobileNav'); if(mobile){const keys=[['Dashboard','▦'],['Sale','▧'],['Purchase','▣'],['Items','▤'],['Settings','☰']];mobile.innerHTML=keys.map(x=>'<button type="button" data-page="'+x[0]+'"><span class="mi">'+x[1]+'</span><span>'+x[0]+'</span></button>').join('');}
}
function data(k){try{return typeof get==='function'?get(k):JSON.parse(localStorage.getItem(k)||'[]')}catch(_){return []}}
function n(v){return Number(v)||0}
function money(v){return typeof window.money==='function'?window.money(v):'₹'+n(v).toLocaleString('en-IN',{maximumFractionDigits:2})}
function dateKey(d){return d.toISOString().slice(0,10)}
function dashboard(){
 const now=new Date(),today=dateKey(now),week=new Date(now);week.setDate(week.getDate()-6);const month=today.slice(0,7),year=today.slice(0,4);
 const sales=data('sales'),purchases=data('purchases'),expenses=data('expenses'),items=data('items');
 const inRange=(x,from)=>String(x.date||'').slice(0,10)>=from;
 const sum=(arr,fn)=>arr.reduce((a,x)=>a+n(fn(x)),0);
 const sDay=sum(sales.filter(x=>String(x.date).slice(0,10)===today),x=>x.total);
 const sWeek=sum(sales.filter(x=>inRange(x,dateKey(week))),x=>x.total);
 const sMonth=sum(sales.filter(x=>String(x.date).startsWith(month)),x=>x.total);
 const sYear=sum(sales.filter(x=>String(x.date).startsWith(year)),x=>x.total);
 const t=typeof totals==='function'?totals():{};
 const low=items.filter(x=>n(x.qty)<=n(x.minStock??x.min_stock??5));
 const recent=[...sales.map(x=>({...x,_kind:'Sale'})),...purchases.map(x=>({...x,_kind:'Purchase'})),...expenses.map(x=>({...x,_kind:'Expense'}))].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,7);
 const recentRows=recent.length?recent.map(x=>'<tr><td>'+escape(x._kind)+'</td><td>'+escape(x.party||x.customer||x.supplier||'—')+'</td><td>'+escape(x.date||'—')+'</td><td>'+money(x.total??x.amount)+'</td></tr>').join(''):'<tr><td colspan="4" class="empty">No transactions recorded yet.</td></tr>';
 const kpi=(title,val,sub)=>'<div class="v88-kpi"><span>'+title+'</span><b>'+val+'</b><small>'+sub+'</small></div>';
 const view=$('#view');if(!view)return;
 view.innerHTML='<div class="v88-dashboard-head"><div><h1>Business Dashboard</h1><p>Live business snapshot · '+escape(now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</p></div><div class="v88-dash-actions"><button onclick="saleForm()">＋ New Sale</button><button onclick="purchaseForm()">＋ Purchase</button></div></div>'+
 '<section class="v88-period-grid">'+kpi('Sales · Today',money(sDay),'Daily sales')+kpi('Sales · This week',money(sWeek),'Last 7 days')+kpi('Sales · This month',money(sMonth),'Current month')+kpi('Sales · This year',money(sYear),'Current year')+'</section>'+
 '<section class="v88-summary-grid">'+kpi('Total Purchases',money(t.purchases||sum(purchases,x=>x.total)),'Recorded supplier bills')+kpi('Net Profit / Loss',money(t.profit),'Estimated from recorded transactions')+kpi('Receivables',money(typeof outstandingTotal==='function'?outstandingTotal('Customer'):0),'Money due from customers')+kpi('Payables',money(typeof outstandingTotal==='function'?outstandingTotal('Supplier'):0),'Money due to suppliers')+kpi('Cash & Bank',money(sum(data('cash'),x=>(x.type==='Money In'?1:-1)*Number(x.amount||0))),'Based on recorded cashbook movements')+kpi('Inventory Value',money(sum(items,x=>n(x.qty)*n(x.purchase??x.purchasePrice))),'At purchase cost')+'</section>'+
 '<section class="v88-dashboard-columns"><div class="card"><div class="sectionhead"><h2>Recent Transactions</h2><button class="btn soft" onclick="go(\'Reports\')">View reports</button></div><div class="tablewrap"><table><thead><tr><th>Type</th><th>Party</th><th>Date</th><th>Amount</th></tr></thead><tbody>'+recentRows+'</tbody></table></div></div><div class="card"><div class="sectionhead"><h2>Low Stock Alerts</h2><button class="btn soft" onclick="go(\'Stock Alerts\')">View all</button></div>'+(low.length?low.slice(0,8).map(x=>'<div class="v88-alert-row"><b>'+escape(x.name)+'</b><span>'+n(x.qty)+' '+escape(x.unit||'')+'</span></div>').join(''):'<p class="muted">No low-stock items.</p>')+'</div></section>'+
 '<section class="v88-dashboard-shortcuts"><h2>Quick Access</h2>'+[['Sale','Sale'],['Purchase','Purchase'],['Items','Items'],['Customers & Suppliers','Settings'],['Cash & Bank','Cash & Bank'],['Reports','Reports'],['Other Income','Other Income'],['Settings','Settings']].map(x=>'<button onclick="go(\''+x[1]+'\')">'+x[0]+' <span>›</span></button>').join('')+'</section>';
}
function hub(key){
 const view=$('#view'),items=hubs[key]||[];if(!view||!items.length)return false;
 view.innerHTML='<div class="v88-hub-head"><h1>'+escape(key)+'</h1><p>Choose a task or sub-module.</p></div><div class="v88-hub-grid">'+items.map(x=>'<button class="v88-hub-card" onclick="go(\''+escape(x[1]).replace(/'/g,"\\'")+'\')"><span class="v88-hub-icon">▣</span><span><b>'+escape(x[0])+'</b><small>Open '+escape(x[0])+'</small></span><strong>›</strong></button>').join('')+'</div>';
 return true;
}
const oldRender=window.render;
const topPages=new Set(['Sale','Purchase','Expense','Cash & Bank','My Online Store','Backup / Restore','Utilities','Rewards','Help & Support']);
window.render=function(){
 const p=page;
 if(p==='Dashboard'){if(typeof applyModuleTheme==='function')applyModuleTheme();dashboard();return;}
 if(p==='Settings'&&oldRender){if(typeof applyModuleTheme==='function')applyModuleTheme();oldRender();const host=$('#view');if(host&&!host.querySelector('.v88-settings-access'))host.insertAdjacentHTML('beforeend','<section class="section card v88-settings-access"><div class="sectionhead"><div><h2>Business workspace</h2><div class="muted">Quick access to the business sections managed from this menu.</div></div></div><div class="v88-hub-grid">'+[['Customers','Customers'],['Suppliers','Suppliers'],['Party Ledger','Ledgers'],['Outstanding Balances','Ledgers'],['Cash & Bank','Cash & Bank'],['Reports','Reports']].map(x=>'<button class="v88-hub-card" onclick="go(\\''+x[1]+'\\')"><span class="v88-hub-icon">▣</span><span><b>'+x[0]+'</b><small>Open '+x[0]+'</small></span><strong>›</strong></button>').join('')+'</div></section>');return;}
 if(topPages.has(p)){if(typeof applyModuleTheme==='function')applyModuleTheme();if(hub(p))return;}
 if(p==='Other Income'&&oldRender){oldRender();return;}
 if(oldRender)oldRender();
};
const priorGo=window.go;
window.go=function(p){
 const dest=aliases[p]||p;
 if((String(dest).startsWith('Enterprise ')||dest==='Enterprise Suite')&&typeof priorGo==='function'){priorGo(dest);return;}
 page=dest;
 const title=$('#pagetitle');if(title)title.textContent=p;
 document.querySelectorAll('.nav button,.mobile-nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===p||b.dataset.page===dest));
 window.render();
};
buildNavigation();
const style=document.createElement('style');
style.textContent=`
.side{background:linear-gradient(160deg,#153d64,#102b55)!important}.side .nav button.active,.side .nav button:hover{background:#245c85!important}.navlabel{color:#b8d2e8!important}.btn.primary,.v88-dash-actions button{background:linear-gradient(135deg,#23845e,#176b4a)!important;border-color:#176b4a!important}.pill,.more-icon{background:#e7f2ed;color:#176b4a}.v88-dashboard-head,.v88-hub-head{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}.v88-dashboard-head h1,.v88-hub-head h1{font-size:25px;margin:0 0 5px}.v88-dashboard-head p,.v88-hub-head p{margin:0;color:var(--muted)}.v88-dash-actions{display:flex;gap:8px}.v88-dash-actions button{border:0;border-radius:10px;padding:11px 14px;background:#267b5b;color:white;font-weight:700}.v88-period-grid,.v88-summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:14px 0}.v88-summary-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.v88-kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:15px;box-shadow:var(--shadow);min-width:0}.v88-kpi span,.v88-kpi small{display:block;color:var(--muted);font-size:12px}.v88-kpi b{display:block;font-size:21px;margin:9px 0;overflow-wrap:anywhere}.v88-dashboard-columns{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);gap:14px;margin-top:16px}.v88-dashboard-columns>.card{min-width:0}.v88-alert-row{display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}.v88-alert-row span{color:#b54a42;font-weight:700}.v88-dashboard-shortcuts{margin-top:18px}.v88-dashboard-shortcuts h2{font-size:16px}.v88-dashboard-shortcuts button{width:calc(25% - 9px);margin:4px;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:13px;text-align:left;font-weight:700;color:var(--text)}.v88-dashboard-shortcuts button span{float:right}.v88-hub-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.v88-hub-card{display:flex;align-items:center;gap:13px;text-align:left;padding:15px;border:1px solid var(--line);border-radius:13px;background:var(--card);color:var(--text);box-shadow:var(--shadow);min-width:0}.v88-hub-icon{display:grid;place-items:center;width:42px;height:42px;border-radius:11px;background:#e8f1ed;color:#267b5b;font-size:20px;flex:none}.v88-hub-card b,.v88-hub-card small{display:block}.v88-hub-card small{color:var(--muted);margin-top:4px}.v88-hub-card strong{margin-left:auto;font-size:21px;color:var(--muted)}@media(max-width:850px){.v88-period-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.v88-summary-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.v88-dashboard-columns{grid-template-columns:1fr}.v88-dashboard-shortcuts button{width:calc(50% - 9px)}}@media(max-width:520px){.v88-dashboard-head{align-items:flex-start;flex-direction:column}.v88-dashboard-head h1,.v88-hub-head h1{font-size:21px}.v88-dash-actions{width:100%}.v88-dash-actions button{flex:1}.v88-kpi{padding:12px}.v88-kpi b{font-size:18px}.v88-hub-grid{grid-template-columns:1fr}.v88-dashboard-shortcuts button{padding:12px 9px;font-size:12px}}`;
document.head.appendChild(style);
document.addEventListener('DOMContentLoaded',()=>{buildNavigation();});
if(page==='Dashboard')window.render();
})();