// Harness: h.js of gate 235; needs builds js-w (the form tested) and js-base (9a63d7d).
const path=require('path');
module.exports=function(v){
 const R='/tmp/t235/js-'+v+'/'; const fs=require('fs'); const base=fs.existsSync(R+'engine')?R:R+'src/';
 const {decide}=require(base+'engine/decide'); const {applyChanges}=require(base+'engine/state'); const {combinedOf,cycleFacts}=require(base+'engine/combine');
 const C='bill-A@2026-04-28',N='bill-A@2026-05-28',NN='bill-A@2026-06-28',P='bill-A@2026-03-28';
 const occ=(due,owed,pays=[],st='open')=>({key:'bill-A@'+due,fingerprint:'f'+due,dueDate:due,owedCents:owed,remainingCents:st==='settled'?0:owed,reconciled:false,uncertain:false,state:st,deferred:false,cancelling:false,payments:pays,blockedBy:null,userPaymentCeilingCents:null});
 function world(o={}){const owed=o.owed??10000;
  return {bindings:[{bindingId:'b',billId:'bill-A',accountId:'a',revision:1,current:true,status:'active',senderDomain:'x.example',signingDomains:['x.example'],directoryEntryId:'d',autoBasis:{templateId:'t',digest:'D1'},statementSeen:false,probation:false,autoLevel:'auto',demotedCyclesLeft:0,assumeAutopay:false,rangeIsWholeBill:false}],
  host:[{billId:'bill-A',billName:'A',status:'active',captureComplete:true,amount:{kind:o.kind??'fixed'},lastPaid:null,recurrence:{frequency:'monthly',cycleDays:30},debt:null,...(o.card?{cardTarget:o.card}:{}),occurrences:[occ('2026-03-28',10000,[{paymentId:'p0',amountCents:10000,paidOn:'2026-03-20',intent:'settled'}],'settled'),occ('2026-04-28',owed,o.pays??[]),occ('2026-05-28',owed),occ('2026-06-28',owed)]}],
  cycles:[],attempts:[],allocations:[],overlays:[],pending:[]};}
 const amt=(c,m)=>({amountCents:c,currency:'usd',meaning:m,source:'template',templateDigest:'D1',locatorId:'l-'+m});
 const claim=(kind,amounts,d,x={})=>({kind,amounts,effectiveDate:d,dateMeaning:['statement','past_due'].includes(kind)?'statement':'payment',identifiers:[],plainTextAgrees:true,...x});
 let n=0;
 function read(state,e){ n++;
  const out={state,effects:[],cards:[],rules:[]};
  if(e.t==='pay'){ // user Records the receipt on C
   out.state={...state,attempts:[...state.attempts,{id:e.id,billId:'bill-A',revision:1,bindingRevision:1,amountCents:e.c,effectiveDate:e.d,source:'reported',lifecycle:'accepted',evidenceIds:[],confirmationNumber:'cn'+e.id}],allocations:[...state.allocations,{id:'al'+e.id,billId:'bill-A',attemptId:e.id,occurrence:C,amountCents:e.c}]}; return out;}
  if(e.t==='hpay'){const st=JSON.parse(JSON.stringify(state));const o=st.host[0].occurrences.find(o=>o.key===C);o.payments.push({paymentId:e.id,amountCents:e.c,paidOn:e.d,intent:e.i});const sum=o.payments.reduce((a,p)=>a+p.amountCents,0);o.remainingCents=o.payments.some(p=>p.intent==='settled')?0:Math.max(0,o.owedCents-sum);out.state=st;return out;}
  if(e.t==='user'){out.state=applyChanges(state,[{kind:'set_settled_amount',occurrence:C,amountCents:e.c,basis:'user',replacedCents:0}],0);return out;}
  let claims;
  if(e.t==='ret') claims=[claim('returned',[amt(e.c,'paid')],e.d,e.h?{}:{confirmationNumber:'cn'+e.id})];
  if(e.t==='due') claims=[claim('past_due',[amt(e.c,'past_due')],e.d)];
  if(e.t==='zero') claims=[claim('statement',[amt(0,'past_due'),...(e.own?[amt(e.own,'due')]:[])],e.d)];
  if(e.t==='own') claims=[claim('statement',[amt(e.c,'due')],e.d)];
  const ps=decide({...state,observation:{id:'o'+n,location:'inbox',verdict:{class:'verified',reasonCodes:[],verifiedSigners:[{domain:'x.example',selector:'s'}],verifiedAt:'2026-05-01T00:00:00.000Z',verifierVersion:'t'}},events:[{eventIndex:0,interpretations:[{binding:{bindingId:'b',revision:1},claims}]}],copyOf:null,freshness:{sequence:1,fresh:true},calendar:{closuresAdded:[],closuresRemoved:[]},homeZone:'America/New_York',now:{device:e.d+'T15:00:00.000Z',anchored:{at:e.d+'T15:00:00.000Z',source:'google_date',skewMs:0}}});
  let s=state; ps.forEach((p,i)=>{s=applyChanges(s,p.changes,i);out.effects.push(...p.effects.map(x=>x.event+':'+x.occurrence));out.cards.push(...p.cards.map(c=>c.kind));out.rules.push(p.ruleId+'@'+(p.occurrence||'').slice(-5));});
  // unique ids
  out.state=JSON.parse(JSON.stringify(s).replace(/@(\d+):(\d+)/g,'n'+n+'_$1_$2')); return out;}
 return {world,read,rem:(s,k=C)=>combinedOf(k,s)?.remainingCents,sett:(s,k=C)=>combinedOf(k,s)?.settled,C,N,NN,facts:s=>cycleFacts(C,s),run(w,es,log){let s=w;for(const e of es){const r=read(s,e);s=r.state;if(log)console.log(JSON.stringify(e),r.rules.join(),r.effects.join(),r.cards.join(),'-> C',combinedOf(C,s).remainingCents,'N',combinedOf(N,s).remainingCents);}return s;}};
};
// ---- fuzz5.js
const mk=require('./h.js');const W=mk('w'),B=mk('base');
let seed=+process.argv[2]||1;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));const pick=a=>a[ri(0,a.length-1)];
const day=n=>{const d=new Date(Date.UTC(2026,3,10)+n*864e5);return d.toISOString().slice(0,10)};
const kind=process.argv[4]||'fixed';
function hist(){ // truthful ledger on cycle C; day 0 = Apr10 own statement; due day 18; notices day 19..47; 
 const A=10000;const ev=[];ev.push({k:0,e:{t:'own',c:A,d:day(0)}});
 let led=[{n:0,c:A}];const np=ri(1,3);const pays=[];
 const charges=rnd()<.6?1:0; let used=new Set([0]);const d1=(a,b)=>{let x,i=0;do{x=ri(a,b)}while(used.has(x)&&i++<50);used.add(x);return x};
 if(charges)led.push({n:d1(2,34),c:ri(1,4)*1000,ch:1});
 for(let i=0;i<np;i++){const n=d1(2,36);const c=pick([10000,10000,5000,1000,2000,3000,led.find(x=>x.ch)?.c??10000]);pays.push({id:'p'+i,n,c});led.push({n,c:-c});ev.push({k:n,e:{t:'pay',id:'p'+i,c,d:day(n)}});}
 for(const p of pays)if(rnd()<.45){const n=d1(p.n+1,Math.min(p.n+13,46));led.push({n,c:p.c});ev.push({k:n,e:{t:'ret',id:p.id,c:p.c,d:day(n)}});}
 const bal=n=>led.filter(x=>x.n<=n).reduce((s,x)=>s+x.c,0);
 const ns=ri(1,3);let shows=[];for(let i=0;i<ns;i++){const n=d1(19,46);const b=bal(n);shows.push(n);ev.push({k:n,e:b>0?{t:'due',c:b,d:day(n)}:{t:'zero',d:day(n)}});}
 const ch=led.find(x=>x.ch);const shown=!ch||shows.some(n=>n>=ch.n&&bal(n)>0);
 return {ev:ev.sort((a,b)=>a.k-b.k).map(x=>x.e),truth:Math.max(0,bal(99)),shown,ch};}
function shuffle(ev){const a=ev.slice();for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];}
 for(const p of a.filter(x=>x.t==='pay')){const r=a.findIndex(x=>x.t==='ret'&&x.id===p.id);const i=a.indexOf(p);if(r>=0&&r<i){[a[r],a[i]]=[a[i],a[r]];}}return a;}
const st={};const inc=k=>st[k]=(st[k]||0)+1;const ex={};
const N=+process.argv[3]||3000;
for(let i=0;i<N;i++){const h=hist();const w={kind};
 for(let o=0;o<4;o++){const es=o===0?h.ev:shuffle(h.ev);
  let s=W.world(w),sb=B.world(w);let silent=false;
  for(const e of es){const bef=W.sett(s);const br=W.rem(s);const r=W.read(s,e);s=r.state;sb=B.read(sb,e).state;
   if(bef&&W.rem(s)>0&&!r.effects.some(x=>x.startsWith('payment_reopened')||x.startsWith('payment_failed'))&&e.t!=='own')silent=true;
   if(['due','zero','ret'].includes(e.t)&&W.rem(s)>br&&!r.effects.length&&!r.cards.length){inc('RAISED silently by '+e.t);ex['R'+e.t]??=JSON.stringify([es,e,br,W.rem(s),r.rules]);}
   if(e.t==='due'&&!bef&&W.rem(s)>br&&r.rules[0].startsWith('R6.not_contradicted')){inc('silentraise');ex.silentraise??=JSON.stringify([es,e,br,W.rem(s)]);}}
  const a=W.rem(s),b=B.rem(sb);const cls=x=>x<h.truth?'low':x>h.truth?'high':'ok';
  const key=(o===0?'dated ':'random ')+(h.ch?(h.shown?'chargeShown':'chargeUnshown'):'nocharge')+' new='+cls(a)+' base='+cls(b);inc(key);
  if(silent){inc('SILENT');ex.SILENT??=JSON.stringify(es)}
  if(cls(a)!=='ok'&&!(ex[key]&&ex[key].length<JSON.stringify(es).length))ex[key]=JSON.stringify(es)+' truth '+h.truth+' new '+a+' base '+b;
 }}
console.log(Object.entries(st).sort().map(x=>x.join(': ')).join('\n'));for(const k in ex)console.log('\n#',k,'\n',ex[k]);
