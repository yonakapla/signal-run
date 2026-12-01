"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const dir=path.join(__dirname,"dist");
const context=vm.createContext({});
for(const file of ["option-notes.js","slide-map.js","concepts.js","application.js","engine.js","state.js"])vm.runInContext(fs.readFileSync(path.join(dir,file),"utf8"),context);
const engine=vm.runInContext("SR",context);
const day="2026-12-01",tomorrow=engine.offset(day,1);
const sample=engine.bank(0);
assert.equal(sample.length,129);
assert.equal(new Set(sample.map(q=>q.id)).size,129);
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
const slideMap=vm.runInContext("slideMap",context);
for(const q of sample){
  const link=q.source.split("#")[1];
  if(slideMap[q.id])assert.ok(q.source.endsWith(slideMap[q.id]),q.id);
  if(link)assert.match("#"+link,q.source.split("#")[0].endsWith(".pdf")?/^#page=\d+$/:/^#slide-\d{3}$/,q.id);
}
assert.equal(engine.todayXp(s,tomorrow),75);assert.equal(engine.todayXp(s,engine.offset(day,40)),0);assert.equal(engine.dailyGoal,50);
// Challenges replay the same run for anyone, whatever their own history.
{
  const a=engine.fresh(),b=engine.fresh();b.cards[sample[3].id]={day,due:day,level:2};b.log.push({id:sample[3].id,topic:sample[3].topic,type:sample[3].type,mode:"daily",day,correct:true,spaced:false,xp:10});
  const ra=engine.startChallenge(a,987654321,day),rb=engine.startChallenge(b,987654321,engine.offset(day,3));
  assert.equal(ra.mode,"challenge");assert.equal(ra.questions.length,5);
  assert.deepEqual(rb.questions.map(q=>[q.id,q.prompt,q.options]),ra.questions.map(q=>[q.id,q.prompt,q.options]));
  assert.equal(engine.labels.challenge,"Friend challenge");
  const code=engine.challengeCode({seed:987654321,summary:{score:4,total:5}},"Dana Lee");
  assert.deepEqual(JSON.parse(JSON.stringify(engine.parseChallenge(code))),{seed:987654321,score:4,total:5,from:"Dana Lee"});
  assert.deepEqual(JSON.parse(JSON.stringify(engine.parseChallenge(engine.challengeCode({seed:5,summary:{score:5,total:5}},"")))),{seed:5,score:5,total:5,from:""});
  for(const bad of ["","abc","1-6-5-x","1-2-5-"+"x".repeat(30),"99999999999-1-5-x","1-1-0-x","1-2-5-<b>"])assert.equal(engine.parseChallenge(bad),null,bad);
}
// Exam countdown: reviews never land after the exam, and the last days fill review runs with weak skills.
assert.equal(engine.fresh().examDay,"2026-12-15");
assert.equal(engine.daysToExam(engine.fresh(),day),14);
{
  const c=engine.fresh();c.examDay=engine.offset(day,10);
  const q=sample.find(x=>x.options);c.cards[q.id]={day:engine.offset(day,-20),due:day,level:4};
  engine.start(c,"review",null,day);engine.respond(c,q.answer,day);engine.next(c,day);
  assert.equal(c.cards[q.id].level,5);
  assert.ok(c.cards[q.id].due<=engine.offset(day,5),"review was scheduled after the exam: "+c.cards[q.id].due);
  const after=engine.fresh();after.examDay=engine.offset(day,-1);after.cards[q.id]={day:engine.offset(day,-20),due:day,level:4};
  engine.start(after,"review",null,day);engine.respond(after,q.answer,day);engine.next(after,day);
  assert.equal(after.cards[q.id].due,engine.offset(day,30));
}
{
  const c=engine.fresh();c.examDay=engine.offset(day,2);
  const seen=sample.filter(x=>x.options).slice(0,7);
  seen.forEach((q,i)=>{c.cards[q.id]={day:engine.offset(day,-3),due:i===0?day:engine.offset(day,5),level:i===0?1:1+i%4};});
  const cram=engine.start(c,"review",null,day);
  assert.equal(cram.questions.length,5);
  assert.ok(cram.questions.some(q=>q.id===seen[0].id));
  assert.ok(cram.questions.every(q=>c.cards[q.id]));
  const calm=engine.fresh();calm.examDay=engine.offset(day,9);calm.cards={...c.cards};
  assert.equal(engine.start(calm,"review",null,day).questions.length,1);
}
assert.equal(stateApiProbe(),true);
// Every fixed-choice question explains each wrong option on its own terms.
const optionNotes=vm.runInContext("optionNotes",context);
for(const q of vm.runInContext("concepts",context)){
  for(const option of q.options.filter(o=>o!==q.answer)){
    const note=optionNotes[q.id]?.[option];
    assert.ok(note&&note.length>=40&&note.length<=400,q.id+" lacks a note for: "+option);
  }
}
const byId=new Map(sample.map(q=>[q.id,q]));
assert.equal(byId.get("c-reparam").source,"https://dlvu.github.io/pdfs/lecture07.UnsupervisedRepresentation.unannotated.pdf#page=19");
assert.equal(byId.get("c-lazy-opt").source,"https://dlvu.github.io/backpropagation/#slide-087");
const gapQuestions={
  "c-pool-vs-last":"https://dlvu.github.io/sequences/#slide-056",
  "c-per-token-mlp":"https://dlvu.github.io/sequences/#slide-015",
  "c-model-families":"https://dlvu.github.io/slides/dlvu.lecture07.pdf#page=3",
  "c-flow-vs-ar":"https://dlvu.github.io/slides/dlvu.lecture07.pdf#page=3",
  "c-gan-parts":"https://dlvu.github.io/slides/dlvu.lecture07.pdf#page=43",
  "c-binary-decoder":"https://dlvu.github.io/introduction/#slide-029",
  "c-world-model":"https://dlvu.github.io/slides/dlvu.lecture11.pdf#page=14",
  "c-world-model-parts":"https://dlvu.github.io/slides/dlvu.lecture11.pdf#page=15"};
for(const [id,link] of Object.entries(gapQuestions))assert.equal(byId.get(id)?.source,link,id);
const derivationFollowUps={
  "c-jensen-step-reason":"vae/#slide-027","c-jensen-sampling":"vae/#slide-027",
  "c-kl-route-start":"vae/#slide-034","c-kl-route-gap":"vae/#slide-034",
  "c-diff-joint-factor":"diffusion/#slide-066","c-diff-fixed-q":"diffusion/#slide-066",
  "c-kl-constant":"diffusion/#slide-047","c-kl-self-term":"diffusion/#slide-047",
  "c-conv-back-range":"cnns/#slide-061","c-conv-back-tap":"cnns/#slide-061"};
for(const [id,link] of Object.entries(derivationFollowUps)){
  const q=byId.get(id);
  assert.equal(q?.source,"https://dlvu.github.io/"+link,id);
  assert.equal(q.type,"Application",id);
}
const stateApi=vm.runInContext("SignalRunState",context);
function stateApiProbe(){const old={...engine.fresh()};delete old.examDay;const r=vm.runInContext("SignalRunState",context).restore(old);return r.state.examDay==="2026-12-15";}
const legacyQuestion={...sample[0],source:sample[0].source.split("#")[0]+"#stale"};
const legacy={...engine.fresh(),xp:50,log:[{id:sample[0].id,topic:sample[0].topic,type:sample[0].type,mode:"daily",day,correct:true,spaced:false,xp:10}],cards:{[sample[0].id]:{day,due:tomorrow,level:1}},
  active:{mode:"daily",topic:"",day,questions:[legacyQuestion],results:[],index:0,seed:1,started:1}};
const restored=stateApi.restore(JSON.parse(JSON.stringify(legacy)));
assert.equal(restored.state.xp,50);assert.equal(restored.state.log.length,1);assert.ok(restored.state.cards[sample[0].id]);
assert.equal(restored.state.active,null);assert.equal(restored.droppedActive,true);
assert.equal(stateApi.restore({version:2}),null);
for(const file of ["index.html","app.js","Semester-Game-Playbook.md"]){
  const text=fs.readFileSync(path.join(dir,file),"utf8").replace(/dlvu\.github\.io/g,"").replace("signal-run-dlvu-v1","");
  assert.ok(!/dlvu/i.test(text),file+" still names the course code");
}
const manifest=JSON.parse(fs.readFileSync(path.join(dir,"manifest.webmanifest"),"utf8"));
assert.deepEqual([manifest.name,manifest.short_name,manifest.display,manifest.start_url,manifest.scope,manifest.theme_color,manifest.background_color],
  ["Signal Run","Signal Run","browser","./","./","#11131b","#11131b"]);
const pngSize=file=>{const b=fs.readFileSync(path.join(dir,file));return b.readUInt32BE(16)+"x"+b.readUInt32BE(20);};
for(const icon of manifest.icons)assert.equal(pngSize(icon.src),icon.sizes);
assert.equal(pngSize("apple-touch-icon.png"),"180x180");
const page=fs.readFileSync(path.join(dir,"index.html"),"utf8");
// iOS gives standalone home-screen apps storage separate from Safari, which would hide existing progress.
assert.ok(!page.includes("apple-mobile-web-app-capable"));
assert.ok(page.includes('rel="manifest" href="manifest.webmanifest"')&&page.includes('rel="apple-touch-icon" href="apple-touch-icon.png"'));
// iOS decimal and numeric keypads have no minus key, and some answers are negative.
assert.ok(!/inputmode="(decimal|numeric)"/.test(fs.readFileSync(path.join(dir,"app.js"),"utf8")),"numeric answer field hides the minus key on phones");
console.log("Passed: 129 families across 1,000 seeds, 1,000 exam blueprints, 8 sector runs, scoring, duplicate submission, scheduling, streaks and delayed exam grading.");
