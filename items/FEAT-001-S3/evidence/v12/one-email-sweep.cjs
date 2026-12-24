// Synthetic. Random emails of two or three events (receipts, returns, failures, cancellations, scheduled notices) read
// under random senders: current, earlier, paused, probationary, wrong account, unaccepted signer, another bill, two readings.
// Checks: (1) every decision replays from its stored inputs; (2) supply order changes nothing; (3) where the email holds one
// receipt and one correction, whether reading them in one email leaves other money than either separate order does.
// Most cases put the correction between the ordinary end and the correction end, where the readers used to differ.
// node .../one-email-sweep.cjs <module root> <cases> <seed> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]),N=+process.argv[3];let seed=+(process.argv[4]||1);const ts=require(path.resolve(process.argv[5]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,9,1),day=n=>new Date(d0+(n-1)*864e5).toISOString().slice(0,10);const keys=['2026-10-15','2026-11-15','2026-12-15'];const now0=f.at('2027-01-10');
const out={cases:0,decisions:0,replayDiff:0,orderDiff:0,pairs:0,pairDiff:0};const ex=[],pairKeys=[];
for(let c=0;c<N;c++){
 const b=f.binding({statementSeen:true,amountLocator:'paid'}),mk=(id,rev,o)=>({...b,bindingId:id,revision:rev,current:true,...o});
 const bindings=[mk('A',2,{probation:ch(.1),...(ch(.2)?{accountSuffix:pick(['1111','2222'])}:{})}),mk('A',1,{current:false}),mk('P',1,{status:pick(['paused','active','broken']),probation:ch(.3)}),mk('X',1,{senderDomain:'x.example',signingDomains:['x.example']}),mk('Z',1,{billId:'bill-Z',...(ch(.4)?{accountSuffix:pick(['1111','2222'])}:{})})];
 const src=()=>pick([['A',2],['A',2],['A',2],['A',2],['A',1],['P',1],['X',1],['Z',1]]);
 const amt=()=>F&&ch(.9)?10000:pick([10000,10000,10000,5000]);const F=ch(.7);const paid=F?ri(1,9):ri(1,25);
 const claimOf=k=>{const idn=ch(F?.1:.15)?{identifiers:[{kind:'account',meaning:'biller_account',value:pick(['1111','2222'])}]}:{};const conf=ch(F?.03:.12)?{conf:pick(['C1','C2'])}:{};
  if(k==='received')return f.claim(k,[f.loc(amt(),'paid','paid')],day(paid+(ch(F?.08:.2)?ri(-3,6):0)),{...idn,...conf});
  if(k==='scheduled')return f.claim(k,[f.loc(amt(),'scheduled','sched')],day(paid+ri(-3,20)),{...idn,...conf});
  return f.claim(k,[f.loc(amt(),'paid','paid')],day(F&&ch(.75)?ri(paid+13,26):paid+ri(-6,38)),{dateMeaning:ch(.85)?'payment':'sent',...idn,...conf})};
 const simple=ch(.6);const kinds=simple?['received',pick(['returned','failed','cancelled'])]:Array.from({length:ri(2,3)},()=>pick(['received','received','returned','failed','cancelled','scheduled']));
 const events=kinds.map((k,j)=>{const n=ch(F?.35:.2)?2:1,seen=new Set(),ints=[];const base=claimOf(k);for(let t=0;t<n;t++){const [id,rev]=src();if(seen.has(id+rev))continue;seen.add(id+rev);const cl=ch(.85)?base:claimOf(k);const x=f.interp(id,[cl]);ints.push({...x,binding:{bindingId:id,revision:rev}})}return f.ev(j,...ints)});
 const bill=id=>f.bill({billId:id,occurrences:keys.map(k=>f.openOcc(id,k,10000))});const st=F?day(ri(16,20)):ch(.75)?day(ri(16,45)):null;
 const cls=ch(.1)?'unsigned':'verified',loc=ch(.06)?'spam':'inbox';
 const old=ch(.25)?[f.attempt({id:'e0',effectiveDate:day(paid+ri(-20,3)),amountCents:amt(),source:pick(['recorded','scheduled']),bindingRevision:pick([1,2])})]:[];
 const base=f.input({bills:[bill('bill-A'),bill('bill-Z')],bindings,attempts:old,allocations:old.map(a=>f.alloc('a0','e0','bill-A@'+keys[0],a.amountCents)),cycles:[f.cycle('bill-A@'+keys[0]),f.cycle('bill-A@'+keys[1],st?{statementDate:st}:{})],verdict:f.verified(now0,'acmepower.example'),now:now0,events:[]});
 const input=(s,st8,evs,rep)=>{const at=f.at('2027-01-10',`15:0${s}:00.000`),v=f.verified(at,'acmepower.example');return {...base,...st8,now:{device:at,anchored:{at,source:'google_date',skewMs:0}},observation:{id:'o'+s,location:loc,verdict:cls==='unsigned'?{...v,class:'unsigned',verifiedSigners:[]}:v},events:evs,...(rep.length?{reportedFailures:rep}:{})}};
 const rep0=ch(.2)?[{billId:'bill-A',observationId:'r0',claim:claimOf(pick(['returned','failed']))}]:[];
 const run=mails=>{let s8=base,rep=rep0.slice(),rules=[];mails.forEach((evs,s)=>{const i=input(s,s8,evs,rep);const p=decide(i);for(const q of p){out.decisions++;let r;try{r=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)))}catch(e){r={ruleId:'THROW '+e.message.slice(0,60)}}if(r.ruleId!==q.ruleId||r.outcome!==q.outcome||JSON.stringify(r.facts)!==JSON.stringify(q.inputs.facts)){out.replayDiff++;if(ex.length<4)ex.push(['replay',c,q.ruleId,r.ruleId,JSON.stringify(evs)])}}
   rules.push(p.map(q=>q.ruleId).join('+'));s8=applyChanges(i,p.flatMap(q=>q.changes),0);
   // Every question about a receipt with one owner is answered with Record, as a stored payment on the cycle it names.
   for(const q of p){const [ei,kd]=q.subject.eventKey.split(':');if(kd!=='received'||q.outcome!=='ask'||q.owner.kind==='candidates'||q.occurrence===null||process.env.NOANSWER)continue;const cl=evs.find(e=>String(e.eventIndex)===ei).interpretations.flatMap(x=>x.claims).find(x=>x.kind==='received');const id='rec'+s+'-'+ei,am=cl.amounts[0].amountCents;s8={...s8,attempts:[...s8.attempts,f.attempt({id,billId:q.billId,effectiveDate:cl.effectiveDate,amountCents:am,source:'recorded',bindingRevision:2})],allocations:[...s8.allocations,f.alloc('al'+id,id,q.occurrence,am)]}}
   p.forEach(q=>{if(q.owner.kind==='owner'&&q.inputs.facts.link==='none'&&(q.outcome==='alert'||q.outcome==='reconcile')){const e=evs.find(e=>String(e.eventIndex)===q.subject.eventKey.split(':')[0]);rep=[...rep,{billId:q.billId,claim:e.interpretations.find(x=>x.binding.bindingId===q.owner.binding.bindingId&&x.binding.revision===q.owner.binding.revision).claims[0],observationId:'o'+s}]}})});
  return {m:JSON.stringify(['bill-A','bill-Z'].flatMap(b=>keys.map(k=>combinedOf(b+'@'+k,s8).remainingCents))),rules}};
 out.cases++;const one=run([events]);
 const i=input(0,base,events,rep0);const sig=x=>JSON.stringify(x.map(q=>[q.subject.eventKey,q.ruleId,q.changes,q.owner]));const rev={...i,events:i.events.slice().reverse().map(e=>({...e,interpretations:e.interpretations.slice().reverse()})),bindings:i.bindings.slice().reverse()};if(sig(decide(i))!==sig(decide(rev))){out.orderDiff++;if(ex.length<4)ex.push(['order',c])}
 if(simple){out.pairs++;const a=run([[events[0]],[events[1]]]),z=run([[events[1]],[events[0]]]);const bad=one.m!==a.m&&one.m!==z.m;if(bad){out.pairDiff++}pairKeys.push([c,bad,one,a,z,JSON.stringify(events.map(e=>e.interpretations.map(x=>[x.binding.bindingId+x.binding.revision,x.claims[0].kind,x.claims[0].effectiveDate,x.claims[0].amounts[0].amountCents,x.claims[0].identifiers.map(y=>y.value).join(),x.claims[0].confirmationNumber,x.claims[0].dateMeaning]))),st,cls,loc,JSON.stringify(bindings.map(b=>[b.bindingId+b.revision,b.status,b.probation?'prob':'',b.accountSuffix])),JSON.stringify(old.map(a=>[a.effectiveDate,a.amountCents,a.source])),JSON.stringify(rep0.map(r=>[r.claim.effectiveDate,r.claim.amounts[0].amountCents]))])}else pairKeys.push([c,false,one])
}
console.log(path.basename(root),JSON.stringify(out));for(const e of ex)console.log('  ',e.join(' | ').slice(0,900));
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,JSON.stringify(pairKeys));
