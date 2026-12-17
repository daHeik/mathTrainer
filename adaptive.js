/* Lernweg und adaptive Auswahl. Reine Rechenlogik ohne DOM und ohne Speicherzugriff: app.js reicht Lernstände hinein. */
(function(root){
  'use strict';
  // Own suggestion for the order. The curriculum 3/4 does not prescribe one; every stage builds on the ones before.
  var STAGES=[
    {id:'base',title:'Einmaleins',camp:'Talstation',modes:['mixed','hundreds','remainder','terms']},
    {id:'head',title:'Schlau rechnen',camp:'Almwiese',modes:['mental','storyDetect','storyPlus','storyTimes','semiMultiply','semi','semiFree','semiRest']},
    {id:'numbers',title:'Große Zahlen',camp:'Waldhütte',modes:['numbers10000','numbersMillion','numberLine','estimate']},
    {id:'column',title:'Schriftlich rechnen',camp:'Felsentor',modes:['columnAdd','columnSub','columnMul','written','columnDiv']},
    {id:'sizes',title:'Größen und Zeit',camp:'Bergsee',modes:['quantities','time','storyMoney','storyTime','storySize']},
    {id:'geometry',title:'Geometrie',camp:'Murmeltierbau',modes:['shapes','symmetry','area','cubes','scale','storyGeo']},
    {id:'data',title:'Daten und Zufall',camp:'Schneefeld',modes:['data','chance','combi','storyData']},
    {id:'summit',title:'Knobeln für den Übertritt',camp:'Gipfelgrat',modes:['patterns','riddles','storyMulti','wordProblems']}
  ];
  // What to go back to when a task fails twice in one round.
  var BASIS={hundreds:'mixed',remainder:'mixed',semiMultiply:'mixed',semi:'mixed',semiFree:'semi',semiRest:'remainder',estimate:'numbersMillion',numbersMillion:'numbers10000',
    columnSub:'columnAdd',columnMul:'mixed',columnDiv:'written',written:'mixed',storyPlus:'storyDetect',storyTimes:'storyDetect',storyMoney:'storyTimes',storyTime:'time',storySize:'quantities',
    storyGeo:'area',storyData:'data',storyMulti:'storyTimes',wordProblems:'storyDetect',area:'mixed',scale:'quantities',combi:'mixed',patterns:'mental',riddles:'mental'};

  // 0..1 from the last eight answers, newer ones count more. h = right only after a hint.
  function score(record){
    var r=String(record&&record.recent||''),sum=0,weight=0;
    if(!r){var c=Number(record&&record.correctCount)||0,w=Number(record&&record.wrongCount)||0;return c+w?(c+1)/(c+w+2):0;}
    for(var i=0;i<r.length;i++){sum+=(i+1)*(r.charAt(i)==='1'?1:r.charAt(i)==='h'?.5:0);weight+=i+1;}
    return (sum+.5)/(weight+1);
  }
  function remember(record,mark){record.recent=(String(record.recent||'')+mark).slice(-8);}
  function attempts(record){return (Number(record.correctCount)||0)+(Number(record.wrongCount)||0);}
  function needed(count){return Math.max(1,Math.min(10,Math.ceil(count*.6)));}
  // State of one topic. share (0..1) grows with every task that sits, so each round moves the marker.
  function status(records){
    var seen=records.filter(function(r){return attempts(r)>0;}),tries=0,sum=0,weight=0,share=0;
    seen.forEach(function(r){var n=Math.min(8,attempts(r)),s=score(r);tries+=attempts(r);sum+=s*n;weight+=n;share+=s*(.5+.25*Math.min(2,Number(r.box)||0));});
    var rate=weight?sum/weight:0,need=needed(records.length);
    share=Math.min(1,share/need);
    var name=!tries?'new':tries>=3&&rate<.7?'weak':tries>=6&&rate>=.8&&seen.length>=need?'secure':'learning';
    if(name==='secure')share=Math.max(share,.8);
    return {name:name,rate:rate,tries:tries,share:records.length?share:0,seen:seen.length,total:records.length};
  }
  // A topic is passed (the path goes on) after three tries with at least 70 %.
  function passed(s){return s.tries>=3&&s.rate>=.7;}

  // units: [{mode, skills:[{key,record}]}] in path order. Returns [{key,mode,why}] with why = weak, due, new, easy.
  function plan(units,size,today,random){
    random=random||Math.random;
    var all=[],weak=[],due=[],fresh=[],deeper=[],easy=[],later=[],chosen=[],perMode={};
    units=units.filter(function(u){return u.skills.length;});
    units.forEach(function(u){
      var s=status(u.skills.map(function(k){return k.record;})),unseen=[];
      u.skills.forEach(function(k){
        var item={key:k.key,mode:u.mode,score:score(k.record),due:k.record.dueDate||'',box:Number(k.record.box)||0,tie:random()};
        all.push(item);
        if(!attempts(k.record))unseen.push(item);
        else if(item.score<.7)weak.push(item);
        else if(item.due<=today)due.push(item);
        else later.push(item);
        if(attempts(k.record)&&item.score>=.8)easy.push(item);
      });
      // Within a topic the generators are ordered from easy to hard; facts are drawn at random.
      if(u.mode==='mixed'||u.mode==='hundreds'||u.mode==='remainder')unseen.sort(function(x,y){return x.tie-y.tie;});
      if(!unseen.length)return;
      if(passed(s))deeper.push(unseen[0]);else if(s.name!=='weak')fresh.push(unseen[0]);
    });
    function by(f){return function(x,y){return f(x)-f(y)||x.tie-y.tie;};}
    weak.sort(by(function(x){return x.score;}));
    due.sort(function(x,y){return x.due<y.due?-1:x.due>y.due?1:x.box-y.box||x.tie-y.tie;});
    later.sort(by(function(x){return x.score;}));
    deeper.sort(by(function(x){return x.tie;}));easy.sort(by(function(x){return x.tie;}));
    fresh=fresh.slice(0,3);
    function take(list,count,why,cap){
      for(var i=0;i<list.length&&count>0&&chosen.length<size;i++){
        var x=list[i];if(chosen.some(function(c){return c.key===x.key;})||cap&&(perMode[x.mode]||0)>=cap)continue;
        chosen.push({key:x.key,mode:x.mode,why:why});perMode[x.mode]=(perMode[x.mode]||0)+1;count--;
      }
    }
    // Half of the round goes to weak spots, a quarter to reviews, the rest to new things. One sure task opens it.
    if(size>=5)take(easy,1,'easy');
    take(weak,Math.ceil(size/2),'weak',2);
    take(due,Math.ceil(size/4),'due',2);
    // Many open weak spots: first repair, then something new.
    if(weak.length<8)take(fresh,Math.max(1,Math.floor(size/4)),'new');
    take(deeper,1,'new');
    [[weak,'weak'],[due,'due'],[fresh,'new'],[deeper,'new'],[later,'due'],[all,'new']].forEach(function(l){take(l[0],size,l[1],l[0]===all?0:3);});
    for(var i=0;all.length&&chosen.length<size;i++)chosen.push({key:chosen[i%chosen.length].key,mode:chosen[i%chosen.length].mode,why:chosen[i%chosen.length].why});
    return mix(chosen);
  }
  // Keep the opener, then never the same topic twice in a row if it can be avoided.
  function mix(list){
    if(list.length<3)return list;
    var rest=list.slice(),out=[rest.shift()];
    while(rest.length){
      var last=out[out.length-1].mode,counts={};rest.forEach(function(x){counts[x.mode]=(counts[x.mode]||0)+1;});
      var best=-1;rest.forEach(function(x,i){if(x.mode!==last&&(best<0||counts[x.mode]>counts[rest[best].mode]))best=i;});
      out.push(rest.splice(best<0?0:best,1)[0]);
    }
    return out;
  }
  // Share of the whole path, 0..1.
  function progress(statuses){return statuses.length?statuses.reduce(function(s,x){return s+x.share;},0)/statuses.length:0;}
  root.SmartTrainer={stages:STAGES,basis:BASIS,score:score,remember:remember,status:status,passed:passed,plan:plan,mix:mix,progress:progress};
})(typeof window !== 'undefined' ? window : globalThis);
