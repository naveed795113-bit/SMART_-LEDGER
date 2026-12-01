import fs from 'node:fs';
import assert from 'node:assert/strict';
const nav=fs.readFileSync('smartledger-v88-vyapar-navigation-dashboard.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const expected=['Business Dashboard','Reports','Sale','Purchase','Expense','Other Income','Cash & Bank','Items (Inventory)','Menu / Settings','My Online Store','Backup / Restore','Utilities','Rewards','Help & Support'];
let last=-1;
for(const label of expected){const i=nav.indexOf("['"+label+"'");assert.ok(i>last, 'Navigation order missing or incorrect: '+label);last=i;}
for(const feature of ['Sale Invoices','Payment In','Sale Return','Sale Order','Delivery Challan','Estimate / Quotation','Proforma Invoice','POS Billing','Purchase Bills','Purchase Return','Purchase Order','Expense Categories','Bank Reconciliation','Cheque Management','Units & Conversions','Stock Adjustment','Customers','Suppliers','Party Ledger','Import Items','Import Parties','Export Data']) assert.ok(nav.includes(feature),'Missing workflow: '+feature);
for(const metric of ['Sales · Today','Sales · This week','Sales · This month','Sales · This year','Total Purchases','Net Profit / Loss','Receivables','Payables','Cash & Bank','Inventory Value','Recent Transactions','Low Stock Alerts']) assert.ok(nav.includes(metric),'Missing dashboard metric: '+metric);
assert.ok(!nav.includes("['Parties (Customers & Suppliers)','Parties'"),'Parties must not remain a primary navigation item');
assert.ok(nav.includes("['Menu / Settings','Settings','☰']"),'Parties navigation slot must be replaced by menu/settings');
assert.ok(nav.includes("['Customers','Customers']")&&nav.includes("['Suppliers','Suppliers']"),'Customer and supplier access must be nested inside Settings');
assert.ok(!nav.includes("const topPages=new Set(['Sale','Purchase','Expense','Cash & Bank','Settings'"),'Settings must open the real settings page rather than a dead-end hub');
assert.ok(nav.includes('v88-settings-access'),'Settings page must expose party, ledger, cash and report shortcuts');
assert.ok(html.includes('smartledger-v88-vyapar-navigation-dashboard.js?v=106.0'),'v102 navigation script not loaded by app');
assert.ok(html.includes('SMARTLEDGER v109.0'),'App version label not updated');
console.log('v88 navigation order, module workflows, dashboard metrics and script integration passed.');
