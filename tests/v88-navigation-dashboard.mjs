import fs from 'node:fs';
import assert from 'node:assert/strict';
const nav=fs.readFileSync('smartledger-v88-vyapar-navigation-dashboard.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const expected=['Business Dashboard','Reports','Sale','Purchase','Expense','Other Income','Cash & Bank','Items (Inventory)','Parties (Customers & Suppliers)','My Online Store','Settings','Backup / Restore','Utilities','Rewards','Help & Support'];
let last=-1;
for(const label of expected){const i=nav.indexOf("['"+label+"'");assert.ok(i>last, 'Navigation order missing or incorrect: '+label);last=i;}
for(const feature of ['Sale Invoices','Payment In','Sale Return','Sale Order','Delivery Challan','Estimate / Quotation','Proforma Invoice','POS Billing','Purchase Bills','Purchase Return','Purchase Order','Expense Categories','Bank Reconciliation','Cheque Management','Units & Conversions','Stock Adjustment','Import Items','Import Parties','Export Data']) assert.ok(nav.includes(feature),'Missing workflow: '+feature);
for(const metric of ['Sales · Today','Sales · This week','Sales · This month','Sales · This year','Total Purchases','Net Profit / Loss','Receivables','Payables','Cash & Bank','Inventory Value','Recent Transactions','Low Stock Alerts']) assert.ok(nav.includes(metric),'Missing dashboard metric: '+metric);
assert.ok(html.includes('smartledger-v88-vyapar-navigation-dashboard.js'),'v88 navigation/dashboard script not loaded by app');
assert.ok(html.includes('SMARTLEDGER v100.0'),'App version label not updated');
console.log('v88 navigation order, module workflows, dashboard metrics and script integration passed.');
