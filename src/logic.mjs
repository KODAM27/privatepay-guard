export const DEMO_RECIPIENTS=[
 {name:'Sari — Freelancer',payAddress:'demo-pay-address-sari',tag:'payroll'},
 {name:'Creator Fund',payAddress:'demo-pay-address-creator',tag:'creator'},
 {name:'Community Treasury',payAddress:'demo-pay-address-community',tag:'community'}];
export function evaluatePayment({amount,recipient,policy,spentToday=0}){
 const reasons=[]; const amt=Number(amount);
 if(!Number.isFinite(amt)||amt<=0) reasons.push('Amount must be greater than zero.');
 if(amt>policy.perTxLimit) reasons.push(`Above per-payment limit (${policy.perTxLimit} USDT).`);
 if(spentToday+amt>policy.dailyLimit) reasons.push(`Would exceed daily budget (${policy.dailyLimit} USDT).`);
 const allowed=policy.allowlist.some(x=>x.payAddress===recipient);
 if(policy.allowlistOnly&&!allowed) reasons.push('Recipient is not on the allowlist.');
 if(reasons.length) return {decision:'blocked',reasons};
 if(amt>=policy.approvalThreshold) return {decision:'needs-approval',reasons:['Amount reaches the human approval threshold.']};
 return {decision:'approved',reasons:['Within budget, allowlisted, below approval threshold.']};
}
export function paymentLink(base,{payAddress,amount,note}){
 const u=new URL(base); u.searchParams.set('pay',payAddress);
 if(amount) u.searchParams.set('amount',String(amount));
 if(note) u.searchParams.set('note',note); return u.toString();
}
export function privacyExplainer(){
 return {public:['A shielded-pool transaction exists on BNB Chain','Deposit (mint) and withdrawal (burn) edges can be visible at the EVM boundary'],
 hidden:['Sender inside the shielded pool','Receiver Pay Address linkage','Transfer amount inside the shielded pool','Your other private resources / balance'],
 note:'Private does not mean invisible everywhere: funding and cashing out are boundary events. PrivatePay Guard shows this before you pay.'};
}
export function splitPayroll(total,people){
 const cents=Math.round(Number(total)*100); const weights=people.map(p=>p.weight);
 const sum=weights.reduce((a,b)=>a+b,0); let used=0;
 return people.map((p,i)=>{let c=i===people.length-1?cents-used:Math.floor(cents*p.weight/sum);used+=c;return {...p,amount:c/100};});
}
