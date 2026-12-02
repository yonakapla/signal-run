"use strict";
const SR = (() => {
  const regions = {
    core: ["Base Station", "Foundations & training", "radar", "#9ae5cb"],
    grad: ["Gradient Gorge", "Backpropagation & autodiff", "crystal", "#c5a9ff"],
    conv: ["Kernel Ridge", "Convolutions & receptive fields", "chip", "#f7bd83"],
    seq: ["Echo Array", "Sequences & attention", "antenna", "#9bcfff"],
    latent: ["Latent Lagoon", "Generative models & embeddings", "orb", "#e7a5d4"],
    graph: ["Node Nexus", "Graph neural networks", "graph", "#b8dc8e"],
    rl: ["Policy Outpost", "Reinforcement learning", "rocket", "#ffae91"],
    diff: ["Noise Nebula", "Diffusion & Gaussian noise", "planet", "#9adbdc"]
  };
  const labels = {challenge:"Friend challenge",daily:"Daily expedition",basics:"Basics run", practice:"Mixed expedition", sector:"Sector run", exam:"Exam simulation", review:"Review flight"};
  function dateKey(d = new Date()) {
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  }
  function offset(day,n) {
    const [y,m,d]=day.split("-").map(Number);
    return dateKey(new Date(y,m-1,d+n,12));
  }
  function hash(s) {
    let v=2166136261;
    for(const c of String(s)) v=Math.imul(v^c.charCodeAt(0),16777619);
    return v>>>0;
  }
  function rng(seed) {
    let a=seed>>>0;
    return ()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
  }
  function shuffle(arr,random) {
    const out=[...arr];
    for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
    return out;
  }
  const currentDeckVersion=3;
  const bank=seed=>[...globalThis.concepts,...globalThis.makeApplications(seed)].map(q=>({...q,difficulty:(globalThis.difficulty||{})[q.id]??2}));
  const questionIds=new Set(bank(0).map(q=>q.id));
  const defaultExamDay="2026-12-15";
  function fresh(){return {version:1,xp:0,log:[],cards:{},runs:[],active:null,sound:false,examDay:defaultExamDay};}
  function daysBetween(from,to){
    const [a,b]=[from,to].map(d=>{const [y,m,x]=d.split("-").map(Number);return Date.UTC(y,m-1,x);});
    return Math.round((b-a)/86400000);
  }
  function daysToExam(s,day=dateKey()){return daysBetween(day,s.examDay||defaultExamDay);}
  // Before the exam, cap each interval at half the time left so every skill comes back at least once more.
  function examInterval(s,day,interval){
    const left=daysToExam(s,day);
    return left>1?Math.min(interval,Math.max(1,Math.floor(left/2))):interval;
  }
  // Link format: seed-score-total-t<times>-name, with answer times in tenths of a second and "_" for untimed.
  function challengeCode(run,name){
    if(run.deckVersion!==2&&run.deckVersion!==3)return [run.seed,run.summary.score,run.summary.total,encodeURIComponent(name||"")].join("-");
    const bits=run.results.map(e=>Number(e.correct)).join("");
    const times=(run.results||[]).map(e=>Number.isFinite(e.ms)?Math.round(e.ms/100):"_").join(".");
    return ["v"+run.deckVersion,bits,run.seed,run.summary.score,run.summary.total,"t"+times,encodeURIComponent(name||"")].join("-");
  }
  function parseChallenge(code){
    const version=/^v([23])-([01]{5})-/.exec(String(code));
    if(version)code=code.slice(version[0].length);
    const m=/^(\d{1,10})-(\d{1,2})-(\d{1,2})-(?:t([\d._]*)-)?(.*)$/.exec(String(code));
    if(!m)return null;
    let from;
    try{from=decodeURIComponent(m[5]);}catch{return null;}
    const [seed,score,total]=[m[1],m[2],m[3]].map(Number);
    const times=m[4]?m[4].split(".").map(t=>t==="_"?null:Number(t)*100):[];
    const sane=seed<=4294967295&&total>=1&&total<=40&&score<=total&&times.length<=total&&times.every(t=>t===null||t<=6000000)&&/^[\p{L}\p{N} .'_-]{0,20}$/u.test(from);
    if(version&&(total!==5||times.length!==5||score!==version[2].split("1").length-1))return null;
    return sane?{seed,score,total,from,times,...(version?{deckVersion:Number(version[1]),bits:version[2]}:{})}:null;
  }
  const layer=(name,lecture)=>({name,lecture});
  const models=[
    {name:"Linear model",layers:[layer("Linear map","introduction"),layer("Squared-error loss","introduction")]},
    {name:"MLP",layers:[layer("Linear map","introduction"),layer("ReLU","introduction"),layer("Softmax output","introduction")]},
    {name:"CNN",layers:[layer("Convolution","cnns"),layer("Max pooling","cnns"),layer("Flatten","cnns")]},
    {name:"Transformer block",layers:[layer("Multi-head attention","sa"),layer("Residual add","sa"),layer("Layer norm","sa"),layer("Feed-forward","sa"),layer("Positional encoding","sa")]}
  ];
  const ladder=models.flatMap(m=>m.layers);
  // Derived from finished daily runs rather than stored, so every existing save already has its layers.
  function layerProgress(s){
    const earned=Math.min(ladder.length,new Set(s.runs.filter(r=>r.mode==="daily").map(r=>r.day)).size);
    const built=[];let before=0,current=null;
    for(const model of models){
      const filled=Math.max(0,Math.min(model.layers.length,earned-before));
      if(filled===model.layers.length)built.push(model.name);
      else if(!current)current={...model,filled};
      before+=model.layers.length;
    }
    return {earned,total:ladder.length,built,current,latest:earned?ladder[earned-1]:null};
  }
  // What the most recent finished run earned, kept on that run so a reopened debrief shows that day, not today.
  function layerAward(s){
    const last=s.runs.at(-1);
    if(last?.mode!=="daily")return null;
    const before=layerProgress({...s,runs:s.runs.slice(0,-1)}),after=layerProgress(s);
    return {layer:after.earned>before.earned?after.latest:null,current:after.current};
  }
  const lectureTitles={introduction:"Introduction",tools:"Training tools",backpropagation:"Backpropagation",cnns:"Convolutions",
    sequences:"Sequences",sa:"Attention",vae:"Latent variables",graphs:"Graph networks",diffusion:"Diffusion",
    "lecture05.sequences.annotated.pdf":"Sequences","lecture07.UnsupervisedRepresentation.unannotated.pdf":"Unsupervised representations",
    "dlvu.lecture07.pdf":"Generative models","lecture10.reinforcementlearning.pdf":"Reinforcement learning","dlvu.lecture11.pdf":"Deep reinforcement learning"};
  function lectureLabel(source){
    const [address,anchor=""]=String(source).split("#");
    const page=address.split("/").filter(Boolean).pop();
    const place=/^(slide-|page=)(\d+)$/.exec(anchor);
    return (lectureTitles[page]||"Lecture")+(place?" · "+(place[1]==="slide-"?"slide ":"page ")+Number(place[2]):"");
  }
  const dailyGoal=50;
  function todayXp(s,day=dateKey()){return s.log.reduce((n,e)=>e.day===day?n+e.xp:n,0);}
  function cramming(s,day){const left=daysToExam(s,day);return left>=0&&left<=3;}
  function reviewableCards(s){return Object.entries(s.cards).filter(([id])=>questionIds.has(id));}
  function reviewIds(s,day){return reviewableCards(s).filter(([,card])=>card.due<=day).map(([id])=>id);}
  function nextReviewDay(s,day){return reviewableCards(s).map(([,card])=>card.due).filter(due=>due>day).sort()[0];}
  function setExamDay(s,examDay,today){
    s.examDay=examDay;
    if(examDay>=today)for(const [,card] of reviewableCards(s))if(card.due>examDay)card.due=examDay;
  }
  function mastered(s,id){return (s.cards[id]?.level||0)>=2;}
  function start(s,mode,topic,day=dateKey(),nonce=Date.now()){
    if(s.active)return s.active;
    return deal(s,mode,topic,day,hash(mode==="daily" ? day+"-relay" : [day,nonce,mode,topic,s.log.length].join("/")),nonce);
  }
  function startChallenge(s,seed,day=dateKey(),deckVersion=currentDeckVersion){
    if(s.active)return s.active;
    return deal(s,"challenge",null,day,seed,Date.now(),deckVersion);
  }
  function deal(s,mode,topic,day,seed,nonce,deckVersion=currentDeckVersion){
    const random=rng(seed);
    // Older decks never had basics; leaving them out before the shuffle keeps their seeds dealing the same questions.
    const source=deckVersion>=3?bank(seed):bank(seed).filter(q=>q.difficulty!==0);
    const all=shuffle(source,random);
    const pool=mode==="sector"?all.filter(q=>q.topic===topic):mode==="exam"?all.filter(q=>q.difficulty!==0):all;
    function rank(q){
      const m=s.cards[q.id];
      if(!m)return 1;
      if(m.due<=day)return 0;
      return 2+m.level/10;
    }
    const priority=[...pool].sort((a,b)=>rank(a)-rank(b));
    let deck=[];
    function pick(src,n,diverse=false){
      const used=new Set(deck.map(q=>q.id)),topics=new Set();
      const available=src.filter(q=>!used.has(q.id));
      for(const q of available){
        if(!n)break;
        if(diverse&&topics.has(q.topic))continue;
        deck.push(q);topics.add(q.topic);used.add(q.id);n--;
      }
      for(const q of available){
        if(!n)break;
        if(!used.has(q.id)){deck.push(q);used.add(q.id);n--;}
      }
    }
    const isBasics=q=>q.difficulty===0;
    function climb(src){
      const boss=src.find(q=>q.type==="Application"&&q.difficulty===3)||src.find(q=>q.type==="Application");
      const rest=src.filter(q=>q!==boss&&q.type!=="Application");
      for(const level of deckVersion>=3?[0,1,2,3]:[1,2,2,3]){
        const before=deck.length;
        pick(rest.filter(q=>q.difficulty===level),1,true);
        if(deck.length===before)pick(rest,1,true);
      }
      if(boss)deck.push(boss);
    }
    if(mode==="exam"){
      for(const [type,n] of [["Recall",13],["Combination",14],["Application",13]])pick(pool.filter(q=>q.type===type),n,true);
    }else if(mode==="basics"){
      pick(priority.filter(isBasics),5,true);
    }else if(mode==="review"){
      const weakestFirst=(a,b)=>s.cards[a.id].level-s.cards[b.id].level;
      pick(priority.filter(q=>s.cards[q.id]?.due<=day).sort(weakestFirst),5,true);
      if(cramming(s,day))pick(priority.filter(q=>s.cards[q.id]).sort(weakestFirst),5-deck.length,true);
    }else{
      // Daily and challenge decks ignore personal history so everyone who shares a seed gets the same run.
      if((mode==="daily"||mode==="challenge")&&deckVersion>=2)climb(pool);
      else{
        const ordered=mode==="challenge"?pool:priority;
        const boss=ordered.find(q=>q.type==="Application")||ordered.find(q=>q.type==="Combination");
        const rest=ordered.filter(q=>q!==boss);
        pick(rest.filter(isBasics),1);
        pick(rest.filter(q=>q.type==="Recall"&&!isBasics(q)),1);
        pick(rest.filter(q=>q.type==="Combination"),1);
        pick(rest,4-deck.length,true);
        if(boss)deck.push(boss);
      }
    }
    if(!deck.length)return null;
    const questions=deck.map(q=>{
      const choices=q.options||(mode==="exam"?globalThis.examNumericOptions(q):null);
      return {...q,options:choices?shuffle(choices,random):null};
    });
    s.active={mode,deckVersion,topic:topic||"",day,questions,results:[],index:0,seed,started:nonce};
    return s.active;
  }
  function numeric(value){
    const t=String(value).trim().replace("−","-").replace(",",".");
    if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(t))return NaN;
    return Number(t);
  }
  function check(q,value){
    if(q.options)return q.answer===value;
    const v=numeric(value),a=Number(q.answer);
    return Number.isFinite(v)&&Math.abs(v-a)<=Math.max(1e-8, Number(q.tolerance)||0);
  }
  const speedBonus=5;
  // Recall inside the 20 s bar earns a bonus; a right answer slower than these limits is not yet fluent.
  const slowAfter={Recall:20000,Combination:45000,Application:150000};
  function record(s,r,q,value,day,chain,ms){
    const correct=check(q,value),old=s.cards[q.id];
    const timed=Number.isFinite(ms),quick=correct&&timed&&q.type==="Recall"&&ms<=slowAfter.Recall,slow=correct&&timed&&ms>slowAfter[q.type];
    const spaced=!!old&&day>old.day&&day>=old.due;
    const level=correct?(!old||old.level===0?1:Math.min(5,old.level+(spaced&&!slow?1:0))):0;
    const intervals=[0,1,3,7,14,30];
    let due=correct&&old?.level===level&&old.due>day?old.due:offset(day,examInterval(s,day,intervals[level]));
    if(day<=s.examDay&&due>s.examDay)due=s.examDay;
    const priorToday=s.log.some(e=>e.day===day&&e.id===q.id&&e.correct);
    const xp=correct&&!priorToday?10+(spaced?5:0)+(quick?speedBonus:0):0;
    const e={id:q.id,topic:q.topic,type:q.type,mode:r.mode,day,correct,spaced,xp,...(timed?{ms,quick,slow}:{})};
    s.cards[q.id]={day,due,level};
    s.log.push(e);s.xp+=xp;return {...e,value,chain};
  }
  function respond(s,value,day=dateKey(),ms){
    ms=Number.isFinite(ms)?Math.min(Math.round(ms),600000):undefined;
    const r=s.active;
    if(!r||r.results.length>r.index)return;
    const q=r.questions[r.index],correct=check(q,value);
    const chain=correct?1+(r.results.at(-1)?.chain||0):0;
    const e=r.mode==="exam"?{id:q.id,topic:q.topic,type:q.type,mode:r.mode,day,correct,spaced:false,xp:0,value,chain,...(ms===undefined?{}:{ms})}:record(s,r,q,value,day,chain,ms);
    r.results.push(e);return e;
  }
  function next(s,day=dateKey()){
    const r=s.active;
    if(!r||r.results.length<=r.index)return;
    if(++r.index<r.questions.length)return;
    if(r.mode==="exam")r.results=r.results.map((e,i)=>record(s,r,r.questions[i],e.value,day,e.chain,e.ms));
    const summary={mode:r.mode,day,score:r.results.filter(x=>x.correct).length,total:r.results.length,xp:r.results.reduce((n,x)=>n+x.xp,0)};
    s.runs.push(summary);s.active=null;
    return {...r,summary};
  }
  function streak(s,day=dateKey()){
    const days=new Set(s.runs.map(r=>r.day));
    let d=days.has(day)?day:offset(day,-1),n=0;
    while(days.has(d)){n++;d=offset(d,-1);}
    return n;
  }
  return {models,layerProgress,layerAward,lectureLabel,speedBonus,slowAfter,regions,labels,dateKey,offset,hash,rng,shuffle,bank,fresh,startChallenge,challengeCode,parseChallenge,daysToExam,dailyGoal,todayXp,cramming,defaultExamDay,reviewIds,nextReviewDay,setExamDay,mastered,start,numeric,check,respond,next,streak};
})();
