// Synthetic (185-2). One email: a $100 receipt dated Oct 10 and a payment-dated $100 return, from the senders named.
// Prints rule ids, what October owes and how many payments are stored. node .../earlier-sender.cjs <module root>
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const K='bill-A@2026-10-15',L='bill-A@2026-11-15',now=f.at('2026-12-01');
const run=(retRev,recRev,date)=>{const rec=f.claim('received',[f.loc(10000,'paid','paid')],'2026-10-10'),ret=date&&f.claim('returned',[f.loc(10000,'paid','paid')],date);
 const at=(r,c)=>{const x=f.interp('bnd-A1',[c]);return {...x,binding:{...x.binding,revision:r}}};
 const b=f.binding({statementSeen:true,amountLocator:'paid'});const cur={...b,revision:1,current:true},old={...b,revision:0,current:false};
 const i=f.input({bills:[f.bill({billId:'bill-A',occurrences:[f.openOcc('bill-A','2026-10-15',10000),f.openOcc('bill-A','2026-11-15',10000)]})],bindings:[old,cur],cycles:[f.cycle(K),f.cycle(L,{statementDate:'2026-10-20'})],verdict:f.verified(now,'acmepower.example'),now,events:[f.ev(0,at(recRev,rec)),...(ret?[f.ev(1,at(retRev,ret))]:[])]});
 const p=decide(i),st=applyChanges(i,p.flatMap(q=>q.changes),0);return p.map(q=>q.ruleId).join(', ')+' | owes '+combinedOf(K,st).remainingCents+' | stored '+st.attempts.length};
console.log(path.basename(root));
for(const [a,b,n] of [[0,1,'earlier return, current receipt'],[1,1,'both current'],[0,0,'both earlier'],[1,0,'current return, earlier receipt']])for(const d of [null,'2026-10-24','2026-10-25','2026-10-26'])console.log('  ',n.padEnd(34),String(d).padEnd(11),run(a,b,d));
