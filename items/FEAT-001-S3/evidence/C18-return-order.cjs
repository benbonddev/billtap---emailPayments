// Synthetic C18 repair 4, review 1. No host integration or personal data.
// From the repository root, run node items/FEAT-001-S3/evidence/C18-return-order.cjs . primary
// Omit primary to include the controls. Append --advance for distinct, increasing decision instants.
// Output records observed balances. A successful exit verifies replay, not delivery-order independence.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(process.argv[2] ?? '.'), ts = require(path.resolve('node_modules/typescript'));
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText, file);
global.afterEach = () => {};
const source = x => require(path.join(root, 'src/engine', x + '.ts'));
const f = source('__tests__/fixturesA'), {decide} = source('decide'), {applyChanges} = source('state');
const {combinedOf} = source('combine'), {correctionWatchEnd, watchEndsFor} = source('relate');
const {decodeDecisionInputs,replayProposal} = source('replay');
const oct = d => '2026-10-'+d, nov = d => '2026-11-'+String(d).padStart(2,'0');
const K = 'bill-A@'+oct(15), L = 'bill-A@'+nov(15);
const d1 = {name:'A', id:'p1', amount:10000, mark:oct(10), end:nov(2)}, d2 = {name:'B', id:'p2', amount:5000, mark:nov(1), end:nov(3)};
function observe(name, order, settings={}) {
  const one = {...d1, ...settings.a}, two = {...d2, ...settings.b}, transfers=[one,two];
  const email = settings.email ?? false, owed=20000, total=transfers.reduce((a,p)=>a+p.amount,0);
  const hostPayments = email?[]:transfers.map(p=>({paymentId:p.id,amountCents:p.amount,paidOn:p.mark,intent:'partial'}));
  const bill = f.bill({billId:'bill-A',occurrences:[
    f.occ('bill-A', oct(15), {owed,remaining:owed-(email?0:total),payments:hostPayments}),
    ...(settings.noNext?[]:[f.openOcc('bill-A',nov(15),owed)]),
  ]});
  const attempts=email?transfers.map(p=>f.attempt({id:p.id,effectiveDate:p.mark,amountCents:p.amount,confirmationNumber:'C'+p.name,source:'recorded',lifecycle:'accepted'})):[];
  const allocations=email?transfers.map(p=>f.alloc('al-'+p.id,p.id,K,p.amount)):[];
  const cycleRecords=[f.cycle(K),...(settings.noNext?[]:[f.cycle(L,{statementDate:settings.statement ?? oct(20),expected:{amountCents:8000,basis:'statement'}})])];
  const template = f.input({bills:[bill],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],attempts,allocations,cycles:cycleRecords,verdict:f.verified(f.at(nov(5)),'acmepower.example'),now:f.at(nov(5)),events:[]});
  let state=template;
  const snapshot = () => {
    const c=combinedOf(K,state);
    return {counted:c.countedPayments.map(r=>[r.id,r.paidOn,r.amountCents]),remaining:c.remainingCents,spending:c.totalsCents,settled:c.settled,
      ends:transfers.map(p=>[p.name,watchEndsFor(state,bill,K,p.mark),correctionWatchEnd?.(state,bill,K,p.mark)??null])};
  };
  const start=snapshot(), steps=[];
  for(const which of order){
    const p=which==='A'?one:two;
    const date=process.argv.includes('--advance')
      ? f.at(nov(5), steps.length===0 ? '15:00:00.000' : '16:00:00.000')
      : f.at(nov(5));
    const observation={id:'obs-'+p.name,location:'inbox',sentAt:f.at(p.end,'13:00:00.000'),verdict:f.verified(date,'acmepower.example')};
    const e=f.claim('returned',[f.loc(p.amount,'paid','paid')],p.end,settings.exact&&which==='A'?{conf:'CA'}:{});
    const i={...template,...state,now:{device:date,anchored:{at:date,source:'google_date',skewMs:0}},observation,events:[f.ev(0,f.interp('bnd-A1',[e]))]};
    const before=snapshot(), ps=decide(i);assert.equal(ps.length,1);
    const q=ps[0];const wire=JSON.parse(JSON.stringify(q.inputs));
    assert.deepEqual(replayProposal(observation.verdict,decodeDecisionInputs(wire)),q);
    state=applyChanges(i,q.changes,0);
    // Between separate decisions provisional overlay IDs become distinct records. Host bytes remain fixed.
    state={...state,overlays:state.overlays.map(x=>x.id.startsWith('@')?{...x,id:'saved-'+x.paymentId}:x)};
    steps.push({claim:p.name,date:p.end,before,rule:q.ruleId,link:q.inputs.facts.link,owner:q.owner,occurrence:q.occurrence,cards:q.cards,
      changes:q.changes,events:q.effects,after:snapshot(),replay:true});
  }
  const result={name,order,kind:email?'email':'host',start,steps,final:snapshot()};
  console.log(JSON.stringify(result));
}
for(const order of [['A','B'],['B','A']]){
  observe('primary',order);
  if(process.argv[3]==='primary')continue;
  observe('email',order,{email:true});
  observe('exact-email',order,{email:true,exact:true});
  observe('ordinary-end-keeps-date',order,{statement:nov(2)});
  observe('no-next',order,{noNext:true});
  observe('at-shrunken-end',order,{a:{end:oct(25)}});
  observe('after-initial-end',order,{a:{end:nov(3)}});
  observe('same-day-return',order,{b:{end:nov(2)}});
  observe('after-B-effective-end',order,{a:{end:nov(2)},b:{end:nov(1)}});
  observe('before-B-effective-payment',order,{a:{end:oct(26)}});
}
