// Synthetic. One email that gives a bill a statement (or a past due), one receipt and one return: a lone pair. The same claims in
// every layout: one interpretation, two events in each pairing, three events, every index order, over random stored payments,
// cycles and statement dates that the email's own statement can move. Counts (A) a return R6.same_email whose receipt is
// neither kept nor on record; (B) emails whose layouts leave different money; (C) replay differences.
// node .../layout-sweep.cjs <root> <cases> <seed> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]),N=+process.argv[3];let seed=+(process.argv[4]||1);const ts=require(path.resolve(process.argv[5]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,8,1),day=n=>new Date(d0+(n-1)*864e5).toISOString().slice(0,10);const K=['2026-09-15','2026-10-15','2026-11-15'],at=f.at('2026-10-30'),b=f.binding({statementSeen:true,amountLocator:'paid'});
const out={cases:0,same:0,badA:0,badB:0,replayDiff:0},ex=[];
for(let c=0;c<N;c++){
 const owed=[pick([10000,15000]),pick([10000,15000,20000]),20000],st=[ch(.2)?ri(5,14):null,ch(.25)?ri(15,45):null,ch(.75)?ri(40,52):null];
 const pays=Array.from({length:pick([1,1,2,2,3])},(_,j)=>({id:'p'+j,d:ri(10,48),a:pick([10000,5000,5000]),k:pick([0,0,1])}));
 const aim=ch(.7);if(aim){owed[0]=15000;st[0]=null;st[1]=null;st[2]=ri(40,46);pays.length=0;pays.push({id:'p0',d:ri(10,22),a:10000,k:0},{id:'p1',d:ri(38,50),a:5000,k:0})}
 const S1=f.claim(aim||ch(.85)?'statement':'past_due',[f.loc(pick([10000,15000,0]),'statement_balance','stmt')],day(aim?ri(16,30):ri(15,52)),{dateMeaning:'statement'});if(S1.kind==='past_due')S1.amounts[0]={...S1.amounts[0],label:'past_due'};
 const r1=f.claim('received',[f.loc(10000,'paid','paid')],day(aim?ri(29,40):ri(17,43)),{dateMeaning:'payment'}),x=f.claim(pick(['returned','failed']),[f.loc(10000,'paid','paid')],day(aim?ri(43,55):ri(36,58)),{dateMeaning:'payment'});
 const L=[[[S1,r1,x]],[[S1,r1],[x]],[[x],[S1,r1]],[[S1,x],[r1]],[[r1],[S1,x]],[[r1,x],[S1]],[[S1],[r1,x]],[[S1],[r1],[x]],[[x],[r1],[S1]],[[r1],[x],[S1]]];
 const res=L.map(l=>{const i=f.input({bills:[f.bill({occurrences:K.map((k,j)=>f.openOcc('bill-A',k,owed[j]))})],bindings:[b],cycles:K.map((k,j)=>f.cycle('bill-A@'+k,st[j]?{statementDate:day(st[j])}:{})),attempts:pays.map(p=>f.attempt({id:p.id,effectiveDate:day(p.d),amountCents:p.a,source:'recorded'})),allocations:pays.map(p=>f.alloc('a'+p.id,p.id,'bill-A@'+K[p.k],p.a)),verdict:f.verified(at,'acmepower.example'),now:at,events:l.map((e,j)=>f.ev(j,f.interp(b.bindingId,e)))});
  const p=decide(i);for(const q of p){let r;try{r=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)))}catch(e){r={}}if(r.ruleId!==q.ruleId||r.outcome!==q.outcome)out.replayDiff++}
  const s=applyChanges(i,p.flatMap(q=>q.changes),0);const X=p.find(q=>q.inputs.claimKind===x.kind||q.subject.eventKey.endsWith(x.kind)),Q=p.find(q=>/received$/.test(q.subject.eventKey));
  return {l:l.map(e=>e.map(z=>z.kind[0]+(z===x?'x':'')).join('')).join('/'),x:X&&X.ruleId,r:Q?Q.ruleId:p.filter(q=>/owner$/.test(q.subject.eventKey)).map(q=>q.ruleId).join(),m:K.map(k=>combinedOf('bill-A@'+k,s).remainingCents).join()}});
 out.cases++;const same=res.filter(z=>z.x==='R6.same_email');if(same.length)out.same++;
 const bad=same.filter(z=>!['R9.kept_as_evidence','R9.same_payment'].includes(z.r));if(bad.length)out.badA++;const diff=new Set(res.map(z=>z.m)).size>1;if(diff)out.badB++;
 if((bad.length||diff)&&ex.length<+(process.env.SHOW||2))ex.push(JSON.stringify({owed,st:st.map(z=>z&&day(z)),pays:pays.map(p=>[day(p.d),p.a,p.k]),stmt:[S1.kind,S1.effectiveDate,S1.amounts[0].amountCents],r:r1.effectiveDate,x:x.effectiveDate})+'\n      '+res.map(z=>`${z.l} x ${z.x} r ${z.r} owes ${z.m}`).join('\n      '));
}
console.log(path.basename(root),JSON.stringify(out));for(const e of ex)console.log('   ',e);
