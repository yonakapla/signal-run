"use strict";
// Older saves can hold an in-progress run built from an earlier question bank; drop only that run.
const SignalRunState = (() => {
  const {regions,labels}=SR;
  const known=new Map(SR.bank(0).map(q=>[q.id,q]));
  const validDay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
  const validEvent=e=>e&&known.has(e.id)&&validDay(e.day)&&typeof e.correct==="boolean"&&typeof e.xp==="number"&&regions[e.topic]&&Object.hasOwn(labels,e.mode);
  const validRun=r=>r&&validDay(r.day)&&Object.hasOwn(labels,r.mode)&&Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.score>=0&&r.score<=r.total;
  const validCard=([id,c])=>known.has(id)&&c&&validDay(c.due)&&validDay(c.day)&&Number.isInteger(c.level)&&c.level>=0&&c.level<=5;
  function validQuestion(q){
    return q&&known.has(q.id)&&q.topic===known.get(q.id).topic&&typeof q.prompt==="string"&&typeof q.answer==="string"&&q.source===known.get(q.id).source
      &&(!q.options||Array.isArray(q.options)&&q.options.every(x=>typeof x==="string")&&q.options.includes(q.answer));
  }
  function validActive(a){
    return Object.hasOwn(labels,a.mode)&&validDay(a.day)&&Number.isSafeInteger(a.seed)&&Array.isArray(a.questions)&&a.questions.length>0&&a.questions.length<=40
      &&a.questions.every(validQuestion)&&Number.isInteger(a.index)&&a.index>=0&&a.index<a.questions.length
      &&Array.isArray(a.results)&&a.results.length>=a.index&&a.results.length<=a.index+1&&a.results.every(validEvent);
  }
  function validProgress(v){
    return v&&v.version===1&&Number.isSafeInteger(v.xp)&&v.xp>=0&&Array.isArray(v.log)&&Array.isArray(v.runs)&&v.cards&&typeof v.cards==="object"
      &&(v.examDay===undefined||validDay(v.examDay))&&(v.name===undefined||typeof v.name==="string"&&v.name.length<=20)&&v.log.every(validEvent)&&v.runs.every(validRun)&&Object.entries(v.cards).every(validCard);
  }
  function restore(v){
    if(!validProgress(v))return null;
    const droppedActive=!!v.active&&!validActive(v.active);
    const state={examDay:SR.defaultExamDay,...v};
    if(droppedActive)state.active=null;
    return {state,droppedActive};
  }
  return {restore};
})();
