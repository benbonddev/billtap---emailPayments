// Synthetic (185-2 and impact round c12). A $100 receipt dated Oct 10 and a payment-dated $100 return from the senders
// named, read in one email, receipt first, and return first; every decision is replayed from its stored inputs. Prints rule ids, what October owes and payments stored.
// node .../earlier-sender.cjs <module root> [root with node_modules]
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);const ts=require(path.resolve(process.argv[3]||root,'node_modules/typescript'));
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);global.afterEach=()=>{};
const S=x=>require(path.join(root,'src/engine',x+'.ts'));const f=S('__tests__/fixturesA'),{decide}=S('decide'),{applyChanges}=S('state'),{combinedOf}=S('combine'),{replay}=S('replay');let replays=0,wrong=[];
const K='bill-A@2026-10-15',L='bill-A@2026-11-15',now=f.at('2026-12-01');
const b=f.binding({statementSeen:true,amountLocator:'paid'}),cur={...b,revision:1,current:true};
const from=(id,rev)=>c=>{const x=f.interp(id,[c]);return {...x,binding:{bindingId:id,revision:rev}}};
const A=from('bnd-A1',1),O=from('bnd-A1',0),B=from('bnd-B',1),other=o=>({...cur,bindingId:'bnd-B',...o});
const old={...b,revision:0,current:false};
const cases=[
 ['both current',[cur],A,A],
 ['return: earlier revision',[old,cur],O,A],['receipt: earlier revision',[old,cur],A,O],
 ['return: paused sender',[cur,other({status:'paused'})],B,A],['receipt: paused sender',[cur,other({status:'paused'})],A,B],
 ['return: other account number',[cur,other({accountSuffix:'9999'})],B,A,'1111'],['receipt: other account number',[cur,other({accountSuffix:'9999'})],A,B,'1111'],
 ['return: sender on probation',[cur,other({probation:true})],B,A],['receipt: sender on probation',[cur,other({probation:true})],A,B],
 ['both on probation',[{...cur,probation:true}],A,A],['both unsigned',[cur],A,A,null,'unsigned'],
 ['both in spam',[cur],A,A,null,'spam'],['return names two bills',[cur,other({billId:'bill-Z'})],c=>[A(c),B(c)],A],['receipt names two bills',[cur,other({billId:'bill-Z'})],A,c=>[A(c),B(c)]],
 ['receipt: signer not accepted',[cur,other({senderDomain:'x.example',signingDomains:['x.example']})],A,B],['return: signer not accepted',[cur,other({senderDomain:'x.example',signingDomains:['x.example']})],B,A],
 ['receipt: other reading, other account',[cur,other({billId:'bill-Z',accountSuffix:'9999'})],A,c=>[A(c),B({...c,identifiers:[{kind:'account',meaning:'biller_account',value:'1111'}]})]],
 ['return: other reading, other account',[cur,other({billId:'bill-Z',accountSuffix:'9999'})],c=>[A(c),B({...c,identifiers:[{kind:'account',meaning:'biller_account',value:'1111'}]})],A],
 ['this bill ruled out by the other reading',[{...cur,accountSuffix:'2222'},other({billId:'bill-Z',accountSuffix:'1111'})],A,c=>[A(c),B({...c,identifiers:[{kind:'account',meaning:'biller_account',value:'1111'}]})]],
 ['two current senders',[cur,other({})],B,A]];
const want=process.argv[4];
for(const [name,bindings,ret,rec,suf,cls] of cases){if(want&&!name.includes(want))continue;for(const d of ['2026-10-24','2026-10-25','2026-10-26']){
 const id=suf?{identifiers:[{kind:'account',meaning:'biller_account',value:suf}]}:{};
 const rc=rec(f.claim('received',[f.loc(10000,'paid','paid')],'2026-10-10',id)),rt=ret(f.claim('returned',[f.loc(10000,'paid','paid')],d,id));
 const base=f.input({bills:[f.bill({billId:'bill-A',occurrences:[f.openOcc('bill-A','2026-10-15',10000),f.openOcc('bill-A','2026-11-15',10000)]}),f.bill({billId:'bill-Z',occurrences:[f.openOcc('bill-Z','2026-10-15',10000),f.openOcc('bill-Z','2026-11-15',10000)]})],bindings,cycles:[f.cycle(K),f.cycle(L,{statementDate:'2026-10-20'})],verdict:f.verified(now,'acmepower.example'),now,events:[]});
 const run=mails=>{let st=base,rep=[],out=[];mails.forEach((m,s)=>{const at=f.at('2026-12-01',`15:0${s}:00.000`),v=f.verified(at,'acmepower.example');
  const i={...base,...st,now:{device:at,anchored:{at,source:'google_date',skewMs:0}},observation:{id:'o'+s,location:cls==='spam'?'spam':'inbox',verdict:cls==='unsigned'?{...v,class:cls,verifiedSigners:[]}:v},events:m.map((x,j)=>f.ev(j,...[x].flat())),...(rep.length?{reportedFailures:rep}:{})};
  const p=decide(i);for(const q of p){replays++;const r=replay(JSON.parse(JSON.stringify(i.observation.verdict)),JSON.parse(JSON.stringify(q.inputs)));if(r.ruleId!==q.ruleId||r.outcome!==q.outcome)wrong.push([name,d,q.subject.eventKey,q.ruleId+' replays as '+r.ruleId].join(' '))}out.push(p.map(q=>q.ruleId.replace(/^R\d\./,'')).join('+'));st=applyChanges(i,p.flatMap(q=>q.changes),0);
  for(const q of p)if(q.inputs.facts.link==='none'&&(q.outcome==='alert'||q.outcome==='reconcile')&&q.owner.kind==='owner')rep=[...rep,{billId:'bill-A',claim:[rt].flat()[0].claims[0],observationId:'o'+s}];});
  return out.join(' , ').padEnd(46)+String(combinedOf(K,st).remainingCents).padStart(6)+' '+st.attempts.length};
 console.log(name.padEnd(30),d.slice(5),'| one email:',run([[rt,rc]]),'| receipt first:',run([[rc],[rt]]),'| return first:',run([[rt],[rc]]))}}
console.log('replayed',replays,'decisions; different:',wrong.length);for(const w of wrong)console.log('  ',w);
