const vs=(process.env.VS||'base,cand,p1,p1b').split(',');const kits=vs.map(v=>require('./kit.js')(v));
const own=process.argv[2]==='own',est=process.argv[3]==='est';const N=+(process.argv[4]||6000);
let q=3;const rnd2=n=>{q=(q*1103515245+12345)&0x7fffffff;return (q>>8)%n;};let seed=7;const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return (seed>>8)%n;};
const day=(b,d)=>new Date(Date.parse(b)+d*864e5).toISOString().slice(0,10);
const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const st=vs.map(()=>({runs:0,wrong:0,falsePaid:0,under:0,over:0,orderDep:0,silentOpen:0}));let cases=0,skipped=0;const ex={};
for(let t=0;t<N;t++){
 const bill=10000;const owed=est?[8000,9000,12000,15000][rnd(4)]:bill;const Z=own?'2026-04-20':'2026-05-10';const start=own?'2026-04-05':'2026-04-15';
 const m=1+rnd(3);const pays=[];const used=new Set();
 for(let i=0;i<m;i++){let amt;do{amt=[2500,4000,5000,6000,10000,12500,15000,20000][rnd(8)]+i;}while(used.has(amt));used.add(amt);
  const on=day(start,rnd(own?20:30));const user=rnd(3)===0;pays.push({id:(user?'u':'E')+i,amt,on,user,conf:'C-'+i});}
 // one cent offsets keep amounts distinct
 const rets=pays.filter(()=>rnd(2)).map(p=>({p,on:day(p.on,1+rnd(p.user?14:Math.min(28,40)))}));
 if(!rets.length||rets.length>2)continue;
 const stand=(asOf)=>pays.filter(p=>p.on<=asOf&&!(rets.some(r=>r.p===p&&r.on<=asOf))).reduce((s,p)=>s+p.amt,0);
 const U=Math.max(0,bill-stand(Z));const end=pays.filter(p=>!rets.some(r=>r.p===p)).reduce((s,p)=>s+p.amt,0);const truth=Math.max(0,bill-U-end);
 cases++;
 const names=['Z',...rets.map((_,i)=>'R'+i)];
 const pre=rnd2(3);kits.forEach((k,vi)=>{const res=[];for(const ord of perm(names)){
  let s=k.init({owed,email:pays.filter(p=>!p.user),user:pays.filter(p=>p.user).map(p=>({...p,intent:'partial'}))});if(pre){s=k.step(s,k.S.own(own?'2026-04-04':'2026-04-10',bill),'2026-04-12').s;}s={...s,host:s.host.map(b=>({...b,amount:{kind:process.env.KIND}}))};let bad=false,silent=false;
  for(const n of ord){const c=n==='Z'?(own?k.S.ownZero(Z):k.S.zeroL(Z)):(()=>{const r=rets[+n.slice(1)];return r.p.user?k.S.ret(r.on,r.p.amt):k.S.ret(r.on,r.p.amt,r.p.conf);})();
   const before=k.view(s).settled;const r=k.step(s,c,'2026-06-15');s=r.s;if(n==='Z'&&before&&!k.view(s).settled&&!r.ps[0].cards.length&&!r.ps[0].effects.length)silent=true;
   if(n!=='Z'&&!/R6.failed|R6.open/.test(r.ps[0].ruleId))bad=true;
   if(n!=='Z'){const p=rets[+n.slice(1)].p;const tied=p.user?s.overlays.some(o=>o.paymentId===p.id&&o.status==='failed'):s.attempts.find(a=>a.id===p.id).lifecycle==='failed';if(!tied)bad=true;}}
  if(bad){skipped++;continue;}
  const w=k.view(s);res.push(w.rem);const S=st[vi];S.runs++;if(silent)S.silentOpen++;if(Math.abs(w.rem-truth)>4){S.wrong++;if(w.rem<=4&&truth>4)S.falsePaid++;else if(w.rem<truth)S.under++;else S.over++;
   if(vs[vi]==='p1'&&!(ex.p1?.length>5))(ex.p1??=[]).push(JSON.stringify({owed,pays:pays.map(p=>[p.id,p.amt,p.on]),rets:rets.map(r=>[r.p.id,r.on]),ord,rem:w.rem,truth,counted:w.counted}));}}
  if(new Set(res).size>1){st[vi].orderDep++;if(vs[vi]==='p1b'&&!(ex.od?.length>2))(ex.od??=[]).push(JSON.stringify({owed,pays:pays.map(p=>[p.id,p.amt,p.on]),rets:rets.map(r=>[r.p.id,r.on]),truth,res}));}});}
console.log({own,est,cases,skipped});vs.forEach((v,i)=>console.log(v.padEnd(5),JSON.stringify(st[i])));console.log((ex.p1||[]).join('\n'));
console.log((ex.od||[]).join('\n'))
