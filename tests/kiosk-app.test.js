'use strict';
// Run with: node tests/kiosk-app.test.js
// Tierische Leckerbude inside the real app: one credit per game, one prize a day.
// Keep this file identical in all apps.
var assert=require('assert'),fs=require('fs'),path=require('path'),boot=require('./arcade-boot');
var Kiosk=require('../arcade/kiosk.js');
function app(){var b=boot();b.context.Path2D=function(){};return b;}
// Serves every waiting guest correctly until the attempt is over, in frames of 50 ms.
function play(b,mistake){
  var x=b.context,n=0;
  while(x.kioskGame.running&&n++<5000){
    b.clock.now+=50;x.kioskStep(b.clock.now);
    var g=x.kioskGame,q=g.seats.map(function(s){return s.guest;}).filter(function(v){return v&&v.state==='wait';})[0];
    if(!q||n%4)continue;
    if(mistake){var wrong=Kiosk.DISHES.slice(0,g.rules.dishes).find(function(d){return !g.seats.some(function(s){return s.guest&&s.guest.order.some(function(o){return o.dish===d;});});});if(wrong){x.kioskServe(wrong);mistake=false;continue;}}
    x.kioskServe(q.order.find(function(o){return !o.done;}).dish);
  }
  for(n=0;n<40;n++){b.clock.now+=50;x.kioskStep(b.clock.now);}
}
var b=app(),x=b.context,reward=b.api.state().reward;
reward.availablePlays=5;
x.startKioskGame(false);assert.strictEqual(reward.availablePlays,5,'opening is free');
b.el.kioskHardBtn.click();assert.strictEqual(reward.availablePlays,4,'the first attempt costs one credit');
play(b,true);assert.strictEqual(x.kioskGame.result,'flawed');assert.strictEqual(reward.availablePlays,4,'no prize with a mistake');assert.strictEqual(b.el.kioskNextBtn.hidden,false);
b.el.kioskNextBtn.click();assert.strictEqual(reward.availablePlays,4,'the second attempt is included');
play(b);assert.strictEqual(x.kioskGame.result,'win');assert.strictEqual(reward.availablePlays,7,'a flawless hard attempt pays three');
assert(/^\d{4}-\d{2}-\d{2}$/.test(reward.kioskWonDay));assert(reward.bestKioskScore>0);assert.strictEqual(reward.kioskLeaderboard.length,1);
b.el.kioskAgainBtn.click();assert.strictEqual(x.kioskGame,null);
x.startKioskGame(false);b.el.kioskHardBtn.click();play(b);assert.strictEqual(x.kioskGame.result,'win');assert.strictEqual(reward.availablePlays,6,'second win on the same day pays nothing');
reward.kioskWonDay='2020-01-01';x.startKioskGame(false);b.el.kioskHardBtn.click();play(b);assert.strictEqual(reward.availablePlays,8,'a new day pays again');
x.startKioskGame(false);b.el.kioskEasyBtn.click();play(b);assert.strictEqual(x.kioskGame.result,'win');assert.strictEqual(reward.availablePlays,7,'easy has no prize');
// Pause, demo and the last credit.
x.startKioskGame(true);b.el.kioskHardBtn.click();b.el.kioskPauseBtn.click();var t=x.kioskGame.elapsed;b.clock.now+=5000;x.kioskStep(b.clock.now);assert.strictEqual(x.kioskGame.elapsed,t,'pause');b.el.kioskPauseBtn.click();
var boards=reward.kioskLeaderboard.length;play(b);assert.strictEqual(reward.availablePlays,7,'a demo neither costs nor pays');assert.strictEqual(reward.kioskLeaderboard.length,boards);
reward.availablePlays=0;x.startKioskGame(false);
// The saved profile keeps the day of the prize, so a reload cannot win twice.
reward.kioskWonDay='2026-12-15';b.api.save();var again=boot({storage:b.storage});assert.strictEqual(again.api.state().reward.kioskWonDay,'2026-12-15');
// Where the app syncs, the server must pay the same amount.
var server=path.join(__dirname,'..','server','sync_server.py');
if(fs.existsSync(server))assert.strictEqual(Number(fs.readFileSync(server,'utf8').match(/WIN_PRIZE = (\d+)/)[1]),Kiosk.LEVELS.hard.prize,'server prize');
console.log('OK: Leckerbude costs one credit, pays one flawless hard win a day and survives reload, pause and demo.');
