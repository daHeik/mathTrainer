// Grade 4 generators: every new task type is checked many times for correct arithmetic.
require('../curriculum.js');var C=globalThis.TestCurriculum,assert=require('assert'),N=500;
var fresh=Object.keys(C.chapters).filter(function(c){return C.baseChapters.indexOf(c)<0;});
fresh.forEach(function(ch){C.chapters[ch].types.forEach(function(type){
  for(var i=0;i<N;i++){
    var q=C.question(ch,type),id=ch+':'+type+' '+q.prompt;
    assert(!/undefined|NaN|null/.test(q.prompt+q.explanation),id);
    if(q.column){var k=q.column;
      if(k.op==='div'){assert.equal(k.quotient*k.divisor+k.rest,k.dividend,id);assert(k.rest<k.divisor&&k.divisor<=10&&k.dividend<=99999&&k.dividend>=200,id);
        var rebuilt=k.steps.map(function(s){return s.product/k.divisor;}).join('');assert.equal(Number(rebuilt),k.quotient,id);
        assert.equal(k.steps[k.steps.length-1].below,k.rest,id);assert(type!=='rest'||k.rest>0);}
      else{assert(k.result>0&&k.result<=1999999,id);k.numbers.forEach(function(v){assert(Number.isInteger(v)&&v>0,id);});
        if(k.partials)assert.equal(k.partials[0]+k.partials[1],k.result,id);}
    }else{
      assert(q.fields.length,id);
      q.fields.forEach(function(f){
        assert(f.value!==''&&!/undefined|NaN/.test(f.value+f.label),id);
        if(f.options){assert(f.options.indexOf(f.value)>=0,id);assert(new Set(f.options).size===f.options.length,'doppelte Option '+id+' '+f.options);}
        else if(f.format==='decimal')assert(/^\d+,\d\d$/.test(f.value),id);
        else assert(/^\d+$/.test(f.value)&&Number(f.value)<=1000000,id+' = '+f.value);
      });
    }
  }
});});
assert.equal(C.word(101000),'einhunderteintausend');assert.equal(C.word(21001),'einundzwanzigtausendeins');
assert.equal(JSON.stringify(C.divisionSteps(3138,6).map(function(s){return [s.product,s.below];})),'[[30,13],[12,18],[18,0]]');
['borrow','big','mixed','zeros'].forEach(function(type){
  for(var i=0;i<200;i++){
    var c=C.question('colSub',type).column.numbers;
    assert(String(c[1]).split('').reverse().some(function(v,j){return Number(v)>Math.floor(c[0]/Math.pow(10,j))%10;}),'Needs unbundling: '+type+' '+c);
  }
});
// Number line with balloons: ticks, neighbours and both modes.
var seen={find:0,place:0,gap:0};
['thousand','tenThousand','hundredThousand'].forEach(function(type){
  var big={thousand:1000,tenThousand:10000,hundredThousand:100000}[type];
  for(var i=0;i<500;i++){
    var q=C.question('numberLine',type),v=q.visual,id='numberLine:'+type+' '+q.prompt;seen[q.balloons]++;
    assert.equal(v.kind,'balloons',id);assert.equal(v.big,big,id);assert.equal(v.small,big/10,id);
    assert(v.lo%big===0&&v.lo>=0&&v.lo+2*big<=1000000,'line stays inside 0..1 million '+id);
    assert.equal(q.balloons,v.mode,id);assert.equal(v.balloons.length,3,id);
    var ticks=v.balloons.map(function(b){return (b.value-v.lo)/v.small;});
    ticks.forEach(function(t,k){assert(Number.isInteger(t)&&t>0&&t<20&&t!==10,'on a small tick, not on a big one '+id);if(k)assert(t-ticks[k-1]>=3,'balloons do not touch '+id);});
    assert.equal(v.balloons.map(function(b){return b.label;}).join(''),'ABC',id);
    assert.equal(JSON.stringify(q.fields.map(function(f){return f.value;})),JSON.stringify(v.balloons.map(function(b){return String(b.value);})),id);
  }
});
assert(seen.find>150&&seen.place>150&&!seen.gap,'line types alternate find/place only: '+JSON.stringify(seen));
// Gap and table modes, plus the coach text for wrong answers.
var wholeGap=0,wholeTable=0,kinds={};
for(var g=0;g<600;g++){
  ['thousand','tenThousand','hundredThousand','gap','table'].forEach(function(type){
    var q=C.question('numberLine',type),id=type+' '+q.prompt;
    if(type!=='gap'&&type!=='table')return;
    if(q.coach.kind==='gap'){
      var k=q.coach;assert.equal(k.n-k.below+(k.above-k.n),k.whole?2*k.big:k.big,id);assert.equal(k.whole,k.n%k.big===0,id);if(k.whole){wholeGap++;assert(k.below>=0&&k.above<=1000000,id);}
      var bi=q.visual.balloons[0],idx=(bi.value-q.visual.lo)/q.visual.small;assert(Number.isInteger(idx)&&idx>=0&&idx<=20,'balloon on the line '+id);assert(!k.whole||idx===10,'whole unit sits on the middle tick '+id);
      assert.equal(q.fields[0].value,String(k.n-k.below),id);assert.equal(q.fields[1].value,String(k.above-k.n),id);
    }
    if(q.neighborTable){
      var n=q.neighborTable.number,s=q.neighborTable.step,f=q.fields.map(function(x){return Number(x.value);});
      assert.equal(f.length,4,id);assert(f[0]<f[1]&&f[1]<n+(n%s===0?0:0.5)&&f[1]<n&&n<f[2]&&f[2]<f[3],'order '+id);
      assert.equal(f[1]-f[0],s,id);assert.equal(f[3]-f[2],s,id);assert.equal(f[2]-f[1],n%s===0?2*s:s,'whole units are two steps apart '+id);
      assert(f.every(function(x){return x>=0&&x<=1000000&&x%s===0;}),id);if(n%s===0)wholeTable++;
    }
    // Wrong answers: always a hint with a memory aid, never garbage.
    var right=q.fields.map(function(x){return Number(x.value);}),wrong=right.map(function(x,i){return i===0?x+(q.coach.small||q.coach.step||1000):x;});
    [wrong,right.map(function(x){return 0;}),right.slice().reverse()].forEach(function(attempt){
      var text=C.coach(q,attempt);kinds[q.coach.kind]=(kinds[q.coach.kind]||0)+1;
      assert(!/undefined|NaN|null/.test(text),'coach text '+id+' '+text);assert(/Merke/.test(text),'memory aid '+id);
    });
  });
}
assert(wholeGap>60&&wholeTable>100,'whole units are asked on purpose: '+wholeGap+' / '+wholeTable);
assert.equal(C.coach(C.question('numberLine','table'),null),'');
[1,2,3].forEach(function(count){['thousand','tenThousand','hundredThousand'].forEach(function(type){for(var i=0;i<200;i++){
  var q=C.question('numberLine',type,{balloons:count}),id=count+' '+type+' '+q.prompt;
  assert.equal(q.visual.balloons.length,count,id);assert.equal(q.fields.length,count,id);assert.equal(q.weight,count,id);
  assert(!/undefined|NaN/.test(q.prompt+q.explanation),id);
}});});
assert.equal(C.question('numberLine','thousand').visual.balloons.length,3,'three balloons by default');
assert.equal(C.question('numberLine','gap',{balloons:2}).fields.length,2,'a distance task keeps its two fields');
console.log('OK: grade 4 generators, '+fresh.length+' chapters: written arithmetic, quantities, time, numbers to one million, estimating.');
