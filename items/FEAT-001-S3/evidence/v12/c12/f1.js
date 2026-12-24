const vs=process.argv.slice(2);
const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const fails={};
function runCase(name,mk,truth){ // mk(kit)-> {init, steps:{name:(s)=>({s,ps})}}
 const k0=require('./kit.js')(vs[0]);const names=Object.keys(mk(k0).steps);
 for(const ord of perm(names)){const row=vs.map(v=>{const k=require('./kit.js')(v);const m=mk(k);let s=m.init,log=[],ok=true;
   for(const n of ord){const r=m.steps[n](s);s=r.s;log.push(r.ps?r.ps.map(p=>p.ruleId+(p.cards.length?'+card':'')+(p.effects.some(e=>e.priority!=='silent')?'!':'')).join('/'):'-');}
   const w=k.view(s,m.on??k.K);return {rem:w.rem,settled:w.settled,log};});
  const flag=row.map(r=>r.rem===truth?'ok':'WRONG');
  console.log(name.padEnd(44),ord.join('>').padEnd(22),'true',String(truth).padStart(5),row.map((r,i)=>`${vs[i]}:${String(r.rem).padStart(5)}${r.settled?' s':' o'}${flag[i]==='ok'?'  ':' X'} {${r.log.join(' ; ')}}`).join('  '));
  vs.forEach((v,i)=>{fails[v]=(fails[v]||0)+(flag[i]==='ok'?0:1);});
 }}
const Z='2026-05-10',R='2026-05-20';
const E=(id,amt,on)=>({id,amt,on,conf:'C-'+id});
const st=(k,z=Z,due=10000)=>s=>k.step(s,k.S.zeroL(z,due),z);
const own=(k,z)=>s=>k.step(s,k.S.ownZero(z),z);
const ret=(k,a,id,d=R)=>s=>k.step(s,k.S.ret(d,a,'C-'+id),d);
// earlier-cycle, email
for(const [b,label,truth] of [[10000,'full',0],[5000,'part',5000],[15000,'beyond',0]])
 runCase('K email A100 04-28,B'+b/100+' '+label,k=>({init:k.init({email:[E('A',10000,'2026-04-28'),E('B',b,'2026-05-06')]}),steps:{Z:st(k),RA:ret(k,10000,'A')}}),truth);
runCase('K email, B returned instead (A100,B50)',k=>({init:k.init({email:[E('A',10000,'2026-04-28'),E('B',5000,'2026-05-06')]}),steps:{Z:st(k),RB:ret(k,5000,'B')}}),0);
runCase('K A60 B100, B returned',k=>({init:k.init({email:[E('A',6000,'2026-04-28'),E('B',10000,'2026-05-06')]}),steps:{Z:st(k),RB:ret(k,10000,'B')}}),4000);
runCase('K A60 B40 exact, A returned',k=>({init:k.init({email:[E('A',6000,'2026-04-28'),E('B',4000,'2026-05-06')]}),steps:{Z:st(k),RA:ret(k,6000,'A')}}),6000);
runCase('K one payment 150 on 100, returned',k=>({init:k.init({email:[E('A',15000,'2026-04-28')]}),steps:{Z:st(k),RA:ret(k,15000,'A')}}),10000);
runCase('K one payment 100, returned (control)',k=>({init:k.init({email:[E('A',10000,'2026-04-28')]}),steps:{Z:st(k),RA:ret(k,10000,'A')}}),10000);
runCase('K A,B both returned',k=>({init:k.init({email:[E('A',10000,'2026-04-28'),E('B',10000,'2026-05-06')]}),steps:{Z:st(k),RA:ret(k,10000,'A'),RB:ret(k,10000,'B','2026-05-24')}}),10000);
runCase('K B paid after statement',k=>({init:k.init({email:[E('A',10000,'2026-04-28'),E('B',10000,'2026-05-12')]}),steps:{Z:st(k),RA:ret(k,10000,'A')}}),0);
runCase('K B100 on the statement date',k=>({init:k.init({email:[E('A',10000,'2026-04-28'),E('B',10000,Z)]}),steps:{Z:st(k),RA:ret(k,10000,'A')}}),0);
runCase('K B user entry, A email',k=>({init:k.init({email:[E('A',10000,'2026-04-28')],user:[{id:'uB',amt:10000,on:'2026-05-06'}]}),steps:{Z:st(k),RA:ret(k,10000,'A')}}),0);
runCase('K both user entries A100 B60, A ret 05-12',k=>({init:k.init({user:[{id:'uA',amt:10000,on:'2026-04-28',intent:'partial'},{id:'uB',amt:6000,on:'2026-05-06',intent:'partial'}]}),steps:{Z:st(k),RA:s=>k.step(s,k.S.ret('2026-05-12',10000),'2026-05-12')}}),4000);
runCase('K both user, B150 settled, A ret 05-12',k=>({init:k.init({user:[{id:'uA',amt:10000,on:'2026-04-28'},{id:'uB',amt:15000,on:'2026-05-06'}]}),steps:{Z:st(k),RA:s=>k.step(s,k.S.ret('2026-05-12',10000),'2026-05-12')}}),0);
runCase('K B email recorded late (3 steps)',k=>({init:k.init({email:[E('A',10000,'2026-04-28')]}),steps:{Z:st(k),RA:ret(k,10000,'A'),recB:s=>({s:k.addEmail(s,E('B',10000,'2026-05-06'))})}}),0);
runCase('K B user entry added late (3 steps)',k=>({init:k.init({email:[E('A',10000,'2026-04-28')]}),steps:{Z:st(k),RA:ret(k,10000,'A'),addB:s=>({s:k.addUser(s,{id:'uB',amt:10000,on:'2026-05-06'})})}}),0);
runCase('K return before statement date',k=>({init:k.init({email:[E('A',10000,'2026-04-28'),E('B',10000,'2026-05-06')]}),steps:{Z:st(k),RA:ret(k,10000,'A','2026-05-09')}}),0);
runCase('K own $100 statement first, A100 B100',k=>({init:k.step(k.init({email:[E('A',10000,'2026-04-28'),E('B',10000,'2026-05-06')]}),k.S.own('2026-04-15',10000),'2026-04-15').s,steps:{Z:st(k),RA:ret(k,10000,'A')}}),0);
// own cycle: statement of K itself dated 04-30 (before due 05-01)
for(const [b,label,truth] of [[10000,'full',0],[5000,'part',5000],[15000,'beyond',0]])
 runCase('OWN A100 04-20,B'+b/100+' 04-24 '+label,k=>({init:k.init({email:[E('A',10000,'2026-04-20'),E('B',b,'2026-04-24')]}),steps:{Z:own(k,'2026-04-28'),RA:ret(k,10000,'A','2026-05-03')}}),truth);
runCase('OWN single A100 (control)',k=>({init:k.init({email:[E('A',10000,'2026-04-20')]}),steps:{Z:own(k,'2026-04-28'),RA:ret(k,10000,'A','2026-05-03')}}),10000);
runCase('OWN two returns',k=>({init:k.init({email:[E('A',10000,'2026-04-20'),E('B',10000,'2026-04-24')]}),steps:{Z:own(k,'2026-04-28'),RA:ret(k,10000,'A','2026-05-03'),RB:ret(k,10000,'B','2026-05-04')}}),10000);
runCase('OWN B user entry',k=>({init:k.init({email:[E('A',10000,'2026-04-20')],user:[{id:'uB',amt:10000,on:'2026-04-27'}]}),steps:{Z:own(k,'2026-04-28'),RA:ret(k,10000,'A','2026-05-03')}}),0);
runCase('OWN $100 then $0 statement, full',k=>({init:k.step(k.init({owed:9000,email:[E('A',10000,'2026-04-20'),E('B',10000,'2026-04-24')]}),k.S.own('2026-04-15',10000),'2026-04-15').s,steps:{Z:own(k,'2026-04-28'),RA:ret(k,10000,'A','2026-05-03')}}),0);
runCase('OWN est 90, stmt $100, one payment',k=>({init:k.step(k.init({owed:9000,email:[E('A',10000,'2026-04-20')]}),k.S.own('2026-04-15',10000),'2026-04-15').s,steps:{Z:own(k,'2026-04-28'),RA:ret(k,10000,'A','2026-05-03')}}),10000);
console.log('wrong rows',fails);
