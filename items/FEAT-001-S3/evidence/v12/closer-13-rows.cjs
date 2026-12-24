// Synthetic (closing review C13). 1: September's $100 is settled by a payment of Sep 19; one email holds a copy of its receipt (Sep 24, which
// falls in October's window) and a $100 return of Oct 25. 1b: two such payments; 1c: a payment the user undid; 1d: a scheduled one.
// 2: one interpretation holds November's statement (Oct 20), a receipt (Oct 10) and its return (Oct 25).
// node .../closer-13-rows.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const J='bill-A@2026-09-15',K='bill-A@2026-10-15',L='bill-A@2026-11-15',now=f.at('2026-12-01');const rec=(d,o)=>f.claim('received',[f.loc(10000,'paid','paid')],d,o),ret=d=>f.claim('returned',[f.loc(10000,'paid','paid')],d,{dateMeaning:'payment'});
const go=(n,{atts=[],entry,events,stmt='2026-10-12',only=false})=>{const sep=entry?f.occ('bill-A','2026-09-15',{owed:10000,remaining:0,state:'settled',payments:[{paymentId:'h0',amountCents:10000,paidOn:'2026-09-19',intent:'settled'}]}):f.openOcc('bill-A','2026-09-15',10000);
 const i=f.input({bills:[f.bill({billId:'bill-A',occurrences:[...(only?[]:[sep]),f.openOcc('bill-A','2026-10-15',10000),f.openOcc('bill-A','2026-11-15',10000)]})],bindings:[f.binding({statementSeen:true,amountLocator:'paid'})],attempts:atts.map((a,j)=>f.attempt({id:'e'+j,amountCents:10000,source:'recorded',...a})),allocations:atts.filter(a=>a.lifecycle!=='withdrawn').map((a,j)=>f.alloc('a'+j,'e'+j,a.k||J,10000)),cycles:[f.cycle(J),f.cycle(K),f.cycle(L,stmt?{statementDate:stmt}:{})],verdict:f.verified(now,'acmepower.example'),now,events});
 const p=decide(i),st=applyChanges(i,p.flatMap(q=>q.changes),0);console.log('  ',n.padEnd(46),p.map(q=>q.ruleId).join(' + ').padEnd(66),'Sep',only?'-':combinedOf(J,st).remainingCents,'Oct',combinedOf(K,st).remainingCents,p.every(q=>replay(i.observation.verdict,JSON.parse(JSON.stringify(q.inputs))).ruleId===q.ruleId)?'':'REPLAY DIFFERS')};
const pair=(r='2026-09-24',b='2026-10-25',o)=>[f.ev(0,f.interp('bnd-A1',[ret(b)])),f.ev(1,f.interp('bnd-A1',[rec(r,o)]))];console.log(path.basename(root));
go('return alone',{atts:[{effectiveDate:'2026-09-19'}],events:[pair()[0]]});
go('1 email payment on September',{atts:[{effectiveDate:'2026-09-19'}],events:pair()});
go('1 the user\'s entry on September',{entry:true,events:pair()});
go('1b two recorded payments near the receipt',{atts:[{effectiveDate:'2026-09-19'},{effectiveDate:'2026-09-20'}],events:pair()});
go('1c a payment the user undid',{atts:[{effectiveDate:'2026-09-24',lifecycle:'withdrawn'}],events:pair()});
go('1d scheduled for Sep 24, on September',{atts:[{effectiveDate:'2026-09-24',source:'scheduled',lifecycle:'scheduled'}],events:pair()});
const s=f.claim('statement',[f.loc(10000,'due','due')],'2026-10-20',{dateMeaning:'statement'});
go('2 one interpretation, statement included',{only:true,stmt:null,events:[f.ev(0,f.interp('bnd-A1',[s,ret('2026-10-25'),rec('2026-10-10')]))]});
go('2 the same, separate events',{only:true,stmt:null,events:[f.ev(0,f.interp('bnd-A1',[s])),f.ev(1,f.interp('bnd-A1',[ret('2026-10-25')])),f.ev(2,f.interp('bnd-A1',[rec('2026-10-10')]))]});
