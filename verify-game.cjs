"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const dir=path.join(__dirname,"dist");
const context=vm.createContext({});
for(const file of ["concepts.js","application.js","engine.js"])vm.runInContext(fs.readFileSync(path.join(dir,file),"utf8"),context);
const engine=vm.runInContext("SR",context);
const day="2026-12-01",tomorrow=engine.offset(day,1);
const sample=engine.bank(0);
assert.equal(sample.length,111);
assert.equal(new Set(sample.map(q=>q.id)).size,111);
for(let seed=0;seed<1000;seed++){
  const bank=engine.bank(seed);
  for(const q of bank){
    assert.ok(q.explanation&&q.prompt&&q.source.startsWith("https://dlvu.github.io/"));
    const options=q.options||context.examNumericOptions(q);
    assert.equal(new Set(options).size,4);
    assert.ok(options.includes(q.answer));
    if(!q.options)assert.equal(new Set(options.map(Number)).size,4);
  }
  const state=engine.fresh(),run=engine.start(state,"exam",null,day,seed);
  assert.equal(new Set(run.questions.map(q=>q.id)).size,40);
  assert.equal(run.questions.filter(q=>q.type==="Recall").length,13);
  assert.equal(run.questions.filter(q=>q.type==="Combination").length,14);
  assert.equal(run.questions.filter(q=>q.type==="Application").length,13);
  assert.ok(run.questions.every(q=>q.options.length===4));
}
for(const t of Object.keys(engine.regions)){
  const s=engine.fresh(),r=engine.start(s,"sector",t,day,9);
  assert.equal(r.questions.length,5);assert.equal(r.questions[4].type,"Application");
  assert.ok(r.questions.every(q=>q.topic===t));
}
function complete(s,d,correct=true){
  let summary;
  while(s.active){
    const r=s.active,q=r.questions[r.index];engine.respond(s,correct?q.answer:"unanswered",d);
    const count=r.results.length;engine.respond(s,q.answer,d);assert.equal(count,r.results.length);
    summary=engine.next(s,d);
  }
  return summary;
}
const s=engine.fresh(),daily=engine.start(s,"daily",null,day,9);
assert.equal(engine.start(s,"exam",null,day),daily);
assert.equal(engine.start(engine.fresh(),"daily",null,day,2).questions[0].prompt,daily.questions[0].prompt);
const first=complete(s,day);
assert.equal(first.summary.score,5);assert.equal(s.xp,50);
assert.equal(engine.reviewIds(s,day).length,0);
assert.equal(engine.reviewIds(s,tomorrow).length,5);
engine.start(s,"review",null,tomorrow);complete(s,tomorrow);
assert.equal(s.xp,125);assert.ok(daily.questions.every(q=>engine.mastered(s,q.id)));
assert.equal(engine.streak(s,tomorrow),2);
const due=engine.offset(tomorrow,3);engine.start(s,"review",null,due);complete(s,due,false);
assert.equal(engine.reviewIds(s,due).length,5);
engine.start(s,"review",null,due);complete(s,due);
assert.equal(engine.reviewIds(s,due).length,0);
const e=engine.fresh(),exam=engine.start(e,"exam",null,day,42);
for(let i=0;i<39;i++){engine.respond(e,exam.questions[i].answer,day);engine.next(e,day);assert.equal(e.xp,0);assert.equal(e.log.length,0);}
engine.respond(e,exam.questions[39].answer,day);
const score=engine.next(e,day);assert.equal(score.summary.score,40);assert.equal(e.xp,400);assert.equal(e.log.length,40);
assert.ok(Number.isNaN(engine.numeric("")));assert.equal(engine.numeric("−0,25"),-.25);
console.log("Passed: 111 families across 1,000 seeds, 1,000 exam blueprints, 8 sector runs, scoring, duplicate submission, scheduling, streaks and delayed exam grading.");
