// Gate 225's own-cycle table, by amount kind and earlier known amount. OWN cycle K due 05-01, own $0.00 04-28, A 04-20 (B 04-24), A returned 05-03.
const vs=process.argv.slice(2);const E=(id,amt,on)=>({id,amt,on,conf:'C-'+id});
for(const kind of ['fixed','unset','varies'])for(const [label,owed,prior,user,amt] of [['no earlier amount',10000,0,0,10000],['earlier statement 100',10000,10000,0,10000],['user: whole bill 100',10000,0,10000,10000],['BillTap 100, earlier statement 80',10000,8000,0,8000],['BillTap amount 0',0,0,0,10000]])for(const two of [false,true]){
 const row=vs.map(v=>{const k=require('./kit.js')(v);return ['Z>R','R>Z'].map(o=>{let s=k.init({owed,kind,email:[E('A',amt,'2026-04-20'),...(two?[E('B',amt,'2026-04-24')]:[])]});
  s={...s,host:s.host.map(b=>({...b,amount:{kind}}))};if(prior)s=k.step(s,k.S.own('2026-04-15',prior),'2026-04-15').s;if(user)s={...s,cycles:s.cycles.map(c=>c.occurrence===k.K?{...c,settledAmount:{amountCents:user,basis:'user',replacedCents:owed}}:c)};
  for(const n of o.split('>'))s=k.step(s,n==='Z'?k.S.ownZero('2026-04-28'):k.S.ret('2026-05-03',amt,'C-A'),'2026-05-20').s;return k.view(s).rem;}).join('/');});
 console.log(kind.padEnd(7),label.padEnd(34),(two?'two payments':'one payment').padEnd(13),vs.map((v,i)=>v+' '+row[i].padEnd(12)).join(' '));}
