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
  const labels = {challenge:"Friend challenge",daily:"Daily expedition", practice:"Mixed expedition", sector:"Sector run", exam:"Exam simulation", review:"Review flight"};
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
  const bank=seed=>[...globalThis.concepts,...globalThis.makeApplications(seed)];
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
  function challengeCode(run,name){
    return [run.seed,run.summary.score,run.summary.total,encodeURIComponent(name||"")].join("-");
  }
  function parseChallenge(code){
    const m=/^(\d{1,10})-(\d{1,2})-(\d{1,2})-(.*)$/.exec(String(code));
    if(!m)return null;
    let from;
    try{from=decodeURIComponent(m[4]);}catch{return null;}
    const [seed,score,total]=[m[1],m[2],m[3]].map(Number);
    const sane=seed<=4294967295&&total>=1&&total<=40&&score<=total&&/^[\p{L}\p{N} .'_-]{0,20}$/u.test(from);
    return sane?{seed,score,total,from}:null;
  }
  const dailyGoal=50;
  function todayXp(s,day=dateKey()){return s.log.reduce((n,e)=>e.day===day?n+e.xp:n,0);}
  function cramming(s,day){const left=daysToExam(s,day);return left>=0&&left<=3;}
  function reviewIds(s,day){return Object.keys(s.cards).filter(id=>s.cards[id].due<=day);}
  function mastered(s,id){return (s.cards[id]?.level||0)>=2;}
  function start(s,mode,topic,day=dateKey(),nonce=Date.now()){
    if(s.active)return s.active;
    return deal(s,mode,topic,day,hash(mode==="daily" ? day+"-relay" : [day,nonce,mode,topic,s.log.length].join("/")),nonce);
  }
  function startChallenge(s,seed,day=dateKey()){
    if(s.active)return s.active;
    return deal(s,"challenge",null,day,seed,Date.now());
  }
  function deal(s,mode,topic,day,seed,nonce){
    const random=rng(seed);
    const all=shuffle(bank(seed),random);
    const pool=mode==="sector"?all.filter(q=>q.topic===topic):all;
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
    if(mode==="exam"){
      for(const [type,n] of [["Recall",13],["Combination",14],["Application",13]])pick(pool.filter(q=>q.type===type),n,true);
    }else if(mode==="review"){
      const weakestFirst=(a,b)=>s.cards[a.id].level-s.cards[b.id].level;
      pick(priority.filter(q=>s.cards[q.id]?.due<=day).sort(weakestFirst),5,true);
      if(cramming(s,day))pick(priority.filter(q=>s.cards[q.id]).sort(weakestFirst),5-deck.length,true);
    }else{
      // Daily and challenge decks ignore personal history so everyone who shares a seed gets the same run.
      const src=mode==="daily"||mode==="challenge"?pool:priority;
      const boss=src.find(q=>q.type==="Application")||src.find(q=>q.type==="Combination");
      const rest=src.filter(q=>q!==boss);
      pick(rest.filter(q=>q.type==="Recall"),1);
      pick(rest.filter(q=>q.type==="Combination"),1);
      pick(rest,2,true);
      if(boss)deck.push(boss);
    }
    if(!deck.length)return null;
    const questions=deck.map(q=>{
      const choices=q.options||(mode==="exam"?globalThis.examNumericOptions(q):null);
      return {...q,options:choices?shuffle(choices,random):null};
    });
    s.active={mode,topic:topic||"",day,questions,results:[],index:0,seed,started:nonce};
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
  function record(s,r,q,value,day,chain){
    const correct=check(q,value),old=s.cards[q.id];
    const spaced=!!old&&day>old.day&&day>=old.due;
    const level=correct?(!old||old.level===0?1:Math.min(5,old.level+(spaced?1:0))):0;
    const intervals=[0,1,3,7,14,30];
    const due=correct&&old?.level===level&&old.due>day?old.due:offset(day,examInterval(s,day,intervals[level]));
    const priorToday=s.log.some(e=>e.day===day&&e.id===q.id&&e.correct);
    const xp=correct&&!priorToday?10+(spaced?5:0):0;
    const e={id:q.id,topic:q.topic,type:q.type,mode:r.mode,day,correct,spaced,xp};
    s.cards[q.id]={day,due,level};
    s.log.push(e);s.xp+=xp;return {...e,value,chain};
  }
  function respond(s,value,day=dateKey()){
    const r=s.active;
    if(!r||r.results.length>r.index)return;
    const q=r.questions[r.index],correct=check(q,value);
    const chain=correct?1+(r.results.at(-1)?.chain||0):0;
    const e=r.mode==="exam"?{id:q.id,topic:q.topic,type:q.type,mode:r.mode,day,correct,spaced:false,xp:0,value,chain}:record(s,r,q,value,day,chain);
    r.results.push(e);return e;
  }
  function next(s,day=dateKey()){
    const r=s.active;
    if(!r||r.results.length<=r.index)return;
    if(++r.index<r.questions.length)return;
    if(r.mode==="exam")r.results=r.results.map((e,i)=>record(s,r,r.questions[i],e.value,day,e.chain));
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
  return {regions,labels,dateKey,offset,hash,rng,shuffle,bank,fresh,startChallenge,challengeCode,parseChallenge,daysToExam,dailyGoal,todayXp,cramming,defaultExamDay,reviewIds,mastered,start,numeric,check,respond,next,streak};
})();
