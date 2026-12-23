// Synthetic. Two or three stored payments and one payment-dated failure or return of each, in every order, with a statement date on
// every later cycle ("stmt") or on none ("none"). Counts histories whose money differs by order. DUMP=<dir> writes each end state.
// node .../floor-sweep.cjs <module root> 4000 distinct|equal <seed> stmt|none [root with node_modules]
const fs=require('fs'),path=require('path');const root=process.argv[2],N=+process.argv[3],mode=process.argv[4]||'distinct';
const ts=require(path.resolve(process.argv[7]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
global.afterEach=()=>{};const S=x=>require(path.join(root,'src/engine',x+'.ts'));
const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
let seed=+(process.argv[5]||1);const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,8,20);const day=n=>new Date(d0+n*864e5).toISOString().slice(0,10);
const keys=['2026-10-15','2026-11-15','2026-12-15'].map(d=>'bill-A@'+d),[K,L,M]=keys;
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const stats={cases:0,div:0,bykind:{}};const ex=[];
for(let c=0;c<N;c++){
 const n=ri(2,3),pays=[];const amts=mode==='distinct'?[10000,5000,3000]:[pick([10000,5000]),pick([10000,5000]),pick([10000,5000])];
 for(let j=0;j<n;j++){const k=pick(mode==='split'?['split','email','host']:['host','email','linked','inferred']);const paid=ri(5,60);const key=ch(.75)?K:L;pays.push({id:'p'+j,k,amt:amts[j],paid,key,twin:k==='inferred'?ri(-5,5):0});}
 const total=pays.filter(p=>p.key===K).reduce((s,p)=>s+p.amt,0);const owed=pick([20000,18000,15000,total||10000]);
 const hp=k=>pays.filter(p=>p.key===k&&p.k!=='email'&&p.k!=='split').map(p=>({paymentId:p.id,amountCents:p.amt,paidOn:day(p.paid),intent:pick(['partial','settled'])}));
 const occ=k=>{const h=hp(k),t=h.reduce((s,p)=>s+p.amountCents,0);const rem=Math.max(0,owed-t);return f.occ('bill-A',k.slice(7),{owed,remaining:rem,state:rem?'open':'settled',payments:h})};
 const bill=f.bill({billId:'bill-A',occurrences:keys.map(occ)});
 const attempts=[],allocs=[];for(const p of pays)if(p.k!=='host'){const a={...f.attempt({id:'e-'+p.id,effectiveDate:day(p.paid+p.twin),amountCents:p.amt,source:'recorded',lifecycle:'accepted'})};if(p.k==='linked')a.linkedPaymentId=p.id;attempts.push(a);
  if(p.k==='split'){allocs.push(f.alloc('x-'+p.id,'e-'+p.id,K,p.amt/2),f.alloc('w-'+p.id,'e-'+p.id,L,p.amt/2))}else allocs.push(f.alloc('al-'+p.id,'e-'+p.id,p.key,p.amt));}
 const cyc=[];const kx={};if(ch(.3))kx.expected={amountCents:pick([owed,15000]),basis:'statement'};if(ch(.25))kx.balanceAssertion={amountCents:pick([0,5000]),statementDate:day(ri(20,50)),decisionId:null};if(ch(.1)&&!kx.balanceAssertion){kx.closedBy='nothing_due';kx.closedAsOf=day(ri(20,50))}
 cyc.push(f.cycle(K,kx));const SM=process.argv[6];const sd=day(ri(20,35)),sd2=day(ri(50,66));if(SM==='stmt'){cyc.push(f.cycle(L,{statementDate:sd,expected:{amountCents:8000,basis:'statement'}}));cyc.push(f.cycle(M,{statementDate:sd2,expected:{amountCents:8000,basis:'statement'}}))}
 const kinds=['returned','failed'],dm='payment';
 const corr=pays.map((p,j)=>({p,eff:p.paid+Math.max(0,p.twin)+ri(0,38),kind:pick(kinds),dm:dm==='mix'?pick(['payment','sent']):dm}));
 const base=f.input({bills:[bill],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],attempts,allocations:allocs,cycles:cyc,verdict:f.verified(f.at('2027-01-10'),'acmepower.example'),now:f.at('2027-01-10'),events:[]});
 const run=order=>{let st=base,rules=[];order.forEach((x,s)=>{const now=f.at('2027-01-10',`15:0${s}:00.000`);const v=f.verified(now,'acmepower.example');
  const i={...base,...st,now:{device:now,anchored:{at:now,source:'google_date',skewMs:0}},observation:{id:'o-'+x.p.id,location:'inbox',sentAt:f.at(day(x.eff),'13:00:00.000'),verdict:v},events:[f.ev(0,f.interp('bnd-A1',[f.claim(x.kind,[f.loc(x.p.amt,'paid','paid')],day(x.eff),{dateMeaning:x.dm})]))]};
  const q=decide(i);rules.push(q.map(z=>z.ruleId+'/'+z.inputs.facts.link).join());st=applyChanges(i,q.flatMap(z=>z.changes),0);st={...st,overlays:st.overlays.map(o=>o.id.startsWith('@')?{...o,id:'sv-'+o.paymentId}:o)};});
  const m=keys.map(k=>{const z=combinedOf(k,st);return [z.remainingCents,z.settled,z.totalsCents]});
  return {k:JSON.stringify([m,st.attempts.map(a=>[a.id,a.lifecycle,a.endedOn]),st.overlays.map(o=>[o.paymentId,o.status,o.failedOn]).sort()]),rules,m}};
 const rs=perms(corr).map(o=>{try{return {o:o.map(x=>x.p.id),...run(o)}}catch(e){return{o:o.map(x=>x.p.id),k:'THROW '+e.message,rules:[]}}});
 stats.cases++;(global.OUT??=[]).push(rs.map(r=>r.k).join('#'));if(new Set(rs.map(r=>r.k)).size>1)stats.any=(stats.any||0)+1;if(new Set(rs.map(r=>JSON.stringify(r.m)||r.k)).size>1){stats.div++;const hasDu=rs.some(r=>r.rules.some(x=>x.includes('date_unknown'))),sev=rs.some(r=>r.rules.some(x=>x.includes('several'))),none=rs.some(r=>r.rules.some(x=>x.endsWith('/none')));const t=(hasDu?'date_unknown ':'')+(sev?'several ':'')+(none?'none ':'')||'other';stats.bykind[t]=(stats.bykind[t]||0)+1;if(ex.length<400)ex.push({t,c,owed,pays:pays.map(p=>({...p,paid:day(p.paid)})),cyc:cyc.map(x=>({o:x.occurrence.slice(7),b:x.balanceAssertion,e:x.expected?.amountCents,s:x.statementDate,cb:x.closedBy,ca:x.closedAsOf})),corr:corr.map(x=>[x.p.id,x.kind,x.dm,day(x.eff)]),rs:rs.map(r=>[r.o.join('>'),r.rules.join(' ; '),JSON.stringify(r.m)])});}
}
for(const e of ex.slice(0,+(process.env.SHOW||0)))console.log(JSON.stringify(e));console.log(path.basename(root),mode,process.argv[6],JSON.stringify(stats));if(process.env.DUMP)fs.writeFileSync(process.env.DUMP+'/out-'+path.basename(root)+'-'+mode+'-'+process.argv[6]+'.txt',OUT.join('\n'));
