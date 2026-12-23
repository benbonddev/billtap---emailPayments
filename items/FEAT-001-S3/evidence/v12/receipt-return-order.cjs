// Synthetic. One $100 receipt dated Oct 10 and its return dated Oct 25, next statement Oct 20: receipt first, return first
// (supplied as a reported failure), and both in one email. Prints what the October cycle still owes.
// From the module root with dependencies installed: node items/FEAT-001-S3/evidence/v12/receipt-return-order.cjs .
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const K='bill-A@2026-10-15',L='bill-A@2026-11-15';
const now=f.at('2026-11-20'),v=f.verified(now,'acmepower.example');
const base=f.input({bills:[f.bill({billId:'bill-A',occurrences:[f.openOcc('bill-A','2026-10-15',10000),f.openOcc('bill-A','2026-11-15',10000)]})],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],cycles:[f.cycle(K),f.cycle(L,{statementDate:'2026-10-20',expected:{amountCents:8000,basis:'statement'}})],verdict:v,now,events:[]});
const rec=f.claim('received',[f.loc(10000,'paid','paid')],'2026-10-10'),ret=f.claim('returned',[f.loc(10000,'paid','paid')],'2026-10-25');
const step=(st,evs,id,extra={})=>{const i={...base,...st,...extra,observation:{id,location:'inbox',verdict:v},events:evs};const p=decide(i);return [applyChanges(i,p.flatMap(q=>q.changes),0),p.map(q=>q.ruleId+'/'+(q.inputs.facts.link??q.inputs.facts.relation??''))]};
const show=(n,r,rs)=>console.log(path.basename(root),n,'remaining',combinedOf(K,r).remainingCents,rs.join(' ; '));
{let [s,a]=step(base,[f.ev(0,f.interp('bnd-A1',[rec]))],'o1');let [t,b]=step(s,[f.ev(0,f.interp('bnd-A1',[ret]))],'o2');show('receipt then return',t,[...a,...b])}
{let [s,a]=step(base,[f.ev(0,f.interp('bnd-A1',[ret]))],'o2');let [t,b]=step(s,[f.ev(0,f.interp('bnd-A1',[rec]))],'o1',{reportedFailures:[{billId:'bill-A',claim:ret,observationId:'o2'}]});show('return then receipt',t,[...a,...b])}
{let [s,a]=step(base,[f.ev(0,f.interp('bnd-A1',[rec,ret]))],'o1');show('one email',s,a)}
