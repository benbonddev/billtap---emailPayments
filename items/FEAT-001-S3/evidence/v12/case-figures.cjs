// Synthetic. The hand-worked figures of C18-10u to 10z2, compared with a build: node .../case-figures.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine');
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const rc=(a,d)=>f.claim('received',[f.loc(a,'paid','paid')],d),rt=(a,d,k='returned',dm='payment',o={})=>f.claim(k,[f.loc(a,'paid','paid')],d,{dateMeaning:dm,...o});
let bad=0;const by=r=>r.reduce((g,x)=>(g[x]=(g[x]||0)+1,g),{});
// msgs: array of emails, each array of claims; stored: payments [{amt,on,form}]
function go(name,want,{owed,k='2026-10-15',l='2026-11-15',stmt='2026-10-20',exp,stored=[],msgs,rev,joint}){const K='bill-A@'+k,L='bill-A@'+l,M='bill-A@2027-02-15';
 const host=stored.filter(p=>p.form!=='email').map((p,j)=>({paymentId:'h'+p.amt,amountCents:p.amt,paidOn:p.hon??p.on,intent:'partial'}));const t=host.reduce((s,p)=>s+p.amountCents,0);
 const bnd=f.binding({statementSeen:true,amountLocator:'paid'});const now0=f.at('2027-01-10');
 const base=f.input({bills:[f.bill({billId:'bill-A',occurrences:[f.occ('bill-A',k,{owed,remaining:Math.max(0,owed-t),state:owed-t>0?'open':'settled',payments:host}),f.openOcc('bill-A',l,20000)]})],bindings:rev?[{...bnd,revision:1,current:true},{...bnd,revision:0,current:false}]:[bnd],
  attempts:stored.filter(p=>p.form&&p.form!=='host').map(p=>({...f.attempt({id:'e'+p.amt,effectiveDate:p.on,amountCents:p.amt,source:'recorded',...(rev?{bindingRevision:rev==='old'?0:1}:{})}),...(p.no?{confirmationNumber:p.no}:{}),...(p.form==='linked'?{linkedPaymentId:'h'+p.amt}:{})})),allocations:stored.filter(p=>p.form&&p.form!=='host').map(p=>f.alloc('a'+p.amt,'e'+p.amt,K,p.amt)),
  cycles:[f.cycle(K,exp?{expected:{amountCents:exp,basis:'statement'}}:{}),f.cycle(L,stmt?{statementDate:stmt}:{})],verdict:f.verified(now0,'acmepower.example'),now:now0,events:[]});
 const out=[];for(const o of perms(msgs.map((_,i)=>i))){let st=base,rep=[];o.forEach((ix,s)=>{const m=msgs[ix],now=f.at('2027-01-10',`15:0${s}:00.000`);
  if(m.statement){st={...st,cycles:st.cycles.map(c=>c.occurrence===L?{...c,statementDate:m.statement}:c)};return}
  const evs=m.map((c,j)=>{const x=f.interp('bnd-A1',[c]);return f.ev(j,rev?{...x,binding:{...x.binding,revision:rev==='old'?0:1}}:x)});
  const i={...base,...st,now:{device:now,anchored:{at:now,source:'google_date',skewMs:0}},observation:{id:'o'+ix,location:'inbox',sentAt:f.at(m[0].effectiveDate,'13:00:00.000'),verdict:f.verified(now,'acmepower.example')},events:evs,...(rep.length?{reportedFailures:rep}:{})};
  const p=decide(i);st=applyChanges(i,p.flatMap(q=>q.changes),0);st={...st,overlays:st.overlays.map(x=>x.id.startsWith('@')?{...x,id:'s-'+x.paymentId}:x)};
  p.forEach((q,z)=>{if(q.inputs.facts.link==='none')rep=[...rep,...m.filter(c=>c.kind!=='received').map(c=>({billId:'bill-A',claim:c,observationId:'o'+ix}))]});
  const r=m.find(c=>c.kind==='received');if(r&&p.some(q=>q.outcome==='ask')){const id='u'+ix;st={...st,attempts:[...st.attempts,f.attempt({id,effectiveDate:r.effectiveDate,amountCents:r.amounts[0].amountCents,source:'recorded'})],allocations:[...st.allocations,f.alloc('al'+id,id,K,r.amounts[0].amountCents)]}}});
  out.push(combinedOf(K,st).remainingCents)}
 const g=JSON.stringify(by(out)),w=JSON.stringify(want);const ok=g===w;if(!ok)bad++;console.log(ok?'ok  ':'DIFF',name.padEnd(46),g,ok?'':'want '+w)}
const A=['host','email','linked','inferred'],D='2026-10-10',N='2026-11-01';
for(const form of A){const st=[{amt:10000,on:D,form},{amt:5000,on:N,form}];
 go('10u(1) '+form,{20000:2},{owed:20000,stored:st,msgs:[[rt(10000,'2026-10-25')],[rt(5000,'2026-11-03')]]});
 go('10u(2) '+form,{10000:2},{owed:20000,stored:st,msgs:[[rt(10000,'2026-11-02')],[rt(5000,'2026-11-03')]]});
 go('10v Oct26 '+form,{10000:2},{owed:20000,stored:st,msgs:[[rt(10000,'2026-10-26')],[rt(5000,'2026-11-03')]]});
 go('10v Nov15 '+form,{20000:2},{owed:20000,stored:st,msgs:[[rt(10000,'2026-10-25')],[rt(5000,'2026-11-15')]]});
 go('10v Nov16 '+form,{15000:2},{owed:20000,stored:st,msgs:[[rt(10000,'2026-10-25')],[rt(5000,'2026-11-16')]]});}
go('10u(3) number',{20000:2},{owed:20000,stored:[{amt:10000,on:D,form:'email',no:'C1'},{amt:5000,on:N,form:'email'}],msgs:[[rt(10000,'2026-11-02','returned','payment',{conf:'C1'})],[rt(5000,'2026-11-03')]]});
const R1=[rc(10000,D)],R2=[rc(5000,N)];
go('10u2 (1)',{20000:24},{owed:20000,msgs:[R1,R2,[rt(10000,'2026-10-25')],[rt(5000,'2026-11-03')]]});
go('10u2 (2)',{10000:24},{owed:20000,msgs:[R1,R2,[rt(10000,'2026-11-02')],[rt(5000,'2026-11-03')]]});
go('10u2 one Nov2',{5000:6},{owed:20000,msgs:[R1,R2,[rt(10000,'2026-11-02')]]});
go('10u2 one Oct25',{15000:6},{owed:20000,msgs:[R1,R2,[rt(10000,'2026-10-25')]]});
for(const e of [[rc(5000,N),rt(5000,'2026-11-03')],[rt(5000,'2026-11-03'),rc(5000,N)]]){go('10u2 same email (1)',{20000:6},{owed:20000,msgs:[R1,e,[rt(10000,'2026-10-25')]]});go('10u2 same email (2)',{10000:6},{owed:20000,msgs:[R1,e,[rt(10000,'2026-11-02')]]});}
const both=[{amt:10000,on:D,form:'email'},{amt:5000,on:N,form:'email'}];
for(const [n,k,dm,rev] of [['payment','returned','payment'],['sent','returned','sent'],['cancelled','cancelled','payment'],['earlier','returned','payment','old']])go('10w(1) '+n,{0:1,10000:1},{owed:10000,stmt:null,stored:both,rev,msgs:[[rt(10000,'2026-11-02',k,dm)],[rt(5000,'2026-11-03',k,dm)]]});
go('10w(2) statement',{0:1,10000:1},{owed:15000,stmt:null,stored:both,msgs:[[rt(10000,'2026-11-02')],{statement:'2026-10-20'}]});
const t3=[{amt:10000,on:D,form:'email'},{amt:5000,on:N,form:'host'},{amt:3000,on:'2026-11-20',form:'email'}];
for(const [exp,a,b] of [[undefined,20000,15000],[18000,18000,13000]])for(const [d,w] of [['2026-11-14',a],['2026-11-18',b]]){const m=[rt(10000,'2026-11-02'),rt(5000,d),rt(3000,'2026-11-21')];go('10x '+exp+' '+d,{[w]:6},{owed:20000,exp,k:'2026-11-06',l:'2026-12-06',stmt:'2026-11-08',stored:t3,msgs:m.map(c=>[c])});for(const o of perms([0,1,2]))go('10x one email '+o.join(''),{[w]:1},{owed:20000,exp,k:'2026-11-06',l:'2026-12-06',stmt:'2026-11-08',stored:t3,msgs:[o.map(i=>m[i])]});}
for(const [d,k,dm,w,s] of [['2026-10-25','returned','payment',10000],['2026-10-26','returned','payment',0],['2026-10-24','returned','payment',10000],['2026-10-25','failed','payment',10000],['2026-10-25','returned','sent',0],['2026-10-24','cancelled','payment',10000],['2026-10-25','cancelled','payment',0],['2026-10-25','returned','payment',10000,null]]){const r=rt(10000,d,k,dm),o=s===null?{stmt:null}:{};go(`10z ${d} ${k} ${dm}`,{[w]:2},{owed:10000,...o,msgs:[R1,[r]]});go('    one email',{[w]:1},{owed:10000,...o,msgs:[[rc(10000,D),r]]});go('    one email, return first',{[w]:1},{owed:10000,...o,msgs:[[r,rc(10000,D)]]});}
go('10z statement third',{10000:6},{owed:10000,stmt:null,msgs:[R1,[rt(10000,'2026-10-25')],{statement:'2026-10-20'}]});
go('10z Oct1/Oct12/Oct20',{10000:2},{owed:10000,stmt:'2026-10-12',msgs:[[rc(10000,'2026-10-01')],[rt(10000,'2026-10-20')]]});
for(const form of ['host','email'])for(const [d,w1,w2] of [['2026-10-25',10000,5000],['2026-11-02',0,0]])for(const m of [[R1,[rt(10000,d)]],[[rc(10000,D),rt(10000,d)]]]){
 // (1) the $50 already returned: model as not counted via a first message in fixed order is covered by perms; here all orders with its return
 go('10z2 (2) '+form+' '+d,{[w2]:m.length===2?2:1},{owed:10000,stored:[{amt:5000,on:N,form}],msgs:m});
 go('10z2 (1) all orders '+form+' '+d,{[w1]:m.length===2?6:2},{owed:10000,stored:[{amt:5000,on:N,form}],msgs:[[rt(5000,'2026-11-03')],...m]});}
console.log(path.basename(root),'differences:',bad);
