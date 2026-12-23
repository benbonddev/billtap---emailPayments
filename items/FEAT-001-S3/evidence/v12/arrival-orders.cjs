// Synthetic. From the module root with dependencies installed: node items/FEAT-001-S3/evidence/v12/arrival-orders.cjs .
// Every delivery order of two receipts and their returns. A receipt that asks is recorded, as if the user tapped Record.
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));const K='bill-A@2026-10-15',L='bill-A@2026-11-15';
const rc=(a,d)=>f.claim('received',[f.loc(a,'paid','paid')],d),rt=(a,d)=>f.claim('returned',[f.loc(a,'paid','paid')],d);
function sim(name,owed,stmt,claims,truth){const c={};for(const o of perms(claims.map((x,i)=>i))){const v0=f.at('2026-12-01');
 const base=f.input({bills:[f.bill({billId:'bill-A',occurrences:[f.openOcc('bill-A','2026-10-15',owed),f.openOcc('bill-A','2026-11-15',owed)]})],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],cycles:[f.cycle(K),f.cycle(L,stmt?{statementDate:stmt}:{})],verdict:f.verified(v0,'acmepower.example'),now:v0,events:[]});
 let st=base,rep=[];o.forEach((ix,s)=>{const cl=claims[ix],now=f.at('2026-12-01',`15:0${s}:00.000`);const i={...base,...st,now:{device:now,anchored:{at:now,source:'google_date',skewMs:0}},observation:{id:'o'+ix,location:'inbox',verdict:f.verified(now,'acmepower.example')},events:[f.ev(0,f.interp('bnd-A1',[cl]))],...(rep.length?{reportedFailures:rep}:{})};
  const p=decide(i);st=applyChanges(i,p.flatMap(q=>q.changes),0);if(p[0].inputs.facts.link==='none')rep=[...rep,{billId:'bill-A',claim:cl,observationId:'o'+ix}];
  if(p[0].outcome==='ask'&&cl.kind==='received'){const id='u'+ix;st={...st,attempts:[...st.attempts,f.attempt({id,effectiveDate:cl.effectiveDate,amountCents:cl.amounts[0].amountCents,source:'recorded'})],allocations:[...st.allocations,f.alloc('al'+id,id,K,cl.amounts[0].amountCents)]}}});
 const r=combinedOf(K,st).remainingCents;c[r]=(c[r]||0)+1}console.log(path.basename(root).padEnd(7),name,'correct='+truth,JSON.stringify(c));}
sim('two returns, stmt  ',20000,'2026-10-20',[rc(10000,'2026-10-10'),rc(5000,'2026-11-01'),rt(10000,'2026-11-02'),rt(5000,'2026-11-03')],20000);
sim('one return Nov 2   ',20000,'2026-10-20',[rc(10000,'2026-10-10'),rc(5000,'2026-11-01'),rt(10000,'2026-11-02')],15000);
sim('one return Oct 25  ',20000,'2026-10-20',[rc(10000,'2026-10-10'),rc(5000,'2026-11-01'),rt(10000,'2026-10-25')],15000);
sim('single payment Oct25',10000,'2026-10-20',[rc(10000,'2026-10-10'),rt(10000,'2026-10-25')],10000);
