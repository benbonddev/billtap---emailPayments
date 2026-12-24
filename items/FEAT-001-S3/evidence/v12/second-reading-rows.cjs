// Synthetic. Closing reviews C20 and C21: one notice read twice for the bill. C18-10z3 (4) and C18-10z4 (18).
// October owes 10000, statement Oct20, receipt Oct10, return Oct25. node .../second-reading-rows.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const at=f.at('2026-10-28'),K=['2026-10-15','2026-11-15'],cur=f.binding({revision:2,statementSeen:true,amountLocator:'paid'}),old=f.binding({revision:1,current:false,statementSeen:true,amountLocator:'paid'},[]);
const P=(k,d,o={},a=10000,loc='paid')=>f.claim(k,[f.loc(a,'paid',loc)],d,{dateMeaning:'payment',...o});console.log(path.basename(root));
const R=P('received','2026-10-10'),X=P('returned','2026-10-25');
const run=(label,r,x)=>{const ev=(n,[c,o])=>f.ev(n,f.interp(cur.bindingId,[c],2),...(o?[f.interp(cur.bindingId,[o],1)]:[]));
 for(const flip of [false,true]){
 const i=f.input({bills:[f.bill({occurrences:[f.openOcc('bill-A',K[0],10000),f.openOcc('bill-A',K[1],20000)]})],bindings:[cur,old],cycles:[f.cycle('bill-A@'+K[0],{}),f.cycle('bill-A@'+K[1],{statementDate:'2026-10-20'})],attempts:[],allocations:[],verdict:f.verified(at,'acmepower.example'),now:at,events:(flip?[x,r]:[r,x]).map((e,n)=>ev(n,e))});
 const p=decide(i);let same=true;for(const q of p){const g=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));same=same&&g.ruleId===q.ruleId&&g.outcome===q.outcome}
 const s=applyChanges(i,p.flatMap(q=>q.changes),0);console.log('  '+label+(flip?', return first: ':': ')+p.map(q=>(q.ruleId.startsWith('R6')?'return':'receipt')+' '+q.ruleId+(q.cards.length?' ['+q.cards.map(c=>c.kind).join()+']':'')).join(' | ')+' => Oct owes '+combinedOf('bill-A@'+K[0],s).remainingCents+(same?'':' REPLAY DIFFERS'));}};
run('one reading',[R],[X]);run('return read twice, agreeing',[R],[X,X]);run('return, another locator',[R],[X,P('returned','2026-10-25',{},10000,'earlier')]);
run('receipt, another locator',[R,P('received','2026-10-10',{},10000,'earlier')],[X]);run('return, another number',[R],[X,P('returned','2026-10-25',{conf:'C9'})]);
run('return, another date',[R],[X,P('returned','2026-10-08')]);run('return, another amount',[R],[X,P('returned','2026-10-25',{},5000)]);run('receipt, another date',[R,P('received','2026-10-03')],[X]);
