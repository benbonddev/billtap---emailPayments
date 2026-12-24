// Synthetic. Closing review C22: a failure that belongs to a payment the same email schedules, beside a receipt of another.
// October due Oct15, November due Nov15, statement Oct12. node .../scheduled-beside-rows.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const at=f.at('2026-10-28'),K=['2026-10-15','2026-11-15'],b=f.binding({statementSeen:true,amountLocator:'paid'});console.log(path.basename(root));
const P=(k,d,o={})=>f.claim(k,[f.loc(10000,k==='scheduled'?'scheduled':'paid',k==='scheduled'?undefined:'paid')],d,{dateMeaning:k==='scheduled'?'scheduled':'payment',...o});
const perms=l=>l.length<2?[l]:l.flatMap((x,i)=>perms([...l.slice(0,i),...l.slice(i+1)]).map(r=>[x,...r]));
const run=(label,cl,o={})=>{const res=new Map();const layouts=[...perms(cl).map(l=>l.map(c=>[c])),[cl]];
 for(const l of layouts){const i={...f.input({bills:[f.bill({occurrences:K.map((k,j)=>f.openOcc('bill-A',k,j?20000:10000))})],bindings:[b],cycles:[f.cycle('bill-A@'+K[0],{}),f.cycle('bill-A@'+K[1],{statementDate:'2026-10-12'})],
  attempts:(o.stored||[]).map(d=>f.attempt({id:'p'+d,effectiveDate:d,amountCents:10000,source:'recorded'})),allocations:(o.stored||[]).map(d=>f.alloc('a'+d,'p'+d,'bill-A@'+K[0],10000)),verdict:f.verified(at,'acmepower.example'),now:at,events:l.map((c,n)=>f.ev(n,f.interp(b.bindingId,c)))}),...(o.known?{reportedFailures:[{billId:'bill-A',observationId:'r0',claim:o.known}]}:{})};
  const p=decide(i);let ok='';for(const q of p){const g=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));if(g.ruleId!==q.ruleId||g.outcome!==q.outcome)ok=' REPLAY DIFFERS'}
  const s=applyChanges(i,p.flatMap(q=>q.changes),0);const k=p.map(q=>q.ruleId+(q.cards.length?' ['+q.cards.map(c=>c.kind).join()+']':'')).sort().join(' | ')+' => Oct owes '+combinedOf('bill-A@'+K[0],s).remainingCents+ok;res.set(k,(res.get(k)||0)+1)}
 console.log('  '+label);for(const [k,n] of res)console.log('     '+n+'x '+k)};
const R=P('received','2026-10-08'),F=P('failed','2026-10-25',{scheduleId:'S1'}),N=P('scheduled','2026-10-25',{scheduleId:'S1'});
run('receipt alone',[R]);run('receipt, failure and notice of S1',[R,F,N]);run('the same without ids: equal amount and date',[R,P('failed','2026-10-25'),P('scheduled','2026-10-25')]);
run('returned instead of failed',[R,P('returned','2026-10-25',{scheduleId:'S1'}),N]);
run('control: the next autopay of Nov15',[R,P('returned','2026-10-25'),P('scheduled','2026-11-15',{scheduleId:'S9'})]);
run('stored Oct8 payment; failure and notice of S1',[F,N],{stored:['2026-10-08']});run('stored Oct8 payment; return, next autopay',[P('returned','2026-10-25'),P('scheduled','2026-11-15',{scheduleId:'S9'})],{stored:['2026-10-08']});
run('receipt after a supplied failure of S1',[R],{known:F});
run('stored Oct8 payment; notice of Oct23 and failure of Oct25, no ids',[P('failed','2026-10-25'),P('scheduled','2026-10-23')],{stored:['2026-10-08']});run('receipt Oct8; notice of Oct23 and failure of Oct25, no ids',[R,P('failed','2026-10-25'),P('scheduled','2026-10-23')]);
run('stored Oct8 payment; failure of Oct25 alone, the notice read later',[P('failed','2026-10-25')],{stored:['2026-10-08']});
