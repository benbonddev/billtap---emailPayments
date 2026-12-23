// Synthetic. Another payment history is fixed first; then one receipt and its correction are read in three ways: receipt
// first, correction first (then supplied as a reported failure), and both in one email. Counts cases whose money differs.
// From the module root with dependencies installed: node items/FEAT-001-S3/evidence/v12/receipt-return-sweep.cjs . 8000 5
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]),N=+process.argv[3];let seed=+(process.argv[4]||1);const ts=require(path.resolve(root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const R=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,8,20),day=n=>new Date(d0+n*864e5).toISOString().slice(0,10);const keys=['2026-10-15','2026-11-15','2026-12-15'].map(d=>'bill-A@'+d),[K,L]=keys;
const st0={cases:0,div:0,auto:0,falsePaid:0};const ex=[];
for(let c=0;c<N;c++){const A={amt:10000,paid:ri(5,45)},B=ch(.7)?{amt:5000,paid:ri(5,60),k:pick(['host','email'])}:null;const owed=pick([10000,10000,15000]);
 const host=B&&B.k==='host'?[{paymentId:'b',amountCents:B.amt,paidOn:day(B.paid),intent:'partial'}]:[];const occ=(k,h)=>f.occ('bill-A',k.slice(7),{owed,remaining:owed-h.reduce((s,p)=>s+p.amountCents,0),state:'open',payments:h});
 const cyc=[f.cycle(K,{}),...(ch(.5)?[f.cycle(L,{statementDate:day(ri(20,60)),expected:{amountCents:owed,basis:'statement'}})]:[])];
 const cardv=f.verified(f.at('2027-01-10'),'acmepower.example');
 const base=f.input({bills:[f.bill({billId:'bill-A',occurrences:keys.map((k,i)=>occ(k,i?[]:host))})],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],attempts:B&&B.k==='email'?[f.attempt({id:'eb',effectiveDate:day(B.paid),amountCents:B.amt,source:'recorded'})]:[],allocations:B&&B.k==='email'?[f.alloc('ab','eb',K,B.amt)]:[],cycles:cyc,verdict:cardv,now:f.at('2027-01-10'),events:[]});
 const kind=pick(['returned','failed','cancelled']),dm=pick(['payment','payment','sent']),eff=A.paid+ri(0,38);
 const rec=f.claim('received',[f.loc(A.amt,'paid','paid')],day(A.paid)),cor=f.claim(kind,[f.loc(A.amt,'paid','paid')],day(eff),{dateMeaning:dm});
 const bcor=B&&ch(.7)?f.claim('returned',[f.loc(B.amt,'paid','paid')],day(B.paid+ri(0,10))):null;
 const run=seq=>{let st=base,rep=[],rules=[];seq.forEach((cl,s)=>{const now=f.at('2027-01-10',`15:0${s}:00.000`),v=f.verified(now,'acmepower.example');const i={...base,...st,now:{device:now,anchored:{at:now,source:'google_date',skewMs:0}},observation:{id:'o'+s,location:'inbox',verdict:v},events:cl.map((x,j)=>f.ev(j,f.interp('bnd-A1',[x]))),...(rep.length?{reportedFailures:rep}:{})};
   const p=decide(i);p.forEach((q)=>{const lk=q.inputs.facts.link;if(lk==='none'){const cc=cl.find(x=>x.kind!=='received');if(cc)rep=[...rep,{billId:'bill-A',claim:cc,observationId:'o'+s}]}});rules.push(p.map(q=>q.ruleId+'/'+(q.inputs.facts.link??q.inputs.facts.relation??'')).join(','));st=applyChanges(i,p.flatMap(q=>q.changes),0);st={...st,overlays:st.overlays.map(x=>x.id.startsWith('@')?{...x,id:'s-'+x.paymentId}:x)}});
   return {m:keys.map(k=>{const z=combinedOf(k,st);return [z.remainingCents,z.totalsCents]}),rules}};
 const pre=bcor?[[bcor]]:[];const rs=[run([...pre,[rec],[cor]]),run([...pre,[cor],[rec]]),run([...pre,[rec,cor]])];st0.cases++;const au=rs[0].rules.some(r=>r.includes('R9.auto'));if(au)st0.auto++;
 if(au&&new Set(rs.map(r=>JSON.stringify(r.m))).size>1){st0.div++;if(ex.length<4)ex.push({A:day(A.paid),B:B&&[B.k,day(B.paid),bcor&&bcor.effectiveDate],owed,L:cyc[1]&&cyc[1].statementDate,cor:[kind,dm,day(eff)],rs})}}
console.log(path.basename(root),JSON.stringify(st0));for(const e of ex)console.log(JSON.stringify(e));
