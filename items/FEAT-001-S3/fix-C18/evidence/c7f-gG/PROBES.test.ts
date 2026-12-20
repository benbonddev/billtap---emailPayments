import { decide, envOf, unitsOf } from '../decide';
import { replay, decodeDecisionInputs, probeProposal, probeFallback } from '../replay';
import { resolveEvent, candidatesOf, resolveCandidateFor, primaryClaim } from '../owner';
import { bankingCalendar } from '../../core/bankingCalendar';
import { input, binding, bill, openOcc, cycle, claim, loc, attempt, alloc, ev, interp, verified, at } from './fixturesA';

function inspect(i: any, ps: any[], label: string) {
 console.log(label, JSON.stringify({ input:i, proposals:ps }));
 for(const p of ps) {
  const c=p.inputs.context; const event={eventIndex:c.eventIndex,interpretations:c.interpretations};
  const args={event,state:c.state,calendar:bankingCalendar(c.calendar),email:[event,...c.otherEvents]};
  const fresh=resolveEvent(args);
  const candidates=candidatesOf(event,c.state,args.email).cands.map(x=>({binding:x.view.bindingId,revision:x.view.revision,original:x.revision,earlier:x.earlier,claims:x.claims,host:x.bill,primary:primaryClaim(x.claims),resolution:resolveCandidateFor(x,primaryClaim(x.claims)!,c.state,args.calendar)}));
  const readings=[];
  for(const mode of ['direct','decoded']) {
   const inputs=mode==='direct'?p.inputs:decodeDecisionInputs(JSON.parse(JSON.stringify(p.inputs)));
   try { const r=replay(i.observation.verdict,inputs!); readings.push({mode,decoded:inputs!==null,fallback:probeFallback,internal:probeProposal,public:r}); }
   catch(e:any){ readings.push({mode,decoded:inputs!==null,fallback:probeFallback,error:e.message}); }
  }
  console.log(label+'-replay',JSON.stringify({subject:p.subject,recorded:c.unitOwner,fresh,candidates,readings}));
 }
}

test('G-F1 live identity change',()=>{
 const old='bill-A@2026-10-07', next='bill-A@2026-11-07';
 const i=input({ bills:[bill({occurrences:[openOcc('bill-A','2026-10-07',10000),openOcc('bill-A','2026-11-07',10000)]})],
  bindings:[binding({bindingId:'A',revision:2}),binding({bindingId:'B',revision:2}),binding({bindingId:'C',revision:2})],
  cycles:[cycle(old,{closedBy:'nothing_due',closedAsOf:'2026-10-01'}),cycle(next)],
  attempts:[attempt({id:'S',amountCents:5000,effectiveDate:'2026-10-08',source:'scheduled',lifecycle:'scheduled',scheduleId:'SID',bindingRevision:1})],
  allocations:[alloc('AL','S',old,5000)], verdict:verified(at('2026-10-09')),now:at('2026-10-09'),
  events:[ev(0,interp('A',[claim('failed',[loc(5000,'paid')],'2026-10-09',{dateMeaning:'sent'}),claim('credit',[loc(5000,'credit')],'2026-10-09')],1),interp('B',[claim('failed',[loc(7000,'paid')],'2026-10-09',{dateMeaning:'sent'}),claim('credit',[loc(7000,'credit')],'2026-10-09')],1)),
   ev(1,interp('C',[claim('scheduled',[loc(7000,'scheduled')],'2026-10-08',{scheduleId:'SID'})],2))] });
 const ps=decide(i); inspect(i,ps,'identity');
 expect(ps.map(p=>p.subject)).toHaveLength(3);
 const later=ps.find(p=>p.subject.kind==='claim'&&p.subject.eventKey==='0:credit')!;
 expect(later.inputs.context.unitOwner).toEqual({kind:'single',bindingId:'A',revision:2});
 const fresh=resolveEvent({event:{eventIndex:0,interpretations:later.inputs.context.interpretations},state:later.inputs.context.state,calendar:bankingCalendar(i.calendar),email:i.events});
 expect(fresh.kind).toBe('single'); if(fresh.kind==='single')expect(fresh.res.cand.view.bindingId).toBe('B');
});

test('G-F2 live past_due fallback',()=>{
 const a0='bill-A@2026-09-07', a1='bill-A@2026-10-07', b='bill-B@2026-10-07';
 const i=input({bills:[bill({occurrences:[openOcc('bill-A','2026-09-07',10000),openOcc('bill-A','2026-10-07',10000)]}),bill({billId:'bill-B',occurrences:[openOcc('bill-B','2026-10-07',10000)]})],bindings:[binding({bindingId:'A'}),binding({bindingId:'B',billId:'bill-B'})],cycles:[cycle(a0),cycle(a1),cycle(b,{closedBy:'nothing_due',closedAsOf:'2026-09-01',expected:{amountCents:0,basis:'statement',decisionId:null}})],verdict:verified(at('2026-10-01')),now:at('2026-10-01'),
 events:[ev(0,interp('A',[claim('statement',[loc(10000,'due')],'2026-10-01'),claim('past_due',[loc(2000,'past_due')],'2026-10-01')]),interp('B',[claim('scheduled',[loc(10000,'scheduled')],'2026-10-01')])),ev(1,interp('B',[claim('statement',[loc(10000,'due')],'2026-10-01')]))]});
 const ps=decide(i); inspect(i,ps,'pastdue');
 const p=ps.find(p=>p.subject.kind==='claim'&&p.subject.eventKey==='0:past_due')!;
 const r=replay(i.observation.verdict,p.inputs); expect(probeFallback).toBe(true);expect(probeProposal?.owner).toEqual({kind:'none'});expect(r.ruleId).toBe('R6.no_owner');
});


test('G-F2 live delayed primary statement fallback',()=>{
 const a='bill-A@2026-10-07', b='bill-B@2026-10-07', bOld='bill-B@2026-09-07';
 const i=input({bills:[bill({occurrences:[openOcc('bill-A','2026-10-07',10000)]}),bill({billId:'bill-B',occurrences:[openOcc('bill-B','2026-09-07',5000),openOcc('bill-B','2026-10-07',10000)]})],bindings:[binding({bindingId:'A'}),binding({bindingId:'B',billId:'bill-B'})],cycles:[cycle(a),cycle(b),cycle(bOld)],attempts:[attempt({id:'OLD',billId:'bill-B',amountCents:5000,effectiveDate:'2026-09-01'})],allocations:[alloc('ALOLD','OLD',bOld,5000)],verdict:verified(at('2026-10-01')),now:at('2026-10-01'),
 events:[ev(0,interp('B',[claim('received',[loc(10000,'paid')],'2026-10-01',{conf:'SETTLE'})])),
 ev(1,interp('A',[claim('statement',[loc(10000,'due')],'2026-10-01'),claim('received',[loc(3000,'paid')],'2026-10-01')]),interp('B',[claim('scheduled',[loc(7000,'scheduled')],'2026-10-20',{conf:'X'})])),
 ev(2,interp('B',[claim('received',[loc(5000,'paid')],'2026-09-01',{conf:'X'})]))]});
 const ps=decide(i); inspect(i,ps,'statement');
 const p=ps.find(p=>p.subject.kind==='claim'&&p.subject.eventKey==='1:statement')!;
 const r=replay(i.observation.verdict,p.inputs);expect(probeFallback).toBe(true);expect(probeProposal?.owner).toMatchObject({kind:'owner',occurrence:''});expect(r.ruleId).toBe('R7.statement');
});


test('G-F2 live delayed primary returned fallback',()=>{
 const a='bill-A@2026-10-07', b='bill-B@2026-10-07';
 const i=input({bills:[bill({occurrences:[openOcc('bill-A','2026-10-07',10000)]}),bill({billId:'bill-B',occurrences:[openOcc('bill-B','2026-10-07',10000)]})],bindings:[binding({bindingId:'A'}),binding({bindingId:'B',billId:'bill-B'})],cycles:[cycle(a),cycle(b)],attempts:[attempt({id:'AA',amountCents:10000,effectiveDate:'2026-10-01',confirmationNumber:'AA'}),attempt({id:'BB',billId:'bill-B',amountCents:5000,effectiveDate:'2026-10-01',confirmationNumber:'BB'})],allocations:[alloc('ALA','AA',a,10000),alloc('ALB','BB',b,5000)],verdict:verified(at('2026-10-03')),now:at('2026-10-03'),
 events:[ev(0,interp('B',[claim('statement',[loc(0,'due')],'2026-10-01')])),ev(1,interp('A',[claim('returned',[loc(10000,'paid')],'2026-10-02',{conf:'AA'}),claim('failed',[loc(10000,'paid')],'2026-10-03',{conf:'AA'})]),interp('B',[claim('scheduled',[loc(7000,'scheduled')],'2026-10-03')])),ev(2,interp('B',[claim('failed',[loc(5000,'paid')],'2026-10-03',{conf:'BB'})]))]});
 const ps=decide(i); inspect(i,ps,'primary');
 const p=ps.find(p=>p.subject.kind==='claim'&&p.subject.eventKey==='1:returned')!;
 const r=replay(i.observation.verdict,p.inputs);expect(probeFallback).toBe(true);expect(probeProposal?.owner).toMatchObject({kind:'owner',occurrence:''});expect(r.ruleId).toBe('R6.open.alert');
});
