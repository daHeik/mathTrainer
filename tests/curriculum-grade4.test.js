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
console.log('OK: grade 4 generators, '+fresh.length+' chapters: written arithmetic, quantities, time, numbers to one million, estimating.');
