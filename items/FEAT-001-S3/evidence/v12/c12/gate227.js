// C18-12 (21), the assessor's four histories, every order of the emails.
const v=process.argv[2];const k=require('./kit.js')(v);const E=(id,amt,on)=>({id,amt,on,conf:'C-'+id});
const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const own=['own',k.S.own('2026-04-10',10000)],own0=['own0',k.S.ownZero('2026-04-28')],z=['z',k.S.zeroL('2026-05-06')];
for(const [name,kind,owed,pays,em,want] of [
 ['own100,own0,next0; A ret; fixed BT80','fixed',8000,[E('A',10000,'2026-04-20')],[own,own0,z,['r',k.S.ret('2026-05-09',10000,'C-A')]],8000],
 ['same, B standing, BT120','fixed',12000,[E('A',10000,'2026-04-20'),E('B',10000,'2026-04-24')],[own,own0,z,['r',k.S.ret('2026-05-09',10000,'C-A')]],2000],
 ['same, varies','varies',12000,[E('A',10000,'2026-04-20'),E('B',10000,'2026-04-24')],[own,own0,z,['r',k.S.ret('2026-05-09',10000,'C-A')]],10000],
 ['BT80, own150, pd20, next0; A100 B150, B ret','fixed',8000,[E('A',10000,'2026-04-24'),E('B',15000,'2026-04-26')],[['own',k.S.own('2026-04-10',15000)],['pd',k.S.pastDue('2026-05-03',2000)],z,['r',k.S.ret('2026-05-09',15000,'C-B')]],5000]]){
 const t={};for(const o of perm(em)){let s=k.init({owed,kind,email:pays});s={...s,host:s.host.map(b=>({...b,amount:{...b.amount,kind}}))};for(const [,c] of o)s=k.step(s,c,'2026-05-25').s;const w=k.view(s);const c=s.cycles.find(c=>c.occurrence===k.K);const key=w.rem+' '+(w.settled?'paid':'owed')+' '+(c.closedBy??'open');t[key]=(t[key]??0)+1;}
 console.log(v,name.padEnd(46),'want',want,JSON.stringify(t));}
