// Synthetic. One email of random claims for a bill with three cycles, over random stored payments: receipts of one or two
// amounts, returns, failures, cancellations, statements, past-due and scheduled notices, one or two readings per event,
// several claims in one interpretation. Two engines: before the repair's same-email change, and after.
// With ENTRIES=1 the user's own payments are on the cycles too, and the claims are grouped into events at random.
// (A) Where the later end ends an alert the first engine raised, the receipt of that amount is kept as evidence and the
//     email holds one correction and one receipt (STRICT=1), or one receipt of that amount. (B) Any other email is decided as the first engine does,
//     but for corrections of stored payments. (C) Every decision replays; index order of events changes nothing for a pair.
// node .../lone-pair-sweep.cjs <root before> <root after> <cases> <seed> [root with node_modules]
const fs=require('fs'),path=require('path');const [ra,rb]=[2,3].map(i=>path.resolve(process.argv[i])),N=+process.argv[4];let seed=+(process.argv[5]||1);const ts=require(path.resolve(process.argv[6]||ra,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const load=root=>{const S=x=>require(path.join(root,'src/engine',x+'.ts'));return {f:S('__tests__/fixturesA'),decide:S('decide').decide,replay:S('replay').replay}};const E=[load(ra),load(rb)];
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,8,1),day=n=>new Date(d0+(n-1)*864e5).toISOString().slice(0,10);const keys=['2026-09-15','2026-10-15','2026-11-15'];
const out={cases:0,pairs:0,changed:0,ended:0,badA:0,badB:0,replayDiff:0,storedOnly:0,keptMore:0},ex=[];const corr=k=>k==='returned'||k==='failed'||k==='cancelled';
for(let c=0;c<N;c++){
 const amt=()=>ch(.8)?10000:pick([7000,10000]);const kinds=['received','returned'];const extra=pick([0,0,1,1,2,3]);for(let i=0;i<extra;i++)kinds.push(pick(['received','received','returned','failed','cancelled','statement','statement','past_due','scheduled']));
 const cl=kinds.map(k=>({k,a:k==='statement'||k==='past_due'?pick([0,7000,10000]):amt(),d:k==='received'?(ch(.75)?ri(29,42):ri(17,45)):k==='statement'||k==='past_due'?ri(42,56):k==='scheduled'?ri(30,60):ch(.75)?ri(49,56):ri(30,57),n:ch(.2)?pick(['C1','C1','C2']):null,due:k==='received'&&ch(.08)?pick(['due','none']):null,m:ch(.92)?'payment':'sent',s:ch(.06)?pick(['old','both']):'cur'})).sort(()=>R()-.5);
 const owed=[pick([7000,10000,20000]),pick([10000,10000,20000,17000]),20000],stm=[ch(.3)?ri(8,14):null,ch(.4)?ri(38,46):null,ch(.88)?ri(42,52):null];
 const stored=Array.from({length:pick([0,0,1,1,2])},(_,j)=>({id:'e'+j,a:amt(),d:ri(5,45),cy:ri(0,1),src:ch(.85)?'recorded':'scheduled',n:ch(.15)?pick(['C1','C2']):undefined}));const join=ch(.3);const groups=process.env.ENTRIES?cl.map(()=>ri(0,2)):null;const ent=process.env.ENTRIES?Array.from({length:pick([0,1,1,2])},(_,j)=>({id:'h'+j,a:amt(),d:ri(5,48),cy:ri(0,1),settled:ch(.6)})):[];const rep=ch(.12)?{k:pick(['returned','failed']),a:10000,d:ri(35,56)}:null;
 const run=e=>{const {f}=e;const at=f.at('2026-10-30');const b=f.binding({statementSeen:true,amountLocator:'paid',revision:2}),old={...b,revision:1,current:false};
  const claim=x=>x.k==='statement'||x.k==='past_due'?f.claim(x.k,[f.loc(x.a,x.k==='past_due'?'past_due':'statement_balance','stmt')],day(x.d),{dateMeaning:'statement'}):f.claim(x.k,x.due==='none'?[]:[f.loc(x.a,x.due==='due'?'due':x.k==='scheduled'?'scheduled':'paid','paid')],day(x.d),{dateMeaning:x.k==='received'||x.k==='scheduled'?'payment':x.m,...(x.n?{conf:x.n}:{})});
  const I=(x,cs)=>(x.s==='both'?[2,1]:[x.s==='old'?1:2]).map(r=>({...f.interp(b.bindingId,cs),binding:{bindingId:b.bindingId,revision:r}}));
  let ev=[];if(groups){const g=new Map();cl.forEach((x,j)=>{let k=groups[j];while(g.has(k)&&(g.get(k).some(y=>y.k===x.k)||g.get(k)[0].s!==x.s))k+=3;g.set(k,[...(g.get(k)||[]),x])});[...g.values()].forEach((l,j)=>ev.push(f.ev(j,...I(l[0],l.map(claim)))))}else if(join){const seen=new Set(),first=[];const rest=[];for(const x of cl){if(!seen.has(x.k)&&x.s==='cur'){seen.add(x.k);first.push(x)}else rest.push(x)}if(first.length)ev.push(f.ev(0,...I(first[0],first.map(claim))));rest.forEach((x,j)=>ev.push(f.ev(j+1,...I(x,[claim(x)]))))}else ev=cl.map((x,j)=>f.ev(j,...I(x,[claim(x)])));
  const i={...f.input({bills:[f.bill({occurrences:keys.map((k,j)=>{const o=f.openOcc('bill-A',k,owed[j]),h=ent.filter(e=>e.cy===j);return h.length?f.occ('bill-A',k,{owed:owed[j],state:h.some(e=>e.settled)?'settled':o.state,payments:h.map(e=>({paymentId:e.id,amountCents:e.a,paidOn:day(e.d),intent:e.settled?'settled':'partial'}))}):o})})],bindings:[b,old],cycles:keys.map((k,j)=>f.cycle('bill-A@'+k,stm[j]?{statementDate:day(stm[j])}:{})),
   attempts:stored.map(s=>f.attempt({id:s.id,effectiveDate:day(s.d),amountCents:s.a,source:s.src,bindingRevision:2,...(s.src==='scheduled'?{lifecycle:'scheduled'}:{}),...(s.n?{confirmationNumber:s.n}:{})})),allocations:stored.map(s=>f.alloc('a'+s.id,s.id,'bill-A@'+keys[s.cy],s.a)),
   verdict:f.verified(at,'acmepower.example'),now:at,events:ev}),...(rep?{reportedFailures:[{billId:'bill-A',observationId:'r0',claim:claim({...rep,m:'payment'})}]}:{})};
  let p;try{p=e.decide(i)}catch(z){return {err:String(z.message).slice(0,60)}}
  if(e===E[1])for(const q of p){let r;try{r=e.replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)))}catch(z){r={ruleId:'THROW'}}if(r.ruleId!==q.ruleId||r.outcome!==q.outcome||JSON.stringify(r.facts)!==JSON.stringify(q.inputs.facts))out.replayDiff++}
  return {ev,p,sig:JSON.stringify(p.map(q=>[q.subject.eventKey,q.ruleId,q.outcome,q.changes,q.occurrence]))}};
 const [a,z]=E.map(run);out.cases++;if(a.err||z.err){if((a.err||'')!==(z.err||''))out.badB++;continue}
 const nc=cl.filter(x=>corr(x.k)).length,pay=cl.find(x=>corr(x.k));const pair=nc===1&&cl.filter(x=>x.k==='received'&&(process.env.STRICT||x.a===pay.a||(x.n&&x.n===pay.n))).length===1;if(pair)out.pairs++;
 if(a.sig===z.sig)continue;out.changed++;
 // A stored payment is reached by the correction end on both sides of the same-email change only when it is in both builds.
 const get=(r,k)=>r.p.filter(q=>q.subject.eventKey.split(':')[1]===k);
 const ended=z.p.filter(q=>q.ruleId==='R6.same_email').filter(q=>{const o=a.p.find(w=>w.subject.eventKey===q.subject.eventKey);return o&&o.ruleId!=='R6.same_email'});
 if(!pair&&!rep){out.badB++;if(ex.length<4)ex.push(['B',c,JSON.stringify(cl),a.p.map(q=>q.subject.eventKey+q.ruleId).join(),z.p.map(q=>q.subject.eventKey+q.ruleId).join()])}
 if(ended.length){out.ended++;const rc=cl.find(x=>x.k==='received'&&(x.a===pay.a||(x.n&&x.n===pay.n)));const kept=!pair?0:get(z,'received').filter(q=>q.ruleId==='R9.kept_as_evidence'&&z.ev.find(e=>String(e.eventIndex)===q.subject.eventKey.split(':')[0]).interpretations.some(i=>i.claims.some(k=>k.kind==='received'&&(k.amounts[0]||{}).amountCents===rc.a&&k.effectiveDate===day(rc.d)))).length;if(!pair||kept!==1){out.badA++;if(ex.length<4)ex.push(['A',c,JSON.stringify({cl,owed,stm,stored,rep,join}),a.p.map(q=>q.subject.eventKey+' '+q.ruleId).join(', '),z.p.map(q=>q.subject.eventKey+' '+q.ruleId).join(', ')])}}
}
console.log(path.basename(ra),'->',path.basename(rb),JSON.stringify(out));for(const e of ex)console.log('  ',e.join('\n      ').slice(0,1500));
