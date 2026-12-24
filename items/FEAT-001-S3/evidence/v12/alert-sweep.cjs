// Synthetic (C13-1). Random emails of one receipt and one correction beside payments of every kind on two earlier cycles (recorded, scheduled,
// undone, the user's entries). Where one email drops the correction's alert (R6.same_email) and the correction read alone alerts, the receipt
// read alone must fit no payment on record; otherwise the drop is counted by form. Also replays every decision.
// node .../alert-sweep.cjs <module root> <cases> <seed> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]),N=+process.argv[3];let seed=+(process.argv[4]||1);const ts=require(path.resolve(process.argv[5]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay');
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,8,1),day=n=>new Date(d0+(n-1)*864e5).toISOString().slice(0,10);const J='bill-A@2026-09-15',K='bill-A@2026-10-15',L='bill-A@2026-11-15',now=f.at('2026-12-01');
const out={cases:0,dropped:0,tied:0,replayDiff:0},forms={};
for(let c=0;c<N;c++){const r=ri(16,40),amt=10000,near=()=>r+ri(-6,3);const conf=ch(.15)?{conf:'C1'}:{};const atts=[],host=[];
 for(let k=0;k<ri(0,2);k++){const t=pick(['recorded','scheduled','undone','entry','assumed']);const a=ch(.85)?amt:5000,on=pick([J,K]);if(t==='entry')host.push({on,p:{paymentId:'h'+k,amountCents:a,paidOn:day(near()),intent:pick(['partial','settled'])}});
  else atts.push({on,a:f.attempt({id:'e'+k,effectiveDate:day(near()),amountCents:a,source:t==='undone'?'recorded':t,lifecycle:t==='undone'?'withdrawn':t==='scheduled'?'scheduled':'accepted',...(ch(.3)?{confirmationNumber:'C1'}:{})})})}
 const occ=(k)=>{const h=host.filter(x=>x.on===k).map(x=>x.p),t=h.reduce((s,p)=>s+p.amountCents,0);return f.occ('bill-A',k.slice(7),{owed:10000,remaining:Math.max(0,10000-t),state:t>=10000?'settled':'open',payments:h})};
 const rec=f.claim('received',[f.loc(amt,'paid','paid')],day(r),conf),cor=f.claim(pick(['returned','failed']),[f.loc(amt,'paid','paid')],day(ri(r+8,60)),{dateMeaning:'payment'});
 const sd=day(ri(38,48));const mk=evs=>f.input({bills:[f.bill({billId:'bill-A',occurrences:[occ(J),occ(K),occ(L)]})],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],attempts:atts.map(x=>x.a),allocations:atts.filter(x=>x.a.lifecycle!=='withdrawn').map((x,j)=>f.alloc('a'+j,x.a.id,x.on,x.a.amountCents)),cycles:[f.cycle(J),f.cycle(K),f.cycle(L,{statementDate:sd})],verdict:f.verified(now,'acmepower.example'),now,events:evs});
 const E=(j,c)=>f.ev(j,f.interp('bnd-A1',[c]));const one=mk([E(0,cor),E(1,rec)]),p=decide(one),alone=decide(mk([E(0,cor)]));out.cases++;
 for(const q of p)if(replay(one.observation.verdict,JSON.parse(JSON.stringify(q.inputs))).ruleId!==q.ruleId)out.replayDiff++;
 const a=p.find(q=>q.subject.eventKey==='0:'+cor.kind),b=alone[0];if(a&&a.ruleId==='R6.same_email'&&(b.ruleId==='R6.open.alert')){out.dropped++;const q=decide(mk([E(1,rec)]))[0];
  // On record: a payment of this amount within 5 days (a scheduled or assumed one no more than 2 days after the receipt), or one its number names.
  const n=x=>Math.abs((Date.parse(x)-Date.parse(rec.effectiveDate))/864e5)<=5;const early=x=>['scheduled','assumed'].includes(x.a.source)&&x.a.lifecycle!=='withdrawn'&&(Date.parse(rec.effectiveDate)-Date.parse(x.a.effectiveDate))/864e5<-2;const tie=atts.some(x=>(x.a.amountCents===amt&&n(x.a.effectiveDate)&&!early(x)&&!(rec.confirmationNumber&&x.a.confirmationNumber&&rec.confirmationNumber!==x.a.confirmationNumber))||(rec.confirmationNumber&&x.a.confirmationNumber===rec.confirmationNumber))||host.some(x=>x.p.amountCents===amt&&n(x.p.paidOn));
  if(tie){out.tied++;const k=q.ruleId+'/'+q.inputs.facts.relation;forms[k]=(forms[k]||0)+1;(globalThis.TI??=[]).push(c+' '+k)}}}
console.log(path.basename(root),JSON.stringify(out),JSON.stringify(forms));
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,(globalThis.TI||[]).join('\n'));
