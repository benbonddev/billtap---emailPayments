// Gate 228's cases A and B, and three own statements of which the newest gives no amount: every order.
const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));const E=(id,amt,on)=>({id,amt,on,conf:'C-'+id});
for(const v of process.argv.slice(2)){const k=require('./kit.js')(v);const none=d=>k.F.claim('statement',[],d);
for(const [name,kind,owed,pays,em,want] of [
 ['A fixed BT80 S1 100, S2 none','fixed',8000,[E('A',10000,'2026-04-28'),E('B',8000,'2026-05-06')],[k.S.own('2026-04-20',10000),none('2026-04-25'),k.S.zeroL('2026-05-20'),k.S.ret('2026-05-22',10000,'C-A')],2000],
 ['A unset','unset',8000,[E('A',10000,'2026-04-28'),E('B',8000,'2026-05-06')],[k.S.own('2026-04-20',10000),none('2026-04-25'),k.S.zeroL('2026-05-20'),k.S.ret('2026-05-22',10000,'C-A')],2000],
 ['B varies','varies',8000,[E('A',10000,'2026-04-28'),E('B',10000,'2026-05-06')],[k.S.own('2026-04-20',10000),none('2026-04-25'),k.S.zeroL('2026-05-20'),k.S.ret('2026-05-22',10000,'C-A')],0],
 ['C three own: 90, 100, none','varies',8000,[E('A',10000,'2026-04-28'),E('B',9000,'2026-05-06')],[k.S.own('2026-04-15',9000),k.S.own('2026-04-20',10000),none('2026-04-25'),k.S.zeroL('2026-05-20'),k.S.ret('2026-05-22',10000,'C-A')],1000],
 ['D same date 100 and 120','varies',8000,[E('A',10000,'2026-04-28'),E('B',10000,'2026-05-06')],[k.S.own('2026-04-20',10000),k.S.own('2026-04-20',12000),k.S.zeroL('2026-05-20'),k.S.ret('2026-05-22',10000,'C-A')],2000]]){
 const t={};for(const o of perm(em)){let s=k.init({owed,kind,email:pays});s={...s,host:s.host.map(b=>({...b,amount:{...b.amount,kind}}))};for(const c of o)s=k.step(s,c,'2026-05-25').s;const w=k.view(s);t[w.rem]=(t[w.rem]??0)+1;}
 console.log(v,name.padEnd(30),'want',want,JSON.stringify(t));}}
