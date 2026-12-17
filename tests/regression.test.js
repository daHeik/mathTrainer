'use strict';
// Run with: node tests/regression.test.js [filter]
// Boots the real app with a minimal DOM stand-in; no browser or user data.
var assert = require('assert');
var fs = require('fs');
var vm = require('vm');
var path = require('path');
var ROOT = path.join(__dirname, '..');
function read(file){ return fs.readFileSync(path.join(ROOT, file), 'utf8'); }
var html = read('index.html');
var KEY = 'km_1x1_trainer_v2';

function boot(options){
  options = options || {};
  var elements = {}, storage = options.storage || {}, alerts = [], blobs = [], timers = [];
  var listeners = { document:{}, window:{} };
  var clock = { day:options.day || '2026-03-02', now:1000 };
  function Element(){
    this.children = []; this.events = {}; this.attributes = {}; this.dataset = {};
    this.style = { setProperty:function(k, v){ this[k] = v; } };
    this.value = ''; this.className = ''; this.hidden = false; this._text = '';
    var classes = new Set();
    this.classList = {
      add:function(v){ classes.add(v); }, remove:function(v){ classes.delete(v); },
      contains:function(v){ return classes.has(v); },
      toggle:function(v, on){ if (on === undefined) on = !classes.has(v); if (on) classes.add(v); else classes.delete(v); }
    };
  }
  var proto = Element.prototype;
  proto.addEventListener = function(n, f){ this.events[n] = f; };
  proto.appendChild = function(c){ this.children.push(c); return c; };
  proto.insertBefore = proto.appendChild;
  proto.setAttribute = function(k, v){ this.attributes[k] = String(v); };
  proto.removeAttribute = function(k){ delete this.attributes[k]; };
  proto.getAttribute = function(k){ return this.attributes[k] || ''; };
  proto.getClientRects = function(){ return [{}]; };
  proto.blur = proto.focus = proto.setSelectionRange = proto.scrollIntoView = function(){};
  proto.remove = function(){};
  proto.click = function(){ if (this.events.click) this.events.click({ preventDefault:function(){} }); };
  proto.querySelector = function(){ return new Element(); };
  proto.querySelectorAll = function(){ return []; };
  proto.getBoundingClientRect = function(){ return { left:0, top:0, width:480, height:640, bottom:640 }; };
  proto.getContext = function(){
    return new Proxy({
      measureText:function(){ return { width:1 }; },
      createLinearGradient:function(){ return { addColorStop:function(){} }; },
      createRadialGradient:function(){ return { addColorStop:function(){} }; }
    }, { get:function(t, k){ return k in t ? t[k] : function(){}; } });
  };
  Object.defineProperty(proto, 'textContent', {
    get:function(){ return this._text + this.children.map(function(c){ return c.textContent; }).join(''); },
    set:function(v){ this._text = String(v); this.children = []; }
  });
  Object.defineProperty(proto, 'innerHTML', { get:function(){ return ''; }, set:function(){ this.children = []; } });
  Array.from(html.matchAll(/<[a-z][a-z0-9]*\b[^>]*\bid="([^"]+)"[^>]*>/g)).forEach(function(m){
    var node = elements[m[1]] = new Element(); node.id = m[1];
    node.hidden = /\shidden(\s|>|$)/.test(m[0]);
  });
  var FakeDate = class extends Date {
    constructor(...args){ if (args.length) super(...args); else super(clock.day + 'T12:00:00'); }
    static now(){ return new FakeDate().getTime() + clock.now; }
  };
  var context = {
    console:console, Date:FakeDate, Math:Object.create(Math), Set:Set, URL:{ createObjectURL:function(){ return 'blob:x'; }, revokeObjectURL:function(){} },
    Blob:function(parts){ blobs.push(parts.join('')); },
    FileReader:function(){ var self = this; this.readAsText = function(file){ self.result = file.text; self.onload(); }; },
    alert:function(m){ alerts.push(m); }, confirm:function(){ return true; },
    document:{
      documentElement:new Element(), activeElement:null, body:new Element(), hidden:false,
      getElementById:function(id){ return elements[id] || null; },
      querySelector:function(s){
        if (s === '.screen.active') return Object.values(elements).find(function(n){ return /^screen-/.test(n.id) && n.classList.contains('active'); }) || null;
        if (s === '.modal-overlay.active') return null;
        return new Element();
      },
      querySelectorAll:function(){ return []; },
      createElement:function(){ return new Element(); },
      createElementNS:function(){ return new Element(); },
      createTextNode:function(v){ var n = new Element(); n.textContent = v; return n; },
      addEventListener:function(n, f){ (listeners.document[n] = listeners.document[n] || []).push(f); }
    },
    window:{ scrollTo:function(){}, addEventListener:function(n, f){ (listeners.window[n] = listeners.window[n] || []).push(f); }, matchMedia:options.matchMedia },
    localStorage:{
      getItem:function(k){ return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
      setItem:function(k, v){ if (context.quotaFull) throw new Error('QuotaExceededError'); storage[k] = String(v); }
    },
    performance:{ now:function(){ return clock.now; } },
    location:{ search:'', protocol:'file:', reload:function(){ context.reloaded = true; } }, navigator:{},
    setTimeout:function(f){ timers.push(f); return timers.length; }, clearTimeout:function(){},
    requestAnimationFrame:function(){ return 1; }, cancelAnimationFrame:function(){}
  };
  vm.createContext(context);
  vm.runInContext(options.curriculum || read('curriculum.js'), context);
  ['grade4.js', 'lessons.js', 'adaptive.js', 'journey.js'].forEach(function(f){ vm.runInContext(read(f), context); });
  ['SmartTrainer', 'SummitJourney', 'MathLessons'].forEach(function(n){ context[n] = context.window[n]; });
  ['arcade/records.js', 'arcade/arcade-extra.js', 'arcade/frog-punch.js', 'arcade/chicken-shooter.js'].forEach(function(f){ vm.runInContext(read(f), context); });
  context.ArcadeRecords = context.window.ArcadeRecords;
  vm.runInContext(require('./arcade-hook')(), context);
  context.ArcadeRuntime = context.window.ArcadeRuntime;
  context.VocabArcade = context.window.VocabArcade;
  context.FrogPunch = context.window.FrogPunch;
  context.ChickenShooter = context.window.ChickenShooter;
  var source = read('app.js').replace(/\}\)\(\);\s*$/, 'globalThis.testApi={state:function(){return state;},root:function(){return root;},save:saveState,' +
    'startSession:startSession,onAnswer:onAnswer,applyAnswerResult:applyAnswerResult,renderHome:renderHome,defaultProfile:defaultProfile,' +
    'normalizeProfile:normalizeProfile,renderCurriculumQuestion:renderCurriculumQuestion,chapterKeys:chapterKeys,curriculum:curriculum,' +
    'ensureFactPool:ensureFactPool,todayStr:todayStr,startArcadeGame:startArcadeGame,beginArcadeAttempt:beginArcadeAttempt,loseArcadeAttempt:loseArcadeAttempt,' +
    'startFlappyGame:startFlappyGame,flap:flapRewardBird,crashFlappy:crashFlappyBird,startTowerGame:startTowerGame,placeTower:placeTowerBlock,crashTower:crashTowerBlock,' +
    'startGravityGame:startGravityGame,gravityTap:gravityTap,loseGravity:loseGravityAttempt,startRewardGame:startRewardGame,jump:jumpRewardDino,' +
    'games:function(){return {arcade:arcadeGames,flappy:flappyGame,tower:towerGame,gravity:gravityGame,dino:rewardGame};}};\n})();');
  vm.runInContext(source, context);
  return {
    context:context, api:context.testApi, elements:elements, storage:storage, alerts:alerts, blobs:blobs, timers:timers,
    listeners:listeners, clock:clock,
    fire:function(target, name, event){ (listeners[target][name] || []).forEach(function(f){ f(event || {}); }); }
  };
}

// A stored root with one child that has visible progress.
function seed(){
  var app = boot();
  var p = app.api.state();
  p.config.childName = 'Testkind';
  p.stickers = [{ date:'2026-03-01', emoji:'⭐' }];
  p.reward.availablePlays = 3;
  app.api.save();
  return app.storage[KEY];
}

var tests = [];
function test(name, fn){ tests.push({ name:name, fn:fn }); }

// ---- 1. Load errors must never overwrite stored profiles ----
[
  ['truncated JSON', function(raw){ return raw.slice(0, raw.length - 20); }],
  ['broken sticker list', function(raw){ var r = JSON.parse(raw); r.profiles.p1.stickers = [null]; return JSON.stringify(r); }],
  ['second profile is null', function(raw){ var r = JSON.parse(raw); r.profiles.p2 = null; return JSON.stringify(r); }],
  ['active profile missing', function(raw){ var r = JSON.parse(raw); r.activeProfileId = 'gone'; return JSON.stringify(r); }]
].forEach(function(spec){
  test('load error keeps the stored data: ' + spec[0], function(){
    var broken = spec[1](seed());
    var app = boot({ storage:{ km_1x1_trainer_v2:broken } });
    app.api.save();
    assert.strictEqual(app.storage[KEY], broken, 'stored string was overwritten');
    assert.strictEqual(app.storage[KEY + '_unlesbar'], broken, 'copy of the unreadable data');
    assert.strictEqual(app.elements.storageNotice.hidden, false, 'notice is visible');
    app.elements.exportBtn.click();
    assert.strictEqual(app.blobs[app.blobs.length - 1], broken, 'export hands out the stored data');
  });
});
test('load error from a stale curriculum.js keeps the stored data', function(){
  var raw = seed();
  var day = JSON.parse(raw);
  day.profiles.p1.history = { '2026-03-01':{ attempts:1, correct:1, wrong:0, totalResponseMs:900 } };
  raw = JSON.stringify(day);
  var app = boot({ storage:{ km_1x1_trainer_v2:raw }, curriculum:read('curriculum.js') + '\ndelete window.TestCurriculum.baseChapters;' });
  assert.strictEqual(app.storage[KEY], raw);
});
test('a valid import after a load error saves again', function(){
  var good = seed(), app = boot({ storage:{ km_1x1_trainer_v2:'{broken' } });
  app.elements.importFile.files = [{ text:good }];
  app.elements.importFile.events.change();
  assert.strictEqual(JSON.parse(app.storage[KEY]).profiles.p1.config.childName, 'Testkind');
  assert.strictEqual(app.elements.storageNotice.hidden, true);
});
test('app scripts carry the release version in index.html and sw.js', function(){
  var version = html.match(/id="appVersion">Version (\d+)/)[1], sw = read('sw.js');
  ['app.js', 'curriculum.js', 'grade4.js', 'lessons.js', 'adaptive.js', 'journey.js', 'arcade/records.js', 'arcade/arcade-extra.js', 'arcade/frog-punch.js', 'arcade/chicken-shooter.js', 'blank-paper.js', 'styles.css'].forEach(function(file){
    assert(html.indexOf('"' + file + '?v=' + version + '"') !== -1, file + ' versioned in index.html');
    assert(sw.indexOf('"./' + file + '?v=' + version + '"') !== -1, file + ' versioned in sw.js');
  });
});

// ---- 3. Day rollover ----
test('practice after midnight counts for the new day (bonus button)', function(){
  var app = boot(), p = app.api.state();
  p.today.completed = true; p.streak = 1; p.lastCompletedDate = '2026-03-02';
  p.stickers = [{ date:'2026-03-02', emoji:'⭐' }];
  app.clock.day = '2026-03-03';
  app.elements.bonusBtn.click();
  assert.strictEqual(p.today.date, '2026-03-03');
  assert.strictEqual(p.today.bonus, false, 'first round of a new day is not a bonus round');
});
test('practice after midnight counts for the new day (topic button)', function(){
  var app = boot(), p = app.api.state();
  app.clock.day = '2026-03-03';
  app.elements.hundredsBtn.click();
  assert.strictEqual(p.today.date, '2026-03-03');
  assert.strictEqual(p.today.mode, 'hundreds');
});
test('returning to the app on a new day refreshes the home screen', function(){
  var app = boot(), p = app.api.state();
  app.api.renderHome();
  app.clock.day = '2026-03-03';
  app.fire('document', 'visibilitychange');
  assert.strictEqual(p.today.date, '2026-03-03');
});

// ---- 4. Slow but correct written work must advance ----
test('written and curriculum tasks gain levels although they take long', function(){
  var app = boot(), p = app.api.state();
  p.config.childName = 'T';
  ['k:colMul:two', 'k:colDiv:big', 'w:3:2', 'sd:semi:3', 'rd:3x7'].forEach(function(key){
    for (var i = 0; i < 4; i++) app.api.applyAnswerResult(key, true, 45000);
  });
  var boxes = [p.curriculumSkills['k:colMul:two'], p.curriculumSkills['k:colDiv:big'], p.writtenSkills['w:3:2'], p.semiSkills['sd:semi:3'], p.facts['3x7'].remainder].map(function(r){ return r.box; });
  assert.deepStrictEqual(boxes, [1, 1, 1, 1, 1], 'one level per task and day');
  app.clock.day = '2026-03-03';app.api.applyAnswerResult('w:3:2', true, 45000);assert.strictEqual(p.writtenSkills['w:3:2'].box, 2, 'the next day rises again');
  for (var i = 0; i < 4; i++) app.api.applyAnswerResult('3x7', true, 45000);
  assert.strictEqual(p.facts['3x7'].box, 0, 'fact recall keeps the speed rule');
});

// ---- 7. Foreign backups ----
function importText(app, text){
  app.elements.importFile.files = [{ text:text }];
  app.elements.importFile.events.change();
}
test('a vocabulary backup is rejected', function(){
  var app = boot({ storage:{ km_1x1_trainer_v2:seed() } });
  var vocab = JSON.stringify({ app:'vocuabulator', version:1, pin:'1234', activeProfileId:'p1', units:[], profiles:{ p1:{ config:{}, records:{}, reward:{} } } });
  importText(app, vocab);
  assert.strictEqual(app.api.state().config.childName, 'Testkind');
  assert(/kein gültiges/.test(app.alerts.join(' ')));
});
test('math backups carry a marker, old ones without it still load', function(){
  var app = boot({ storage:{ km_1x1_trainer_v2:seed() } });
  app.elements.exportBtn.click();
  var exported = JSON.parse(app.blobs[0]);
  assert.strictEqual(exported.app, 'mathTrainer');
  delete exported.app;
  var other = boot();
  importText(other, JSON.stringify(exported));
  assert.strictEqual(other.api.state().config.childName, 'Testkind');
});

// ---- 8. Storage size and write errors ----
test('stored history omits unused operations and loads again', function(){
  var app = boot(), p = app.api.state();
  p.config.childName = 'T';
  app.api.applyAnswerResult('3x7', true, 1000);
  app.api.save();
  var again = boot({ storage:app.storage });
  again.api.save();
  var day = JSON.parse(again.storage[KEY]).profiles.p1.history['2026-03-02'];
  assert.deepStrictEqual(Object.keys(day.byOperation), ['multiply']);
  assert.strictEqual(again.api.state().history['2026-03-02'].byOperation.divide.attempts, 0, 'padded again in memory');
});
test('a full storage shows a notice and does not break answering', function(){
  var app = boot();
  app.context.quotaFull = true;
  app.api.startSession(false, null, 'mixed');
  var key = app.api.state().today.queue[0];
  app.api.onAnswer(key, 1, 1, null, true);
  assert.strictEqual(app.elements.storageNotice.hidden, false);
});

// ---- 9. Second tab ----
test('a stale tab does not overwrite newer progress', function(){
  var storage = { km_1x1_trainer_v2:seed() };
  var one = boot({ storage:storage }), two = boot({ storage:storage });
  one.api.state().reward.availablePlays = 9;
  one.api.save();
  two.fire('window', 'storage', { key:KEY, newValue:storage[KEY] });
  two.api.save();
  assert.strictEqual(JSON.parse(storage[KEY]).profiles.p1.reward.availablePlays, 9);
  two.fire('window', 'focus');
  assert(two.context.reloaded, 'stale tab reloads when used again');
});

// ---- 10. Number formatting in answers ----
test('thousands separators and spaces are accepted', function(){
  var app = boot();
  var key = 'k:numbers:place';
  ['12000', '12.000', '12 000', '12000 ', ' 12 000'].forEach(function(typed){
    app.api.state().config.childName = 'T';
    app.api.startSession(true, null, 'numbers10000');
    var captured = [];
    app.context.testApi.renderCurriculumQuestion(key, { prompt:'x', explanation:'', fields:[{ label:'Zahl', value:'12000' }] });
    var form = app.elements.curriculumForm;
    var input = form.children.map(function(c){ return c.children[c.children.length - 1]; }).find(function(c){ return c && c.attributes['aria-label'] === 'Zahl'; });
    input.value = typed;
    var before = app.api.state().today.correct;
    form.onsubmit({ preventDefault:function(){} });
    assert.strictEqual(app.api.state().today.correct, before + 1, JSON.stringify(typed));
  });
});

// ---- 13. Number words near one million ----
test('number word choices never exceed one million', function(){
  var app = boot(), curriculum = app.api.curriculum, seen = 0;
  [0.999, 0.9999, 0.999999].forEach(function(high){
    app.context.Math.random = function(){ return high; };
    var exercise = curriculum.question('million', 'writeWord');
    exercise.fields[0].options.forEach(function(o){ seen++; assert(!/tausendtausend/.test(o), o); });
  });
  assert(seen > 0);
});

// ---- Playtest items ----
function tap(app,id,x,y,type){app.elements[id].events[type||'pointerdown']({pointerId:1,clientX:x,clientY:y,button:0,preventDefault:function(){}});}
function press(app,id,x,y){tap(app,id,x,y);tap(app,id,x,y,'pointerup');}
test('the tap right after a crash does not restart (retry card)',function(){
  var app=boot(),api=app.api;
  [['brick',function(){api.startArcadeGame('brick',true);},function(){api.beginArcadeAttempt('brick');},function(){api.loseArcadeAttempt('brick');},function(){return api.games().arcade.brick;}],
   ['flappy',function(){api.startFlappyGame(true);},function(){api.flap();},function(){api.crashFlappy();},function(){return api.games().flappy;}],
   ['tower',function(){api.startTowerGame(true);},function(){api.placeTower();},function(){api.crashTower();},function(){return api.games().tower;}],
   ['gravity',function(){api.startGravityGame(true);},function(){api.gravityTap();},function(){api.loseGravity();},function(){return api.games().gravity;}]
  ].forEach(function(spec){
    var kind=spec[0],start=spec[1],action=spec[2],crash=spec[3],game=spec[4];
    start();action();assert(game().running,kind+' starts on the first tap');
    crash();app.clock.now+=50;action();assert(!game().running,kind+' ignores the tap right after the crash');
    app.clock.now+=700;action();assert(game().running,kind+' continues on a later tap');
  });
});
test('Käsejagd starts on a tap',function(){
  var app=boot();app.api.startArcadeGame('maze',true);press(app,'mazeWrap',240,320);
  assert(app.api.games().arcade.maze.running);
});
test('the first tap in Blockhafen and Kugel-Merge only closes the card',function(){
  ['harbor','merge'].forEach(function(kind){
    var app=boot(),p=app.api.state();p.reward.availablePlays=1;app.api.startArcadeGame(kind,false);
    var g=app.api.games().arcade[kind],before=JSON.stringify(kind==='harbor'?g.board:g.balls);
    press(app,kind+'Wrap',240,200);
    assert.equal(app.elements[kind+'Overlay'].hidden,true,kind+' card closed');
    assert.equal(JSON.stringify(kind==='harbor'?g.board:g.balls),before,kind+' nothing placed');
    assert.equal(p.reward.availablePlays,1,kind+' no credit used');
    press(app,kind+'Wrap',58,89);
    assert.notEqual(JSON.stringify(kind==='harbor'?g.board:g.balls),before,kind+' second tap plays');
    assert.equal(p.reward.availablePlays,0);
  });
});
test('a vertical pull on the Mini-Golf card is not taken over by scrolling',function(){
  assert(/#golfOverlay[^{}]*\{[^}]*touch-action:none/.test(read('styles.css')));
});
function pinball(table,seed,player){
  var s=seed,math=Math.random;Math.random=function(){s=(s*48271)%2147483647;return s/2147483647;};
  try{
    var g={active:true,running:true,awaitingStart:false,pausedAt:null,elapsed:0,score:0,viewHeight:800,tableId:table,canvas:{}},lost=null,rides=0,riding=true;
    var arcade=require('../arcade/arcade-extra.js').create({get:function(){return g;},advance:function(s,dt){return dt;},lose:function(){lost=g.elapsed;g.running=false;},sound:function(){},begin:function(){return true;}});
    arcade.definitions.pinball.init(g);
    for(var frame=0;frame<180*60&&lost===null;frame++){
      if(player)player(arcade,frame,g);
      arcade.update('pinball',1/60);
      if(g.ride&&!riding)rides++;riding=!!g.ride;
    }
    return {lost:lost,rides:rides};
  }finally{Math.random=math;}
}
test('pinball does not play itself, but coasters still work for a player',function(){
  ['orbit','fair','clock','deep'].forEach(function(table){
    [1,7,99].forEach(function(seed){var r=pinball(table,seed);assert(r.lost!==null&&r.lost<60,table+' drains without input');});
  });
  var rides=0;
  [1,7,99].forEach(function(seed){rides+=pinball('fair',seed,function(arcade,frame){if(frame%30===0)['left','right'].forEach(function(side){arcade.action('pinball',side,true);});if(frame%30===8)['left','right'].forEach(function(side){arcade.action('pinball',side,false);});}).rides;});
  assert(rides>3,'a player still rides the coasters: '+rides);
});
function overlayTexts(app){
  var out={};
  app.api.startRewardGame();out.dino=app.elements.gameOverlayText.textContent;
  app.api.startFlappyGame(true);out.flappy=app.elements.flappyOverlayText.textContent;
  app.api.startTowerGame(true);out.tower=app.elements.towerOverlayText.textContent;
  ['golf','grab','pinball','merge','harbor','maze','snow'].forEach(function(kind){app.api.startArcadeGame(kind,true);out[kind]=app.elements[kind+'OverlayText'].textContent;});
  return out;
}
test('touch devices get no keyboard instructions',function(){
  var keys=/Leertaste|Pfeiltaste|Am Rechner|Tastatur|N wechselt/,app=boot();app.api.state().reward.availablePlays=3;
  var touch=overlayTexts(app);
  Object.keys(touch).forEach(function(kind){assert(!keys.test(touch[kind]),kind+': '+touch[kind]);});
  assert(/Tippe/.test(touch.maze),'Käsejagd says how to start');
  assert(/lass/i.test(touch.snow),'snowboard says to let go');
  var mouse=boot({matchMedia:function(q){return {matches:/pointer:fine/.test(q)};}});mouse.api.state().reward.availablePlays=3;
  var desk=overlayTexts(mouse);
  ['dino','flappy','tower','golf','grab','pinball','merge','harbor'].forEach(function(kind){assert(keys.test(desk[kind]),kind+' keeps keyboard help');});
  var page=read('index.html').replace(/<span class="keyboard-hint">[\s\S]*?<\/span>/g,'').replace(/aria-label="[^"]*"/g,'');
  assert(!keys.test(page),'static hints');
});
test('time-up HUD and the toolbar',function(){
  assert(!read('app.js').includes('letzter Versuch'));
  assert(/\.game-immersive \.secondary-btn\[id\$="HomeBtn"\] \.icon[^{}]*\{display:none/.test(read('styles.css')),'no second icon next to the back arrow');
  assert(/content:'Pausiert · Tippe oben auf ▶'/.test(read('styles.css')));
});
test('turning the device pauses a running game',function(){
  var app=boot();app.api.startArcadeGame('brick',true);app.api.beginArcadeAttempt('brick');
  app.fire('window','orientationchange');
  assert(app.api.games().arcade.brick.pausedAt!=null);
});

module.exports = { boot:boot, seed:seed };
if (require.main === module){
  var failed = 0, filter = process.argv[2];
  tests.filter(function(t){ return !filter || t.name.indexOf(filter) !== -1; }).forEach(function(t){
    try { t.fn(); console.log('ok   ' + t.name); }
    catch(e){ failed++; console.log('FAIL ' + t.name + ' :: ' + String(e.message).split('\n')[0].slice(0, 160)); }
  });
  console.log(failed ? failed + ' failing' : 'Regression: all OK');
  process.exitCode = failed ? 1 : 0;
}
