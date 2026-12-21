import {evaluatePayment,paymentLink,privacyExplainer,DEMO_RECIPIENTS} from './logic.mjs';
import QRCode from 'qrcode';
const $=id=>document.getElementById(id);
let allowlist=[...DEMO_RECIPIENTS], spent=0, myPayAddress='';
const p=privacyExplainer();
$('pub').innerHTML=p.public.map(x=>`<li>${x}</li>`).join('');
$('hid').innerHTML=p.hidden.map(x=>`<li>${x}</li>`).join('');
$('privNote').textContent=p.note;
function renderAllow(){
 $('allowlist').innerHTML=allowlist.map(r=>`<li><b>${r.name}</b> <span class="muted">${r.tag||''}</span><br><span class="mono">${r.payAddress}</span></li>`).join('');
 $('recipient').innerHTML=allowlist.map(r=>`<option value="${r.payAddress}">${r.name}</option>`).join('')+'<option value="unknown-stranger">Unknown stranger (test block)</option>';
}
renderAllow();
// Prefill from payment link
const q=new URLSearchParams(location.search);
if(q.get('pay')){allowlist.unshift({name:'Payment-link recipient',payAddress:q.get('pay'),tag:'link'});renderAllow();$('recipient').value=q.get('pay');}
if(q.get('amount'))$('amount').value=q.get('amount');
if(q.get('note'))$('purpose').value=q.get('note');

async function loadSdk(){
 try{
  const sdk=await import('@anomaorg/anoma-app-sdk');
  await sdk.initSdk();
  $('sdkStatus').textContent='ready ✓';
  return sdk;
 }catch(e){$('sdkStatus').textContent='unavailable';console.warn(e);return null;}
}
let sdkPromise=loadSdk();
$('gen').onclick=async()=>{
 $('payAddr').textContent='Generating with Anoma SDK…';
 const sdk=await sdkPromise;
 if(!sdk){$('payAddr').textContent='SDK failed to load in this browser — see README honest-limits.';return;}
 try{
  const keyring=sdk.createUserKeyring();
  myPayAddress=sdk.getPayAddressFromKeyring(keyring);
  const valid=sdk.isValidPayAddress(myPayAddress);
  $('payAddr').innerHTML=`<b>Your Pay Address</b> (valid: ${valid})<br>${myPayAddress}`;
 }catch(e){$('payAddr').textContent='SDK error: '+e.message;}
};
$('makeLink').onclick=async()=>{
 if(!myPayAddress){$('linkOut').textContent='Generate your Pay Address first.';return;}
 const link=paymentLink(location.href.split('?')[0],{payAddress:myPayAddress,amount:$('reqAmt').value,note:$('reqNote').value});
 $('linkOut').textContent=link;
 $('qr').innerHTML=`<img class="qr" alt="Payment QR" src="${await QRCode.toDataURL(link)}">`;
};
$('addRec').onclick=()=>{
 const name=$('newName').value.trim(),addr=$('newAddr').value.trim();
 if(!name||!addr)return alert('Name and Pay Address required');
 allowlist.push({name,payAddress:addr,tag:'custom'});renderAllow();
};
$('pay').onclick=()=>{
 const policy={perTxLimit:+$('perTx').value,dailyLimit:+$('daily').value,approvalThreshold:+$('threshold').value,allowlistOnly:$('allowOnly').checked,allowlist};
 const amount=+$('amount').value, recipient=$('recipient').value;
 const r=evaluatePayment({amount,recipient,policy,spentToday:spent});
 const cls=r.decision==='approved'?'ok':r.decision==='needs-approval'?'warn':'bad';
 let extra='';
 if(r.decision==='approved'){
   spent+=amount;$('spent').textContent=spent;$('remaining').textContent=Math.max(0,policy.dailyLimit-spent);
   const li=document.createElement('li');
   li.textContent=`${new Date().toLocaleTimeString()} — ${amount} USDT to ${recipient} (${$('purpose').value}) · DEMO ledger, no onchain tx`;
   if(spent===amount)$('ledger').innerHTML='';
   $('ledger').prepend(li); extra='<p>Recorded in demo ledger. Real send plugs into AnomaPay backend once Heliax credentials are issued.</p>';
 }
 if(r.decision==='needs-approval')extra='<button onclick="alert(\'Human approval recorded in demo. In production this requires passkey/wallet confirmation.\')">Approve as human</button>';
 $('decision').innerHTML=`<h3 class="${cls}">${r.decision.replace('-',' ').toUpperCase()}</h3><ul>${r.reasons.map(x=>`<li>${x}</li>`).join('')}</ul>${extra}`;
};
