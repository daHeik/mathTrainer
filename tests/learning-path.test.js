'use strict';
// Grade 4 topics, explanations, adaptive selection and summit trail. No browser and no user data.
var assert=require('assert'),boot=require('./arcade-boot');
['curriculum','grade4','lessons','adaptive','journey'].forEach(function(f){require('../'+f+'.js');});
var C=globalThis.TestCurriculum,L=globalThis.MathLessons,T=globalThis.SmartTrainer,J=globalThis.SummitJourney;

// Value of a way such as "3 · 1,50 €"; null for ways in words.
function value(text){
  var e=text.replace(/(\d)[ .](?=\d{3}\b)/g,'$1').replace(/,/g,'.').replace(/·/g,'*').replace(/:/g,'/').replace(/−/g,'-').replace(/ (ct|m|km|g|kg|l|ml|cm|min)\b|€/g,'');
  return /^[\d\s.()*\/+-]+$/.test(e)?Function('return '+e)():null;
}
Object.keys(C.chapters).forEach(function(chapter){
  assert(L.lessons[chapter],'Explanation for '+chapter);
  C.chapters[chapter].types.forEach(function(type){
    for(var i=0;i<150;i++){
      var q=C.question(chapter,type),id=chapter+':'+type+' '+q.prompt;
      assert(!/undefined|NaN|\b0 km \d/.test(JSON.stringify(q)),id);
      [q.visual,q.story&&q.story.bar,q.detect&&q.detect.bar].forEach(function(v){if(v&&!['counters','line','blocks','star','balloons'].includes(v.kind)&&!q.balloons)assert(L.kinds.includes(v.kind)||chapter==='numberLine'||C.baseChapters.includes(chapter),'No drawing for '+v.kind);});
      if(q.fields)q.fields.forEach(function(f){if(f.options){assert(f.options.includes(f.value),id);assert.strictEqual(new Set(f.options).size,f.options.length,'Same option twice: '+id);}});
      if(!q.story)continue;
      var right=q.story.options.filter(function(o){return o.text===q.story.answer;}),v=value(q.story.answer);
      assert.strictEqual(right.length,1,id);assert.strictEqual(right[0].op,q.story.op,id);assert(q.story.clue,id);
      if(v!==null)q.story.options.forEach(function(o){assert(o===right[0]||value(o.text)!==v,'A second way is right too: '+id+' '+o.text);});
      if(v!==null&&q.fields.length===1&&/^[\d,]+$/.test(q.fields[0].value)){
        var got=Number(q.fields[0].value.replace(',','.'));
        assert([v,Math.floor(v),Math.ceil(v)].some(function(x){return Math.abs(x-got)<1e-6;}),'Way and answer disagree: '+id);
      }
    }
  });
});
Object.keys(L.lessons).forEach(function(k){var l=L.lessons[k];assert(l.title&&l.merke&&l.steps.length,k);assert(!/[{}|]/.test(JSON.stringify([l.merke,l.steps,l.trap||'']).replace(/\{(add|sub|mul|div)\|[^{}|]*\}/g,'').replace(/[{}]/g,function(x){return x;})),'Broken colour markup: '+k);});

// ---- Adaptive selection
function rec(recent,due,box){var s=recent||'';return {recent:s,correctCount:s.replace(/0/g,'').length,wrongCount:s.replace(/[^0]/g,'').length,dueDate:due||'',box:box||0};}
function unit(mode,list){return {mode:mode,skills:list.map(function(r,i){return {key:mode+i,record:r};})};}
assert(T.score(rec('0011'))>T.score(rec('1100')),'New answers count more');
assert(T.score(rec('hhhh'))<.7&&T.score(rec('1111'))>.85,'With help is not yet safe');
assert.strictEqual(T.score({correctCount:8,wrongCount:0})>.85,true,'Old progress without history still counts');
assert.strictEqual(T.status([rec(),rec()]).name,'new');
assert.strictEqual(T.status([rec('0010'),rec()]).name,'weak');
assert.strictEqual(T.status([rec('1111'),rec('1111')]).name,'secure');
assert.strictEqual(T.status([rec('1'),rec()]).name,'learning');
var today='2026-12-16';
var units=[unit('a',[rec('1111','2027-01-01',3),rec('1111','2026-12-01',3),rec('111','2026-12-01',2)]),unit('b',[rec('000'),rec('0010'),rec('100')]),unit('c',[rec(),rec()]),unit('d',[rec(),rec()]),unit('e',[rec()]),unit('f',[rec()])];
for(var run=0;run<200;run++){
  var round=T.plan(units,10,today);
  assert.strictEqual(round.length,10);assert.strictEqual(new Set(round.map(function(x){return x.key;})).size,10,'Enough tasks: none twice');
  assert.strictEqual(round[0].why,'easy','Start with something that works');
  assert(round.filter(function(x){return x.mode==='b';}).length>=2,'Weak topic is trained');
  assert(round.some(function(x){return x.key==='c0';}),'The next new topic on the path appears');
  var small=T.plan(units,5,today);assert.strictEqual(small.length,5);assert(!small.some(function(x){return x.mode==='f';}),'Small rounds do not jump ahead');
}
assert.strictEqual(T.plan([unit('z',[rec()])],5,today).length,5,'A tiny pool fills the round');
assert.strictEqual(T.plan([],5,today).length,0);
var mixed=T.mix(['a','a','a','b','b','c'].map(function(m,i){return {mode:m,key:m+i};}));
mixed.forEach(function(x,i){assert(!i||x.mode!==mixed[i-1].mode,'Neighbours differ');});

// ---- App: every path topic exists, round runs, way first, then calculation
var app=boot(),api=app.api,E=app.el,state=api.state();
var modes=state.config.allowedModes;
T.stages.forEach(function(s){s.modes.forEach(function(m){assert(modes.includes(m),'Unknown topic '+m);});});
Object.keys(T.basis).forEach(function(m){assert(modes.includes(m)&&modes.includes(T.basis[m]),m);});
api.renderHome();
assert.strictEqual(E.homePath.hidden,false);assert.strictEqual(E.homeTopicGroups.hidden,true);
E.orderThemeBtn.click();assert.strictEqual(state.config.topicOrder,'theme');assert.strictEqual(E.homeTopicGroups.hidden,false);assert.strictEqual(E.homePath.hidden,true);
E.orderPathBtn.click();
E.smartBtn.click();assert.strictEqual(state.today.mode,'smart');assert(state.today.queue.length>=5);
assert.strictEqual(E.lessonPanel.hidden,false,'A new topic starts with its explanation');
E.lessonToggle.click();assert.strictEqual(E.lessonPanel.hidden,true);

function all(node){return node.children.reduce(function(list,n){return list.concat(n,all(n));},[]);}
function button(text){return all(E.curriculumForm).find(function(n){return n.dataset.answer===text;});}
function story(){
  E.storyTimesBtn.click();
  var q=C.question('storyTimes','groups');app.api.renderCurriculum('k:storyTimes:groups',q);return q;
}
state.today.completed=true;
var q=story(),r=state.curriculumSkills['k:storyTimes:groups'];
assert(!button('')&&!all(E.curriculumForm).some(function(n){return n.type==='submit';}),'No calculation before the way is found');
button(q.story.answer).click();
var input=all(E.curriculumForm).find(function(n){return n.attributes['aria-label']===q.fields[0].label;});
input.value=q.fields[0].value;E.curriculumForm.onsubmit({preventDefault:function(){}});
assert.strictEqual(r.correctCount,1);assert.strictEqual(r.recent,'1');assert.strictEqual(state.approach.mul.right,1);
q=story();r.lastLevelDate=null;var box=r.box,wrong=q.story.options.find(function(o){return o.text!==q.story.answer&&o.op!=='mul';});
button(wrong.text).click();assert.strictEqual(r.wrongCount||0,0,'A wrong way is not yet a wrong answer');
button(q.story.answer).click();
input=all(E.curriculumForm).find(function(n){return n.attributes['aria-label']===q.fields[0].label;});
input.value=q.fields[0].value;E.curriculumForm.onsubmit({preventDefault:function(){}});
assert.strictEqual(r.correctCount,2);assert.strictEqual(r.recent,'1h');assert.strictEqual(r.box,box,'Solved with help: no rise');
assert.strictEqual(state.approach.mul.wrong,1);assert.strictEqual(state.approach.mul.as[wrong.op],1);

// ---- Summit trail: height never falls, the pet greets after a pause
assert.deepStrictEqual(J.at(0),[58,600]);assert.deepStrictEqual(J.at(1).map(Math.round),[214,98]);
Object.keys(J.pets).forEach(function(kind){['happy','calm','missed','cheer'].forEach(function(m){[0,8].forEach(function(g){assert(!/undefined|NaN/.test(J.pet(kind,m,g)));});});});
[0,.5,1].forEach(function(s){assert(!/undefined|NaN/.test(J.scene(s)));});
var days=function(a,b){return Math.round((Date.parse(b)-Date.parse(a))/864e5);};
var j=J.normalize({pet:'unicorn',petName:'Ein viel zu langer Name für ein Tier',peak:7,lastVisit:'x'});
assert.strictEqual(j.pet,'');assert.strictEqual(j.petName.length,20);assert.strictEqual(j.peak,1);assert.strictEqual(j.lastVisit,null);
J.visit(j,'2026-12-10',days);assert.strictEqual(J.mood(j,false),'calm','First visit');
J.visit(j,'2026-12-11',days);assert.strictEqual(J.mood(j,false),'calm','Next day');
J.visit(j,'2026-12-16',days);assert.strictEqual(J.mood(j,false),'missed');assert.strictEqual(J.mood(j,true),'happy','Practice cheers it up');
assert.strictEqual(j.peak,1,'A pause costs no height');
E.journeyBtn.click();assert(E['screen-journey'].classList.contains('active'));
var peak=state.journey.peak;assert(peak>0);
Object.keys(state.curriculumSkills).forEach(function(k){state.curriculumSkills[k].recent='0000';});
api.renderHome();assert(state.journey.peak>=peak,'Mistakes cost no height');

// ---- Migration: full grade 4 plans grow, narrower plans stay
function migrate(list){var p=api.defaultProfile();p.config.curriculumVersion=3;p.config.allowedModes=list;delete p.journey;delete p.approach;return api.normalizeProfile(p);}
var grown=migrate(['mixed','columnAdd']);assert(grown.config.allowedModes.includes('smart')&&grown.config.allowedModes.includes('storyMulti'));
assert(grown.journey&&grown.approach);api.normalizeProfile(grown);assert.strictEqual(new Set(grown.config.allowedModes).size,grown.config.allowedModes.length);
assert.strictEqual(migrate(['mixed','roman']).config.allowedModes.join(),'mixed,roman');
console.log('OK: grade 4 story tasks, explanations, adaptive rounds, way-first flow, summit trail and migration.');
