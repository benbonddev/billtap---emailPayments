// Synthetic. One failure or return against random stored payments: went out, scheduled, or already failed. Three engines: at f91b06b, one
// candidate, another. (1) Where the first engine ties the claim to a scheduled payment alone dated on the claim's date, or to one this
// failure already ended, the last one gives the same rule and ends the same payments. (2) Nowhere else is a claim that asked or
// ended a payment in the middle engine dropped without a word by the last; elsewhere the two are equal. (3) Replay.
// node .../scheduled-on-record-sweep.cjs <first> <middle> <last> <cases> <seed> <root with node_modules>
const fs=require('fs'),path=require('path');const roots=[2,3,4].map(i=>path.resolve(process.argv[i]));const N=+process.argv[5];let seed=+process.argv[6];const ts=require(path.resolve(process.argv[7],'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const E=roots.map(root=>{const S=x=>require(path.join(root,'src/engine',x+'.ts'));return {f:S('__tests__/fixturesA'),decide:S('decide').decide,replay:S('replay').replay}});
const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],ch=p=>R()<p;
const d0=Date.UTC(2026,8,1),day=n=>new Date(d0+(n-1)*864e5).toISOString().slice(0,10);const K=['2026-09-15','2026-10-15','2026-11-15'];const out={cases:0,same:0,owed1:0,bad1:0,bad2:0,replay:0,middleBad1:0},ex=[];
for(let c=0;c<N;c++){const d=ri(44,58),kind=pick(['failed','returned']);const stm=[ch(.3)?ri(8,14):null,ch(.4)?ri(38,46):null,ch(.88)?ri(40,52):null];
 const st=Array.from({length:ri(1,3)},(_,j)=>{const t=pick(['out','out','sched','sched','ended']);const e=t==='out'?ri(20,45):ri(20,62);return {id:'e'+j,t,d:e,a:ch(.85)?10000:7000,cy:t==='out'?ri(0,1):ri(1,2),on:t==='ended'?(ch(.5)?d:Math.min(e+ri(0,4),d)):null}});
 const run=e=>{const {f}=e,at=f.at('2026-11-02'),b=f.binding({statementSeen:true,amountLocator:'paid'});const i=f.input({bills:[f.bill({occurrences:K.map((k,j)=>f.openOcc('bill-A',k,[10000,10000,20000][j]))})],bindings:[b],cycles:K.map((k,j)=>f.cycle('bill-A@'+k,stm[j]?{statementDate:day(stm[j])}:{})),
  attempts:st.map(s=>f.attempt({id:s.id,effectiveDate:day(s.d),amountCents:s.a,source:s.t==='out'?'recorded':'scheduled',lifecycle:s.t==='out'?'accepted':s.t==='sched'?'scheduled':'failed',...(s.on?{endedOn:day(s.on)}:{})})),allocations:st.map(s=>f.alloc('a'+s.id,s.id,'bill-A@'+K[s.cy],s.a)),
  verdict:f.verified(at,'acmepower.example'),now:at,events:[f.ev(0,f.interp(b.bindingId,[f.claim(kind,[f.loc(10000,'paid','paid')],day(d),{dateMeaning:'payment'})]))]});const p=e.decide(i);const q=p[0];const g=e.replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));
  if(e===E[2]&&(g.ruleId!==q.ruleId||g.outcome!==q.outcome))out.replay++;return {rule:q.ruleId,ends:q.changes.filter(x=>JSON.stringify(x).includes('"failed"')).map(x=>x.attemptId||x.id||JSON.stringify(x).slice(0,80)).sort().join()}};
 const [a,m,z]=E.map(run);out.cases++;const s=x=>x.rule+'/'+x.ends;if(s(a)===s(z))out.same++;
 const own=st.some(x=>x.a===10000&&(x.t==='sched'?x.d===d:x.t==='ended'&&x.on===d));const due=own?st:[];
 const owed=due.length>0&&['R6.open.alert','R6.already_ended'].includes(a.rule);if(owed){out.owed1++;if(s(a)!==s(m))out.middleBad1++;if(s(a)!==s(z)){out.bad1++;if(ex.length<3)ex.push([JSON.stringify({kind,d,stm,st}),s(a),s(m),s(z)])}}
 if(!own&&s(m)!==s(z))out.elsewhere=(out.elsewhere||0)+1;
 if(!due.length&&z.rule==='R6.already_ended'&&m.rule!=='R6.already_ended')out.bad2++;}
console.log(roots.map(r=>path.basename(r)).join(' | '),JSON.stringify(out));for(const e of ex)console.log('  ',e.join('\n      '));
