import { decide } from '../decide';
import { replay, decodeDecisionInputs } from '../replay';
const evidence = require('../../../../EVIDENCE.json');
const cases = [
 {name:'identity',key:'0:credit',live:'R4.earlier_sender',replayed:'R4.earlier_sender'},
 {name:'pastdue',key:'0:past_due',live:'R6.open.alert',replayed:'R6.no_owner'},
 {name:'statement',key:'1:statement',live:'R7.statement',replayed:'R7.statement'},
 {name:'primary',key:'1:returned',live:'R6.already_ended',replayed:'R6.open.alert'},
];
for (const c of cases) test('unmodified source '+c.name,()=>{
 const input=evidence.find((e:any)=>e.case===c.name&&e.kind==='live').input;
 const ps=decide(input); const p=ps.find(p=>p.subject.kind==='claim'&&p.subject.eventKey===c.key)!;
 expect(p.ruleId).toBe(c.live);
 const direct=replay(input.observation.verdict,p.inputs);
 expect(direct.ruleId).toBe(c.replayed);
 const decoded=decodeDecisionInputs(JSON.parse(JSON.stringify(p.inputs))); expect(decoded).not.toBeNull();
 expect(replay(input.observation.verdict,decoded!)).toEqual(direct);
 console.log(c.name,JSON.stringify({live:p.ruleId,direct,decoded:true}));
});
