"use strict";
(() => {
  const {icon,sprite}=Art, {regions,labels,dateKey,offset}=SR;
  const root=document.querySelector("#app"),storageKey="signal-run-dlvu-v1";
  const nav=[["home","home","Flight deck"],["sectors","map","Sector map"],["collection","vault","Collection"],["log","chart","Flight log"]];
  const relics={core:"Survey dish",grad:"Gradient crystal",conv:"Kernel chip",seq:"Echo antenna",latent:"Latent pearl",graph:"Node lattice",rl:"Policy rocket",diff:"Nebula ring"};
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const attr=esc;
  const all=SR.bank(0);
  const day=()=>dateKey();
  let s=SR.fresh(),storageProblem=false,saveReadBlocked=false;
  let screen="home",selection=null,finished=null,inspection=null,toastTimer,clockStart=null;
  const buildRevision="2026-12-02.1";
  const debugKey="signal-run-debug-v1",debugLimit=100;
  let debugEvents=[];
  try{
    const previous=JSON.parse(sessionStorage.getItem(debugKey)||"[]");
    if(Array.isArray(previous))debugEvents=previous.slice(-debugLimit);
  }catch{/* Diagnostics still work in memory when session storage is unavailable. */}

  function runPhase(){
    if(screen!=="run"||!s.active)return "inactive";
    return s.active.results[s.active.index]?"answered":"answering";
  }
  function trace(event,{source,reason,elapsedMs,run=s.active}={}){
    debugEvents.push({time:new Date().toISOString(),buildRevision,event,screen,phase:runPhase(),source,reason,elapsedMs,
      saveVersion:s.version,mode:run?.mode,questionId:run?.questions[run.index]?.id,seed:run?.seed,deckVersion:run?.deckVersion});
    if(debugEvents.length>debugLimit)debugEvents.shift();
    try{sessionStorage.setItem(debugKey,JSON.stringify(debugEvents));}catch{/* Keep the in-memory copy. */}
  }
  function decodeSave(raw,source){
    let data;
    try{data=JSON.parse(raw);}catch{
      trace("state_restore_failed",{source,reason:"invalid_json"});
      return null;
    }
    const restored=SignalRunState.restore(data);
    if(!restored)trace("state_restore_failed",{source,reason:"invalid_save"});
    return restored;
  }
  function readSave(){
    let raw;
    try{raw=localStorage.getItem(storageKey);}catch{
      saveReadBlocked=true;
      trace("state_restore_failed",{source:"browser",reason:"storage_read_failed"});
      return null;
    }
    if(raw===null)return null;
    const restored=decodeSave(raw,"browser");
    saveReadBlocked=!restored;
    return restored;
  }
  function save(){
    if(saveReadBlocked)return false;
    try{
      localStorage.setItem(storageKey,JSON.stringify(s));
      storageProblem=false;
      return true;
    }catch(error){
      storageProblem=true;
      trace("state_save_failed",{reason:error?.name==="QuotaExceededError"?"quota_exceeded":"storage_write_failed"});
      return false;
    }
  }
  function announceRecovery(restored,source){
    if(!restored.droppedActive)return;
    trace("state_restore_recovered",{source,reason:"incompatible_active_run"});
    toast("An unfinished flight could not be resumed. Your recorded progress was kept.");
  }
  function storageNotice(){
    if(saveReadBlocked)return '<div class="notice"><p>The existing save could not be read. Import a backup from Flight log, or start fresh to save this session instead.</p>'+button("startfresh","Start fresh","smallbtn")+'</div>';
    if(storageProblem)return '<p class="notice">Browser saving failed. Export a backup from Flight log to keep your progress.</p>';
    return "";
  }
  function toast(msg){const t=document.querySelector("#toast");t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.textContent="";},2700);}
  function tone(ok){
    if(!s.sound)return;
    try{const ctx=tone.ctx||(tone.ctx=new(window.AudioContext||window.webkitAudioContext)());ctx.resume();[0,1].forEach((_,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.085;o.type="sine";o.frequency.value=(ok?[523,784]:[349,293])[i];g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.12);});}catch{}
  }
  function goalRing(){
    const xp=SR.todayXp(s,day()),share=Math.min(1,xp/SR.dailyGoal),length=2*Math.PI*8;
    return '<span class="chip goal'+(share>=1?' met':'')+'" title="Daily goal: '+SR.dailyGoal+' XP"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" class="track"/><circle cx="10" cy="10" r="8" class="fill" stroke-dasharray="'+(share*length).toFixed(1)+' '+length.toFixed(1)+'"/></svg>'+Math.min(xp,SR.dailyGoal)+'/'+SR.dailyGoal+'</span>';
  }
  function examChip(){const left=SR.daysToExam(s,day());return left<0?"":statBadge("flag",left===0?"Exam today":left+"d to exam");}
  function whyNot(q,value){const note=(globalThis.optionNotes||{})[q.id]?.[value];return note?'<p class="whynot"><b>Why not that option</b> · '+esc(note)+'</p>':'';}
  const statBadge=(ic,v)=>'<span class="chip">'+icon(ic,17)+esc(v)+'</span>';
  const meter=(v,cap)=>'<div class="meter"><i style="width:'+Math.min(100,Math.max(0,100*v/cap))+'%"></i></div>';
  const button=(act,txt,cls="secondary",ic="")=>'<button class="'+cls+'" data-act="'+act+'">'+(ic?icon(ic,17):"")+txt+'</button>';
  function masteredCount(topic){return all.filter(q=>(!topic||q.topic===topic)&&SR.mastered(s,q.id)).length;}
  function relicTypes(t){return new Set(s.log.filter(e=>e.topic===t&&e.correct).map(e=>e.type));}
  function rank(){return ["Cadet","Scout","Navigator","Pathfinder","Specialist","Commander"][Math.min(5,Math.floor(s.xp/150))];}
  function shell(content){
    const activeNav=nav.find(n=>n[0]===screen)?.[2]||({run:"In flight",summary:"Debrief",sector:"Sector map",review:"Review queue",lab:"Signal lab"}[screen])||"Flight deck";
    root.innerHTML='<div class="shell"><aside><button class="brand" data-act="home" aria-label="Signal Run home"><span class="brandmark">'+icon("wave",29)+'</span><span><strong>Signal Run</strong><small>Learning arcade</small></span></button><nav class="nav" aria-label="Main">'+nav.map(([key,ic,n])=>'<button data-act="'+key+'" class="'+(screen===key||screen==="sector"&&key==="sectors"?"on":"")+'" '+(activeNav===n?'aria-current="page"':'')+'>'+icon(ic)+n+'</button>').join("")+'</nav><div class="asidefoot"><div class="rankbox"><div class="rankhead">'+icon("star",18)+'Level '+(1+Math.floor(s.xp/150))+' · '+rank()+'</div>'+meter(s.xp%150,150)+'<small>'+(s.xp%150)+' / 150 XP</small></div>'+button("sound","Sound "+(s.sound?"on":"off"),"quiet",s.sound?"sound":"mute")+'</div></aside><div class="mainwrap"><header class="topbar"><div class="crumb"><b>Deep Learning</b><span>/</span>'+esc(activeNav)+'</div><div class="status">'+goalRing()+examChip()+statBadge("fire",SR.streak(s)+"d streak")+statBadge("bolt",s.xp+" XP")+'</div></header><main id="main" tabindex="-1">'+storageNotice()+content+'</main></div></div>';
  }
  const pageIntro=(title,desc)=>'<div class="pageintro"><h1>'+title+'</h1><p class="sub">'+desc+'</p></div>';
  function sectorTile(t){const [name,subject,art,c]=regions[t],total=all.filter(q=>q.topic===t).length,count=masteredCount(t);return '<button class="sector" data-sector="'+t+'" style="--accent:'+c+'">'+sprite(art,c)+'<strong>'+name+'</strong><small>'+subject+'</small><div class="sectormeta">'+meter(count,total)+'<span>'+count+'/'+total+'</span></div></button>';}
  function modeButton(mode,ic,color,title,desc){return '<button class="mode" data-start="'+mode+'" style="--accent:'+color+'"><span class="tinticon">'+icon(ic,23)+'</span><span><strong>'+title+'</strong><small>'+desc+'</small></span><span class="chev" aria-hidden="true">›</span></button>';}
  function quests(){const events=s.log.filter(e=>e.day===day()),complete=s.runs.some(r=>r.day===day()&&r.mode==="daily"),sectorSet=new Set(events.map(e=>e.topic)),appSet=new Set(events.filter(e=>e.correct&&e.type==="Application").map(e=>e.id));return [
    ["flag","Finish the daily expedition",Number(complete),1],
    ["map","Visit three sectors",sectorSet.size,3],
    ["target","Solve two applications",appSet.size,2]
  ].map(([ic,title,v,n])=>'<div class="quest '+(v>=n?"done":"")+'"><span class="questico">'+icon(v>=n?"check":ic,17)+'</span><div class="qdetail"><strong>'+title+'</strong>'+meter(v,n)+'</div><span class="qscore">'+Math.min(v,n)+'/'+n+'</span></div>').join("");}
  function dailyDone(){return s.runs.some(r=>r.mode==="daily"&&r.day===day());}
  function home(){
    const due=SR.reviewIds(s,day()).length,r=s.active,done=dailyDone(),heroTitle=r?"Back in orbit.":done?"Signal received.":"Chase the signal.";
    const desc=r?(labels[r.mode]+" · Question "+(r.index+1)+" of "+r.questions.length+". "+(saveReadBlocked||storageProblem?"Export a backup from Flight log.":"Your flight is saved.")):done?"Today’s route is complete. Launch a mixed expedition for a new set of challenges.":"Five questions across the course. Finish with a calculation or derivation.";
    return '<div class="titleline"><h1>Flight deck</h1><span class="micro muted">'+new Date().toLocaleDateString("en-GB",{weekday:"short",day:"2-digit",month:"short"})+'</span></div><section class="hero"><div><div class="eyebrow">'+icon("wave",19)+(r?"Active transmission":"Daily expedition")+'</div><h2>'+heroTitle+'</h2><p>'+desc+'</p><div class="herobtns">'+(r?button("resume","Resume flight","primary","play"):'<button class="primary" data-start="'+(done?"practice":"daily")+'">'+icon("play",17)+(done?"Play mixed run":"Launch expedition")+'</button>')+'<span class="herometa">'+(r?r.questions.length+" questions":"5 questions")+'</span></div></div><span class="heroimgcredit">Orbital relay</span></section>'+
    '<div class="columns"><section><div class="rowhead"><h2>Training modes</h2></div><div class="mode-list">'+modeButton("basics","star","var(--mint)","Basics","Five broad questions · a quick confident start")+modeButton("practice","grid","var(--lav)","Mixed expedition","A fresh route through five exam skills")+modeButton("lab","wave","var(--peach)","Signal lab","Tune a Gaussian by hand · 3 puzzles")+modeButton("review","review","var(--mint)","Review flight",SR.cramming(s,day())?"Exam soon · drill your weakest skills":due?due+" skills ready to revisit":"Spaced practice for skills you have flown")+modeButton("challenge","target","var(--lav)","Challenge a friend","Fly five questions, then send the same run to beat")+modeButton("exam","flag","var(--peach)","Exam simulation","40 questions · feedback at the finish")+'</div></section><section><div class="rowhead"><h2>Daily quests</h2></div><div class="questcard">'+quests()+'</div></section></div><section class="sector-section"><div class="rowhead"><h2>Explore sectors</h2>'+button("sectors","View all 8","textbtn")+'</div><div class="sectors">'+["grad","conv","seq","diff"].map(sectorTile).join("")+'</div></section>';
  }
  function sectors(){return pageIntro("Sector map","Choose a lecture topic for a five-question run. Progress bars count skills recalled correctly again on a later scheduled day.")+'<div class="sectors">'+Object.keys(regions).map(sectorTile).join("")+'</div>';}
  function sector(t){const [name,subject,art,c]=regions[t],qs=all.filter(q=>q.topic===t);return '<div class="runarea">'+button("sectors","All sectors","textbtn")+'<div class="panel" style="margin-top:12px"><div class="qtag" style="--accent:'+c+'">'+sprite(art,c)+subject+'</div><h1>'+name+'</h1><p class="sub">'+qs.length+' question families · '+masteredCount(t)+' mastered</p><div class="configuration"><button class="primary" data-start="sector" data-topic="'+t+'">'+icon("play",16)+'Launch sector run</button></div></div><div class="panel"><h2>Skills in this sector</h2>'+[...new Set(qs.map(q=>q.skill))].map(esc).join(' · ')+'</div></div>';}
  function lectureLink(layer){const url="https://dlvu.github.io/"+layer.lecture+"/";return '<a href="'+attr(url)+'" target="_blank" rel="noopener">'+esc(SR.lectureLabel(url))+'</a>';}
  function blueprint(current){
    if(!current)return '<p class="muted">All models built.</p>';
    const left=current.layers.length-current.filled;
    return '<div class="blueprint"><div class="spread"><strong>'+esc(current.name)+'</strong><span class="counter">'+current.filled+' / '+current.layers.length+' · '+(left===1?"built tomorrow":left+" more days")+'</span></div><div class="slots" role="img" aria-label="'+current.filled+' of '+current.layers.length+' layers">'+current.layers.map((_,i)=>'<i class="slot'+(i<current.filled?" on":"")+'"></i>').join("")+'</div></div>';
  }
  function modelShelf(){
    const p=SR.layerProgress(s),owned=p.current?p.current.layers.slice(0,p.current.filled):[];
    return '<section class="panel shelf"><h2>Model shelf</h2><p class="muted">Each finished daily expedition adds one layer. '+p.earned+' / '+p.total+' layers.</p>'+(p.built.length?'<div class="built">'+p.built.map(n=>'<span class="chip">'+icon("star",15)+esc(n)+'</span>').join("")+'</div>':'')+blueprint(p.current)+(owned.length?'<ul class="layers">'+owned.map(l=>'<li>'+esc(l.name)+' · '+lectureLink(l)+'</li>').join("")+'</ul>':'')+'</section>';
  }
  function layerLine(r){
    const award=r.layerAward;
    if(!award)return "";
    return '<div class="newlayer">'+(award.layer?'<p class="medal">'+icon("star",18)+' New layer · '+esc(award.layer.name)+' · '+lectureLink(award.layer)+'</p>':'')+blueprint(award.current)+'</div>';
  }
  function collection(){return pageIntro("Artifact collection","Earn each sector’s artifact by answering one recall, one combination, and one application question correctly there.")+modelShelf()+'<div class="board">'+Object.entries(regions).map(([t,[name,,art,c]])=>{const types=relicTypes(t);return '<article class="archivecard '+(types.size<3?"locked":"")+'">'+sprite(art,c)+'<div><div class="micro" style="color:'+c+'">'+name+'</div><h3>'+relics[t]+'</h3><small>'+(types.size===3?"Collected":(["Recall","Combination","Application"].filter(v=>!types.has(v)).join(" + ")+" remaining"))+'</small></div></article>';}).join("")+'</div><div class="panel" style="margin-top:15px"><div class="spread"><div><h2>Signal tuner patch</h2><p class="muted">'+(s.lab.cleared.length===3?'Collected · all three Gaussian puzzles solved':s.lab.cleared.length+' / 3 Gaussian puzzles solved')+'</p></div>'+button('lab','Open signal lab','smallbtn')+'</div></div>';}
  const metric=(v,label)=>'<div class="metric"><b>'+v+'</b><small>'+label+'</small></div>';
  function log(){
    const days=Array.from({length:7},(_,i)=>offset(day(),i-6)),thisWeek=s.log.filter(e=>e.day>=days[0]), spaced=thisWeek.filter(e=>e.spaced), due=SR.reviewIds(s,day()).length,mostRecent=s.runs.slice(-8).reverse();
    return pageIntro("Flight log","Track your practice across the semester and carry your progress between browsers.")+'<div class="metrics">'+metric(new Set(thisWeek.map(e=>e.day)).size+" / 7","Practice days this week")+metric(spaced.length?Math.round(spaced.filter(e=>e.correct).length/spaced.length*100)+"%":"—","Due-review accuracy this week")+metric(masteredCount(),"Skills mastered")+'</div><section class="panel"><div class="spread"><h2>Last seven days</h2><span class="counter">'+due+' due for review</span></div><div class="week">'+days.map(d=>'<div class="day '+(s.log.some(e=>e.day===d)?"active ":"")+(d===day()?"today":"")+'" title="'+d+'">'+new Date(d+'T12:00:00').toLocaleDateString("en-GB",{weekday:"short"})+'</div>').join("")+'</div><p class="muted">'+(spaced.length?spaced.filter(e=>e.correct).length+" correct from "+spaced.length+" scheduled attempts.":"Your first delayed review will appear here after you return on a scheduled day.")+'</p></section><section class="panel"><h2>Recent flights</h2>'+(mostRecent.length?'<div class="tablewrap"><table><thead><tr><th>Date</th><th>Mode</th><th>Score</th><th>XP</th></tr></thead><tbody>'+mostRecent.map(r=>'<tr><td>'+esc(r.day)+'</td><td>'+labels[r.mode]+'</td><td>'+r.score+' / '+r.total+'</td><td>'+r.xp+'</td></tr>').join("")+'</tbody></table></div>'+(s.lastDebrief?button('last','Reopen latest debrief','textbtn'):''):'<p class="muted">Finish your first flight to record a score.</p>')+'</section><section class="panel"><h2>Semester toolkit</h2><label class="examdate">Exam date <input type="date" data-exam value="'+attr(s.examDay)+'"></label><p class="muted">Reviews are scheduled to come back before this date. Progress saves in this browser. Export a backup to move it to another device. The CSV records each attempt for your semester review.</p><div class="configuration">'+button("backup","Export backup","smallbtn","download")+button("restore","Import backup","smallbtn")+button("csv","Download attempts CSV","smallbtn")+button("guide","Course design playbook","smallbtn","book")+button("debug","Export debug log","smallbtn","download")+button("sound","Sound "+(s.sound?"on":"off"),"smallbtn",s.sound?"sound":"mute")+'</div></section>';
  }
  const targets=[
    {mu:4,sd:2,g:.75,n:0,lock:"n",name:"Catch the carrier",task:"Move the pulse until its center reaches the target. Noise is off."},
    {mu:2,sd:1,g:1,n:1.5,lock:"g",name:"Widen the signal",task:"Hold the center steady. Add independent noise until the curve has the target width."},
    {mu:4,sd:2,g:.25,n:1,lock:"",name:"Recover the beacon",task:"Tune both controls to match the target center and width."}
  ];
  function normalizeLab(state){
    if(!state.lab||!Number.isInteger(state.lab.stage)||!targets[state.lab.stage]||!Array.isArray(state.lab.cleared)){
      state.lab={stage:0,g:.5,n:.5,solved:false,note:"",cleared:[]};
    }
    const lab=state.lab,target=targets[lab.stage];
    for(const key of ["g","n"])if(!Number.isFinite(lab[key]))lab[key]=.5;
    if(target.lock)lab[target.lock]=target[target.lock];
  }
  function labParams(t,g,n){return {m:t.mu*g,d:Math.sqrt((t.sd*g)**2+n*n)};}
  function pretty(v){return Number(v.toFixed(3));}
  function scope(t,l){
    const target=labParams(t,t.g,t.n),now=labParams(t,l.g,l.n);
    function path(o){
      const xy=[];
      if(o.d===0){const x=(o.m+5)*40;return "M0 128 L"+x+" 128 L"+x+" 11 L"+x+" 128 L600 128";}
      for(let i=0;i<=600;i+=2){const z=((i/40-5)-o.m)/o.d;const y=128-106*Math.exp(-.5*z*z);xy.push((i?"L":"M")+i+" "+y.toFixed(2));}return xy.join(" ");
    }
    const grid=[-4,-2,0,2,4,6,8].map(x=>'<line x1="'+((x+5)*40)+'" y1="8" x2="'+((x+5)*40)+'" y2="130"/><text x="'+((x+5)*40)+'" y="146">'+x+'</text>').join("");
    return '<svg viewBox="0 0 600 153" role="img" aria-label="Target and live Gaussian profiles, normalized to equal peak height."><g stroke="#313746" fill="#adb1bf" font-size="12" font-family="monospace" text-anchor="middle">'+grid+'</g><path d="'+path(target)+'" fill="none" stroke="#faae89" stroke-width="4" stroke-dasharray="7 6"/><path d="'+path(now)+'" fill="none" stroke="#97f4d0" stroke-width="2.5"/></svg>';
  }
  function updateScope(){
    const l=s.lab,t=targets[l.stage],v=labParams(t,l.g,l.n);document.querySelector("#scope").innerHTML=scope(t,l);
    document.querySelector("#liveval").textContent="μ = "+pretty(v.m)+" · SD = "+pretty(v.d);
    for(const k of ["g","n"])document.querySelector("#out"+k).textContent=pretty(l[k]);
    document.querySelector("#labnote").textContent=l.note||"";
  }
  function labView(){
    const l=s.lab,t=targets[l.stage],v=labParams(t,l.g,l.n),goal=labParams(t,t.g,t.n);
    const knob=(k,title,max)=>'<label class="knob"><span>'+title+' <output id="out'+k+'">'+pretty(l[k])+'</output></span><input aria-label="'+title+'" type="range" min="0" max="'+max+'" step=".25" value="'+l[k]+'" data-knob="'+k+'" '+(l.solved||t.lock===k?"disabled":"")+'></label>';
    return '<div class="runarea">'+pageIntro("Signal lab","Shape a Gaussian signal by shrinking the old noise and adding fresh noise.")+'<article class="question"><div class="spread"><span class="runeyebrow">'+icon("wave",17)+'GAUSSIAN TUNER</span><span class="counter">Puzzle '+(l.stage+1)+' / 3</span></div><h2>'+t.name+'</h2><p>'+t.task+'</p><p class="muted" style="margin-top:7px">Incoming signal · mean '+t.mu+', SD '+t.sd+'. The curves have equal display heights.</p><div class="scope" id="scope">'+scope(t,l)+'</div><div class="scopelegend"><span>Target · μ = '+pretty(goal.m)+' · SD = '+pretty(goal.d)+'</span><span>Live · <b id="liveval">μ = '+pretty(v.m)+' · SD = '+pretty(v.d)+'</b></span></div><div class="knobs">'+knob("g","Shrink γ",1)+knob("n","Noise σ",2)+'</div><div id="labnote" class="muted" aria-live="polite">'+esc(l.note)+'</div>'+(l.solved?'<div class="feedback"><strong>'+icon("check",18)+' Signal locked</strong><p>The old noise amplitude becomes γ × '+t.sd+' = '+pretty(t.g*t.sd)+'. Independent noise contributes σ² = '+pretty(t.n*t.n)+'. The combined SD is √('+pretty((t.g*t.sd)**2)+' + '+pretty(t.n*t.n)+') = '+pretty(goal.d)+'.</p><a href="https://dlvu.github.io/diffusion/" target="_blank" rel="noopener">Diffusion lecture</a></div>':'')+'<div class="submitrow">'+button("home","Flight deck","textbtn")+(l.solved?button("labnext",l.stage===2?"Replay lab":"Next puzzle","primary"):button("lablock","Lock signal","primary","target"))+'</div></article></div>';
  }
  function gradeLab(){const l=s.lab,t=targets[l.stage];if(l.solved)return;const now=labParams(t,l.g,l.n),goal=labParams(t,t.g,t.n);
    if(l.g===t.g&&l.n===t.n){l.solved=true;l.note="";if(!l.cleared.includes(l.stage))l.cleared.push(l.stage);tone(true);save();render();}
    else{l.note=Math.abs(now.m-goal.m)>.001?"The center is "+(now.m>goal.m?"too far right. Reduce":"too far left. Increase")+" γ first.":"The center matches. "+(now.d>goal.d?"Reduce":"Increase")+" the noise to match the width.";save();updateScope();}
  }
  function emptyReview(){const future=SR.nextReviewDay(s,day());return '<div class="runarea"><section class="panel empty">'+icon("check",36)+'<h2>Review queue clear</h2><p class="muted">'+(future?"Next scheduled review: "+future+".":"Play a run to start your review queue. Missed questions can be retried today.")+'</p><button class="primary" data-start="practice">Play mixed expedition</button></section></div>';}
  const climbing=r=>r.mode==="daily"||r.mode==="challenge";
  const stageNames={2:["Launch · warm-up","Climb · step up","Climb · step up","Deep orbit","Final encounter"],3:["Launch · basics","Climb · warm-up","Climb · step up","Deep orbit","Final encounter"]};
  const levelNames={0:"Basics",1:"Warm-up",2:"Step up",3:"Deep"};
  const seconds=ms=>(ms/1000).toFixed(ms<10000?1:0)+" s";
  function elapsed(r){
    return (r.elapsedMs||0)+(clockStart===null?0:performance.now()-clockStart);
  }
  function stopClock(){
    if(clockStart===null)return false;
    if(s.active)s.active.elapsedMs=elapsed(s.active);
    clockStart=null;
    return true;
  }
  function startClock(){
    if(runPhase()==="answering"&&!document.hidden&&clockStart===null)clockStart=performance.now();
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){if(stopClock())save();}
    else if(screen==="run"){startClock();render();}
  });
  window.addEventListener("pagehide",()=>{if(stopClock())save();});
  window.addEventListener("pageshow",startClock);
  const sourceLabel=q=>esc(SR.lectureLabel(q.source));
  function timeNote(res){
    if(!Number.isFinite(res.ms))return "";
    if(res.quick&&res.xp)return '<p class="pace quick">'+icon("bolt",16)+' Quick recall in '+seconds(res.ms)+' · +'+SR.speedBonus+' XP</p>';
    if(res.slow)return '<p class="pace slow">'+icon("clock",16)+' Right, but it took '+seconds(res.ms)+'. It will come back sooner.</p>';
    return '<p class="pace">'+icon("clock",16)+' Answered in '+seconds(res.ms)+'</p>';
  }
  function runView(){
    const r=s.active,q=r.questions[r.index],res=r.results[r.index],exam=r.mode==="exam",boss=!exam&&r.mode!=="review"&&r.index===r.questions.length-1,region=regions[q.topic];
    const hint=q.options?"Keys 1–4 select · Enter confirms":"Enter a number · Enter confirms";
    const title=r.mode==="sector"?region[0]:labels[r.mode];
    const input=q.options?'<div class="answers" role="group" aria-label="Answer choices">'+q.options.map((o,i)=>{
      const sel=(res?res.value:selection)===o,graded=res&&!exam;
      return '<button class="option '+(sel?"selected ":"")+(graded&&o===q.answer?"right":graded&&sel?"wrong":"")+'" data-option="'+i+'" aria-pressed="'+sel+'" '+(res?"disabled":"")+'><span class="key">'+(graded&&o===q.answer?icon("check",16):i+1)+'</span><span>'+esc(o)+'</span></button>';}).join("")+'</div>':
    '<label class="promptlabel muted" for="numeric">Your numerical answer</label><input id="numeric" class="entry" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Type a number" value="'+attr(res?res.value:selection??"")+'" '+(res?"disabled":"")+'>';
    const feedback=res&&!exam?'<section class="feedback '+(res.correct?"":"missed")+'" role="status"><strong>'+icon(res.correct?"check":"review",19)+' '+(res.correct?"Signal acquired":"Signal recovered")+'</strong>'+(res.correct&&res.xp?'<span class="flyup">+'+res.xp+' XP</span>':'')+timeNote(res)+(!res.correct?whyNot(q,res.value)+'<p><b>Correct answer</b> · '+esc(q.answer)+'</p>':'')+'<p>'+esc(q.explanation)+'</p><a href="'+attr(q.source)+'" target="_blank" rel="noopener">'+sourceLabel(q)+'</a></section>':"";
    const smallStatus=res&&res.chain>1&&res.correct&&!exam?'<span class="flame" style="--chain:'+Math.min(res.chain,6)+'">'+icon("fire",16)+res.chain+' in a row</span>':res?"Answer recorded":exam?"Feedback after question 40":hint;
    return '<div class="runarea"><div class="runhead"><div class="spread"><div><div class="runeyebrow">'+icon(boss?"flag":"wave",17)+(climbing(r)?(stageNames[r.deckVersion]||stageNames[2])[r.index]?.toUpperCase()||"IN FLIGHT":boss?"FINAL ENCOUNTER":exam?"EXAM MODE":"IN FLIGHT")+'</div><h1>'+esc(title)+'</h1></div>'+button("pause","Pause","smallbtn","pause")+'</div><div class="runprogress" aria-label="Question '+(r.index+1)+' of '+r.questions.length+'">'+r.questions.map((_,i)=>'<i class="'+(i===r.index?"here":i<r.results.length?(exam?"here":r.results[i].correct?"hit":"miss"):"")+'"></i>').join("")+'</div></div><article class="question" style="--depth:'+(climbing(r)?r.index:0)+'">'+(q.type==="Recall"&&!res&&!exam?'<div class="timerbar" aria-hidden="true"><i style="--recall-duration:'+SR.slowAfter.Recall+'ms;animation-delay:-'+Math.round(elapsed(r))+'ms"></i></div>':'')+'<div class="spread"><div class="qtag" style="--accent:'+region[3]+'">'+sprite(region[2],region[3])+esc(q.type)+' · '+esc(region[0])+(levelNames[q.difficulty]?' · '+levelNames[q.difficulty]:'')+'</div><span class="counter">'+(r.index+1)+' / '+r.questions.length+'</span></div><h2>'+esc(q.prompt)+'</h2>'+input+feedback+'<div class="submitrow"><span class="counter">'+smallStatus+'</span>'+(res?button("next",r.index===r.questions.length-1?"Finish flight":"Next question","primary"):'<button class="primary" data-act="submit" '+(selection===null||(!q.options&&!Number.isFinite(SR.numeric(selection)))?"disabled":"")+'>'+(exam?"Record answer":"Check answer")+'</button>')+'</div></article></div>';
  }
  const slowNote=n=>n?'<p>'+n+' right-but-slow '+(n===1?'answer comes':'answers come')+' back sooner.</p>':'';
  function paceSummary(r){
    const timed=r.results.map((e,i)=>({...e,skill:r.questions[i].skill})).filter(e=>Number.isFinite(e.ms)).sort((a,b)=>a.ms-b.ms);
    if(!timed.length)return "";
    const sum=timed.reduce((n,e)=>n+e.ms,0),first=timed[0],last=timed.at(-1);
    return '<div class="pacereport"><strong>Active answer time</strong><p>'+seconds(sum)+' total · '+seconds(sum/timed.length)+' average across '+timed.length+' timed answers</p><p>Fastest: '+esc(first.skill)+' ('+seconds(first.ms)+'). Slowest: '+esc(last.skill)+' ('+seconds(last.ms)+').</p>'+slowNote(timed.filter(e=>e.slow).length)+'</div>';
  }
  function versus(r){
    const c=r.challenge;if(!c)return '';
    const mine=r.summary.score/r.summary.total,theirs=c.score/c.total,who=esc(c.from||"Your friend");
    const rows=c.bits?r.results.map((e,i)=>'<tr><th>'+esc(r.questions[i].skill)+'</th><td>'+(e.correct?'✓':'×')+' '+(Number.isFinite(e.ms)?seconds(e.ms):'—')+'</td><td>'+(c.bits[i]==='1'?'✓':'×')+' '+(Number.isFinite(c.times[i])?seconds(c.times[i]):'—')+'</td></tr>').join(''):'';
    return (rows?'<table class="podium"><thead><tr><th>Skill</th><th>You</th><th>'+who+'</th></tr></thead><tbody>'+rows+'</tbody></table>':'')+'<p class="versus">You '+r.summary.score+'/'+r.summary.total+' · '+who+' '+c.score+'/'+c.total+' — '+(mine>theirs?"you win!":mine===theirs?"a tie.":who+" wins this one.")+'</p>';
  }
  async function shareChallenge(){
    if(s.name===undefined){const typed=(prompt("Your name on the challenge (optional)")||"").trim().slice(0,20);s.name=SR.parseChallenge("1-0-1-"+encodeURIComponent(typed))?typed:"";save();}
    const m=finished.summary,url=location.origin+location.pathname+"?c="+SR.challengeCode(finished,s.name);
    const text="I scored "+m.score+"/"+m.total+" on a Signal Run deep-learning flight. Same five questions, can you beat it?";
    try{if(navigator.share){await navigator.share({title:"Signal Run challenge",text,url});return;}await navigator.clipboard.writeText(text+" "+url);toast("Challenge link copied.");}
    catch(e){if(e?.name!=="AbortError")toast("Could not share. Copy this page's link instead.");}
  }
  function takeChallenge(c){
    if(s.active){modal("A flight is paused","End it to take the challenge? Ending a practice flight keeps checked answers.",[["End and take challenge","danger",()=>{abandonRun();takeChallenge(c);}],["Keep my flight","secondary"]]);return;}
    const r=SR.startChallenge(s,c.seed,day(),c.deckVersion||1);
    r.challenge=c;
    beginRun(r);
  }
  function offerIncomingChallenge(){
    const code=new URLSearchParams(location.search).get("c");
    if(code===null)return;
    const c=SR.parseChallenge(code);
    if(!c){
      trace("challenge_parse_failed",{source:"url",reason:"invalid_challenge",run:null});
      toast("This challenge link could not be opened. Ask your friend for a fresh link.");
      return;
    }
    history.replaceState(null,"",location.pathname);
    modal((c.from||"A friend")+" scored "+c.score+"/"+c.total,"Same five questions. Can you beat it?",[["Take the challenge","primary",()=>takeChallenge(c)],["Not now","secondary"]]);
  }
  function summaryView(){
    const r=finished,m=r.summary,chain=Math.max(0,...r.results.map(x=>x.chain)),earned=r.newRelics||[];
    return '<div class="runarea"><section class="resultcard resultshero">'+(m.score===5&&m.total===5?'<div class="confetti" aria-hidden="true">'+Array.from({length:18},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div>':'')+sprite(m.score===m.total?"crystal":"beacon","#97f4d0")+'<div class="eyebrow" style="color:var(--mint)">'+labels[m.mode]+'</div><h1>'+(m.score===m.total?"Perfect transmission.":"Flight complete.")+'</h1><p class="sub">'+(m.score===m.total?"Every answer landed.":(m.total-m.score)+" missed "+(m.total-m.score===1?"answer is":"answers are")+" ready to review.")+'</p><div class="metrics">'+metric(m.score+" / "+m.total,"Correct")+metric("+"+m.xp,"Experience")+metric(chain,"Best combo")+'</div>'+paceSummary(r)+versus(r)+layerLine(r)+(earned.length?'<p class="medal">'+icon("star",18)+' New artifacts · '+earned.map(t=>relics[t]).join(", ")+'</p>':'')+'<div class="buttonrow">'+(m.mode==="daily"||m.mode==="challenge"?button("share","Challenge a friend","secondary","target"):'')+(m.score<m.total?'<button class="primary" data-start="review">Review missed skills</button>':'')+button("home","Return to flight deck",m.score===m.total?"primary":"secondary")+'</div></section><section class="panel"><h2>Answer debrief</h2>'+r.questions.map((q,i)=>{const a=r.results[i];return '<details class="reviewdetail"><summary><span class="'+(a.correct?"ok":"no")+'">'+(a.correct?"✓":"×")+'</span> '+(i+1)+'. '+esc(q.skill)+'</summary><p>'+esc(q.prompt)+'</p><p><b>Your answer</b> · '+esc(a.value)+'<br><b>Correct answer</b> · '+esc(q.answer)+'</p>'+(a.correct?'':whyNot(q,a.value))+'<p>'+esc(q.explanation)+'</p><a href="'+attr(q.source)+'" target="_blank" rel="noopener">'+sourceLabel(q)+'</a></details>';}).join("")+'</section></div>';
  }
  function render(){let html;
    switch(screen){case "run":html=runView();break;case "summary":html=summaryView();break;case "collection":html=collection();break;case "log":html=log();break;case "sectors":html=sectors();break;case "sector":html=sector(inspection);break;case "lab":html=labView();break;case "review":html=emptyReview();break;default:html=home();}
    shell(html);
  }
  function availableScreen(to){
    return (to==="run"&&!s.active)||(to==="summary"&&!finished)?"home":to;
  }
  function go(to){
    if(stopClock())save();
    screen=availableScreen(to);
    selection=null;
    startClock();
    render();
    window.scrollTo(0,0);
    document.querySelector("#main")?.focus({preventScroll:true});
  }
  function modal(title,body,buttons){
    document.querySelector("dialog")?.remove();const dlg=document.createElement("dialog");dlg.innerHTML='<h2>'+esc(title)+'</h2><p class="sub">'+esc(body)+'</p><div class="buttonrow">'+buttons.map(([label,cls],i)=>'<button data-idx="'+i+'" class="'+cls+'">'+esc(label)+'</button>').join("")+'</div>';
    document.body.append(dlg);dlg.addEventListener("close",()=>dlg.remove());dlg.addEventListener("click",e=>{const b=e.target.closest("[data-idx]");if(b){const fn=buttons[Number(b.dataset.idx)][2];dlg.close();fn?.();}});dlg.showModal();
  }
  function launch(mode,topic){
    if(mode==="lab"){go("lab");return;}
    if(s.active){modal("A flight is paused","Resume it, or end it to start your selected mode. Ending a practice flight keeps checked answers. An unfinished exam has no score.",[["Resume flight","primary",resumeRun],["End and switch","danger",()=>{abandonRun();launch(mode,topic);}],["Cancel","secondary"]]);return;}
    const r=SR.start(s,mode,topic,day());
    if(!r){go("review");return;}
    beginRun(r);
  }
  function beginRun(r){
    r.priorRelics=Object.keys(regions).filter(t=>relicTypes(t).size===3);
    save();
    go("run");
    trace("run_started");
  }
  function resumeRun(){
    if(!s.active)return;
    go("run");
    trace("run_resumed");
  }
  function abandonRun(){
    stopClock();
    trace("run_abandoned");
    s.active=null;
    save();
  }
  function choose(i){
    if(runPhase()!=="answering")return;
    const r=s.active,options=r.questions[r.index].options;
    if(!options||!Object.hasOwn(options,i))return;
    selection=options[i];
    render();
    document.querySelector('[data-option="'+i+'"]')?.focus({preventScroll:true});
  }
  function submit(){
    if(runPhase()!=="answering"||selection===null)return;
    const r=s.active,q=r.questions[r.index];
    if(!q.options&&!Number.isFinite(SR.numeric(selection)))return;
    stopClock();
    const elapsedMs=elapsed(r);
    const result=SR.respond(s,selection,day(),elapsedMs);
    trace("answer_submitted",{elapsedMs:Math.round(elapsedMs)});
    if(r.mode==="exam"){
      advance();
      return;
    }
    save();
    tone(result.correct);
    render();
    document.querySelector('[data-act="next"]')?.focus({preventScroll:true});
    navigator.vibrate?.(result.correct?18:[40,60,40]);
  }
  function advance(){
    if(runPhase()!=="answered")return;
    stopClock();
    s.active.elapsedMs=0;
    const r=SR.next(s,day());
    if(r){
      r.newRelics=Object.keys(regions).filter(t=>relicTypes(t).size===3&&!r.priorRelics?.includes(t));
      r.layerAward=SR.layerAward(s);
      finished=r;
      s.lastDebrief=r;
    }
    save();
    go(r?"summary":"run");
    if(r)trace("run_completed",{run:r});
  }
  function download(name,contents,type){const url=URL.createObjectURL(new Blob([contents],{type})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  function useState(state){
    clockStart=null;
    s=state;
    normalizeLab(s);
  }
  function restore(){
    const input=document.createElement("input");
    input.type="file";
    input.accept=".json,application/json";
    input.onchange=async()=>{
      const file=input.files[0];
      if(!file)return;
      if(file.size>25000000){
        trace("state_restore_failed",{source:"backup",reason:"file_too_large"});
        toast("This backup exceeds 25 MB. Choose a smaller Signal Run backup.");
        return;
      }
      let raw;
      try{raw=await file.text();}catch{
        trace("state_restore_failed",{source:"backup",reason:"file_read_failed"});
        toast("This file could not be read. Choose another Signal Run backup.");
        return;
      }
      const restored=decodeSave(raw,"backup");
      if(!restored){toast("This file could not be restored. Choose a valid Signal Run backup.");return;}
      const state=restored.state;
      delete state.lastDebrief;
      modal("Restore this backup?","This replaces this browser’s progress with "+state.xp+" XP and "+state.runs.length+" completed flights.",[
        ["Restore backup","primary",()=>{
          useState(state);
          finished=null;
          saveReadBlocked=false;
          const persisted=save();
          go("log");
          if(!persisted)toast("Backup opened for this session. Browser saving failed.");
          else if(!restored.droppedActive)toast("Backup restored.");
          announceRecovery(restored,"backup");
        }],
        ["Cancel","secondary"]
      ]);
    };
    input.click();
  }
  function confirmStartFresh(){
    modal("Start fresh?","The unreadable save is replaced by this session’s progress. This cannot be undone.",[
      ["Start fresh","danger",()=>{
        saveReadBlocked=false;
        trace("state_reset",{reason:"unreadable_save"});
        render();
        toast(save()?"Saving again from this session.":"Browser saving failed. Export a backup from Flight log.");
      }],
      ["Cancel","secondary"]
    ]);
  }
  function action(act){
    if(act==="share"){shareChallenge();return;}
    if(act==="lab"){go("lab");return;}
    if(act==="lablock"){gradeLab();return;}
    if(act==="labnext"){const l=s.lab;l.stage=(l.stage+1)%targets.length;l.g=0.5;l.n=0.5;l.solved=false;l.note="";normalizeLab(s);save();go("lab");return;}
    if(nav.some(x=>x[0]===act)){go(act);return;}
    switch(act){case "resume":resumeRun();break;case "pause":go("home");trace("run_paused");toast("Flight paused. Resume from the flight deck.");break;case "submit":submit();break;case "next":advance();break;case "sound":s.sound=!s.sound;save();render();if(s.sound)tone(true);break;
    case "guide":if(globalThis.embeddedPlaybook)download("Semester-Game-Playbook.md",globalThis.embeddedPlaybook,"text/markdown");else{const a=document.createElement("a");a.href="Semester-Game-Playbook.md";a.download="Semester-Game-Playbook.md";a.click();}break;
    case "startfresh":confirmStartFresh();break;
    case "backup":download("signal-run-"+day()+".json",JSON.stringify(s),"application/json");break;case "restore":restore();break;
    case "debug":download("signal-run-debug-"+day()+".json",JSON.stringify({version:1,events:debugEvents},null,2),"application/json");break;
    case "csv":{const columns=["day","id","topic","type","mode","correct","spaced","xp"];download("signal-run-attempts-"+day()+".csv",[columns,...s.log.map(e=>columns.map(k=>e[k]))].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n"),"text/csv");break;}
    case "last":if(s.lastDebrief){finished=s.lastDebrief;go("summary");}break;}
  }
  root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;if(b.dataset.act)action(b.dataset.act);else if(b.dataset.start)launch(b.dataset.start,b.dataset.topic);else if(b.dataset.sector){inspection=b.dataset.sector;go("sector");}else if(b.dataset.option!==undefined)choose(Number(b.dataset.option));});
  root.addEventListener("change",e=>{if(!e.target.matches("[data-exam]")||!/^\d{4}-\d{2}-\d{2}$/.test(e.target.value))return;SR.setExamDay(s,e.target.value,day());const saved=save();render();toast(saved?"Exam date saved.":"Exam date set for this session.");});
  root.addEventListener("input",e=>{if(e.target.matches("[data-knob]")){const l=s.lab;l[e.target.dataset.knob]=Number(e.target.value);l.note="";save();updateScope();return;}if(e.target.id!=="numeric"||runPhase()!=="answering")return;selection=e.target.value;const b=root.querySelector('[data-act="submit"]');if(b)b.disabled=!Number.isFinite(SR.numeric(selection));});
  document.addEventListener("keydown",e=>{if(screen!=="run"||!s.active||document.querySelector("dialog[open]")||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    const r=s.active;if(/^[1-4]$/.test(e.key)&&r.questions[r.index].options&&!r.results[r.index]){e.preventDefault();choose(+e.key-1);}
    if(e.key==="Enter"&&(!e.target.closest("button")||e.target.matches("[data-option],[data-act=submit],[data-act=next]"))){e.preventDefault();if(r.results[r.index])advance();else submit();}
  });
  window.addEventListener("storage",e=>{
    if(e.key!==storageKey||e.newValue===null)return;
    try{
      if(localStorage.getItem(storageKey)!==e.newValue)return;
    }catch{
      trace("state_restore_failed",{source:"other_tab",reason:"storage_read_failed"});
      return;
    }
    const restored=decodeSave(e.newValue,"other_tab");
    if(!restored){saveReadBlocked=true;render();return;}
    useState(restored.state);
    saveReadBlocked=false;
    storageProblem=false;
    if(screen==="summary")finished=s.lastDebrief||null;
    screen=availableScreen(screen);
    selection=null;
    startClock();
    render();
    announceRecovery(restored,"other_tab");
  });
  const restored=readSave();
  useState(restored?restored.state:s);
  render();
  if(restored)announceRecovery(restored,"browser");
  offerIncomingChallenge();
})();
