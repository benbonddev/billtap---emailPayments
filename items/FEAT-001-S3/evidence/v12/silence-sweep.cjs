// Synthetic. One email of two to four events: one to three receipts and one or two failures or returns of the same $100,
// each from the current sender, November's statement stored. Compares two engines and lists cases where the first one told
// the user something (an alert or a question) and the second tells nothing, or tells less about a return.
// A silence is expected only when the email's receipts are one payment and each return follows it within its end.
// node .../silence-sweep.cjs <root before> <root after> <cases> <seed> [root with node_modules]
const fs=require('fs'),path=require('path');const [ra,rb]=[2,3].map(i=>path.resolve(process.argv[i])),N=+process.argv[4];let seed=+(process.argv[5]||1);const ts=require(path.resolve(process.argv[6]||ra,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const load=root=>{const S=x=>require(path.join(root,'src/engine',x+'.ts'));return {f:S('__tests__/fixturesA'),decide:S('decide').decide,replay:S('replay').replay,applyChanges:S('state').applyChanges,combinedOf:S('combine').combinedOf}};const E=[load(ra),load(rb)];
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,9,1),day=n=>new Date(d0+(n-1)*864e5).toISOString().slice(0,10);const keys=['2026-10-15','2026-11-15'];
const out={cases:0,told:0,silentNew:0,expected:0,open:0,replayDiff:0,differ:0},groups={},ex={};
for(let c=0;c<N;c++){
 const owed=pick([10000,20000,30000]),st=ri(12,22),nR=pick([1,1,2,2,3]),nF=pick([1,1,1,2]);
 const rec=Array.from({length:nR},()=>({k:'received',d:ri(1,12),n:ch(.12)?pick(['C1','C2']):null})),ret=Array.from({length:nF},()=>({k:pick(['returned','failed']),d:ch(.7)?ri(15,26):ri(2,26),n:ch(.06)?pick(['C1','C2']):null}));
 const cl=[...rec,...ret].sort(()=>R()-.5);
 const run=e=>{const {f}=e;const at=f.at('2026-10-28');const b=f.binding({statementSeen:true,amountLocator:'paid'});const i=f.input({bills:[f.bill({occurrences:keys.map(k=>f.openOcc('bill-A',k,k===keys[0]?owed:20000))})],bindings:[b],cycles:[f.cycle('bill-A@'+keys[0]),f.cycle('bill-A@'+keys[1],{statementDate:day(st)})],verdict:f.verified(at,'acmepower.example'),now:at,
   events:cl.map((x,j)=>f.ev(j,f.interp(b.bindingId,[f.claim(x.k,[f.loc(10000,'paid','paid')],day(x.d),{dateMeaning:'payment',...(x.n?{conf:x.n}:{})})])))});
  const p=e.decide(i);for(const q of p){const r=e.replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));if(r.ruleId!==q.ruleId||r.outcome!==q.outcome)out.replayDiff++}
  const s=e.applyChanges(i,p.flatMap(q=>q.changes),0);const by=x=>p.filter(q=>q.subject.eventKey.split(':')[0]===String(x));
  return {told:p.filter(q=>q.outcome==='alert'||q.outcome==='ask'||q.outcome==='reconcile').length,rules:cl.map((x,j)=>by(j).map(q=>q.ruleId).join('+')),owes:e.combinedOf('bill-A@'+keys[0],s).remainingCents}};
 const [a,z]=E.map(run);out.cases++;if(a.told)out.told++;if(JSON.stringify(a)!==JSON.stringify(z))out.differ++;
 // Returns whose alert is gone, and whether what silences them is one payment that they can be of.
 const lost=cl.map((x,j)=>x.k!=='received'&&a.rules[j]!==z.rules[j]&&z.rules[j]==='R6.same_email'?j:-1).filter(j=>j>=0);
 if(!lost.length&&!(a.told&&!z.told))continue;out.silentNew++;
 const one=rec.every(x=>rec.every(y=>Math.abs(x.d-y.d)<=5&&!(x.n&&y.n&&x.n!==y.n)));const oneRet=ret.length===1;const asks=cl.some((x,j)=>x.k==='received'&&z.rules[j]==='R9.ask');const kept=!cl.some((x,j)=>x.k==='received'&&z.rules[j]!=='R9.kept_as_evidence');
 const g=[one?'one payment':'two payments',oneRet?'one return':'two returns',asks?'a receipt asks':kept?'all kept':'a receipt recorded'].join(', ');groups[g]=(groups[g]||0)+1;(ex[g]=ex[g]||[]).length<2&&ex[g].push(JSON.stringify({owed,st,claims:cl.map(x=>x.k[0]+(x.k==='returned'?'t':'')+x.d+(x.n||'')),before:a,after:z}));
}
console.log(path.basename(ra),'->',path.basename(rb),JSON.stringify(out));for(const g in groups){console.log('  ',groups[g],g);for(const e of ex[g])console.log('      ',e)}
