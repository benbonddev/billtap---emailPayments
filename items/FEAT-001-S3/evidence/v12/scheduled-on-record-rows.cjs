// Synthetic. Closing review C23: the failure of a scheduled payment on record, beside an older payment of the same amount.
// October due Oct15 (10000) paid Oct8; November due Nov15, statement Oct12. node .../scheduled-on-record-rows.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const at=f.at('2026-10-28'),K=['2026-10-15','2026-11-15'],b=f.binding({statementSeen:true,amountLocator:'paid'});console.log(path.basename(root));
const P=(k,d,o={})=>f.claim(k,[f.loc(10000,'paid','paid')],d,{dateMeaning:'payment',...o});
const run=(label,claim,sched,o={})=>{const paid=o.entry?f.occ('bill-A',K[0],{owed:10000,state:'settled',payments:[{paymentId:'h8',amountCents:10000,paidOn:'2026-10-08',intent:'settled'}]}):f.openOcc('bill-A',K[0],10000);
 const at1=o.entry||o.unread?[]:[f.attempt({id:'p8',effectiveDate:'2026-10-08',amountCents:10000,source:'recorded'})],s1=sched?[f.attempt({id:'s',effectiveDate:sched.d,amountCents:10000,source:'scheduled',lifecycle:sched.failed?'failed':'scheduled',...(sched.failed?{endedOn:sched.failed}:{})})]:[];
 const i=f.input({bills:[f.bill({occurrences:[paid,f.openOcc('bill-A',K[1],20000)]})],bindings:[b],cycles:[f.cycle('bill-A@'+K[0],{}),f.cycle('bill-A@'+K[1],{statementDate:'2026-10-12'})],attempts:[...at1,...s1],
  allocations:[...at1.map(a=>f.alloc('a8',a.id,'bill-A@'+K[0],10000)),...s1.map(a=>f.alloc('as',a.id,'bill-A@'+(sched.k||K[1]),10000,...(sched.failed?[{reversedAt:f.at(sched.failed).device||f.at(sched.failed)}]:[])))],verdict:f.verified(at,'acmepower.example'),now:at,events:[f.ev(0,f.interp(b.bindingId,[claim]))]});
 const p=decide(i);let ok='';for(const q of p){const g=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));if(g.ruleId!==q.ruleId||g.outcome!==q.outcome)ok=' REPLAY DIFFERS'}
 const s=applyChanges(i,p.flatMap(q=>q.changes),0);console.log('  '+label+': '+p.map(q=>q.ruleId+(q.cards.length?' ['+q.cards.map(c=>c.kind).join()+']':'')).join(' | ')+' => Oct owes '+combinedOf('bill-A@'+K[0],s).remainingCents+'; '+s.attempts.map(a=>a.id+' '+a.lifecycle).join(', ')+ok)};
const F=P('failed','2026-10-25'),X=P('returned','2026-10-25'),live={d:'2026-10-25'};
run('failed, scheduled Oct25 on record',F,live);run('returned, the same',X,live);run('failed, scheduled Oct23',F,{d:'2026-10-23'});
run('returned, scheduled Oct23',X,{d:'2026-10-23'});run('returned, scheduled Oct23, the Oct8 payment is the user\'s',X,{d:'2026-10-23'},{entry:true});run('returned, scheduled Sep22 never confirmed',X,{d:'2026-09-22',k:K[0]});run('the same, the user\'s Oct8 payment',X,{d:'2026-09-22',k:K[0]},{entry:true});
run('failed, the Oct8 payment is the user\'s',F,live,{entry:true});run('repeat notice of Oct25, scheduled Oct23, failed Oct25',F,{d:'2026-10-23',failed:'2026-10-25'});
run('repeat notice after it failed Oct25',F,{d:'2026-10-25',failed:'2026-10-25'});run('repeat, the user\'s Oct8 payment',F,{d:'2026-10-25',failed:'2026-10-25'},{entry:true});
run('returned; an older scheduled payment failed Sep25',X,{d:'2026-09-25',failed:'2026-09-25',k:K[0]});
run('returned; autopay of Nov15 on record',X,{d:'2026-11-15'});run('failed; autopay of Nov15 on record',F,{d:'2026-11-15'});run('returned, nothing scheduled',X,null);
run('return first: a scheduled payment failed Sep25, the Oct8 receipt not yet read',X,{d:'2026-09-25',failed:'2026-09-25',k:K[0]},{unread:true});
