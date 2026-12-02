"use strict";
const SignalRunState = (() => {
  const {regions,labels}=SR;
  const known=new Map(SR.bank(0).map(q=>[q.id,q]));
  const validId=id=>typeof id==="string"&&id.length>0&&id.length<=100;
  const validDay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
  const validMode=mode=>typeof mode==="string"&&Object.hasOwn(labels,mode);
  // History can refer to a retired question. Only a playable run needs a current question ID.
  const validEvent=e=>e&&validId(e.id)&&validDay(e.day)&&typeof e.correct==="boolean"&&Number.isFinite(e.xp)
    &&typeof e.topic==="string"&&Object.hasOwn(regions,e.topic)&&validMode(e.mode);
  const validRun=r=>r&&validDay(r.day)&&validMode(r.mode)&&Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.score>=0&&r.score<=r.total;
  const validCard=([id,c])=>validId(id)&&c&&validDay(c.due)&&validDay(c.day)&&Number.isInteger(c.level)&&c.level>=0&&c.level<=5;
  function validQuestion(q){
    const current=q&&known.get(q.id);
    return current&&q.topic===current.topic&&q.type===current.type&&typeof q.prompt==="string"&&typeof q.answer==="string"
      &&(!q.options||Array.isArray(q.options)&&q.options.every(x=>typeof x==="string")&&q.options.includes(q.answer));
  }
  function validActive(a){
    return validMode(a.mode)&&validDay(a.day)&&Number.isSafeInteger(a.seed)&&Array.isArray(a.questions)&&a.questions.length>0&&a.questions.length<=40
      &&a.questions.every(validQuestion)&&Number.isInteger(a.index)&&a.index>=0&&a.index<a.questions.length
      &&Array.isArray(a.results)&&a.results.length>=a.index&&a.results.length<=a.index+1
      &&a.results.every((event,index)=>validEvent(event)&&event.id===a.questions[index].id);
  }
  function validProgress(v){
    return v&&v.version===1&&Number.isSafeInteger(v.xp)&&v.xp>=0&&Array.isArray(v.log)&&Array.isArray(v.runs)&&v.cards&&typeof v.cards==="object"&&!Array.isArray(v.cards)
      &&(v.examDay===undefined||validDay(v.examDay))&&(v.name===undefined||typeof v.name==="string"&&v.name.length<=20)&&v.log.every(validEvent)&&v.runs.every(validRun)&&Object.entries(v.cards).every(validCard);
  }
  function restore(v){
    if(!validProgress(v))return null;
    const droppedActive=!!v.active&&!validActive(v.active);
    const state={examDay:SR.defaultExamDay,...v,active:null};
    if(v.active&&!droppedActive){
      // Keep the dealt question and option order. Lecture links can change independently of scoring.
      const questions=v.active.questions.map(q=>({...q,source:known.get(q.id).source}));
      const elapsedMs=Number.isFinite(v.active.elapsedMs)?Math.max(0,v.active.elapsedMs):0;
      state.active={...v.active,questions,elapsedMs};
    }
    return {state,droppedActive};
  }
  return {restore};
})();
