/* Tierische Leckerbude, MIT: rules only, no drawing. The host owns pause, frames and credits. */
(function(global){
  'use strict';
  var DISHES=['donut','cake','burger','fries','ice','berry','choco','pizza','lime'];
  var NAMES={donut:'Erdbeer-Donut',cake:'Torte',burger:'Burger',fries:'Pommes',ice:'Eis',berry:'Beerenlimo',choco:'Schoko-Donut',pizza:'Pizza',lime:'Limettenlimo'};
  var SPECIES=['dog','bunny','bear','cat','frog','penguin','chick','fox','pig'];
  // flawless: the goal only counts without a wrong dish or a lost guest.
  // memory: the order bubble closes after a moment. prize: credits for reaching the goal.
  var LEVELS={
    easy:{title:'Leicht',duration:30,goal:12,seats:2,dishes:6,maxOrder:2,patience:11,perDish:2,gap:.5,memory:0,prize:0},
    medium:{title:'Mittel',duration:30,goal:16,seats:3,dishes:9,maxOrder:3,patience:7.5,perDish:1.6,gap:.4,memory:0,prize:0},
    hard:{title:'Schwer',duration:30,goal:18,seats:3,dishes:9,maxOrder:4,patience:4.4,perDish:1.1,gap:.2,memory:1.5,flawless:true,prize:3}
  };
  var LIVES=3,ATTEMPTS=3,ENTER=.5,EAT=.75,LEAVE=.7;
  function create(level,random){
    var L=LEVELS[level];if(!L)throw new Error('unknown level '+level);
    var g={kind:'kiosk',level:level,rules:L,random:random||Math.random,running:false,active:true,pausedAt:null,attempt:0,best:0,bestServed:0,events:[],serial:0,lastSpecies:null};
    prepare(g);return g;
  }
  // One credit buys up to three short attempts. Each one starts fresh; the best score counts.
  function prepare(g){
    g.elapsed=0;g.score=0;g.served=0;g.lives=LIVES;g.combo=0;g.bestCombo=0;g.mistakes=0;g.result=null;g.seats=[];
    for(var i=0;i<g.rules.seats;i++)g.seats.push({guest:null,nextAt:.1+i*.4});
  }
  function start(g){if(g.running||!g.active)return false;if(g.result)prepare(g);g.attempt++;g.running=true;return true;}
  function emit(g,type,data){var e=data||{};e.type=type;g.events.push(e);}
  function pick(g,list){return list[Math.floor(g.random()*list.length)];}
  function arrive(g,seat,index){
    var L=g.rules,progress=Math.min(1,Math.max(g.elapsed/L.duration,g.served/L.goal));
    var most=Math.min(L.maxOrder,1+Math.floor(progress*L.maxOrder+.35)),n=1+Math.floor(g.random()*most);
    var menu=DISHES.slice(0,L.dishes),order=[];
    while(order.length<n)order.push({dish:menu.splice(Math.floor(g.random()*menu.length),1)[0],done:false});
    var busy=g.seats.map(function(s){return s.guest&&s.guest.species;});
    var species=pick(g,SPECIES.filter(function(s){return busy.indexOf(s)<0&&s!==g.lastSpecies;}));
    g.lastSpecies=species;
    var patience=(L.patience+L.perDish*n)*(1-.15*progress);
    seat.guest={id:++g.serial,species:species,look:Math.floor(g.random()*4),order:order,state:'enter',age:0,patience:patience,left:patience,hideIn:L.memory?L.memory+.6*n:Infinity,bite:0};
    emit(g,'arrive',{seat:index});
  }
  function finish(g,result){g.running=false;g.result=result;if(result==='win')g.score+=Math.round((g.rules.duration-g.elapsed)*50);
    g.best=Math.max(g.best,g.score);g.bestServed=Math.max(g.bestServed,g.served);g.active=result!=='win'&&g.attempt<ATTEMPTS;emit(g,result);}
  function advance(g,dt){
    if(!g.running||g.pausedAt!==null||!(dt>0)||!isFinite(dt))return;
    for(var left=dt;left>1e-9&&g.running;left-=1/60)step(g,Math.min(left,1/60));
  }
  function step(g,dt){
    g.elapsed=Math.min(g.rules.duration,g.elapsed+dt);
    for(var i=0;i<g.seats.length&&g.running;i++){
      var seat=g.seats[i],q=seat.guest;
      if(!q){if(g.elapsed>=seat.nextAt)arrive(g,seat,i);continue;}
      q.age+=dt;q.bite=Math.max(0,q.bite-dt);
      if(q.state==='enter'){if(q.age>=ENTER){q.state='wait';q.age=0;}}
      else if(q.state==='wait'){
        q.left-=dt;q.hideIn-=dt;
        if(q.left<=0){
          q.left=0;q.state='angry';q.age=0;g.lives--;g.mistakes++;g.combo=0;emit(g,'angry',{seat:i});
          if(g.lives<=0)finish(g,'lose');
        }
      }else if(q.age>=(q.state==='happy'?EAT:LEAVE)){seat.guest=null;seat.nextAt=g.elapsed+g.rules.gap;}
    }
    if(g.running&&g.elapsed>=g.rules.duration)finish(g,'timeup');
  }
  function orderVisible(g,q){return q.state==='wait'&&(q.hideIn>0||q.left<q.patience*.3);}
  // One tap serves the most impatient guest who still needs this dish.
  function serve(g,dish){
    if(!g.running||g.pausedAt!==null||DISHES.indexOf(dish)<0||DISHES.indexOf(dish)>=g.rules.dishes)return null;
    var best=-1,item=null;
    g.seats.forEach(function(s,i){
      var q=s.guest;if(!q||q.state!=='wait')return;
      var want=q.order.filter(function(o){return !o.done&&o.dish===dish;})[0];
      if(want&&(best<0||q.left<g.seats[best].guest.left)){best=i;item=want;}
    });
    if(best<0){
      if(!g.seats.some(function(s){return s.guest&&s.guest.state==='wait';}))return null; // nobody to annoy
      g.combo=0;g.mistakes++;
      g.seats.forEach(function(s){var q=s.guest;if(q&&q.state==='wait'){q.left=Math.max(.4,q.left-1);q.hideIn=Math.max(q.hideIn,1.2);}});
      emit(g,'wrong',{dish:dish});return {ok:false};
    }
    var q=g.seats[best].guest;item.done=true;q.bite=.3;
    g.combo++;g.bestCombo=Math.max(g.bestCombo,g.combo);
    var gain=100*multiplier(g),complete=q.order.every(function(o){return o.done;});
    if(complete){gain+=Math.round(100*q.left/q.patience);q.state='happy';q.age=0;g.served++;}
    g.score+=gain;emit(g,'serve',{seat:best,dish:dish,gain:gain,complete:complete});
    if(g.served>=g.rules.goal)finish(g,g.rules.flawless&&g.mistakes?'flawed':'win');
    return {ok:true,seat:best,complete:complete};
  }
  function multiplier(g){return Math.min(4,1+Math.floor(g.combo/8));}
  // wonToday: the host remembers per child whether today's prize is already paid.
  function prize(g,wonToday){return g.result==='win'&&!wonToday?g.rules.prize:0;}
  var api={DISHES:DISHES,NAMES:NAMES,SPECIES:SPECIES,LEVELS:LEVELS,LIVES:LIVES,ATTEMPTS:ATTEMPTS,ENTER:ENTER,EAT:EAT,LEAVE:LEAVE,create:create,start:start,advance:advance,serve:serve,orderVisible:orderVisible,multiplier:multiplier,prize:prize};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.Kiosk=api;
})(typeof window!=='undefined'?window:this);
