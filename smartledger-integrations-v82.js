/* SmartLedger v82 provider integrations UI. Secrets remain server-side. */
(function(){
"use strict";
if(window.__SL_PROVIDER_UI_V82__)return;
window.__SL_PROVIDER_UI_V82__=true;
const BASE="https://asia-south1-smart-ledger-288a4.cloudfunctions.net/";
const $=s=>document.querySelector(s);
async function token(){
 if(typeof window.smartLedgerGetIdToken!=="function")throw Error("Sign in to SmartLedger first.");
 const t=await window.smartLedgerGetIdToken();
 if(!t)throw Error("Your sign-in session expired. Sign in again.");
 return t;
}
async function call(name,body){
 const headers={"Content-Type":"application/json",Authorization:"Bearer "+await token()};
 const r=await fetch(BASE+name,{method:"POST",headers,body:JSON.stringify(body||{})});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(d.error||("Provider request failed ("+r.status+")."));
 return d;
}
function page(){
 document.body.classList.remove("module-dashboard");
 document.body.classList.add("module-other");
 if($("#pagetitle"))$("#pagetitle").textContent="Integrations";
 $("#view").innerHTML='<div class="welcome"><div><h1>External service integrations</h1><div class="muted">Firebase-hosted public store and GST service connections.</div></div></div><div class="section card"><h2>🌐 Public online store</h2><p>Publish your catalogue, receive customer orders and manage order acceptance from the Online Store workspace.</p><button class="btn primary" id="sl82OpenStore">Open Online Store workspace</button><p class="muted">Online payment collection is not configured. Customers submit orders and the store confirms payment directly. Stock is deducted only when you accept an order.</p></div><div class="section card"><h2>🧾 GSTN / FinAGG GSP</h2><p>GSTIN lookup is the initial planned API connection. It remains unavailable until FinAGG onboarding, API credentials and provider-confirmed API versions are configured.</p><div class="field"><label>GSTIN to validate</label><input id="sl82Gstin" maxlength="15" placeholder="15-character GSTIN" autocapitalize="characters"></div><button class="btn primary" id="sl82GstLookup">Validate GSTIN</button><pre id="sl82GstResult" style="white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f7f9;padding:12px;border-radius:8px;margin-top:12px">GST lookup is not activated until provider configuration is complete.</pre><p class="muted">FinAGG API key belongs only in Firebase Secret Manager. Contact <a href="mailto:gsp@finagg.in">gsp@finagg.in</a> for onboarding and the exact API version values.</p><p><a href="https://developer.gsp.finagg.in/" target="_blank" rel="noopener">FinAGG GSP API documentation</a> · <a href="https://www.gstn.org.in/empanelled-gsps" target="_blank" rel="noopener">GSTN empanelled GSP list</a></p></div><div class="section card"><h2>Deployment requirements</h2><ul><li>Firebase Hosting, Firestore and public-store Cloud Functions deployment</li><li>FinAGG GSP onboarding, API key and provider-confirmed version settings</li><li>GST taxpayer authorisation and compliance review for any future filing service</li></ul><p class="muted">No payment gateway is connected. GST return filing, IRN generation and e-waybill submission are not enabled by this lookup connector.</p></div>';
 $("#sl82OpenStore").onclick=()=>window.go("Online Store");
 $("#sl82GstLookup").onclick=async()=>{
  const el=$("#sl82GstResult");
  el.textContent="Checking GSTN…";
  try{const d=await call("smartLedgerGstLookup",{gstin:$("#sl82Gstin").value.trim().toUpperCase()});el.textContent=JSON.stringify(d,null,2)}
  catch(e){el.textContent=e.message}
 };
}
function attach(){
 const nav=$("#nav");
 if(!nav||nav.querySelector('[data-page="SmartLedger Integrations"]'))return;
 const b=document.createElement("button");
 b.type="button";b.className="sl81-link";b.dataset.page="SmartLedger Integrations";
 b.innerHTML='<span aria-hidden="true">↗</span><span class="txt">Integrations</span>';
 b.onclick=()=>window.go("SmartLedger Integrations");
 nav.appendChild(b);
}
const original=window.go;
if(typeof original==="function")window.go=function(p){if(p==="SmartLedger Integrations"){page();return}return original.apply(this,arguments)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",attach);else attach();
const mo=new MutationObserver(attach);
if($("#nav"))mo.observe($("#nav"),{childList:true});
})();