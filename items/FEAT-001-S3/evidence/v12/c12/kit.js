global.afterEach=()=>{};global.expect=()=>({});
module.exports=(v)=>{const L=`/tmp/adj5/lib/${v}/engine/`;
const {decide}=require(L+'decide.js'),{applyChanges}=require(L+'state.js'),{combinedOf}=require(L+'combine.js'),F=require(L+'__tests__/fixturesA.js'),{displace}=require(L+'displace.js'),{replay}=require(L+'replay.js');
const K='bill-A@2026-05-01',Lk='bill-A@2026-06-01';
const vb=()=>F.binding({autoBasis:{templateId:'t',digest:'D1'},directoryEntryId:'e'});
function init(o={}){ // o.owed,o.email:[{id,amt,on,conf,cyc}],o.user:[{id,amt,on,intent}],o.cycles,o.cardTarget,o.kind
 const owed=o.owed??10000;const user=o.user??[];const sumU=user.reduce((s,x)=>s+x.amt,0);
 const kOcc=F.occ('bill-A','2026-05-01',{owed,remaining:user.some(u=>(u.intent??'settled')==='settled')?0:Math.max(0,owed-sumU),state:user.some(u=>(u.intent??'settled')==='settled')||sumU>=owed?'settled':'open',payments:user.map(u=>({paymentId:u.id,amountCents:u.amt,paidOn:u.on,intent:u.intent??'settled'}))});
 const st={bindings:[vb()],host:[F.bill({kind:o.kind,cardTarget:o.cardTarget,occurrences:[kOcc,F.openOcc('bill-A','2026-06-01',owed),...(o.more??[])]})],cycles:o.cycles??[],attempts:[],allocations:[],overlays:[],pending:[],reportedFailures:[]};
 let s=st;for(const e of o.email??[])s=addEmail(s,e);return s;}
function addEmail(s,e){return {...s,attempts:[...s.attempts,F.attempt({id:e.id,amountCents:e.amt,effectiveDate:e.on,confirmationNumber:e.conf,source:e.source,lifecycle:e.life,endedOn:e.ended,scheduleId:e.sid})],allocations:[...s.allocations,F.alloc('al-'+e.id,e.id,e.cyc??K,e.amt,e.life==='failed'?F.at(e.ended):undefined)],cycles:s.cycles.some(c=>c.occurrence===(e.cyc??K))?s.cycles:[...s.cycles,F.cycle(e.cyc??K)]};}
function addUser(s,u){return {...s,host:s.host.map(b=>({...b,occurrences:b.occurrences.map(o=>o.key!==(u.cyc??K)?o:{...o,state:'settled',remainingCents:0,payments:[...o.payments,{paymentId:u.id,amountCents:u.amt,paidOn:u.on,intent:u.intent??'settled'}]})}))};}
function removeUser(s,id){return {...s,host:s.host.map(b=>({...b,occurrences:b.occurrences.map(o=>({...o,payments:o.payments.filter(p=>p.paymentId!==id)}))}))};}
let n=0;
function step(s,claims,now){n++;const list=Array.isArray(claims)?claims:[claims];
 const input=F.input({bills:s.host,bindings:s.bindings,cycles:s.cycles,attempts:s.attempts,allocations:s.allocations,overlays:s.overlays,verdict:F.verified(F.at(now)),now:F.at(now),events:list.map((c,i)=>F.ev(i,F.interp('bnd-A1',[].concat(c))))});
 input.reportedFailures=s.reportedFailures;input.pending=s.pending;input.observation.id='o'+n;
 const ps=decide(input);let t=s;ps.forEach((p,i)=>{t=applyChanges(t,p.changes,i);});
 t=JSON.parse(JSON.stringify(t).replace(/"@(\d+):(\d+)"/g,`"s${n}p$1l$2"`));
 for(const p of ps){const r=replay(input.observation.verdict,p.inputs);if(r.ruleId!==p.ruleId)throw Error('replay '+p.ruleId+' '+r.ruleId);}
 return {s:t,ps};}
const S={
 zeroL:(d,due=10000,dm)=>F.claim('statement',[F.tpl(due,'due','D1','ld'),F.tpl(0,'past_due','D1','lp')],d,dm?{dateMeaning:dm}:{}),
 ownZero:(d)=>F.claim('statement',[F.tpl(0,'due','D1','ld')],d),
 own:(d,due)=>F.claim('statement',[F.tpl(due,'due','D1','ld')],d),
 pastDue:(d,a)=>F.claim('past_due',[F.tpl(a,'past_due','D1','lp')],d),
 ret:(d,a,conf,o={})=>F.claim('returned',[F.loc(a,'paid')],d,{conf,...o}),
 rec:(d,a,conf,o={})=>F.claim('received',[F.loc(a,'paid')],d,{conf,...o}),
 sched:(d,a,sid,o={})=>F.claim('scheduled',[F.loc(a,'scheduled')],d,{scheduleId:sid,...o}),
};
const view=(s,k=K)=>{const c=combinedOf(k,s);return c&&{rem:c.remainingCents,settled:c.settled,basis:c.basis,counted:c.countedPayments.reduce((a,b)=>a+b.amountCents,0)};};
const brief=(p)=>`${p.ruleId}${p.cards.length?' card:'+p.cards.map(c=>c.kind+(c.priority==='high'?'!':'')).join(','):''}${p.effects.length?' eff:'+p.effects.map(e=>e.event+'/'+e.priority).join(','):''} [${p.changes.map(c=>c.kind).join(',')}]`;
return {F,K,L:Lk,init,addEmail,addUser,removeUser,step,S,view,brief,displace,applyChanges,combinedOf,decide};};
