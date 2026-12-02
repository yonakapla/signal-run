"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const dir=path.join(__dirname,"dist");
const context=vm.createContext({});
for(const file of ["difficulty.js","option-notes.js","slide-map.js","concepts.js","application.js","engine.js","state.js"])vm.runInContext(fs.readFileSync(path.join(dir,file),"utf8"),context);
const engine=vm.runInContext("SR",context);
const day="2026-12-01",tomorrow=engine.offset(day,1);
const sample=engine.bank(0);
assert.equal(sample.length,157);
assert.equal(new Set(sample.map(q=>q.id)).size,157);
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
  assert.ok(link,q.id);assert.match("#"+link,q.source.split("#")[0].endsWith(".pdf")?/^#page=\d+$/:/^#slide-\d{3}$/,q.id);
}
assert.equal(engine.todayXp(s,tomorrow),75);assert.equal(engine.todayXp(s,engine.offset(day,40)),0);assert.equal(engine.dailyGoal,50);
// Lecture links name the lecture, for web pages and PDFs alike.
assert.equal(engine.lectureLabel("https://dlvu.github.io/slides/dlvu.lecture11.pdf#page=4"),"Deep reinforcement learning · page 4");
assert.equal(engine.lectureLabel("https://dlvu.github.io/graphs/#slide-012"),"Graph networks · slide 12");
assert.equal(engine.lectureLabel("https://dlvu.github.io/vae/"),"Latent variables");
for(const q of sample)assert.ok(!engine.lectureLabel(q.source).startsWith("Lecture"),q.id+" has no lecture title: "+q.source);
// Daily and challenge runs climb: basics, warm-up, step up, one deep question, then a calculation boss.
for(let n=0;n<60;n++){
  const d=engine.offset(day,n),run=engine.start(engine.fresh(),"daily",null,d);
  const levels=run.questions.map(q=>q.difficulty);
  assert.equal(levels.slice(0,4).join(),"0,1,2,3",d+" "+levels);
  assert.ok(levels[4]>=2&&run.questions[4].type==="Application",d);
  assert.equal(new Set(run.questions.map(q=>q.id)).size,5);
}
assert.equal(engine.startChallenge(engine.fresh(),77,day,2).questions.map(q=>q.difficulty).slice(0,4).join(),"1,2,2,3");
assert.ok(sample.every(q=>[0,1,2,3].includes(q.difficulty)));
// Answer time: fast recall earns a bonus, right-but-slow answers do not level up, and every answer keeps its time.
{
  const recall=sample.find(q=>q.type==="Recall"),t=engine.fresh();
  engine.start(t,"practice",null,day,3);t.active.questions[0]={...recall,options:recall.options};
  const fast=engine.respond(t,recall.answer,day,6000);
  assert.equal(fast.ms,6000);assert.equal(fast.xp,10+engine.speedBonus);assert.equal(fast.quick,true);
  const late=engine.fresh();late.cards[recall.id]={day:engine.offset(day,-5),due:day,level:2};
  engine.start(late,"review",null,day);late.active.questions[0]={...recall};
  const slow=engine.respond(late,recall.answer,day,engine.slowAfter.Recall+1);
  assert.equal(slow.correct,true);assert.equal(slow.slow,true);assert.equal(late.cards[recall.id].level,2);
  const steady=engine.fresh();steady.cards[recall.id]={day:engine.offset(day,-5),due:day,level:2};
  engine.start(steady,"review",null,day);steady.active.questions[0]={...recall};
  engine.respond(steady,recall.answer,day,9000);assert.equal(steady.cards[recall.id].level,3);
}
// Challenges replay the same run for anyone, whatever their own history.
{
  const a=engine.fresh(),b=engine.fresh();b.cards[sample[3].id]={day,due:day,level:2};b.log.push({id:sample[3].id,topic:sample[3].topic,type:sample[3].type,mode:"daily",day,correct:true,spaced:false,xp:10});
  const ra=engine.startChallenge(a,987654321,day),rb=engine.startChallenge(b,987654321,engine.offset(day,3));
  assert.equal(ra.mode,"challenge");assert.equal(ra.questions.length,5);
  assert.deepEqual(rb.questions.map(q=>[q.id,q.prompt,q.options]),ra.questions.map(q=>[q.id,q.prompt,q.options]));
  assert.equal(engine.labels.challenge,"Friend challenge");
  const timed={deckVersion:2,seed:987654321,summary:{score:4,total:5},results:[4100,12000,800,61234,null].map((ms,i)=>({ms,correct:i!==2}))};
  const code=engine.challengeCode(timed,"Dana Lee");
  assert.equal(JSON.stringify(engine.parseChallenge(code)),JSON.stringify({seed:987654321,score:4,total:5,from:"Dana Lee",times:[4100,12000,800,61200,null],deckVersion:2,bits:"11011"}));
  assert.equal(JSON.stringify(engine.parseChallenge(engine.challengeCode({seed:5,summary:{score:5,total:5},results:[]},""))),JSON.stringify({seed:5,score:5,total:5,from:"",times:[]}));
  assert.equal(JSON.stringify(engine.parseChallenge("217807596-4-5-Dana")),JSON.stringify({seed:217807596,score:4,total:5,from:"Dana",times:[]}));
  for(const bad of ["","abc","1-6-5-x","1-2-5-"+"x".repeat(30),"99999999999-1-5-x","1-1-0-x","1-2-5-<b>"])assert.equal(engine.parseChallenge(bad),null,bad);
}
// Exam countdown: reviews never land after the exam, and the last days fill review runs with weak skills.
assert.equal(engine.startChallenge(engine.fresh(),77,day,1).questions.map(q=>q.id).join(","),"c-time-input,c-detach-branch,app-graph-aggregate,c-world-model,c-jensen-sampling");
for(const left of [0,1]){
 const near=engine.fresh(),q=sample[0];near.examDay=engine.offset(day,left);
 near.cards[q.id]={day:engine.offset(day,-4),due:day,level:2};
 engine.start(near,"review",null,day);engine.respond(near,q.answer,day);
 assert.equal(near.cards[q.id].due,near.examDay);
}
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
{
  const legacy=engine.fresh(),run=engine.start(legacy,"practice",null,day,42);
  const currentSource=run.questions[0].source;
  run.questions[0].source=currentSource.split("#")[0]+"#stale";
  engine.respond(legacy,run.questions[0].answer,day,1250);
  run.elapsedMs=1250;
  const restored=stateApi.restore(JSON.parse(JSON.stringify(legacy)));
  assert.equal(restored.droppedActive,false);
  assert.equal(restored.state.active.questions[0].source,currentSource);
  assert.deepEqual(restored.state.active.questions[0].options,JSON.parse(JSON.stringify(run.questions[0].options)));
  assert.equal(restored.state.active.elapsedMs,1250);
  assert.equal(restored.state.active.results[0].value,run.results[0].value);
  assert.equal(restored.state.xp,legacy.xp);
  assert.equal(restored.state.log.length,1);

  // A retired skill stays in history, but cannot appear in the review count or next review date.
  const retired="retired-test-question";
  const originalId=run.questions[0].id;
  run.questions[0].id=retired;
  legacy.log[0].id=retired;
  legacy.cards[retired]=legacy.cards[originalId];
  delete legacy.cards[originalId];
  const recovered=stateApi.restore(JSON.parse(JSON.stringify(legacy)));
  assert.equal(recovered.state.active,null);
  assert.equal(recovered.droppedActive,true);
  assert.equal(recovered.state.xp,legacy.xp);
  assert.equal(recovered.state.log[0].id,retired);
  assert.equal(recovered.state.cards[retired].due,tomorrow);
  assert.equal(engine.reviewIds(recovered.state,tomorrow).length,0);
  assert.equal(engine.nextReviewDay(recovered.state,day),undefined);
  assert.equal(engine.start(recovered.state,"review",null,tomorrow),null);
}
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
{
  const daily=d=>({mode:"daily",day:d});
  const at=runs=>engine.layerProgress({...engine.fresh(),runs});
  assert.equal(engine.models.flatMap(m=>m.layers).length,13);
  let p=at([]);
  assert.equal(p.earned,0);assert.equal(p.latest,null);assert.equal(p.current.name,"Linear model");assert.equal(p.current.filled,0);
  p=at([daily(day),daily(day),{mode:"sector",day:tomorrow},{mode:"challenge",day:tomorrow}]);
  assert.equal(p.earned,1);assert.equal(p.latest.name,"Linear map");
  p=at([daily(day),daily(tomorrow),daily(engine.offset(day,2))]);
  assert.equal(p.built.join(),"Linear model");assert.equal(p.current.name,"MLP");assert.equal(p.current.filled,1);
  p=at(Array.from({length:20},(_,i)=>daily(engine.offset(day,i))));
  assert.equal(p.earned,13);assert.equal(p.current,null);assert.equal(p.built.length,4);assert.equal(p.latest.name,"Positional encoding");
}
{
  const app=fs.readFileSync(path.join(dir,"app.js"),"utf8");
  assert.ok(app.includes("Model shelf")&&app.includes("New layer")&&app.includes("layerProgress("));
}
{
  const daily=d=>({mode:"daily",day:d});
  const awardAfter=runs=>engine.layerAward({...engine.fresh(),runs});
  assert.equal(awardAfter([daily(day),{mode:"sector",day:tomorrow}]),null);
  let award=awardAfter([daily(day)]);
  assert.equal(award.layer.name,"Linear map");assert.equal(award.current.name,"Linear model");assert.equal(award.current.filled,1);
  assert.equal(awardAfter([daily(day),daily(day)]).layer,null);
  award=awardAfter(Array.from({length:14},(_,i)=>daily(engine.offset(day,i))));
  assert.equal(award.layer,null);assert.equal(award.current,null);
}
// Challenge links already sent must keep dealing the same five questions after the bank grows.
const goldenDecks={
  77:"c-time-input,c-detach-branch,c-uniform-attention,c-ranking-vs-loss,c-conv-back-tap",
  4242:"c-terminal-bootstrap,c-relative-offset,c-subject-split,c-posterior-collapse,app-conv-back-value",
  987654321:"c-qvalue,c-eps-ties,c-sparse-credit,c-shared-noise,app-vector-rule"
};
const deckIds=(sr,seed,version)=>sr.startChallenge(sr.fresh(),Number(seed),day,version).questions.map(q=>q.id).join(",");
for(const [seed,ids] of Object.entries(goldenDecks))assert.equal(deckIds(engine,seed,2),ids);
{
  const patched=vm.createContext({});
  for(const file of ["difficulty.js","option-notes.js","slide-map.js","concepts.js","application.js","engine.js","state.js"])vm.runInContext(fs.readFileSync(path.join(dir,file),"utf8"),patched);
  const sr=vm.runInContext("SR",patched),restoreState=vm.runInContext("SignalRunState",patched),levels=vm.runInContext("difficulty",patched);
  // Basics arrive as new questions, so the fixture adds copies under new ids rather than relabelling existing ones.
  const concepts=vm.runInContext("concepts",patched);
  const recallIn=(topic,n)=>concepts.filter(q=>q.topic===topic&&q.type==="Recall").slice(0,n);
  [...recallIn("core",4),...recallIn("conv",1),...recallIn("seq",1)].forEach((q,i)=>{
    const id="c-basics-fixture-"+i;
    concepts.push({...q,id});levels[id]=0;
  });
  assert.equal(sr.bank(0).filter(q=>q.difficulty===0&&q.id.startsWith("c-basics-fixture")).length,6);
  for(const [seed,ids] of Object.entries(goldenDecks))assert.equal(deckIds(sr,seed,2),ids);
  const climbed=sr.startChallenge(sr.fresh(),77,day).questions;
  assert.equal(climbed.slice(0,4).map(q=>q.difficulty).join(),"0,1,2,3");assert.equal(climbed[4].type,"Application");
  const allRight=Array.from({length:5},()=>({correct:true,ms:1000}));
  assert.equal(sr.parseChallenge(sr.challengeCode({deckVersion:3,seed:5,summary:{score:5,total:5},results:allRight},"")).deckVersion,3);
  assert.equal(sr.start(sr.fresh(),"sector","conv",day,1).questions[0].difficulty,0);
  const mixed=sr.start(sr.fresh(),"practice",null,day,2).questions;
  assert.equal(mixed[0].difficulty,0);assert.equal(mixed.length,5);
  const basicsRun=sr.start(sr.fresh(),"basics",null,day,3).questions;
  assert.equal(basicsRun.length,5);assert.ok(basicsRun.every(q=>q.difficulty===0));
  assert.equal(sr.labels.basics,"Basics run");
  for(let seed=0;seed<50;seed++)assert.ok(sr.start(sr.fresh(),"exam",null,day,seed).questions.every(q=>q.difficulty!==0));
  const saved={...sr.fresh(),runs:[{mode:"basics",day,score:5,total:5}]};
  assert.ok(restoreState.restore(JSON.parse(JSON.stringify(saved))));
}
{
  const app=fs.readFileSync(path.join(dir,"app.js"),"utf8");
  assert.ok(app.includes('modeButton("basics"')&&app.includes('0:"Basics"'));
}
{
  const basics=sample.filter(q=>q.difficulty===0),notes=vm.runInContext("optionNotes",context);
  assert.ok(basics.length>=28);
  assert.ok(basics.filter(q=>q.topic==="core").length>=7);
  for(const topic of Object.keys(engine.regions))assert.ok(basics.filter(q=>q.topic===topic).length>=3,topic);
  for(const q of basics){
    assert.equal(q.type,"Recall");
    for(const option of q.options.filter(o=>o!==q.answer))assert.ok(notes[q.id]?.[option],q.id+" lacks a note for "+option);
  }
}
// Every file the page loads carries the build revision, so a deploy never mixes cached old files with new ones.
{
  const page=fs.readFileSync(path.join(dir,"index.html"),"utf8"),revision=/buildRevision="([^"]+)"/.exec(fs.readFileSync(path.join(dir,"app.js"),"utf8"))[1];
  const loaded=[...page.matchAll(/(?:<script src|rel="stylesheet" href)="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(loaded.length,10);
  for(const file of loaded)assert.match(file,new RegExp("^[a-z-]+\\.(js|css)\\?v="+revision.replaceAll(".","\\.")+"$"),file);
}
console.log("Passed: 157 families across 1,000 seeds, 1,000 exam blueprints, 8 sector runs, scoring, duplicate submission, scheduling, streaks and delayed exam grading.");
