import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8');
const js=fs.readFileSync('smartledger-v92-dashboard-ios-icons.js','utf8');
assert.ok(html.includes('smartledger-v92-dashboard-ios-icons.js?v=94.0'),'v94 dashboard script is loaded');
for(const label of ['Business Dashboard','Sales · Today','Sales · This week','Sales · This month','Sales · This year','Total Purchases','Net Profit / Loss']) assert.ok(js.includes(label),`Missing dashboard element: ${label}`);
for(const label of ['New Sale','Purchase','Add Item','Show more']) assert.ok(js.includes(label),`Missing dashboard quick link: ${label}`);
assert.ok(js.includes('function setBottomNav()'),'mobile navigation is customized');
assert.ok(js.includes('M4 6h16M4 12h16M4 18h16'),'More uses a three-line menu icon');
assert.ok(js.includes("['Dashboard','Dashboard','home']") && js.includes("['More','More','more']"),'bottom navigation preserves four main modules and More');
assert.ok(js.includes('salesOverviewGraph()'),'sales overview chart is retained');
assert.ok(js.includes('openDashboardV92More'),'remaining dashboard shortcuts have a show-more action');
assert.ok(js.includes("icon(ic)+'<span>'+label"),'More shortcuts use matching iOS-style icons');
console.log('PASS v94 dashboard metrics, quick links, chart and More navigation');

assert.ok(js.includes("window.morePage=function()"),'More tab renders the full module menu');
assert.ok(js.includes("All business modules and account controls"),'More menu has a clear heading');
assert.ok(js.includes("dashboard-v92-more-section"),'More menu keeps modules grouped into sections');

assert.ok(js.includes("window.SmartLedgerV93MorePage"),'More menu wins after legacy DOM-ready navigation setup');
assert.ok(js.includes("sl83-moregroup"),'More menu preserves grouped business modules');
assert.ok(js.includes("window.SmartLedgerIOSIcon=icon"),'More menu uses the shared iOS-style icon set');
assert.ok(!js.includes("links.map(([label,fn])=>"),'dashboard quick-link rendering does not reference an undefined icon key');

assert.ok(js.includes("['Settings','Settings','settings']"),'fifth bottom navigation tab is Settings, not Parties or More');
assert.ok(!js.includes("['More','More','more']"),'bottom navigation no longer uses More');
assert.ok(html.includes("go('Customers')") && html.includes("go('Suppliers')") && html.includes("go('Reports')"),'Settings page contains shortcuts to other business sections');
