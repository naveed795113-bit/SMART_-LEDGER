/* SmartLedger v92 — dashboard layout and iOS-inspired icon polish */
(function(){
  'use strict';
  const style=document.createElement('style');
  style.id='smartledger-v92-dashboard';
  style.textContent=`
    .dashboard-v92-head{display:flex;flex-direction:column;gap:14px;margin:0 0 20px}
    .dashboard-v92-title h1{margin:0 0 5px;font-size:27px;letter-spacing:-.55px;color:#243744}
    .dashboard-v92-title p{margin:0;color:#687986;font-size:14px}
    .dashboard-v92-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .dashboard-v92-action{min-height:78px;border:1px solid #d0dce1;border-radius:18px;background:linear-gradient(145deg,#fff,#e8eff2);color:#244b5d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-weight:750;box-shadow:inset 2px 2px 4px #fff,inset -2px -2px 5px #c8d5da,0 7px 15px #243c4a18;transition:transform .16s ease}
    .dashboard-v92-action:active{transform:translateY(2px)}
    .dashboard-v92-action svg{width:25px;height:25px;filter:drop-shadow(0 2px 2px #233d4a30)}
    .dashboard-v92-more{background:linear-gradient(145deg,#e8edf0,#d5dfe4);color:#38576a}
    .dashboard-v92-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
    .dashboard-v92-stat{min-height:151px;padding:17px 16px;border:1px solid #d7e0e4;border-radius:21px;text-align:left;background:linear-gradient(145deg,#fff 0%,#f7fafb 52%,#e8eef1 100%);color:#253943;box-shadow:inset 2px 2px 5px #fff,inset -2px -2px 5px #dbe4e8,0 9px 20px #29445116;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;position:relative;overflow:hidden}
    .dashboard-v92-stat:after{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:linear-gradient(180deg,#7ca7b5,#315e73);opacity:.8}
    .dashboard-v92-stat-label{font-size:14px;font-weight:700;color:#455b65;line-height:1.35}
    .dashboard-v92-stat-value{font-size:26px;line-height:1.2;font-weight:850;letter-spacing:-.6px;color:#263e4a;margin:9px 0}
    .dashboard-v92-stat-note{font-size:12px;color:#71818a;line-height:1.45}
    .dashboard-v92-chart{margin-top:16px}
    .dashboard-v92-chart .sales-overview-card{margin-top:0;border-radius:20px}
     .dashboard-v92-more-section{margin:18px 0}.dashboard-v92-more-section h2{font-size:15px;margin:0 0 10px;color:#526773}.dashboard-v92-more-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .dashboard-v92-more-grid button{min-height:62px;display:flex;align-items:center;gap:10px;text-align:left;padding:12px;border:1px solid #d7e0e4;border-radius:13px;background:linear-gradient(145deg,#fff,#edf2f4);color:#294453;font-weight:700;box-shadow:0 4px 10px #223d4b10}
    .dashboard-v92-more-grid svg{width:22px;height:22px;flex:none}
    /* Consistent iPhone-like SF-inspired outline icon treatment across the app */
    .nav-icon svg,.mobile-nav .mi svg,.dashboard-v92-action svg,.dashboard-v92-more-grid svg,
    #view button svg,.top button svg{stroke-linecap:round;stroke-linejoin:round}
    .nav-icon svg,.mobile-nav .mi svg{width:22px;height:22px;stroke-width:1.85;filter:drop-shadow(0 1px 1px #142d3b22)}
    .mobile-nav button{gap:4px;font-size:11px;letter-spacing:.05px}
    .mobile-nav button .mi{height:27px}
    .mobile-nav button.active .mi{border-radius:11px;padding:3px 15px;background:linear-gradient(145deg,#e9f1f5,#dce8ee);box-shadow:inset 1px 1px 2px #fff,0 2px 5px #244b5d18}
    .mobile-nav button.active{color:#245b75}
    .mobile-nav button .mi svg{width:23px;height:23px}
    .dashboard-v92-dark .dashboard-v92-title h1{color:#f2f5f6}
    .theme-dark .dashboard-v92-title p{color:#bac8ce}
    .theme-dark .dashboard-v92-stat{background:linear-gradient(145deg,#35454c,#26353b);border-color:#53656d;box-shadow:inset 2px 2px 5px #ffffff0c,inset -2px -2px 5px #172329,0 9px 20px #0005}
    .theme-dark .dashboard-v92-stat-label,.theme-dark .dashboard-v92-stat-value{color:#f1f5f6}
    .theme-dark .dashboard-v92-stat-note{color:#b9c8ce}
    .theme-dark .dashboard-v92-action,.theme-dark .dashboard-v92-more{background:linear-gradient(145deg,#40545d,#293940);border-color:#536971;color:#f2f6f7}
    .theme-dark .dashboard-v92-more-grid button{background:linear-gradient(145deg,#35474e,#26353b);border-color:#53656d;color:#f2f6f7}
    .theme-dark .mobile-nav button.active .mi{background:linear-gradient(145deg,#3e5661,#2b414a)}
    @media(max-width:520px){
      .dashboard-v92-title h1{font-size:24px}
      .dashboard-v92-actions{gap:8px}
      .dashboard-v92-action{min-height:74px;border-radius:16px;font-size:12px}
      .dashboard-v92-stat{min-height:145px;padding:15px 13px;border-radius:18px}
      .dashboard-v92-stat-label{font-size:13px}
      .dashboard-v92-stat-value{font-size:23px}
      .dashboard-v92-stat-note{font-size:11px}
      .dashboard-v92-stats{gap:10px}
      .dashboard-v92-more-grid{grid-template-columns:1fr}
    }
  `;
  document.head.appendChild(style);

  const svgMenu='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  function icon(name){
    const paths={
      home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
      sales:'<path d="M7 3h10l4 4v14H7z"/><path d="M17 3v5h4M10 13h8M10 17h8"/>',
      purchase:'<path d="M3 4h2l2.2 11.5a2 2 0 0 0 2 1.5h8.6a2 2 0 0 0 1.9-1.4L22 9H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>',
      items:'<path d="m12 3 9 5-9 5-9-5z"/><path d="M3 8v9l9 5 9-5V8M12 13v9"/>',
      people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1"/>',expense:'<path d="M12 2v20M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6"/>',cash:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M12 12v1"/>',report:'<path d="M4 20V4m0 16h17M8 16v-5m5 5V7m5 9v-8"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l1.4-1.1-1.5-2.6-1.7.7a7 7 0 0 0-2-1.1L14.8 5h-3.1l-.3 1.7a7 7 0 0 0-2 1.1l-1.7-.7-1.5 2.6 1.4 1.1a7 7 0 0 0 0 2l-1.4 1.1 1.5 2.6 1.7-.7a7 7 0 0 0 2 1.1l.3 1.7h3.1l.3-1.7a7 7 0 0 0 2-1.1l1.7.7 1.5-2.6-1.4-1.1A7 7 0 0 0 19 12z"/>',ledger:'<path d="M4 7h15M15 3l4 4-4 4M20 17H5m4-4-4 4 4 4"/>',ai:'<path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.items)+'</svg>';
  }
  window.SmartLedgerIOSIcon=icon;
  function setBottomNav(){
    const nav=document.getElementById('mobileNav');if(!nav)return;
    const entries=[['Dashboard','Dashboard','home'],['Sale','Sales','sales'],['Purchase','Purchases','purchase'],['Items','Items','items'],['Settings','Settings','settings']];
    nav.innerHTML=entries.map(([label,pageName,ic])=>'<button type="button" data-page="'+pageName+'" aria-label="'+label+'"><span class="mi">'+(ic==='more'?svgMenu:icon(ic))+'</span><span>'+label+'</span></button>').join('');
    nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.page==='Dashboard'));
  }
  function amountForDateRange(rows,start,end){return rows.filter(x=>{const d=String(x.date||'').slice(0,10);return d>=start&&d<=end;}).reduce((n,x)=>n+(Number(x.total)||0),0);}
  function localDate(d){const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10);}
  function dashboardMarkup(){
    const now=new Date(),end=localDate(now),week=new Date(now);week.setDate(week.getDate()-6);
    const month=end.slice(0,7),year=end.slice(0,4),sales=get('sales'),purchases=get('purchases'),t=totals();
    const todaySales=amountForDateRange(sales,end,end);
    const weekSales=amountForDateRange(sales,localDate(week),end);
    const monthSales=sales.filter(x=>String(x.date||'').startsWith(month)).reduce((n,x)=>n+(Number(x.total)||0),0);
    const yearSales=sales.filter(x=>String(x.date||'').startsWith(year)).reduce((n,x)=>n+(Number(x.total)||0),0);
    const purchaseTotal=purchases.reduce((n,x)=>n+(Number(x.total)||0),0);
    const metrics=[
      ['Sales · Today',money(todaySales),'Daily sales'],
      ['Sales · This week',money(weekSales),'Last 7 days'],
      ['Sales · This month',money(monthSales),'Current month'],
      ['Sales · This year',money(yearSales),'Current year'],
      ['Total Purchases',money(purchaseTotal),'Recorded supplier bills'],
      ['Net Profit / Loss',money(t.profit),'Estimated from recorded transactions']
    ];
    const actions=[
      ['New Sale','saleForm()', 'sales'],
      ['Purchase','purchaseForm()', 'purchase'],
      ['Add Item','itemForm()', 'items']
    ];
    const actionHtml=actions.map(([label,fn,ic])=>'<button class="dashboard-v92-action" type="button" onclick="'+fn+'">'+icon(ic)+'<span>'+label+'</span></button>').join('');
    const cards=metrics.map(([label,value,note])=>'<article class="dashboard-v92-stat"><span class="dashboard-v92-stat-label">'+label+'</span><strong class="dashboard-v92-stat-value">'+value+'</strong><span class="dashboard-v92-stat-note">'+note+'</span></article>').join('');
    return '<section class="dashboard-v92-head"><div class="dashboard-v92-title"><h1>Business Dashboard</h1><p>Live business snapshot · '+now.toLocaleDateString('en-IN',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})+'</p></div><div class="dashboard-v92-actions">'+actionHtml+'<button type="button" class="dashboard-v92-action dashboard-v92-more" onclick="openDashboardV92More()"><span style="font-size:24px;line-height:25px">＋</span><span>Show more</span></button></div></section><section class="dashboard-v92-stats" aria-label="Business performance">'+cards+'</section><section class="dashboard-v92-chart"><div class="sales-overview-card"><div class="sales-overview-head"><div><h2>Sales overview</h2><p>Last 7 days · Daily sales trend</p></div><strong class="sales-overview-total">'+money(weekSales)+'</strong></div>'+salesOverviewGraph()+'</div></section>';
  }
  window.morePage=function(){
    const groups=window.smartLedgerVyaparV83&&Array.isArray(window.smartLedgerVyaparV83.modules)?window.smartLedgerVyaparV83.modules:[
      ['Sales & purchases',[['Sales','Sales'],['Purchases','Purchases']]],
      ['Inventory',[['Items','Items'],['Stock Summary','Stock Summary'],['Stock Alerts','Stock Alerts'],['Item Insights','Item Insights']]],
      ['Parties & accounts',[['Customers','Customers'],['Suppliers','Suppliers'],['Ledgers','Ledgers'],['Accounts','Accounts']]],
      ['Business & reports',[['Expenses','Expenses'],['Cash & Bank','Cash & Bank'],['Reports','Reports'],['Tax Reports','Tax Reports']]],
      ['Tools & settings',[['AI Assistant','AI Assistant'],['Settings','Settings']]]
    ];
    const glyph=pageName=>{
      const p=String(pageName||'').toLowerCase();
      if(p.includes('sale'))return 'sales';if(p.includes('purchase'))return 'purchase';
      if(p.includes('item')||p.includes('stock')||p.includes('inventory')||p.includes('batch'))return 'items';
      if(p.includes('customer')||p.includes('supplier')||p.includes('party'))return 'people';
      if(p.includes('cash')||p.includes('bank'))return 'cash';if(p.includes('ledger')||p.includes('account'))return 'ledger';
      if(p.includes('expense'))return 'expense';if(p.includes('report')||p.includes('tax'))return 'report';
      if(p.includes('setting'))return 'settings';return 'ai';
    };
    const iconFn=window.SmartLedgerIOSIcon||(()=>'<span aria-hidden="true">•</span>');
    const html=groups.map(([title,links])=>'<section class="dashboard-v92-more-section sl83-moregroup"><h2>'+title+'</h2><div class="dashboard-v92-more-grid">'+links.filter(x=>x[1]!=='Dashboard').map(([label,target])=>'<button type="button" onclick="'+(label==='AI Assistant'?'openAIAssistant()':'go(&#39;'+String(target).replace(/&/g,'&amp;').replace(/'/g,'&#39;')+'&#39;)')+'">'+iconFn(glyph(target))+'<span>'+label+'</span><span aria-hidden="true" style="margin-left:auto">›</span></button>').join('')+'</div></section>').join('');
    const view=document.getElementById('view');if(!view)return;
    view.innerHTML='<div class="welcome"><div><h1>More tools</h1><div class="muted">All business modules and account controls</div></div></div>'+html+'<section class="dashboard-v92-more-section"><h2>Account</h2><div class="dashboard-v92-more-grid"><button type="button" onclick="window.smartLedgerLogout?window.smartLedgerLogout():alert(\'Sign-in is not ready yet.\')">'+iconFn('settings')+'<span>Log out</span><span aria-hidden="true" style="margin-left:auto">›</span></button></div></section>';
  };
  window.SmartLedgerV93MorePage=window.morePage;
  document.addEventListener('DOMContentLoaded',function(){window.morePage=window.SmartLedgerV93MorePage;},{once:true});
  window.openDashboardV92More=function(){
    const links=[
      ['AI Assistant','openAIAssistant()','ai'],['Customers',"go('Customers')",'people'],
      ['Suppliers',"go('Suppliers')",'people'],['Expenses',"go('Expenses')",'expense'],
      ['Cash & Bank',"go('Cash & Bank')",'cash'],['Reports',"go('Reports')",'report'],
      ['Stock Summary',"go('Stock Summary')",'items'],['Settings',"go('Settings')",'settings'],
      ['Ledgers',"go('Ledgers')",'ledger'],['Tax Reports',"go('Tax Reports')",'report']
    ];
    const markup='<div class="dashboard-v92-more-grid">'+links.map(([label,fn,ic])=>'<button type="button" onclick="'+fn+'">'+icon(ic)+'<span>'+label+'</span><span aria-hidden="true" style="margin-left:auto">›</span></button>').join('')+'</div>';
    if(typeof modal==='function')modal('Dashboard quick links',markup);
  };
  const originalRender=window.render;
  if(typeof originalRender==='function'){
    window.render=function(){originalRender();if(typeof page!=='undefined'&&page==='Dashboard'){const view=document.getElementById('view');if(view)view.innerHTML=dashboardMarkup();}};
  }
  setBottomNav();
  if(typeof render==='function')render();
})();

/* v95: replace the Parties sidebar destination with a real Settings workspace. */
(function(){
  'use strict';
  const nav=document.getElementById('nav');
  if(nav){
    const partyButton=nav.querySelector('button[data-page="Parties"]');
    const oldSettings=nav.querySelector('button[data-page="Settings"]');
    if(partyButton){
      partyButton.dataset.page='Settings';
      partyButton.title='Settings';
      partyButton.innerHTML='<span class="nav-icon">'+window.SmartLedgerIOSIcon('settings')+'</span><span class="txt">Settings</span>';
    }
    if(oldSettings && oldSettings!==partyButton) oldSettings.remove();
  }
  const groups=[
    ['Parties & accounts',[
      ['Customers','Customers','Manage customer details, balances and history.'],
      ['Suppliers','Suppliers','Manage supplier details, balances and purchase history.'],
      ['Ledgers','Ledgers','Party-wise account statements and transactions.'],
      ['Outstanding','Outstanding','Review amounts to collect and to pay.'],
      ['Payment Reminder','Customers','Follow up pending customer balances.'],
      ['Party Groups','Customers','Organise customers and suppliers.'],
      ['Import Parties','Utilities','Import party records in bulk.']
    ]],
    ['Business operations',[
      ['Expenses','Expenses','Record and review business expenses.'],
      ['Other Income','Other Income','Record additional business income.'],
      ['Cash & Bank','Cash & Bank','Cashbook, bank accounts and reconciliation.'],
      ['Reports','Reports','Sales, purchase and business performance reports.'],
      ['GST / Tax Reports','Tax Reports','Review tax summaries and registers.'],
      ['Items & Inventory','Items','Manage items, stock and pricing.'],
      ['Stock Summary','Stock Summary','View stock quantity and valuation.'],
      ['Units & Conversions','Units & Conversions','Manage units and conversion rules.']
    ]],
    ['App settings',[
      ['Business Details','Settings','Business name, address, contact and branding.'],
      ['Invoice / Print Settings','Settings','Invoice layout and print preferences.'],
      ['Item Settings','Settings','Default item and inventory preferences.'],
      ['Party Settings','Settings','Customer and supplier preferences.'],
      ['User & Access','Settings','Account and access controls.'],
      ['GST Settings','Settings','Tax configuration and GST preferences.'],
      ['Currency & Language','Settings','Regional and display preferences.']
    ]],
    ['Tools & services',[
      ['Backup / Restore','Backup / Restore','Create or restore business backups.'],
      ['Utilities','Utilities','Import, export and business utilities.'],
      ['My Online Store','My Online Store','Online catalogue and order tools.'],
      ['Rewards','Rewards','Rewards and offers.'],
      ['Help & Support','Help & Support','Help centre and support information.']
    ]]
  ];
  function settingsWorkspace(){
    const view=document.getElementById('view'); if(!view)return;
    const iconFn=window.SmartLedgerIOSIcon||(()=>'<span aria-hidden="true">•</span>');
    const html=groups.map(([heading,items])=>'<section class="sl95-settings-group"><h2>'+heading+'</h2><div class="sl95-settings-grid">'+items.map(([label,target,desc])=>'<button type="button" class="sl95-settings-card" onclick="'+(target==='Settings'?'settings()':'go('+JSON.stringify(target)+')')+'"><span class="sl95-settings-icon">'+iconFn(/customer|supplier|party/i.test(label)?'people':/cash|bank/i.test(label)?'cash':/report|gst|tax/i.test(label)?'report':/item|stock|unit/i.test(label)?'items':/expense|income/i.test(label)?'expense':/backup|utility|store|reward|help/i.test(label)?'ledger':'settings')+'</span><span class="sl95-settings-copy"><b>'+label+'</b><small>'+desc+'</small></span><span class="sl95-settings-arrow">›</span></button>').join('')+'</div></section>').join('');
    view.innerHTML='<header class="sl95-settings-head"><div><h1>Settings</h1><p>Manage parties, business modules and app preferences from one place.</p></div></header>'+html;
  }
  window.SmartLedgerSettingsWorkspace=settingsWorkspace;
  const previousGo=window.go;
  window.go=function(destination){
    if(destination==='Settings'){
      if(typeof page!=='undefined')page='Settings';
      const title=document.getElementById('pagetitle');if(title)title.textContent='Settings';
      document.querySelectorAll('#nav button[data-page],#mobileNav button[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page==='Settings'));
      if(typeof applyModuleTheme==='function')applyModuleTheme();
      settingsWorkspace();
      return;
    }
    return typeof previousGo==='function'?previousGo.apply(this,arguments):undefined;
  };
  const style=document.createElement('style');
  style.textContent='.sl95-settings-head{margin:0 0 18px}.sl95-settings-head h1{margin:0 0 5px;font-size:24px}.sl95-settings-head p{margin:0;color:var(--muted)}.sl95-settings-group{margin:20px 0}.sl95-settings-group h2{font-size:15px;margin:0 0 10px}.sl95-settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sl95-settings-card{display:flex;align-items:center;gap:12px;min-width:0;text-align:left;padding:13px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--text);box-shadow:var(--shadow)}.sl95-settings-icon{display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:12px;background:#f0e2df;color:#702b3a}.sl95-settings-icon svg{width:21px;height:21px}.sl95-settings-copy{min-width:0}.sl95-settings-copy b,.sl95-settings-copy small{display:block}.sl95-settings-copy b{font-size:13px}.sl95-settings-copy small{font-size:11px;color:var(--muted);margin-top:4px;line-height:1.35}.sl95-settings-arrow{margin-left:auto;color:var(--muted);font-size:22px}@media(max-width:600px){.sl95-settings-grid{grid-template-columns:1fr}.sl95-settings-head h1{font-size:21px}}';
  document.head.appendChild(style);
  /* v88 registers a later DOM-ready rebuild; re-apply after it so Parties cannot return. */
  document.addEventListener('DOMContentLoaded',function(){
    const sidebar=document.getElementById('nav');
    if(sidebar){
      const party=sidebar.querySelector('button[data-page="Parties"]');
      const duplicate=sidebar.querySelector('button[data-page="Settings"]');
      if(party){
        party.dataset.page='Settings';party.title='Settings';
        party.innerHTML='<span class="nav-icon">'+window.SmartLedgerIOSIcon('settings')+'</span><span class="txt">Settings</span>';
      }
      if(duplicate && duplicate!==party)duplicate.remove();
    }
    const mobile=document.getElementById('mobileNav');
    if(mobile){
      const entries=[['Dashboard','Dashboard','home'],['Sale','Sales','sales'],['Purchase','Purchases','purchase'],['Items','Items','items'],['Settings','Settings','settings']];
      mobile.innerHTML=entries.map(([label,target,ic])=>'<button type="button" data-page="'+target+'" aria-label="'+label+'"><span class="mi">'+window.SmartLedgerIOSIcon(ic)+'</span><span>'+label+'</span></button>').join('');
      mobile.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.page==='Dashboard'));
    }
  },{once:true});
})();
