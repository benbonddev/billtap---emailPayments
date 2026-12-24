// Synthetic (gate 191). Which failures read earlier must be supplied (`reportedFailures`). October owes $100, November's statement
// is dated Oct 20. Rules compared: "inbox": alerts and questions from the inbox only; "alerted": alerts and questions only;
// "full": every failure whose own decision had one owner, the current sender, was trusted, off probation and tied to no payment.
// (C) also reads a $0.00 past-due statement (N2). node .../known-failures.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));const K='bill-A@2026-10-15',L='bill-A@2026-11-15';
const rec=d=>f.claim('received',[f.loc(10000,'paid','paid')],d),ret=(d,k='returned')=>f.claim(k,[f.loc(10000,'paid','paid')],d,{dateMeaning:'payment'});
const run=(mails,rule,stmt=true)=>{const n0=f.at('2026-12-01');const b=f.binding({statementSeen:true,amountLocator:'paid',autoBasis:{templateId:'t',digest:'D1'},directoryEntryId:'dir'});const base=f.input({bills:[f.bill({billId:'bill-A',occurrences:[f.openOcc('bill-A','2026-10-15',10000),f.openOcc('bill-A','2026-11-15',10000)]})],bindings:[b],cycles:[f.cycle(K),f.cycle(L,stmt?{statementDate:'2026-10-20'}:{})],verdict:f.verified(n0,'acmepower.example'),now:n0,freshness:{sequence:7,fresh:true},events:[]});let st=base,rep=[],rules=[];
 mails.forEach((m,s)=>{const now=f.at('2026-12-01',`15:0${s}:00.000`);const i={...base,...st,now:{device:now,anchored:{at:now,source:'google_date',skewMs:0}},observation:{id:'o'+s,location:m.spam?'spam':'inbox',verdict:f.verified(now,'acmepower.example')},events:m.c.map((c,j)=>f.ev(j,f.interp('bnd-A1',[c]))),...(rep.length?{reportedFailures:rep}:{})};
  if(m.cls==='unsigned')i.observation.verdict={...i.observation.verdict,class:'unsigned',verifiedSigners:[]};
  const p=decide(i);rules.push(p.map(q=>q.ruleId).join('+'));st=applyChanges(i,p.flatMap(q=>q.changes),0);
  p.forEach(q=>{const fa=q.inputs.facts;if(!['failed','returned','cancelled'].includes(fa.role))return;const told=fa.link==='none'&&['alert','reconcile'].includes(q.outcome);const full=fa.owner!=='none'&&q.owner.kind==='owner'&&fa.revision==='current'&&fa.trust==='verified_accepted'&&!fa.probation&&(fa.link==='none'||fa.link==='same_email');
   if(rule==='full'?full:rule==='alerted'?told:told&&!m.spam)rep=[...rep,{billId:'bill-A',claim:m.c[+q.subject.eventKey.split(':')[0]],observationId:'o'+s}]})});return [combinedOf(K,st).remainingCents,rules.join(' , ')]};
console.log(path.basename(root));
const show=(n,mails,stmt)=>{for(const rule of ['inbox','alerted','full']){console.log('  ',n.padEnd(34),rule.padEnd(8),perms(mails.map((_,i)=>i)).map(o=>o.join('')+':'+run(o.map(i=>mails[i]),rule,stmt)[0]).join('  '))}};
for(const d of ['2026-10-20','2026-10-25'])show('A return in spam '+d.slice(5),[{c:[rec('2026-10-10')]},{c:[ret(d)],spam:true}]);
for(const d of ['2026-10-20','2026-10-25'])show('B both in one email, copy later '+d.slice(8),[{c:[rec('2026-10-10'),ret(d)]},{c:[rec('2026-10-11')]}]);
const zero=f.claim('statement',[f.tpl?f.tpl(8000,'due','D1','loc-due'):{currency:'usd',meaning:'due',source:'template',templateDigest:'D1',locatorId:'loc-due',amountCents:8000},{currency:'usd',meaning:'past_due',source:'template',templateDigest:'D1',locatorId:'loc-pd',amountCents:0}],'2026-10-20',{dateMeaning:'statement'});
show('C receipt, $0 statement, return',[{c:[rec('2026-10-10')]},{c:[zero]},{c:[ret('2026-10-25')]}],false);
const u=run([{c:[ret('2026-10-25')]},{c:[rec('2026-10-10')],cls:'unsigned'}],'full');console.log('   N1 unsigned receipt after a known return:',...u);
