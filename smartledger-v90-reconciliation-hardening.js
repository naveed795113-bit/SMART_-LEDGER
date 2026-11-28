/* SmartLedger v90 — bank reconciliation consistency, duplicate-safe matching and quoted CSV imports. */
(function(){
"use strict";
if(window.__SL_V90__)return;window.__SL_V90__=true;
const $=s=>document.querySelector(s),N=v=>Number.isFinite(Number(v))?Number(v):0,E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=k=>{try{const x=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(x)?x:[]}catch(_){return[]}},write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const cash=()=>typeof get==="function"?(get("cash")||[]):read("sl_cash"),saveCash=a=>{if(typeof put==="function")put("cash",a);else write("sl_cash",a)};
const toast=m=>typeof window.toast==="function"?window.toast(m):window.alert?.(m),money=n=>"₹"+N(n).toLocaleString("en-IN",{maximumFractionDigits:2});
function migrateBankRows(){let current=read("sl_ent_bank_entries"),legacy=read("sl_bank_entries"),seen=new Set(current.map(x=>String(x.id)));legacy.forEach(x=>{if(!seen.has(String(x.id))){current.push({...x,status:x.status||"Unmatched"});seen.add(String(x.id))}});if(current.length!==read("sl_ent_bank_entries").length)write("sl_ent_bank_entries",current);return current}
function parseCSV(input){
 const s=String(input||"").replace(/^\uFEFF/,"");let rows=[],row=[],cell="",quoted=false;
 for(let i=0;i<s.length;i++){const ch=s[i];if(quoted){if(ch==='"'&&s[i+1]==='"'){cell+='"';i++}else if(ch==='"')quoted=false;else cell+=ch}
 else if(ch==='"')quoted=true;else if(ch===","){row.push(cell);cell=""}else if(ch==="\n"){row.push(cell.replace(/\r$/,""));if(row.some(v=>v!==""))rows.push(row);row=[];cell=""}else cell+=ch}
 if(quoted)throw Error("CSV contains an unclosed quoted field.");row.push(cell.replace(/\r$/,""));if(row.some(v=>v!==""))rows.push(row);return rows;
}
function matchBank(id,cashId){
 const entries=migrateBankRows(),entry=entries.find(x=>String(x.id)===String(id));
 if(!entry||entry.status==="Matched")return toast("This statement line is already matched or no longer exists.");
 const expected=String(entry.direction).toLowerCase()==="credit"?"Money In":"Money Out",book=cash(),matches=book.filter(x=>x.type===expected&&Math.abs(N(x.amount)-N(entry.amount))<0.01&&String(x.date||"").slice(0,10)===String(entry.date||"").slice(0,10));
 const rec=read("sl_ent_reconciliations"),used=new Set(rec.filter(x=>!x.createdBookEntry).map(x=>String(x.cashId||"")));
 const available=matches.filter(x=>!used.has(String(x.id)));
 if(cashId!==undefined){const chosen=available.find(x=>String(x.id)===String(cashId));if(!chosen)return toast("Selected cashbook entry is no longer available.");return commitMatch(entry,chosen,entries,rec)}
 if(available.length===0)return toast("No unmatched cashbook entry has the same date, direction and amount.");
 if(available.length===1)return commitMatch(entry,available[0],entries,rec);
 const modal=typeof window.modal==="function"?window.modal:null;if(!modal)return toast("Multiple cashbook matches found. Refine the entries before matching.");
 modal("Select cashbook transaction",'<p>Choose the exact cashbook line for '+money(entry.amount)+' on '+E(entry.date)+'.</p><div class="tablewrap"><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th><th></th></tr></thead><tbody>'+available.map(x=>'<tr><td>'+E(x.date)+'</td><td>'+E(x.note||x.description||"")+'</td><td>'+money(x.amount)+'</td><td><button class="btn primary" type="button" data-sl90-cash="'+E(x.id)+'">Match</button></td></tr>').join("")+'</tbody></table></div>');
 const body=$("#modalbody")||$("#modal");body?.addEventListener("click",function handler(e){const b=e.target.closest("[data-sl90-cash]");if(!b)return;body.removeEventListener("click",handler);commitMatch(entry,available.find(x=>String(x.id)===b.dataset.sl90Cash),entries,rec);window.closeModal?.()},{once:false});
}
function commitMatch(entry,book,entries,rec){
 if(!book)return toast("Cashbook entry not found.");if(rec.some(x=>String(x.bankId)===String(entry.id)))return toast("Statement line already has a reconciliation record.");
 entry.status="Matched";entry.matchedNote=book.note||book.description||"";entry.matchedCashId=book.id;write("sl_ent_bank_entries",entries);
 rec.push({id:"SL90-"+Date.now().toString(36),bankId:entry.id,cashId:book.id,cashDate:book.date,cashAmount:N(book.amount),cashNote:entry.matchedNote,matchedAt:new Date().toISOString(),createdBookEntry:false});write("sl_ent_reconciliations",rec);
 toast("Bank statement line matched to the existing cashbook entry.");window.render?.();
}
window.entMatchBank=id=>matchBank(id);
window.sl90MatchBank=matchBank;
window.entBankImport=()=>{const modal=window.modal;if(!modal)return toast("Import dialog is unavailable.");modal("Import bank statement CSV",'<p>Required columns: date, description, amount, direction (Credit or Debit), reference (optional). Quoted commas and multiline descriptions are supported.</p><input id="sl90-bank-file" type="file" accept=".csv,text/csv"><p><button class="btn primary" type="button" id="sl90-bank-preview">Preview and import</button></p><div id="sl90-bank-preview-area"></div>');$("#sl90-bank-preview").onclick=()=>{const file=$("#sl90-bank-file").files?.[0];if(!file)return toast("Choose a CSV file.");if(file.size>15*1024*1024)return toast("CSV must be smaller than 15 MB.");const reader=new FileReader();reader.onload=()=>{try{const rows=parseCSV(reader.result);if(rows.length<2)throw Error("No statement rows found.");const norm=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]/g,""),heads=rows.shift().map(norm),col=(r,names)=>{const i=heads.findIndex(h=>names.includes(h));return i<0?"":r[i]??""};const draft=rows.map((r,i)=>({date:String(col(r,["date","transactiondate","valuedate"])).trim(),description:String(col(r,["description","narration","particulars","remarks"])).trim(),amount:N(String(col(r,["amount","transactionamount","debitamount","creditamount"])).replace(/[,₹\s]/g,"")),direction:String(col(r,["direction","type","transactiontype"])).trim(),reference:String(col(r,["reference","ref","utr","chequeno"])).trim(),_row:i+2}));const valid=draft.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&x.amount>0&&/^(credit|debit)$/i.test(x.direction)),bad=draft.length-valid.length;window.__sl90_bank_draft=valid;$("#sl90-bank-preview-area").innerHTML='<p class="notice">Rows '+draft.length+' · Valid '+valid.length+' · Invalid '+bad+'. Duplicate statement lines will be skipped.</p><div class="tablewrap"><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Direction</th></tr></thead><tbody>'+valid.slice(0,50).map(x=>'<tr><td>'+E(x.date)+'</td><td>'+E(x.description)+'</td><td>'+money(x.amount)+'</td><td>'+E(x.direction)+'</td></tr>').join("")+'</tbody></table></div><button class="btn primary" id="sl90-bank-commit" type="button">Import '+valid.length+' valid rows</button>';$("#sl90-bank-commit").onclick=()=>{let all=migrateBankRows(),keys=new Set(all.map(x=>[x.date,x.description,x.amount,String(x.direction).toLowerCase(),x.reference].join("|"))),added=0;for(const x of (window.__sl90_bank_draft||[])){const k=[x.date,x.description,x.amount,String(x.direction).toLowerCase(),x.reference].join("|");if(keys.has(k))continue;keys.add(k);all.push({id:"SL90-BANK-"+Date.now().toString(36)+"-"+added,date:x.date,description:x.description,amount:x.amount,direction:String(x.direction).toLowerCase()==="credit"?"Credit":"Debit",reference:x.reference,status:"Unmatched"});added++}write("sl_ent_bank_entries",all);window.__sl90_bank_draft=null;window.closeModal?.();window.render?.();toast(added+" bank statement rows imported; duplicates skipped.")}}catch(e){$("#sl90-bank-preview-area").textContent="Import failed: "+e.message}};reader.readAsText(file)}};
window.sl90ParseCSV=parseCSV;
window.smartLedgerV90={version:90,parseCSV,matchBank,migrateBankRows};
migrateBankRows();
})();