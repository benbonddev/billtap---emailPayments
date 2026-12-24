// Synthetic. C18-10z4's rows on an engine: one email with receipts and returns of $100, every index order; row 9 in separate emails.
// node .../two-payments-one-return.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{replay}=S('replay'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const at=f.at('2026-10-28'),K='2026-10-15',L='2026-11-15';const b=f.binding({statementSeen:true,amountLocator:'paid',revision:2}),old={...b,revision:1,current:false};
const c=(k,d,n)=>({k,d:`2026-10-${String(d).padStart(2,'0')}`,n}),r=(d,n)=>c('received',d,n),x=(d,n)=>c('returned',d,n),y=(d,n)=>c('failed',d,n);
const input=(owed,st,s,evs)=>f.input({...(s||{}),bills:[f.bill({occurrences:[f.openOcc('bill-A',K,owed),f.openOcc('bill-A',L,20000)]})],bindings:[b,old],...(s?{}:{cycles:[f.cycle('bill-A@'+K),f.cycle('bill-A@'+L,{statementDate:st})]}),verdict:f.verified(at,'acmepower.example'),now:at,
 events:evs.map((q,j)=>({...f.ev(j,{...f.interp(b.bindingId,[claim(q)]),binding:{bindingId:b.bindingId,revision:q.old?1:2}})}))});
const claim=q=>f.claim(q.k,[f.loc(10000,'paid','paid')],q.d,{dateMeaning:'payment',...(q.n?{conf:q.n}:{})});
const perms=a=>a.length<2?[a]:a.flatMap((v,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(z=>[v,...z]));let bad=0;
const name=q=>(q.old?'old ':'')+q.k+' '+q.d.slice(5)+(q.n?' '+q.n:'');
function one(label,owed,st,cl){const seen=new Map();for(const o of perms(cl)){const i=input(owed,st,null,o),p=decide(i);for(const q of p){const z=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));if(z.ruleId!==q.ruleId||z.outcome!==q.outcome)bad++}
 let s=applyChanges(i,p.flatMap(q=>q.changes),0);const before=combinedOf('bill-A@'+K,s).remainingCents;const k=o.map((q,j)=>name(q)+' '+p.filter(w=>w.subject.eventKey.split(':')[0]===String(j)).map(w=>w.ruleId).join('+')).sort().join(' | ')+' => owes '+before;seen.set(k,(seen.get(k)||0)+1)}
 console.log(label);for(const [k,n] of seen)console.log('   ',n,'orders:',k)}
const O12='2026-10-12',O19='2026-10-19',O20='2026-10-20';
for(const owed of [20000,10000])for(const d of [20,23,25])one(`(${owed===20000?1:2}) owed ${owed}, returned Oct${d}`,owed,O12,[r(1),r(8),x(d)]);
for(const d of [20,25])one(`(3) one payment, returned Oct${d}`,20000,O12,[r(3),r(8),x(d)]);
for(const d of [18,20,22,25])one(`(3) one payment, owed 10000, returned Oct${d}`,10000,O12,[r(3),r(8),x(d)]);
one('(4) numbers, return unnumbered',20000,O12,[r(6,'C1'),r(8,'C2'),x(25)]);one('(4) numbers, return C1',20000,O12,[r(6,'C1'),r(8,'C2'),x(25,'C1')]);
one('(5) returned Oct25',10000,O20,[y(7),r(10),x(25)]);one('(5) returned Oct24',10000,O20,[y(7),r(10),x(24)]);one('(6)',20000,O19,[r(1),r(3),y(2),x(22)]);one('(7)',20000,O12,[r(1),{...r(8),old:true},x(25)]);
{let s=null,rep=[],rules=[];for(const q of [x(20),r(1),r(8)]){const i={...input(20000,O12,s,[q]),...(rep.length?{reportedFailures:rep}:{})},p=decide(i);rules.push(name(q)+' '+p.map(w=>w.ruleId).join('+'));s=applyChanges(i,p.flatMap(w=>w.changes),0);if(q.k!=='received')rep=[{billId:'bill-A',observationId:'o1',claim:claim(q)}]}console.log('(9) separate:',rules.join(' | '),'=> owes',combinedOf('bill-A@'+K,s).remainingCents)}
console.log('replay differences',bad);
