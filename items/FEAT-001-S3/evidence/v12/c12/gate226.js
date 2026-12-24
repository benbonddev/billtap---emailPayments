// C18-12 (21) to (23): the cycle's own statement among the reordered emails; an assumed amount; one payment.
const vs=process.argv.slice(2);const E=(id,amt,on)=>({id,amt,on,conf:'C-'+id});
const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const ok=o=>o.indexOf('Z')>=0;
const cases=[
 ['varies BT80 own100 A,B ret A',{kind:'varies',owed:8000},10000,[['A',10000],['B',10000]],['A'],0],
 ['varies BT80 own100 A ret A',{kind:'varies',owed:8000},10000,[['A',10000]],['A'],10000],
 ['varies BT80 own100 A,B ret both',{kind:'varies',owed:8000},10000,[['A',10000],['B',10000]],['A','B'],10000],
 ['fixed BT80 own150 A100,B50 ret A',{kind:'fixed',owed:8000},15000,[['A',10000],['B',5000]],['A'],10000],
 ['varies, user whole 100, late own 90, A,B ret A',{kind:'varies',owed:8000,user:10000},9000,[['A',10000],['B',10000]],['A'],0],
 ['varies, assumed 80, A80,B20 ret B',{kind:'varies',owed:9000,assumed:8000},0,[['A',8000],['B',2000]],['B'],2000],
 ['varies, assumed 80, A80,B20 ret A',{kind:'varies',owed:9000,assumed:8000},0,[['A',8000],['B',2000]],['A'],8000],
 ['fixed BT80 A100 ret A',{kind:'fixed',owed:8000},0,[['A',10000]],['A'],8000]];
for(const [name,o,own,pays,rets,want] of cases){const out=vs.map(v=>{const k=require('./kit.js')(v);const seen=new Set(),amts=new Set();let cards=0;
 for(const order of perm(['Z',...(own?['S']:[]),...rets])){let s=k.init({owed:o.owed,kind:o.kind,email:pays.map(([id,a],i)=>E(id,a,i?'2026-05-06':'2026-04-28'))});
  s={...s,host:s.host.map(b=>({...b,amount:{...b.amount,kind:o.kind}}))};
  if(o.user||o.assumed)s={...s,cycles:s.cycles.map(c=>c.occurrence===k.K?{...c,settledAmount:{amountCents:o.user??o.assumed,basis:o.user?'user':'assumed_from_range',replacedCents:o.owed}}:c)};
  for(const n of order){const r=k.step(s,n==='Z'?k.S.zeroL('2026-05-10'):n==='S'?k.S.own('2026-04-10',own):k.S.ret(n==='A'?'2026-05-20':'2026-05-22',pays.find(p=>p[0]===n)[1],'C-'+n),'2026-05-25');s=r.s;if(n==='S')cards+=r.ps.reduce((a,p)=>a+p.cards.length,0);}
  const w=k.view(s);const c=s.cycles.find(c=>c.occurrence===k.K);seen.add(w.rem);amts.add(JSON.stringify([c.expected?.amountCents,c.settledAmount?.amountCents,c.balanceAssertion?.amountCents,c.balanceAssertion?.statementDate,c.closedBy]));}
 return v+' owes '+[...seen].join('|')+(seen.size===1&&[...seen][0]===want?' ok':' <<<')+' states '+amts.size+' cards '+cards+(amts.size>1?' '+[...amts].join(' '):'');});
 console.log(name.padEnd(48),'want',want,'\n   '+out.join('\n   '));}
