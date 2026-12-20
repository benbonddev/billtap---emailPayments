import * as engine from '../decide';
import { replay, decodeDecisionInputs } from '../replay';
import { canonicalContext } from '../canonical';
import { encode, decodeStored } from '../../records/codec';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, verified, attempt, alloc } from './fixturesA';

const now = at('2026-10-20');
const key = 'bill-A@2026-11-07';
const make = (copy = false) => input({
  bills: [bill({ occurrences: [{key, fingerprint:'f',dueDate:'2026-11-07', owedCents:10000,remainingCents:10000,reconciled:false,uncertain:false,state:'open',deferred:false,cancelling:false,payments:[],blockedBy:null,userPaymentCeilingCents:10000}] })],
  bindings:[binding()], cycles:[cycle(key)], verdict:verified(now),now,
  events:[ev(0,interp('bnd-A1',[
    claim('statement',[loc(10000,'due')],'2026-10-20'),
    claim('scheduled',[loc(10000,'scheduled')],'2026-11-05',{scheduleId:'S-1'})
  ]))], ...(copy ? {copyOf:{rejected:false}}:{})
});
const clone = (x:any) => JSON.parse(JSON.stringify(x));
const summarize = (f:()=>unknown) => {try{return {returned:f()};}catch(e){return {error:(e as Error).message};}};

test('literal decode matrix and direct versions/facts',()=>{
  const i=make(); const p=engine.decide(i)[0]!; const base=clone(p.inputs);
  const cases: Record<string,(v:any)=>void>={
    base:()=>{},v2:v=>v.version=2,missingVersion:v=>delete v.version,
    context14:v=>v.context.selectionState=v.context.state,
    missingOwner:v=>delete v.context.unitOwner,missingClaim:v=>delete v.context.claimKind,
    nullContext:v=>v.context=null, nullClaim:v=>v.context.claimKind=null,
    badClaim:v=>v.context.claimKind='nonsense', nullOwner:v=>v.context.unitOwner=null,
    emptyOwner:v=>v.context.unitOwner={},badOwner:v=>v.context.unitOwner={kind:'nonsense'},
    nullKind:v=>v.context.kind=null,nullObservation:v=>v.context.observation=null,
    nullCalendar:v=>v.context.calendar=null,nullNow:v=>v.context.now=null,
    nullState:v=>v.context.state=null, missingCollection:v=>delete v.context.state.pending,
    nullReported:v=>v.context.state.reportedFailures=null,
    extraState:v=>v.context.state.arbitrary='x',badInterpretation:v=>v.context.interpretations=[{}],
    badOtherEvent:v=>v.context.otherEvents=[{}],stringIndex:v=>v.context.eventIndex='0',
    fractionalIndex:v=>v.context.eventIndex=0.5,negativeIndex:v=>v.context.eventIndex=-1,
    badFacts:v=>v.facts.owner='single',emptyFacts:v=>v.facts={},
    extraFacts:v=>v.facts.extra=1,missingFact:v=>delete v.facts.agrees,
    settlementFacts:v=>v.facts={trigger:'settlement_end',setting:false,checkCovers:false,failureClaim:false,stampOk:false,uncertain:false},
    outerExtra:v=>v.owner={kind:'none'}
  };
  const got:any={};
  for(const [name,change] of Object.entries(cases)){const v=clone(base);change(v);const d=decodeDecisionInputs(v);got[name]={accepted:d!==null,same:d===v,direct:summarize(()=>replay(i.observation.verdict,v))};}
  console.log('DECODER_MATRIX',JSON.stringify(got));
  expect(got.v2.accepted).toBe(false);expect(got.v2.direct.returned).toEqual(got.base.direct.returned);
  expect(got.context14.accepted).toBe(false); expect(got.nullOwner.accepted).toBe(true);
  expect(got.nullOwner.direct.error).toBeDefined(); expect(got.badFacts.accepted).toBe(false);
  expect(got.badFacts.direct.returned).toEqual(got.base.direct.returned);
});

test('same event identical and divergent projections and compact-owner conflict',()=>{
  const same=engine.decide(make(true));const different=engine.decide(make());
  expect(same).toHaveLength(2);expect(different).toHaveLength(2);
  expect(same[0]!.inputs.context.state).toEqual(same[1]!.inputs.context.state);
  expect(different[0]!.inputs.context.state).not.toEqual(different[1]!.inputs.context.state);
  const i=make();const p=different[0]!;const conflict=clone(p.inputs);conflict.context.unitOwner={kind:'single',bindingId:'missing-key',revision:900};
  const spy=jest.spyOn(engine,'decideUnit');const result=replay(i.observation.verdict,conflict);
  const selected:any=spy.mock.calls[0]![0];const full:any=spy.mock.results[0]!.value;spy.mockRestore();
  expect(selected.owner.res.cand.view.bindingId).toBe('bnd-A1');
  expect(result.outcome).toBe(p.outcome);
  console.log('SNAPSHOTS_CONFLICT',JSON.stringify({same:same.map(p=>p.subject),different:different.map(p=>({subject:p.subject,state:p.inputs.context.state})),recorded:conflict.context.unitOwner,selected:selected.owner.res.cand.view.bindingId,fullOwner:full.owner,public:result}));
});

test('generic record stores empty v2 14-key and conflicting outer shapes',()=>{
  const p=engine.decide(make())[0]!;
  const inputs:any[]=[{}, {...clone(p.inputs),version:2},{...clone(p.inputs),context:{...clone(p.inputs.context),selectionState:p.inputs.context.state}}];
  const got=inputs.map((value,n)=>{
    const d:any={id:`d-${n}`,billId:'conflicting-bill',occurrence:null,subject:{kind:'claim',eventKey:'9:received',observationId:'different-observation'},revision:1,ruleId:'conflicting-rule',rulesVersion:'r',current:true,owner:{kind:'none'},candidates:[],outcome:'ignore',result:'ignored',reasons:[],inputs:value,contentDigest:'x',decidedAt:now};
    const stored=decodeStored('Decision',encode('Decision',d));return {inputs:stored.inputs,decoded:decodeDecisionInputs(stored.inputs)!==null,owner:stored.owner,subject:stored.subject};
  });
  expect(got.map(v=>v.decoded)).toEqual([false,false,false]);console.log('GENERIC_RECORD',JSON.stringify(got));
});

test('fallback placeholder controlled role cases',()=>{
  const i=make();const ps=engine.decide(i);const got:any={};
  for(const p of ps){const v=clone(p.inputs);v.context.interpretations.push(interp('bnd-B1',clone(v.context.interpretations[0].claims)));v.context.state.bindings.push(binding({bindingId:'bnd-B1',billId:'bill-B'}));v.context.state.host.push({...clone(v.context.state.host[0]),billId:'bill-B',occurrences:v.context.state.host[0].occurrences.map((o:any)=>({...clone(o),key:o.key.replace('bill-A','bill-B')}))});
    const spy=jest.spyOn(engine,'decideUnit');const result=summarize(()=>replay(i.observation.verdict,v));const selected:any=spy.mock.calls[0]?.[0];const full:any=spy.mock.results[0]?.value;spy.mockRestore();
    got[v.context.claimKind]={result,selected:selected?{eventKey:selected.eventKey,owner:selected.owner}:null,fullOwner:full?.owner};
  }
  console.log('FALLBACK',JSON.stringify(got));
});
