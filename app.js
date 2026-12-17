(function(){
  "use strict";

  function el(id){return document.getElementById(id);}
  function makeIcon(name){
    var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
    svg.setAttribute('class','icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    use.setAttribute('href','icons.svg#'+name);svg.appendChild(use);return svg;
  }
  function iconLabel(node,value,name){node.textContent='';node.appendChild(makeIcon(name));node.appendChild(document.createTextNode(' '+value));}
  function text(id,value){el(id).textContent=value;}

  var AVATAR_OPTIONS={
    gender:[['neutral','Offen'],['female','Weiblich'],['male','Männlich']],
    skin:[['#f8d8bb','Hell'],['#eaba91','Pfirsich'],['#ce956b','Goldbraun'],['#a76c47','Braun'],['#75472f','Dunkelbraun'],['#493024','Sehr dunkel']],
    eyes:[['#427bb3','Blau'],['#708b9a','Blau-grau'],['#58916a','Grün'],['#805635','Braun'],['#44424b','Dunkel'],['#939aa4','Grau']],
    hairColor:[['#513323','Braun'],['#211d25','Schwarz'],['#eac66b','Blond'],['#ae5235','Rot'],['#ece7e2','Weiß'],['#a266c4','Lila'],['#e775a6','Rosa'],['#4da6bd','Türkis']],
    hair:[['short','Kurz'],['bob','Bob'],['long','Lang bis zum Bauch'],['waves','Lange Wellen'],['shoulderCurls','Schulterlange Wellen'],['longCurls','Lange Locken'],['braids','Zwei Zöpfe'],['bun','Dutt'],['curls','Kurze Locken'],['ponytail','Pferdeschwanz'],['spiky','Stacheln'],['bald','Ohne Haare']],
    glasses:[['no','Ohne Brille'],['yes','Mit Brille']],
    top:[['tshirt','T-Shirt'],['longsleeve','Langarmshirt'],['sweater','Pullover'],['hoodie','Hoodie'],['tank','Trägertop'],['polo','Poloshirt'],['cardigan','Strickjacke'],['stripes','Ringelshirt'],['rainbow','Regenbogen-Shirt']],
    bottom:[['jeans','Jeans'],['wide','Weite Hose'],['cargo','Cargohose'],['shorts','Kurze Hose'],['sportshorts','Sportshorts'],['culottes','Hosenrock'],['skirt','Kurzer Rock'],['pleated','Faltenrock'],['longskirt','Langer Rock'],['leggings','Leggings'],['overalls','Latzhose'],['rainbow','Regenbogenhose']],
    shoes:[['white','Weiße Sneaker'],['red','Rote Sneaker'],['yellow','Gummistiefel'],['purple','Lila Schuhe']],
    outfit:[['everyday','Alltagskleidung'],['dirndl','Dirndl'],['tracht','Lederhose'],['dinosaur','Dinosaurier'],['astronaut','Astronaut'],['superhero','Superheld'],['halloween','Halloween-Hexe'],['pumpkin','Halloween-Kürbis'],['christmas','Weihnachtswichtel'],['easter','Osterhase']],
    accessory:[['star','Stern'],['bow','Schleife'],['crown','Krone'],['headphones','Kopfhörer'],['wand','Zauberstab'],['bag','Umhängetasche'],['herz','Lebkuchenherz „Servus“']]
  };
  function normalizeAvatar(input){
    input=input&&typeof input==='object'?Object.assign({},input):{};var a={};
    // ui41/42 combined garment and colour. Migrate once without changing saved outfits.
    var oldTops={blue:['tshirt','#508fe3'],coral:['tshirt','#ed7b79'],green:['sweater','#599d83'],purple:['hoodie','#9170c8']},oldTop=oldTops[input.top];
    if(Array.isArray(oldTop)){input.top=oldTop[0];if(!input.topColor)input.topColor=oldTop[1];}
    Object.keys(AVATAR_OPTIONS).forEach(function(key){if(key==='accessory')return;var values=AVATAR_OPTIONS[key].map(function(o){return o[0];});a[key]=values.indexOf(input[key])!==-1?input[key]:values[0];});
    a.eyes=typeof input.eyes==='string'&&/^#[0-9a-f]{6}$/i.test(input.eyes)?input.eyes.toLowerCase():AVATAR_OPTIONS.eyes[0][0];
    var defaultTop={stripes:'#f6e5c3',rainbow:'#e77c9c'}[a.top]||'#508fe3';
    var defaultBottom={shorts:'#5573a8',skirt:'#b96eaa',pleated:'#b96eaa',longskirt:'#b96eaa',leggings:'#514f78',rainbow:'#9a75c3'}[a.bottom]||'#4e6eaa';
    a.topColor=typeof input.topColor==='string'&&/^#[0-9a-f]{6}$/i.test(input.topColor)?input.topColor.toLowerCase():defaultTop;
    a.bottomColor=typeof input.bottomColor==='string'&&/^#[0-9a-f]{6}$/i.test(input.bottomColor)?input.bottomColor.toLowerCase():defaultBottom;
    a.accessory=AVATAR_OPTIONS.accessory.map(function(o){return o[0];}).filter(function(v){return Array.isArray(input.accessory)&&input.accessory.indexOf(v)!==-1;});return a;
  }

  var STORAGE_KEY = "km_1x1_trainer_v1"; // legacy single-profile storage
  var ROOT_KEY = "km_1x1_trainer_v2";
  var INTERVALS = [1, 1, 2, 4, 7, 12, 20, 32]; // days, indexed by box level
  var MAX_BOX = INTERVALS.length - 1;
  var FAST_MS = 3500;
  var SLOW_MS = 9000;
  var INPUT_TIME_COMPENSATION_MS = 2000;
  var CORRECT_ADVANCE_DELAY_MS = 1400;
  var GAME_DURATION_MS = 3 * 60 * 1000;
  var GAME_MAX_ATTEMPTS = 3;
  var arcade=null;
  // Host object for arcade/runtime.js: this app's data, rules, look and texts.
  var arcadeHost={
    policy:{
      timeExtension:false,
      // Kugel-Merge: the full-jar line sits 56 units lower (230 instead of 174).
      mergeJar:{lineY:230},
      // Five minutes and a single attempt where a field only fills up.
      durationMs:function(kind){return kind==='brick'||kind==='tiles'||kind==='merge'||kind==='harbor'?5*60*1000:GAME_DURATION_MS;},
      maxAttempts:function(kind){return kind==='tiles'||kind==='merge'||kind==='harbor'?1:GAME_MAX_ATTEMPTS;}
    },
    credits:{spend:function(){state.reward.availablePlays--;},win:function(day,amount){state.reward.availablePlays+=amount;}},
    look:{avatar:function(){return avatarSvg(state.config.avatar);},nightHalloween:true,seasonBoards:false,festiveSnakeFood:true,dinoSky:'#bce8fa',runnerBuildings:['#784d5d','#42616d','#a86d69','#658481'],snakeBombRim:'#c3b9d1'},
    strings:{towerBanner:'Mathe-Air',help:{tiles:'Tippe zum Starten. Wische in eine Richtung. Gleiche Zahlen verschmelzen. Ein Versuch pro Spiel!'}},
    // reward() is a getter: profile switch, import and sync replay replace the object.
    profile:{id:function(){return root.activeProfileId;},reward:function(){return state.reward;},save:function(){saveState();},
      themeColor:function(){return ACCENT_THEMES[state.config.accentTheme].primary;}},
    ui:{el:el,text:text,showScreen:showScreen,home:renderHome,chooseGame:openRewardGameChoice,openModal:openModal,closeModal:closeModal,
      confetti:launchConfetti,clearConfetti:clearConfetti,soundPinball:playPinballSound,soundCorrect:playCorrectSound,soundWrong:playWrongSound,soundFanfare:playFanfareSound,iconHref:'icons.svg'}
  };

  var DIVISION_UNLOCK_BOX = 4;
  var STICKER_POOL = [
    '🦄','🐬','🦊','🐢','🚀','🌈','🍦','🐼','🦖','⚽','🎨','🐙','🌟','🧁','🐨','🎸','🦋','🍩','🤖','🐳',
    '🐶','🐱','🐰','🐹','🐻','🐯','🦁','🐸','🐵','🐷',
    '🐧','🐥','🦉','🦅','🦆','🦜','🦩','🦚','🦢','🐝',
    '🐞','🐌','🦀','🦈','🐠','🦑','🦔','🦒','🐘','🦓',
    '🌻','🌷','🌹','🌵','🌴','🍀','🍄','🌙','☀️','❄️',
    '🍓','🍒','🍉','🍍','🍎','🍌','🥝','🍇','🍪','🍿',
    '🏀','🎾','🏓','🎯','🪁','🎈','🎁','👑','💎','🏰'
  ];
  var curriculum = window.TestCurriculum;
  var curriculumModes = {semiMultiply:'multiply',numbers10000:'numbers',wordProblems:'stories',numberTheory:'rest',
    columnAdd:'colAdd',columnSub:'colSub',columnMul:'colMul',columnDiv:'colDiv',quantities:'quantities',time:'time',numbersMillion:'million',numberLine:'numberLine',estimate:'estimate'};
  // Grade 4 topics of grade4.js: mode, chapter and button share one name.
  var GRADE4_CHAPTERS = ['mental','patterns','shapes','symmetry','area','cubes','scale','data','chance','combi','storyDetect','storyPlus','storyTimes','storyMoney','storyTime','storySize','storyGeo','storyData','storyMulti'];
  GRADE4_CHAPTERS.forEach(function(mode){ curriculumModes[mode] = mode; });
  var STORY_MODES = GRADE4_CHAPTERS.filter(function(mode){ return mode.indexOf('story') === 0; });
  var SESSION_MODES = ['mixed', 'table', 'hundreds', 'terms', 'riddles', 'written', 'semi', 'semiFree', 'semiRest', 'remainder', 'precedence', 'brackets', 'bracketSet', 'roman', 'semiMultiply', 'numbers10000', 'wordProblems', 'numberTheory', 'squares', 'columnAdd', 'columnSub', 'columnMul', 'columnDiv', 'quantities', 'time', 'numbersMillion', 'estimate', 'numberLine'].concat(GRADE4_CHAPTERS, 'smart');
  // Plans that had every topic of version 1 also receive the newer topics.
  var VERSION1_MODES = SESSION_MODES.slice(0,19);
  // Admin groups follow the learning areas; "extra" topics are not part of the Bavarian primary curriculum.
  var PLAN_GROUPS = [
    {title:'Schlau üben',modes:['smart']},
    {title:'Einmaleins & Kopfrechnen',modes:['mixed','table','hundreds','remainder','mental']},
    {title:'Zahlen & Überschlag',modes:['numbers10000','numbersMillion','numberLine','estimate','terms']},
    {title:'Schriftlich rechnen',modes:['columnAdd','columnSub','columnMul','columnDiv','written']},
    {title:'Halbschriftlich rechnen',modes:['semiMultiply','semi','semiFree','semiRest']},
    {title:'Größen & Zeit',modes:['quantities','time']},
    {title:'Geometrie',modes:['shapes','symmetry','area','cubes','scale']},
    {title:'Daten & Zufall',modes:['data','chance','combi']},
    {title:'Sachaufgaben',modes:['storyDetect','storyPlus','storyTimes','storyMoney','storyTime','storySize','storyGeo','storyData','storyMulti','wordProblems']},
    {title:'Knobeln',modes:['patterns','riddles']},
    {title:'Zusatz (nicht im Lehrplan Klasse 4)',extra:true,modes:['precedence','brackets','bracketSet','roman','squares','numberTheory']}
  ];
  var GRADE4_MODES = SESSION_MODES.filter(function(mode){return PLAN_GROUPS.some(function(g){return !g.extra && g.modes.indexOf(mode)!==-1;});});
  var LEGACY_FULL_MODES = ['mixed','table','hundreds','terms','riddles','written','semi','semiFree','semiRest','remainder','precedence','roman'];
  var MODE_LABELS = {mixed:'Gemischtes 1×1',table:'Einzelne Zahlenreihen',hundreds:'Rechnen mit 100ern',
    terms:'Rechenbegriffe',riddles:'Zahlenrätsel',written:'Division in Teilschritten (Vorstufe)',
    columnAdd:'Schriftlich addieren',columnSub:'Schriftlich subtrahieren',columnMul:'Schriftlich multiplizieren',columnDiv:'Schriftlich dividieren',
    quantities:'Größen umwandeln',time:'Zeit und Zeitspannen',numbersMillion:'Zahlen bis 1 Million',numberLine:'Nachbarzahlen am Zahlenstrahl',estimate:'Überschlag und Kontrolle',semi:'Halbschriftlich · mit Hilfe',
    semiFree:'Halbschriftlich · selbst aufteilen',semiRest:'Halbschriftlich · mit Rest',remainder:'Division mit Rest',
    semiMultiply:'Halbschriftlich multiplizieren',numbers10000:'Zahlen bis 10.000',wordProblems:'Sachaufgaben gemischt',numberTheory:'Teiler und Rest verstehen',precedence:'Punkt vor Strich',brackets:'Klammern verstehen',bracketSet:'Klammern setzen',roman:'Römische Zahlen',squares:'Quadrate & Wurzeln',smart:'Schlau üben'};
  GRADE4_CHAPTERS.forEach(function(mode){ MODE_LABELS[mode] = curriculum.chapters[mode].label; });

  function normalizedModes(value){
    if (!Array.isArray(value)) return SESSION_MODES.slice();
    var modes = SESSION_MODES.filter(function(mode){return value.indexOf(mode) !== -1;});
    return modes.length ? modes : ['roman'];
  }
  function modeAllowed(mode){return normalizedModes(state.config.allowedModes).indexOf(mode) !== -1;}
  function firstLearningMode(){return normalizedModes(state.config.allowedModes)[0];}

  var PRECEDENCE_TYPES = ['mulAdd','addMul','mulSub','subMul','divAdd','addDiv','divSub','subDiv',
    'bracketMul','bracketSub','bracketDiv','bracketMixed','allMixed','bracketAll'];
  // Keep legacy records/queue keys, but never schedule their longer expressions again.
  var PRECEDENCE_PRACTICE_TYPES = PRECEDENCE_TYPES.filter(function(type){
    return ['bracketMixed','allMixed','bracketAll'].indexOf(type) === -1;
  });
  var BRACKET_TYPES = ['understandBasic','understandNested','placeBasic','placeNested'];
  var BRACKET_UNDERSTANDING_TYPES = ['understandBasic','understandNested'];
  var BRACKET_SET_TYPES = ['placeBasic','placeNested'];
  function bracketSkillKey(type){ return 'k:' + type; }
  var RIDDLE_TYPES = ['halfAdd', 'doubleAdd', 'halfSubtract', 'doubleSubtract',
    'sumDouble', 'differenceHalf', 'productAdd', 'quotientAdd'];
  var TERM_CONCEPTS = ['addition', 'subtraction', 'multiplication', 'division',
    'sum', 'difference', 'product', 'quotient'];
  var TERM_LABELS = {
    addition:'Addition', subtraction:'Subtraktion', multiplication:'Multiplikation',
    division:'Division', sum:'Summe', difference:'Differenz', product:'Produkt', quotient:'Quotient'
  };

  var ACCENT_THEMES = {
    purple:{ primary:'#6c5ce7', secondary:'#a29bfe', accent:'#fdcb6e',
      soft:'#f4f3ff', border:'#e4e2fb', surface:'#fbfaff', shadow:'rgba(108,92,231,0.4)' },
    blue:{ primary:'#2563eb', secondary:'#60a5fa', accent:'#fbbf24',
      soft:'#eff6ff', border:'#bfdbfe', surface:'#f8fbff', shadow:'rgba(37,99,235,0.4)' },
    green:{ primary:'#047857', secondary:'#34d399', accent:'#fbbf24',
      soft:'#ecfdf5', border:'#a7f3d0', surface:'#f5fffa', shadow:'rgba(4,120,87,0.4)' },
    orange:{ primary:'#c2410c', secondary:'#fb923c', accent:'#fde047',
      soft:'#fff7ed', border:'#fed7aa', surface:'#fffaf5', shadow:'rgba(194,65,12,0.4)' },
    pink:{ primary:'#be185d', secondary:'#f472b6', accent:'#facc15',
      soft:'#fdf2f8', border:'#fbcfe8', surface:'#fff8fc', shadow:'rgba(190,24,93,0.4)' }
  };

  var GOOD_MESSAGES = ["Super gemacht! 🌟", "Klasse! 🎉", "Toll gemacht! 👏", "Weiter so! 💪", "Perfekt! ✨"];
  var BAD_MESSAGES_PREFIX = ["Noch nicht.", "Kein Problem!", "Nächstes Mal klappt's!", "Schau nochmal genau hin!"];

  function todayStr(){
    return new Date().toLocaleDateString('sv'); // YYYY-MM-DD
  }
  function addDays(dateStr, n){
    var d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString('sv');
  }
  function daysBetween(a, b){
    var da = new Date(a + "T00:00:00");
    var db = new Date(b + "T00:00:00");
    return Math.round((db - da) / 86400000);
  }
  function factKey(a, b){ return a + "x" + b; }
  function divisionSkillKey(a, b){ return 'd:' + factKey(a, b); }
  function hundredsSkillKey(operation, a, b){
    return 'h:' + (operation === 'divide' ? 'd:' : 'm:') + factKey(a, b);
  }
  function termSkillKey(concept){ return 't:' + concept; }
  function learningDefaults(today){
    return {
      box:0, dueDate:today, seen:false,
      correctCount:0, wrongCount:0, correctStreak:0,
      totalResponseMs:0, timedAttemptCount:0, lastPracticedDate:null
    };
  }
  function divisionDefaults(today){
    var record = learningDefaults(today);
    record.unlocked = false;
    return record;
  }
  function shuffle(arr){
    for (var i = arr.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function spreadQueueKeys(keys){
    var counts = {};
    keys.forEach(function(key){ counts[key] = (counts[key] || 0) + 1; });
    var result = [];
    while (result.length < keys.length){
      var last = result.length ? result[result.length - 1] : null;
      var candidates = Object.keys(counts).filter(function(key){
        return counts[key] > 0 && key !== last;
      });
      if (!candidates.length){
        candidates = Object.keys(counts).filter(function(key){ return counts[key] > 0; });
      }
      var highestCount = Math.max.apply(null, candidates.map(function(key){ return counts[key]; }));
      candidates = candidates.filter(function(key){ return counts[key] === highestCount; });
      var picked = candidates[Math.floor(Math.random() * candidates.length)];
      result.push(picked);
      counts[picked]--;
    }
    return result;
  }

  function trimRepeatedQueueFacts(today){
    if (!today || today.completed || !Array.isArray(today.queue)) return;
    var index = Math.max(0, Math.min(Number(today.index) || 0, today.queue.length));
    var completed = today.queue.slice(0, index);
    var counts = {};
    completed.forEach(function(key){ counts[key] = (counts[key] || 0) + 1; });
    var pending = today.queue.slice(index).filter(function(key){
      var retryCount = Math.min(2, Number((today.requeueCounts || {})[key]) || 0);
      var limit = 2 + retryCount;
      if ((counts[key] || 0) >= limit) return false;
      counts[key] = (counts[key] || 0) + 1;
      return true;
    });
    today.queue = completed.concat(pending);
    today.index = index;
  }

  function defaultProfile(){
    var today = todayStr();
    return {
      version: 2,
      config: {
        min: 1, max: 10, tasksPerDay: 5, rewardEvery: 10,
        childName: "", avatar:normalizeAvatar(), sound: true, answerMode: "adaptive", gapTasks: false,
        enabledTables: [1,2,3,4,5,6,7,8,9,10], newFactsPerRound: 2,
        allowedModes: SESSION_MODES.slice(), curriculumVersion:4, topicOrder:'path', romanMin:1, romanMax:3999,
        autoUnlockTables: false, divisionEnabled: false, accentTheme: 'purple'
      },
      facts: {}, // key -> {a,b,box,dueDate,seen,correctCount,wrongCount,correctStreak,...}
      today: {
        date: today,
        queue: [],       // array of fact keys
        index: 0,
        correct: 0,
        completed: false,
        bonus: false,
        mode: 'mixed',
        focusTable: null,
        requeueCounts: {}, // fact key -> times re-added to this session after a wrong answer
        newFactKeys: []   // legacy field retained when loading older backups
      },
      curriculumSkills: {},
      termSkills: {},
      riddleSkills: {},
      squareSkills: {},
      romanSkills: {},
      precedenceSkills: {},
      bracketSkills: {},
      writtenSkills: {},
      semiSkills: {},
      curriculum: { unlockedTables: [] },
      history: {}, // date -> {attempts,correct,wrong,totalResponseMs}
      approach: {}, // operation -> {right, wrong, as:{confused operation: count}}
      journey: SummitJourney.normalize({}),
      streak: 0,
      lastCompletedDate: null,
      streakRecovery: null, // {date, previousStreak, completedRounds}
      stickers: [], // {date, emoji}, one per completed day
      badges: [],   // earned streak milestones (7, 14, 30, ...)
      // Game records and Top-5 lists come from the shared arcade core.
      reward: Object.assign({
        basis: "correctAnswers",
        earnedMilestones: [], // legacy reward history; retained for backup compatibility
        totalEarned: 0,
        availablePlays: 0,
        gamesPlayed: 0,
        gamesTrackedSince: today
      }, ArcadeRecords.rewardDefaults())
    };
  }

  function correctAnswersForProfile(profile){
    var total = 0;
    var facts = profile.facts || {};
    for (var key in facts){
      total += Number(facts[key].correctCount) || 0;
      if (facts[key].division) total += Number(facts[key].division.correctCount) || 0;
      if (facts[key].remainder) total += Number(facts[key].remainder.correctCount) || 0;
      if (facts[key].hundreds){
        total += Number(facts[key].hundreds.multiply.correctCount) || 0;
        total += Number(facts[key].hundreds.divide.correctCount) || 0;
      }
    }
    squareSkillKeys().forEach(function(key){
      if (profile.squareSkills && profile.squareSkills[key]) total += Number(profile.squareSkills[key].correctCount) || 0;
    });
    var termSkills = profile.termSkills || {};
    TERM_CONCEPTS.forEach(function(concept){
      if (termSkills[concept]) total += Number(termSkills[concept].correctCount) || 0;
    });
    ['toRoman','toArabic'].forEach(function(direction){
      if (profile.romanSkills && profile.romanSkills[direction]) total += Number(profile.romanSkills[direction].correctCount) || 0;
    });
    var riddleSkills = profile.riddleSkills || {};
    PRECEDENCE_TYPES.forEach(function(type){
      if (profile.precedenceSkills && profile.precedenceSkills[type]) total += Number(profile.precedenceSkills[type].correctCount) || 0;
    });
    BRACKET_TYPES.forEach(function(type){
      if (profile.bracketSkills && profile.bracketSkills[type]) total += Number(profile.bracketSkills[type].correctCount) || 0;
    });
    RIDDLE_TYPES.forEach(function(type){
      if (riddleSkills[type]) total += Number(riddleSkills[type].correctCount) || 0;
    });
    writtenSkillKeys().forEach(function(key){
      if (profile.writtenSkills && profile.writtenSkills[key]) total += Number(profile.writtenSkills[key].correctCount) || 0;
    });
    semiSkillKeys().forEach(function(key){
      if (profile.semiSkills && profile.semiSkills[key]) total += Number(profile.semiSkills[key].correctCount) || 0;
    });
    curriculum.allKeys().forEach(function(key){if(profile.curriculumSkills && profile.curriculumSkills[key]) total += Number(profile.curriculumSkills[key].correctCount)||0;});
    return total;
  }

  function normalizeLearningRecord(record, today){
    record.box = Math.max(0, Math.min(MAX_BOX, Number(record.box) || 0));
    if (!record.dueDate) record.dueDate = today;
    record.seen = !!record.seen;
    record.correctCount = Math.max(0, Number(record.correctCount) || 0);
    record.wrongCount = Math.max(0, Number(record.wrongCount) || 0);
    if (typeof record.correctStreak !== 'number' || record.correctStreak < 0) record.correctStreak = 0;
    if (typeof record.totalResponseMs !== 'number' || record.totalResponseMs < 0) record.totalResponseMs = 0;
    if (typeof record.timedAttemptCount !== 'number' || record.timedAttemptCount < 0) record.timedAttemptCount = 0;
    if (!record.lastPracticedDate) record.lastPracticedDate = null;
    if (record.recent !== undefined) record.recent = String(record.recent).replace(/[^01h]/g,'').slice(-8);
  }

  function normalizeProfile(p){
    p.version = 2;
    if (!p.config) p.config = defaultProfile().config;
    p.config.childName=String(p.config.childName||'').slice(0,80);
    p.config.avatar=normalizeAvatar(p.config.avatar);
    if (!p.config.curriculumVersion && Array.isArray(p.config.allowedModes) && LEGACY_FULL_MODES.every(function(mode){return p.config.allowedModes.indexOf(mode)!==-1;})) p.config.allowedModes=SESSION_MODES.slice();
    else if (!(p.config.curriculumVersion >= 2) && Array.isArray(p.config.allowedModes) && VERSION1_MODES.every(function(mode){return p.config.allowedModes.indexOf(mode)!==-1;})) p.config.allowedModes=SESSION_MODES.slice();
    // Version 3 adds the number-line block; plans that already train numbers to one million receive it.
    if (!(p.config.curriculumVersion >= 3) && Array.isArray(p.config.allowedModes) && p.config.allowedModes.indexOf('numbersMillion') !== -1 && p.config.allowedModes.indexOf('numberLine') === -1) p.config.allowedModes = p.config.allowedModes.concat('numberLine');
    // Version 4 adds the missing grade 4 topics. Plans that already train grade 4 receive all of them; plans chosen narrower stay as they are.
    if (!(p.config.curriculumVersion >= 4) && Array.isArray(p.config.allowedModes)){
      var plan4 = p.config.allowedModes, trains4 = ['columnAdd','quantities'].some(function(mode){return plan4.indexOf(mode) !== -1;});
      if (trains4) p.config.allowedModes = plan4.concat(GRADE4_CHAPTERS,'smart');
    }
    p.config.curriculumVersion = 4;
    p.config.topicOrder = p.config.topicOrder === 'theme' ? 'theme' : 'path';
    p.journey = SummitJourney.normalize(p.journey);
    if (!p.approach || typeof p.approach !== 'object' || Array.isArray(p.approach)) p.approach = {};
    p.config.allowedModes = normalizedModes(p.config.allowedModes);
    p.config.romanMin = Math.max(1, Math.min(3999, parseInt(p.config.romanMin,10) || 1));
    p.config.romanMax = Math.max(p.config.romanMin, Math.min(3999, parseInt(p.config.romanMax,10) || 3999));
    if (p.config.sound === undefined) p.config.sound = true;
    if (!p.config.answerMode) p.config.answerMode = "choice";
    if (['choice','input','adaptive'].indexOf(p.config.answerMode) === -1) p.config.answerMode = 'choice';
    var min = parseInt(p.config.min, 10) || 1;
    var max = parseInt(p.config.max, 10) || 10;
    if (min > max){ var rangeTemp = min; min = max; max = rangeTemp; }
    p.config.min = Math.max(1, Math.min(20, min));
    p.config.max = Math.max(p.config.min, Math.min(20, max));
    var tables = Array.isArray(p.config.enabledTables) ? p.config.enabledTables : [];
    tables = tables.map(function(v){ return parseInt(v, 10); }).filter(function(v, i, arr){
      return v >= p.config.min && v <= p.config.max && arr.indexOf(v) === i;
    }).sort(function(a, b){ return a - b; });
    if (!tables.length){
      for (var table = p.config.min; table <= p.config.max; table++) tables.push(table);
    }
    p.config.enabledTables = tables;
    var newFactsPerRound = parseInt(p.config.newFactsPerRound, 10);
    if (!newFactsPerRound || newFactsPerRound < 1){
      newFactsPerRound = parseInt(p.config.newFactsPerDay, 10) || 2;
    }
    p.config.newFactsPerRound = Math.min(10, newFactsPerRound);
    // Keep the old field as a compatibility mirror for older backup readers.
    p.config.newFactsPerDay = p.config.newFactsPerRound;
    p.config.autoUnlockTables = !!p.config.autoUnlockTables;
    p.config.divisionEnabled = !!p.config.divisionEnabled;
    if (!ACCENT_THEMES[p.config.accentTheme]) p.config.accentTheme = 'purple';
    var rewardEvery = parseInt(p.config.rewardEvery, 10);
    if (!rewardEvery || rewardEvery < 1) rewardEvery = 10;
    p.config.rewardEvery = Math.min(100, rewardEvery);
    if (!p.facts) p.facts = {};
    var normalizationDate = todayStr();
    for (var factId in p.facts){
      var fact = p.facts[factId];
      normalizeLearningRecord(fact, normalizationDate);
      if (!fact.division || typeof fact.division !== 'object') fact.division = divisionDefaults(normalizationDate);
      normalizeLearningRecord(fact.division, normalizationDate);
      if (!fact.remainder || typeof fact.remainder !== 'object') fact.remainder = learningDefaults(normalizationDate);
      normalizeLearningRecord(fact.remainder, normalizationDate);
      fact.division.unlocked = !!fact.division.unlocked || fact.box >= DIVISION_UNLOCK_BOX;
      if (!fact.hundreds || typeof fact.hundreds !== 'object') fact.hundreds = {};
      if (!fact.hundreds.multiply) fact.hundreds.multiply = learningDefaults(normalizationDate);
      if (!fact.hundreds.divide) fact.hundreds.divide = learningDefaults(normalizationDate);
      normalizeLearningRecord(fact.hundreds.multiply, normalizationDate);
      normalizeLearningRecord(fact.hundreds.divide, normalizationDate);
    }
    if (!p.squareSkills || typeof p.squareSkills !== 'object' || Array.isArray(p.squareSkills)) p.squareSkills = {};
    squareSkillKeys().forEach(function(key){
      if (!p.squareSkills[key] || typeof p.squareSkills[key] !== 'object' || Array.isArray(p.squareSkills[key])) p.squareSkills[key] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.squareSkills[key], normalizationDate);
    });
    if (!p.romanSkills || typeof p.romanSkills !== 'object' || Array.isArray(p.romanSkills)) p.romanSkills = {};
    ['toRoman','toArabic'].forEach(function(direction){
      if (!p.romanSkills[direction] || typeof p.romanSkills[direction] !== 'object' || Array.isArray(p.romanSkills[direction])) p.romanSkills[direction] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.romanSkills[direction], normalizationDate);
    });
    if (!p.termSkills || typeof p.termSkills !== 'object') p.termSkills = {};
    TERM_CONCEPTS.forEach(function(concept){
      if (!p.termSkills[concept]) p.termSkills[concept] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.termSkills[concept], normalizationDate);
    });
    if (!p.riddleSkills || typeof p.riddleSkills !== 'object') p.riddleSkills = {};
    if (!p.precedenceSkills || typeof p.precedenceSkills !== 'object') p.precedenceSkills = {};
    PRECEDENCE_TYPES.forEach(function(type){
      if (!p.precedenceSkills[type]) p.precedenceSkills[type] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.precedenceSkills[type], normalizationDate);
    });
    if (!p.bracketSkills || typeof p.bracketSkills !== 'object' || Array.isArray(p.bracketSkills)) p.bracketSkills = {};
    BRACKET_TYPES.forEach(function(type){
      if (!p.bracketSkills[type] || typeof p.bracketSkills[type] !== 'object' || Array.isArray(p.bracketSkills[type])) p.bracketSkills[type] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.bracketSkills[type], normalizationDate);
    });
    delete p.bracketSetUnlocked;
    RIDDLE_TYPES.forEach(function(type){
      if (!p.riddleSkills[type]) p.riddleSkills[type] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.riddleSkills[type], normalizationDate);
    });
    if (!p.curriculumSkills || typeof p.curriculumSkills !== 'object' || Array.isArray(p.curriculumSkills)) p.curriculumSkills = {};
    if (!p.topicLog || typeof p.topicLog !== 'object' || Array.isArray(p.topicLog)) p.topicLog = {};
    curriculum.allKeys().forEach(function(key){
      if (!p.curriculumSkills[key] || typeof p.curriculumSkills[key] !== 'object' || Array.isArray(p.curriculumSkills[key])) p.curriculumSkills[key] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.curriculumSkills[key],normalizationDate);
    });
    if (!p.today) p.today = defaultProfile().today;
    if (Array.isArray(p.today.queue)){
      var removedBeforeIndex = 0;
      p.today.queue = p.today.queue.filter(function(key,index){
        var keep = curriculum.retiredKeys.indexOf(key) === -1;
        if(!keep && index < p.today.index)removedBeforeIndex++;
        return keep;
      });
      p.today.index = Math.max(0,(Number(p.today.index)||0)-removedBeforeIndex);
    }

    if (!p.writtenSkills || typeof p.writtenSkills !== 'object') p.writtenSkills = {};
    writtenSkillKeys().forEach(function(key){
      if (!p.writtenSkills[key]) p.writtenSkills[key] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.writtenSkills[key], normalizationDate);
    });
    if (!p.today.requeueCounts) p.today.requeueCounts = {};
    if (!p.semiSkills || typeof p.semiSkills !== 'object') p.semiSkills = {};
    semiSkillKeys().forEach(function(key){
      if (!p.semiSkills[key]) p.semiSkills[key] = learningDefaults(normalizationDate);
      normalizeLearningRecord(p.semiSkills[key], normalizationDate);
    });
    if (!Array.isArray(p.today.newFactKeys)) p.today.newFactKeys = [];
    var focusTable = parseInt(p.today.focusTable, 10);
    p.today.focusTable = tables.indexOf(focusTable) !== -1 ? focusTable : null;
    // A saved round of the removed Test 11/26 cannot be continued.
    if (p.today.mode === 'exam1126'){ p.today.queue = []; p.today.index = 0; p.today.correct = 0; }
    if (SESSION_MODES.indexOf(p.today.mode) === -1) p.today.mode = p.today.focusTable ? 'table' : 'mixed';
    if (p.today.mode === 'table' && !p.today.focusTable) p.today.mode = 'mixed';
    if (p.today.focusTable) p.today.mode = 'table';
    if (p.today.mode === 'mixed' || p.today.mode === 'table') trimRepeatedQueueFacts(p.today);
    if (!p.curriculum) p.curriculum = { unlockedTables: [] };
    if (!Array.isArray(p.curriculum.unlockedTables)) p.curriculum.unlockedTables = [];
    p.curriculum.unlockedTables = p.curriculum.unlockedTables.filter(function(v){
      return tables.indexOf(v) !== -1;
    });
    if (p.config.autoUnlockTables && !p.curriculum.unlockedTables.length){
      p.curriculum.unlockedTables = [tables[0]];
    }
    if (!p.history) p.history = {};
    for (var historyDate in p.history){
      var historyDay = p.history[historyDate] || {};
      historyDay.attempts = Math.max(0, Number(historyDay.attempts) || 0);
      historyDay.correct = Math.max(0, Number(historyDay.correct) || 0);
      historyDay.wrong = Math.max(0, Number(historyDay.wrong) || 0);
      historyDay.totalResponseMs = Math.max(0, Number(historyDay.totalResponseMs) || 0);
      if (!historyDay.byOperation){
        historyDay.byOperation = {
          multiply:{
            attempts:historyDay.attempts, correct:historyDay.correct,
            wrong:historyDay.wrong, totalResponseMs:historyDay.totalResponseMs
          },
          divide:{ attempts:0, correct:0, wrong:0, totalResponseMs:0 }
        };
      }
      ['multiply','divide','hundredsMultiply','hundredsDivide','terms','riddles','writtenDivide','semiDivide','remainderDivide','precedence','roman','square','squareRoot','curriculum_terms','curriculum_multiply','curriculum_divide','curriculum_rest','curriculum_numbers','curriculum_stories'].concat(Object.keys(curriculum.chapters).filter(function(c){return curriculum.baseChapters.indexOf(c)===-1;}).map(function(c){return 'curriculum_'+c;})).forEach(function(operation){
        var operationDay = historyDay.byOperation[operation] || {};
        operationDay.attempts = Math.max(0, Number(operationDay.attempts) || 0);
        operationDay.correct = Math.max(0, Number(operationDay.correct) || 0);
        operationDay.wrong = Math.max(0, Number(operationDay.wrong) || 0);
        operationDay.totalResponseMs = Math.max(0, Number(operationDay.totalResponseMs) || 0);
        historyDay.byOperation[operation] = operationDay;
      });
      p.history[historyDate] = historyDay;
    }
    if (!p.stickers) p.stickers = [];
    replaceDuplicateStickers(p.stickers);
    if (!p.badges) p.badges = [];
    if (p.streakRecovery){
      var recovery = p.streakRecovery;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(recovery.date || '') ||
          !Number(recovery.previousStreak) || Number(recovery.previousStreak) < 1){
        p.streakRecovery = null;
      } else {
        recovery.previousStreak = Math.max(1, Number(recovery.previousStreak) || 1);
        recovery.completedRounds = recovery.completedRounds > 0 ? 1 : 0;
      }
    }
    var hadRewardData = !!p.reward;
    if (!p.reward){
      p.reward = { basis: "correctAnswers", earnedMilestones: [], totalEarned: 0, availablePlays: 0 };
    }
    p.reward.basis = "correctAnswers";
    if (!Array.isArray(p.reward.earnedMilestones)) p.reward.earnedMilestones = [];
    if (typeof p.reward.totalEarned !== 'number' || p.reward.totalEarned < 0){
      // Old reward data used irregular milestones (5, 10, 20, ...). Rebase
      // its accounting without removing any unspent games.
      p.reward.totalEarned = hadRewardData
        ? Math.floor(correctAnswersForProfile(p) / p.config.rewardEvery)
        : 0;
    }
    if (typeof p.reward.availablePlays !== 'number' || p.reward.availablePlays < 0){
      p.reward.availablePlays = 0;
    }
    if (typeof p.reward.bestDinoScore !== 'number' || p.reward.bestDinoScore < 0){
      p.reward.bestDinoScore = 0;
    }
    if (typeof p.reward.bestFlappyScore !== 'number' || p.reward.bestFlappyScore < 0){
      p.reward.bestFlappyScore = 0;
    }
    ['bestGravityScore','bestBrickScore','bestSnakeScore','bestSnowScore','bestRunnerScore','bestDoodleScore','bestTilesScore','bestMazeScore','bestAsteroidScore','bestGolfScore','bestGrabScore','bestPinballScore','bestPinballFairScore','bestPinballClockScore','bestPinballDeepScore','bestMergeScore','bestHarborScore','bestFrogScore','bestKioskScore','gamesPlayed'].concat(ArcadeRecords.SEEN_KEYS).forEach(function(key){
      if (!Number.isFinite(p.reward[key]) || p.reward[key] < 0) p.reward[key] = 0;
    });
    p.reward.frogLeaderboard=FrogPunch.topFive(p.reward.frogLeaderboard);
    p.reward.chickenLeaderboard=ChickenShooter.topFive(p.reward.chickenLeaderboard);
    // Every game's Top 5 (field -> entry ID prefix); unknown or broken entries are dropped.
    Object.keys(ArcadeRecords.BOARDS).forEach(function(key){p.reward[key]=ArcadeRecords.topFive(p.reward[key],ArcadeRecords.BOARDS[key]);});
    p.reward.kioskWonDay=ArcadeRecords.wonDay(p.reward.kioskWonDay);
    p.reward.pinballTable=ArcadeRecords.pinTable(p.reward.pinballTable);
    if(!Number.isSafeInteger(p.reward.bestChickenScore))p.reward.bestChickenScore=p.reward.chickenLeaderboard.length?p.reward.chickenLeaderboard[0].score:0;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.reward.gamesTrackedSince || '')) p.reward.gamesTrackedSince = todayStr();
    if (typeof p.reward.bestTowerScore !== 'number' || p.reward.bestTowerScore < 0){
      p.reward.bestTowerScore = 0;
    }
    return p;
  }

  function defaultRoot(){
    return {
      version: 2, pin: "6969", activeProfileId: "p1", lastBackupDate: null,
      profiles: { p1: defaultProfile() }
    };
  }

  // Set when stored data exists but cannot be read. Nothing is saved then, so
  // the stored string stays as it is for an app update or a backup export.
  var loadFailed = false, unreadableData = null, staleData = false;

  function loadRoot(){
    var raw = null, legacyRaw = null;
    try{
      raw = localStorage.getItem(ROOT_KEY);
      if (raw !== null){
        var parsed = JSON.parse(raw);
        if (parsed && parsed.profiles && parsed.activeProfileId && parsed.profiles[parsed.activeProfileId]){
          for (var id in parsed.profiles) normalizeProfile(parsed.profiles[id]);
          if (!parsed.pin) parsed.pin = "6969";
          if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed.lastBackupDate || '')) parsed.lastBackupDate = null;
          return parsed;
        }
        throw new Error('Unbekanntes Datenformat');
      }
      // Migrate the old single-profile storage; the legacy key is left in
      // place as a backup and ignored from then on.
      legacyRaw = localStorage.getItem(STORAGE_KEY);
      if (legacyRaw){
        var legacy = JSON.parse(legacyRaw);
        if (legacy && legacy.config && legacy.facts){
          normalizeProfile(legacy);
          return {
            version: 2,
            pin: legacy.config.pin || "6969",
            lastBackupDate: null,
            activeProfileId: "p1",
            profiles: { p1: legacy }
          };
        }
        throw new Error('Unbekanntes Datenformat');
      }
    } catch(e){
      loadFailed = true;
      unreadableData = raw !== null ? raw : legacyRaw;
      try{
        if (unreadableData !== null) localStorage.setItem(ROOT_KEY + '_unlesbar', unreadableData);
      } catch(copyError){ /* The original stays untouched anyway. */ }
    }
    return defaultRoot();
  }

  var root = loadRoot();
  var state = root.profiles[root.activeProfileId];

  function applyAccentTheme(themeName){
    var theme = ACCENT_THEMES[themeName] || ACCENT_THEMES.purple;
    var style = document.documentElement.style;
    style.setProperty('--bg-1', theme.primary);
    style.setProperty('--bg-2', theme.secondary);
    style.setProperty('--accent', theme.accent);
    style.setProperty('--theme-soft', theme.soft);
    style.setProperty('--theme-border', theme.border);
    style.setProperty('--theme-surface', theme.surface);
    style.setProperty('--primary-shadow', theme.shadow);
    var themeMeta = document.querySelector('meta[name=theme-color]');
    if (themeMeta) themeMeta.setAttribute('content', '#f2f2f7');
  }

  function showStorageNotice(message){
    el('storageNotice').textContent = message || '';
    el('storageNotice').hidden = !message;
  }
  // Every history day lists all operations in memory; unused ones are not stored.
  // normalizeProfile() adds them again on load.
  function compactHistory(key, value){
    if (key !== 'byOperation' || !value) return value;
    var used = {};
    Object.keys(value).forEach(function(operation){
      var day = value[operation];
      if (day && (day.attempts || day.correct || day.wrong || day.totalResponseMs)) used[operation] = day;
    });
    return used;
  }
  function saveState(){
    updateGamesNav();
    if (loadFailed || staleData) return;
    try{
      localStorage.setItem(ROOT_KEY, JSON.stringify(root, compactHistory));
      showStorageNotice('');
    } catch(e){
      showStorageNotice('Dein Browser konnte nicht speichern. Bitte im Elternbereich eine Sicherung exportieren, bevor du die App schließt.');
    }
  }
  // Main menu shows the active profile's remaining plays: "Spiele (31)".
  function updateGamesNav(){
    var plays=state&&state.reward?state.reward.availablePlays:0;
    el('navGamesLabel').textContent=plays>0?'Spiele ('+plays+')':'Spiele';
  }

  function setActiveProfile(id){
    root.activeProfileId = id;
    state = root.profiles[id];
    ensureFactPool();
    applyAccentTheme(state.config.accentTheme);
    saveState();
  }

  function ensureFactPool(){
    var cfg = state.config;
    var today = todayStr();
    var poolMax = Math.max(10, cfg.max);
    for (var a = 1; a <= poolMax; a++){
      for (var b = a; b <= poolMax; b++){
        var key = factKey(a, b);
        if (!state.facts[key]){
          state.facts[key] = {
            a:a, b:b, box:0, dueDate:today, seen:false,
            correctCount:0, wrongCount:0, correctStreak:0,
            totalResponseMs:0, timedAttemptCount:0, lastPracticedDate:null,
            division:divisionDefaults(today),
            hundreds:{ multiply:learningDefaults(today), divide:learningDefaults(today) }
          };
        } else if (!state.facts[key].division){
          state.facts[key].division = divisionDefaults(today);
        }
        if (!state.facts[key].remainder) state.facts[key].remainder = learningDefaults(today);
        if (!state.facts[key].hundreds) state.facts[key].hundreds = {};
        if (!state.facts[key].hundreds.multiply) state.facts[key].hundreds.multiply = learningDefaults(today);
        if (!state.facts[key].hundreds.divide) state.facts[key].hundreds.divide = learningDefaults(today);
        if (state.facts[key].box >= DIVISION_UNLOCK_BOX) state.facts[key].division.unlocked = true;
      }
    }
    if (!state.curriculumSkills) state.curriculumSkills = {};
    curriculum.allKeys().forEach(function(key){if (!state.curriculumSkills[key]) state.curriculumSkills[key] = learningDefaults(today);});
    if (!state.squareSkills) state.squareSkills = {};
    squareSkillKeys().forEach(function(key){
      if (!state.squareSkills[key]) state.squareSkills[key] = learningDefaults(today);
    });
    if (!state.romanSkills) state.romanSkills = {};
    ['toRoman','toArabic'].forEach(function(direction){
      if (!state.romanSkills[direction]) state.romanSkills[direction] = learningDefaults(today);
    });
    if (!state.termSkills) state.termSkills = {};
    TERM_CONCEPTS.forEach(function(concept){
      if (!state.termSkills[concept]) state.termSkills[concept] = learningDefaults(today);
    });
    if (!state.riddleSkills) state.riddleSkills = {};
    if (!state.precedenceSkills) state.precedenceSkills = {};
    PRECEDENCE_TYPES.forEach(function(type){
      if (!state.precedenceSkills[type]) state.precedenceSkills[type] = learningDefaults(today);
    });
    if (!state.bracketSkills) state.bracketSkills = {};
    BRACKET_TYPES.forEach(function(type){
      if (!state.bracketSkills[type]) state.bracketSkills[type] = learningDefaults(today);
    });
    RIDDLE_TYPES.forEach(function(type){
      if (!state.riddleSkills[type]) state.riddleSkills[type] = learningDefaults(today);
    });
    if (!state.writtenSkills) state.writtenSkills = {};
    if (!state.semiSkills) state.semiSkills = {};
    semiSkillKeys().forEach(function(key){
      if (!state.semiSkills[key]) state.semiSkills[key] = learningDefaults(today);
    });
    writtenSkillKeys().forEach(function(key){
      if (!state.writtenSkills[key]) state.writtenSkills[key] = learningDefaults(today);
    });
  }

  function configuredTables(){
    return state.config.enabledTables.slice().sort(function(a, b){ return a - b; });
  }

  function activeTables(){
    var planned = configuredTables();
    if (!state.config.autoUnlockTables) return planned;
    var unlocked = state.curriculum.unlockedTables.filter(function(v){ return planned.indexOf(v) !== -1; });
    return unlocked.length ? unlocked : [planned[0]];
  }

  function factTouchesTables(f, tables){
    return tables.indexOf(f.a) !== -1 || tables.indexOf(f.b) !== -1;
  }

  function factUsesOnlyTables(f, tables){
    return tables.indexOf(f.a) !== -1 && tables.indexOf(f.b) !== -1;
  }

  function factsInRange(){
    var cfg = state.config;
    var planned = configuredTables();
    var active = activeTables();
    var list = [];
    for (var key in state.facts){
      var f = state.facts[key];
      if (f.a >= cfg.min && f.a <= cfg.max && f.b >= cfg.min && f.b <= cfg.max &&
          f.b >= f.a && factUsesOnlyTables(f, planned) && factTouchesTables(f, active)){
        list.push(f);
      }
    }
    return list;
  }

  function isSemiMode(mode){return ['semi','semiFree','semiRest'].indexOf(mode)!==-1;}
  function semiModeLabel(mode){return {semi:'Halbschriftlich · mit Hilfe',semiFree:'Halbschriftlich · selbst aufteilen',semiRest:'Halbschriftlich · mit Rest'}[mode];}
  function semiSkillKeys(mode){
    var keys=[];
    ['semi','semiFree','semiRest'].forEach(function(stage){
      if(mode&&stage!==mode)return;
      for(var divisor=2;divisor<=9;divisor++)keys.push('sd:'+stage+':'+divisor);
    });
    return keys;
  }
  function semiAllowedParts(remaining,divisor){
    var choices=[];
    for(var place=100;place>=1;place/=10){
      // Units are the fallback only when no larger place-value chunk works.
      if(place===1&&choices.length)break;
      for(var part=Math.floor(remaining/place)*place;part>=place;part-=place){
        if(part%divisor===0){
          if(choices.indexOf(part)===-1)choices.push(part);
          break;
        }
      }
    }
    return choices;
  }
  function semiSuggestedPart(remaining,divisor){return semiAllowedParts(remaining,divisor)[0]||0;}
  function semiPartUnit(part){return part%100===0?'Hunderter':part%10===0?'Zehner':'Einer';}
  function semiDivisionQuestion(skill){
    var minimum=Math.ceil(100/skill.divisor);
    var maximum=skill.mode==='semi'?Math.min(99,Math.floor(999/skill.divisor)):Math.floor((999-(skill.mode==='semiRest'?skill.divisor-1:0))/skill.divisor);
    var quotient=minimum+Math.floor(Math.random()*(maximum-minimum+1));
    if(skill.mode==='semi'&&quotient%10===0)quotient++;
    var rest=skill.mode==='semiRest'?1+Math.floor(Math.random()*(skill.divisor-1)):0;
    return {dividend:quotient*skill.divisor+rest,divisor:skill.divisor,correct:quotient,rest:rest,mode:skill.mode};
  }
  function checkSemiPart(exercise,remaining,chunk,quotient){
    if(!/^[0-9]{1,4}$/.test(String(chunk))||!Number(chunk))return 'Wähle eine ganze Zahl größer als 0 als Teil.';
    chunk=Number(chunk);
    if(chunk>remaining)return 'Dieser Teil ist größer als die noch übrige Zahl '+remaining+'.';
    if(chunk%exercise.divisor)return 'Dieser Teil lässt sich nicht ohne Rest durch '+exercise.divisor+' teilen. Suche ein passendes Vielfaches.';
    var allowed=semiAllowedParts(remaining,exercise.divisor);
    if(allowed.indexOf(chunk)===-1)return 'Nimm einen großen Stellenwertanteil: '+allowed.map(function(part){return part+' ('+semiPartUnit(part)+')';}).join(' oder ')+'.';
    if(!/^[0-9]{1,4}$/.test(String(quotient))||Number(quotient)*exercise.divisor!==chunk)return 'Prüfe die Teilrechnung: Welche Zahl mal '+exercise.divisor+' ergibt '+chunk+'?';
    return '';
  }

  function writtenSkillKeys(){
    var keys = [];
    for (var divisor = 2; divisor <= 9; divisor++){
      keys.push('w:' + divisor + ':2', 'w:' + divisor + ':3');
    }
    return keys;
  }

  function writtenDivisionQuestion(skill){
    var min = Math.max(Math.ceil(100 / skill.divisor), skill.digits === 3 ? 100 : 10);
    var max = Math.min(Math.floor(999 / skill.divisor), skill.digits === 3 ? 999 : 99);
    var quotient = min + Math.floor(Math.random() * (max - min + 1));
    var steps = String(quotient).split('').map(function(digit, index, digits){
      var part = Number(digit) * Math.pow(10, digits.length - index - 1);
      return { dividend:part * skill.divisor, quotient:part };
    }).filter(function(step){ return step.quotient !== 0; });
    return { dividend:quotient * skill.divisor, divisor:skill.divisor, correct:quotient, steps:steps };
  }

  function squareSkillKeys(){
    var keys = [];
    for (var n = 1; n <= 20; n++){
      keys.push('sq:square:' + n);keys.push('sq:root:' + n);
    }
    return keys;
  }

  function practiceSkill(key){
    if (typeof key !== 'string' || curriculum.retiredKeys.indexOf(key) !== -1) return null;
    if (curriculum.allKeys().indexOf(key) !== -1){
      var parts = key.split(':');
      return {key:key,kind:'curriculum',chapter:parts[1],type:parts[2],operation:'curriculum_'+parts[1],fact:null,record:state.curriculumSkills[key]};
    }
    if (squareSkillKeys().indexOf(key) !== -1){
      var squareParts = key.split(':');
      return {key:key,kind:'square',operation:squareParts[1] === 'root' ? 'squareRoot' : 'square',
        number:Number(squareParts[2]),fact:null,record:state.squareSkills[key]};
    }
    if (key === 'roman:toRoman' || key === 'roman:toArabic'){
      return {key:key,kind:'roman',operation:'roman',direction:key.slice(6),fact:null,record:state.romanSkills[key.slice(6)]};
    }
    if (key.indexOf('p:') === 0){
      var precedenceType = key.slice(2);
      if (PRECEDENCE_TYPES.indexOf(precedenceType) === -1 || !state.precedenceSkills[precedenceType]) return null;
      return {key:key,kind:'precedence',operation:'precedence',precedenceType:precedenceType,
        fact:null,record:state.precedenceSkills[precedenceType]};
    }
    if (key.indexOf('k:') === 0){
      var bracketType = key.slice(2);
      if (BRACKET_TYPES.indexOf(bracketType) === -1 || !state.bracketSkills[bracketType]) return null;
      return {key:key,kind:'bracket',operation:'brackets',bracketType:bracketType,
        fact:null,record:state.bracketSkills[bracketType]};
    }
    if (key.indexOf('rd:') === 0){
      var remainderFact = state.facts[key.slice(3)];
      if (!remainderFact || remainderFact.b <= 1 || !remainderFact.remainder) return null;
      return {key:key,kind:'remainder',operation:'remainderDivide',fact:remainderFact,record:remainderFact.remainder};
    }
    if (semiSkillKeys().indexOf(key) !== -1){
      var semiParts = key.split(':');
      return {key:key,kind:'semi',operation:'semiDivide',mode:semiParts[1],divisor:Number(semiParts[2]),record:state.semiSkills[key],fact:null};
    }
    if (writtenSkillKeys().indexOf(key) !== -1){
      var writtenParts = key.split(':');
      return { key:key, kind:'written', operation:'writtenDivide', fact:null,
        divisor:Number(writtenParts[1]), digits:Number(writtenParts[2]), record:state.writtenSkills[key] };
    }
    if (key.indexOf('r:') === 0){
      var riddleType = key.slice(2);
      if (RIDDLE_TYPES.indexOf(riddleType) === -1 || !state.riddleSkills[riddleType]) return null;
      return { key:key, kind:'riddle', riddleType:riddleType, operation:'riddles', fact:null,
        record:state.riddleSkills[riddleType] };
    }
    if (key.indexOf('t:') === 0){
      var concept = key.slice(2);
      if (TERM_CONCEPTS.indexOf(concept) === -1 || !state.termSkills[concept]) return null;
      return {
        key:key, kind:'term', concept:concept, operation:'terms', fact:null,
        record:state.termSkills[concept]
      };
    }
    if (key.indexOf('h:') === 0){
      var hundredsParts = key.split(':');
      if (hundredsParts.length !== 3 || ['m', 'd'].indexOf(hundredsParts[1]) === -1) return null;
      var hundredsOperation = hundredsParts[1] === 'd' ? 'divide' : 'multiply';
      var hundredsFact = state.facts[hundredsParts.slice(2).join(':')];
      if (!hundredsFact || !hundredsFact.hundreds) return null;
      return {
        key:key, kind:'hundreds', operation:hundredsOperation === 'divide' ? 'hundredsDivide' : 'hundredsMultiply',
        displayOperation:hundredsOperation, fact:hundredsFact,
        record:hundredsFact.hundreds[hundredsOperation]
      };
    }
    var isDivision = key.indexOf('d:') === 0;
    var baseKey = isDivision ? key.slice(2) : key;
    var fact = state.facts[baseKey];
    if (!fact) return null;
    return {
      key:isDivision ? divisionSkillKey(fact.a, fact.b) : baseKey,
      kind:'fact',
      operation:isDivision ? 'divide' : 'multiply',
      fact:fact,
      record:isDivision ? fact.division : fact
    };
  }

  function focusedFactsForTable(table){
    var cfg = state.config;
    var facts = [];
    for (var factor = cfg.min; factor <= cfg.max; factor++){
      var a = Math.min(table, factor);
      var b = Math.max(table, factor);
      var fact = state.facts[factKey(a, b)];
      if (fact) facts.push(fact);
    }
    return facts;
  }

  function hundredsPracticeSkills(){
    var skills = [];
    for (var a = 1; a <= 10; a++){
      for (var b = a; b <= 10; b++){
        skills.push(practiceSkill(hundredsSkillKey('multiply', a, b)));
        skills.push(practiceSkill(hundredsSkillKey('divide', a, b)));
      }
    }
    return skills.filter(function(skill){ return !!skill; });
  }

  function termPracticeSkills(){
    return TERM_CONCEPTS.map(function(concept){ return practiceSkill(termSkillKey(concept)); })
      .filter(function(skill){ return !!skill; });
  }

  // Number-line block in three stages. Distances unlock after enough correct line tasks, the table after enough correct distances.
  var NUMBERLINE_GAP_AFTER = 10, NUMBERLINE_TABLE_AFTER = 8, NUMBERLINE_MIN_RATE = 0.75;
  function numberLineUnlocked(type){
    if (type !== 'gap' && type !== 'table') return true;
    function sure(types, minimum){
      var right = 0, wrong = 0;
      types.forEach(function(t){
        var record = state.curriculumSkills && state.curriculumSkills['k:numberLine:' + t];
        if (record){ right += Number(record.correctCount) || 0; wrong += Number(record.wrongCount) || 0; }
      });
      return right >= minimum && right / (right + wrong) >= NUMBERLINE_MIN_RATE;
    }
    if (type === 'gap') return sure(['thousand','tenThousand','hundredThousand'], NUMBERLINE_GAP_AFTER);
    return numberLineUnlocked('gap') && sure(['gap'], NUMBERLINE_TABLE_AFTER);
  }
  // A round chosen by hand at the end of the previous one practises exactly this locked stage.
  var numberLineForce = null;
  // A number-line task with balloons counts as one task per balloon (one progress dot each).
  var currentWeight = 1, currentPartial = 0, currentAssisted = false;
  function taskWeight(skill){
    if (state.today.mode === 'smart') return 1;
    if (!skill || skill.kind !== 'curriculum' || skill.chapter !== 'numberLine' || ['thousand','tenThousand','hundredThousand'].indexOf(skill.type) === -1) return 1;
    return Math.max(1, Math.min(3, state.today.queue.length - state.today.index));
  }
  // After a number-line round: the next stage that is neither unlocked nor part of the round just finished.
  function numberLineNextStage(queue){
    var types = (queue || []).map(function(key){ return String(key).split(':')[2]; });
    if (types.indexOf('gap') === -1 && !numberLineUnlocked('gap')) return 'gap';
    if (types.indexOf('table') === -1 && !numberLineUnlocked('table')) return 'table';
    return null;
  }
  function practiceSkillsInRange(focusTable, mode){
    if (!modeAllowed(mode || (focusTable ? 'table' : 'mixed'))) return [];
    if (mode === 'smart') return smartUnits().reduce(function(list,unit){return list.concat(unit.skills);},[]);
    // The mixed word problems draw from every story topic of the plan, so the way to solve them has to be chosen each time.
    if (mode === 'wordProblems') return STORY_MODES.filter(modeAllowed).reduce(function(list,m){return list.concat(curriculum.keys(m));},curriculum.keys('stories')).map(practiceSkill);
    if (Object.prototype.hasOwnProperty.call(curriculumModes,mode)) return curriculum.keys(curriculumModes[mode]).concat(mode==='numberTheory'?curriculum.keys('divide'):[]).filter(function(key){return mode!=='numberLine'||(numberLineForce?key.split(':')[2]===numberLineForce:numberLineUnlocked(key.split(':')[2]));}).map(practiceSkill);
    if (mode === 'squares'){
      var squarePool = [];
      configuredTables().forEach(function(n){
        squarePool.push(practiceSkill('sq:square:' + n),practiceSkill('sq:root:' + n));
      });
      return squarePool;
    }
    if (mode === 'roman') return ['roman:toRoman','roman:toArabic'].map(practiceSkill);
    if (mode === 'precedence') return PRECEDENCE_PRACTICE_TYPES.map(function(type){return practiceSkill('p:' + type);});
    if (mode === 'brackets') return BRACKET_UNDERSTANDING_TYPES.map(function(type){return practiceSkill(bracketSkillKey(type));});
    if (mode === 'bracketSet') return BRACKET_SET_TYPES.map(function(type){return practiceSkill(bracketSkillKey(type));});
    if (mode === 'remainder') return factsInRange().filter(function(fact){ return fact.b > 1; })
      .map(function(fact){ return practiceSkill('rd:' + factKey(fact.a, fact.b)); });
    if (isSemiMode(mode)) return semiSkillKeys(mode).map(practiceSkill);
    if (mode === 'written') return writtenSkillKeys().map(practiceSkill);
    if (mode === 'hundreds') return hundredsPracticeSkills();
    if (mode === 'terms') return termPracticeSkills().concat(curriculum.keys('terms').map(practiceSkill));
    if (mode === 'riddles') return RIDDLE_TYPES.map(function(type){ return practiceSkill('r:' + type); });
    var skills = [];
    var facts = focusTable ? focusedFactsForTable(focusTable) : factsInRange();
    facts.forEach(function(fact){
      skills.push(practiceSkill(factKey(fact.a, fact.b)));
      if (state.config.divisionEnabled && fact.division && fact.division.unlocked){
        skills.push(practiceSkill(divisionSkillKey(fact.a, fact.b)));
      }
    });
    return skills;
  }

  // One unit per topic on the learning path, in path order. Topics outside grade 4 stay voluntary.
  function unitSkills(mode){
    return mode === 'wordProblems' ? curriculum.keys('stories').map(practiceSkill) : practiceSkillsInRange(null, mode);
  }
  function smartUnits(){
    return SmartTrainer.stages.reduce(function(list,stage){return list.concat(stage.modes);},[]).filter(modeAllowed)
      .map(function(mode){return {mode:mode,skills:unitSkills(mode)};}).filter(function(unit){return unit.skills.length;});
  }
  function recordsOf(unit){return unit.skills.map(function(skill){return skill.record;});}
  function modeOfSkill(skill){
    if (skill.kind === 'curriculum'){
      if (skill.chapter === 'divide') return 'numberTheory';
      return Object.keys(curriculumModes).filter(function(mode){return curriculumModes[mode] === skill.chapter;})[0] || skill.chapter;
    }
    return {fact:'mixed',hundreds:'hundreds',term:'terms',riddle:'riddles',written:'written',semi:skill.mode,remainder:'remainder',
      precedence:'precedence',bracket:'brackets',roman:'roman',square:'squares'}[skill.kind];
  }

  function selectDueReviews(due, size, today){
    if (size <= 0) return [];
    due.sort(function(x, y){
      if (x.record.box !== y.record.box) return x.record.box - y.record.box;
      return x.record.dueDate < y.record.dueDate ? -1 : (x.record.dueDate > y.record.dueDate ? 1 : 0);
    });

    var reserved = null;
    if (size > 1 && due.length){
      var weakestDueBox = due[0].record.box;
      var overdueHigher = due.filter(function(f){
        return f.record.box > weakestDueBox && f.record.dueDate < today;
      });
      overdueHigher.sort(function(x, y){
        return x.record.dueDate < y.record.dueDate ? -1 : (x.record.dueDate > y.record.dueDate ? 1 : 0);
      });
      if (overdueHigher.length) reserved = overdueHigher[0];
    }

    var result = due.filter(function(f){ return f !== reserved; }).slice(0, reserved ? size - 1 : size);
    if (reserved) result.push(reserved);
    return result;
  }

  function skillIsDivision(skill){
    return skill.operation === 'divide' || skill.operation === 'hundredsDivide';
  }

  function buildQueue(size, focusTable, mode){
    var today = todayStr();
    mode = SESSION_MODES.indexOf(mode) === -1 ? (focusTable ? 'table' : 'mixed') : mode;
    if (mode === 'smart') return SmartTrainer.plan(smartUnits(), size, today).map(function(item){return item.key;});
    var pool = shuffle(practiceSkillsInRange(focusTable, mode));
    // A focused table round should cover as many different members of the
    // selected row as its configured size permits. Mixed rounds keep the
    // normal limit for newly introduced facts.
    var broadMode = Object.prototype.hasOwnProperty.call(curriculumModes,mode) || !!focusTable || mode === 'hundreds' || mode === 'terms' || mode === 'riddles' || mode === 'written' || mode === 'remainder' || mode === 'precedence' || mode === 'brackets' || mode === 'bracketSet' || mode === 'roman' || mode === 'squares' || isSemiMode(mode);
    var newLimit = Math.min(size, broadMode ? size : state.config.newFactsPerRound);
    var dueReviews = pool.filter(function(skill){ return skill.record.seen && skill.record.dueDate <= today; });
    var newCandidates = pool.filter(function(skill){ return !skill.record.seen; });

    // When division is enabled, every round with eligible division facts gets
    // one division slot. Prefer a due review, then a new division, and only
    // bring a future review forward when neither is available.
    var reservedDivision = null;
    if ((state.config.divisionEnabled || mode === 'hundreds') && mode !== 'terms' && size > 0){
      reservedDivision = dueReviews.filter(skillIsDivision)[0] ||
        newCandidates.filter(skillIsDivision)[0] || null;
      if (!reservedDivision){
        var futureDivisions = pool.filter(function(skill){
          return skillIsDivision(skill) && skill.record.seen && skill.record.dueDate > today;
        }).sort(function(x, y){
          return x.record.dueDate < y.record.dueDate ? -1 : (x.record.dueDate > y.record.dueDate ? 1 : 0);
        });
        reservedDivision = futureDivisions[0] || null;
      }
    }

    var reservedIsNew = reservedDivision && !reservedDivision.record.seen;
    var remainingNewLimit = Math.max(0, newLimit - (reservedIsNew ? 1 : 0));
    newCandidates = newCandidates.filter(function(skill){ return skill !== reservedDivision; });
    dueReviews = dueReviews.filter(function(skill){ return skill !== reservedDivision; });
    var plannedNew;
    if (broadMode){
      var availableFocusedSlots = Math.max(0, size - (reservedDivision ? 1 : 0));
      var focusedReviewSlots = Math.min(dueReviews.length, availableFocusedSlots);
      plannedNew = Math.min(remainingNewLimit, newCandidates.length,
        availableFocusedSlots - focusedReviewSlots);
    } else {
      plannedNew = Math.min(remainingNewLimit, newCandidates.length);
    }
    var reviewSlots = Math.max(0, size - (reservedDivision ? 1 : 0) - plannedNew);
    var chosen = reservedDivision ? [reservedDivision] : [];
    chosen = chosen.concat(selectDueReviews(dueReviews, reviewSlots, today));

    var needNew = Math.min(remainingNewLimit, size - chosen.length);
    var selectedNewFacts = newCandidates.slice(0, needNew);
    chosen = chosen.concat(selectedNewFacts);
    var newFacts = selectedNewFacts.slice();
    if (reservedIsNew) newFacts.unshift(reservedDivision);

    if (chosen.length < size){
      var remainingDue = dueReviews.filter(function(f){ return chosen.indexOf(f) === -1; });
      chosen = chosen.concat(selectDueReviews(remainingDue, size - chosen.length, today));
    }
    if (chosen.length < size){
      var rest = pool.filter(function(skill){
        return skill.record.seen && skill.record.dueDate > today && chosen.indexOf(skill) === -1;
      });
      rest.sort(function(x, y){
        return x.record.dueDate < y.record.dueDate ? -1 : (x.record.dueDate > y.record.dueDate ? 1 : 0);
      });
      var need = size - chosen.length;
      chosen = chosen.concat(rest.slice(0, need));
    }
    // Fill the configured round size by distributing repetitions as evenly
    // as possible without introducing more distinct new facts than allowed.
    var repeatable = newFacts.length ? newFacts.slice() : pool.slice();
    var occurrenceCounts = {};
    chosen.forEach(function(skill){
      var key = skill.key;
      occurrenceCounts[key] = (occurrenceCounts[key] || 0) + 1;
    });
    shuffle(repeatable);
    repeatable.forEach(function(skill){
      if (chosen.length >= size) return;
      var key = skill.key;
      if ((occurrenceCounts[key] || 0) < 2){
        chosen.push(skill);
        occurrenceCounts[key] = (occurrenceCounts[key] || 0) + 1;
      }
    });
    while (chosen.length < size && repeatable.length){
      var lowestCount = Math.min.apply(null, repeatable.map(function(skill){
        return occurrenceCounts[skill.key] || 0;
      }));
      var fillers = repeatable.filter(function(skill){
        return (occurrenceCounts[skill.key] || 0) === lowestCount;
      });
      var filler = fillers[Math.floor(Math.random() * fillers.length)];
      chosen.push(filler);
      occurrenceCounts[filler.key] = (occurrenceCounts[filler.key] || 0) + 1;
    }
    var queueKeys = chosen.map(function(skill){ return skill.key; });
    if (mode === 'squares' && size >= 2 && pool.length){
      ['square','squareRoot'].forEach(function(operation,index){
        if (!queueKeys.some(function(key){return practiceSkill(key).operation === operation;})){
          queueKeys[index] = pool.filter(function(skill){return skill.operation === operation;})[0].key;
        }
      });
    }
    if (mode === 'roman' && size >= 2 && pool.length){
      queueKeys[0] = 'roman:toRoman';queueKeys[1] = 'roman:toArabic';
    }
    if (mode === 'precedence' && size >= 2 && pool.length){
      // Every regular-sized round practices both bracket priority and point-before-line.
      [true,false].forEach(function(bracket){
        if (!queueKeys.some(function(key){return (key.indexOf('p:bracket') === 0) === bracket;})){
          var candidates = pool.filter(function(skill){return (skill.key.indexOf('p:bracket') === 0) === bracket;});
          queueKeys[bracket ? 0 : 1] = candidates[0].key;
        }
      });
    }
    if ((mode === 'brackets' || mode === 'bracketSet') && size >= 2 && pool.length){
      var bracketTypes = mode === 'brackets' ? BRACKET_UNDERSTANDING_TYPES : BRACKET_SET_TYPES;
      bracketTypes.forEach(function(type,index){queueKeys[index] = bracketSkillKey(type);});
    }
    return spreadQueueKeys(queueKeys);
  }

  function enqueueRetry(key){
    var queue = state.today.queue;
    var earliest = Math.min(queue.length, state.today.index + 2);
    for (var position = queue.length; position >= earliest; position--){
      if (queue[position - 1] !== key && queue[position] !== key){
        queue.splice(position, 0, key);
        return;
      }
    }
    queue.push(key);
  }

  function stickerStreakEndingOn(date){
    var dates = {};
    (state.stickers || []).forEach(function(sticker){ dates[sticker.date] = true; });
    var count = 0;
    var cursor = date;
    while (dates[cursor]){
      count++;
      cursor = addDays(cursor, -1);
    }
    return count;
  }

  function prepareStreakForDay(today){
    if (state.streakRecovery && state.streakRecovery.date !== today){
      var recoveryDayCompleted = state.streakRecovery.completedRounds > 0 &&
        state.lastCompletedDate === state.streakRecovery.date;
      state.streakRecovery = null;
      state.streak = recoveryDayCompleted ? 1 : 0;
    }
    if (!state.lastCompletedDate) return;
    var gap = daysBetween(state.lastCompletedDate, today);
    if (gap === 2){
      var previousStreak = Math.max(Number(state.streak) || 0,
        stickerStreakEndingOn(state.lastCompletedDate));
      if (previousStreak > 0){
        state.streak = previousStreak;
        state.streakRecovery = {
          date:today,
          previousStreak:previousStreak,
          completedRounds:0
        };
      } else {
        state.streak = 0;
      }
    } else if (gap > 2){
      state.streakRecovery = null;
      state.streak = 0;
    }
  }

  function completeRegularStreak(today){
    var recovery = state.streakRecovery;
    if (recovery && recovery.date === today){
      recovery.completedRounds = 1;
      state.lastCompletedDate = today;
      return;
    }
    if (state.lastCompletedDate){
      var gap = daysBetween(state.lastCompletedDate, today);
      if (gap === 1) state.streak++;
      else if (gap !== 0) state.streak = 1;
    } else {
      state.streak = 1;
    }
    state.lastCompletedDate = today;
  }

  function completeStreakRecovery(today){
    var recovery = state.streakRecovery;
    if (!recovery || recovery.date !== today || recovery.completedRounds < 1) return false;
    state.streak = recovery.previousStreak + 2;
    state.streakRecovery = null;
    return true;
  }

  function refreshDailySessionIfNeeded(){
    ensureFactPool();
    var today = todayStr();
    if (!modeAllowed(state.today.mode)){
      state.today.mode = firstLearningMode();state.today.focusTable = null;
      state.today.queue = [];state.today.index = 0;state.today.correct = 0;
      state.today.completed = false;state.today.requeueCounts = {};
    }
    if (state.today.date !== today){
      prepareStreakForDay(today);
      state.today = {
        date: today,
        queue: [],
        index: 0,
        correct: 0,
        completed: false,
        bonus: false,
        mode: firstLearningMode(),
        focusTable: null,
        requeueCounts: {},
        newFactKeys: []
      };
      state.today.queue = buildQueue(state.config.tasksPerDay, null, state.today.mode);
      saveState();
    } else if (!state.today.queue || state.today.queue.length === 0){
      state.today.queue = buildQueue(state.config.tasksPerDay, state.today.focusTable, state.today.mode);
      saveState();
    } else if (state.today.index === 0 && (state.config.divisionEnabled || state.today.mode === 'hundreds') &&
               state.today.mode !== 'terms' &&
               state.today.queue.every(function(key){
                 var skill = practiceSkill(key);
                 return !skill || !skillIsDivision(skill);
               }) &&
               practiceSkillsInRange(state.today.focusTable, state.today.mode).some(skillIsDivision)){
      // Repair a not-yet-started queue created by older versions that could
      // omit division even though eligible facts existed.
      state.today.queue = buildQueue(state.config.tasksPerDay, state.today.focusTable, state.today.mode);
      saveState();
    }
  }

  // Updates the selected operation and reports mastery/unlock transitions.
  function applyAnswerResult(key, isCorrect, elapsedMs, learningElapsedMs, assisted){
    var skill = practiceSkill(key);
    if (!skill) return { mastered:false, divisionUnlocked:false };
    var f = skill.record;
    if (learningElapsedMs === undefined) learningElapsedMs = elapsedMs;
    f.seen = true;
    SmartTrainer.remember(f, !isCorrect ? '0' : assisted ? 'h' : '1');
    var today = todayStr();
    var wasMastered = f.box >= MAX_BOX - 1;
    f.lastPracticedDate = today;
    f.totalResponseMs = (Number(f.totalResponseMs) || 0) + elapsedMs;
    f.timedAttemptCount = (Number(f.timedAttemptCount) || 0) + 1;
    var day = state.history[today] || { attempts:0, correct:0, wrong:0, totalResponseMs:0 };
    if (!day.byOperation){
      day.byOperation = {
        multiply:{ attempts:0, correct:0, wrong:0, totalResponseMs:0 },
        divide:{ attempts:0, correct:0, wrong:0, totalResponseMs:0 }
      };
    }
    var operationDay = day.byOperation[skill.operation] || { attempts:0, correct:0, wrong:0, totalResponseMs:0 };
    day.attempts++;
    day.totalResponseMs += elapsedMs;
    operationDay.attempts++;
    operationDay.totalResponseMs += elapsedMs;
    if (isCorrect){
      f.correctCount++;
      // Solved after a hint: it counts for the reward, but the task does not rise.
      f.correctStreak = assisted ? 0 : (Number(f.correctStreak) || 0) + 1;
      day.correct++;
      operationDay.correct++;
      var jump = 1;
      if (learningElapsedMs <= FAST_MS) jump = 2;
      // Only fact recall has to be quick. Written work, remainders and word
      // problems take longer than that even when they are done well.
      else if (learningElapsedMs >= SLOW_MS && !/^(curriculum_|writtenDivide|semiDivide|remainderDivide)/.test(skill.operation)) jump = 0;
      // A fact advances only after two correct recalls in a row. This avoids
      // treating a single lucky multiple-choice answer as durable knowledge.
      if (f.correctStreak >= 2 && jump > 0){
        // One rise per task and day: repeating a task ten times in a row
        // must not put the next review a month away.
        if (f.leveledOn === today) f.correctStreak = 1;
        else {
          f.box = Math.min(MAX_BOX, f.box + jump);
          f.correctStreak = 0;
          f.leveledOn = today;
        }
      }
    } else {
      f.wrongCount++;
      f.correctStreak = 0;
      day.wrong++;
      operationDay.wrong++;
      f.box = Math.max(0, f.box - 2);
    }
    day.byOperation[skill.operation] = operationDay;
    state.history[today] = day;
    f.dueDate = addDays(today, INTERVALS[f.box]);
    var divisionUnlocked = false;
    if (skill.operation === 'multiply' && skill.fact.box >= DIVISION_UNLOCK_BOX && !skill.fact.division.unlocked){
      skill.fact.division.unlocked = true;
      divisionUnlocked = true;
    }
    return {
      mastered:isCorrect && !wasMastered && f.box >= MAX_BOX - 1,
      divisionUnlocked:divisionUnlocked
    };
  }

  function factsForTable(table){
    var cfg = state.config;
    var planned = configuredTables();
    var list = [];
    for (var key in state.facts){
      var f = state.facts[key];
      if (f.a >= cfg.min && f.b <= cfg.max && factUsesOnlyTables(f, planned) &&
          (f.a === table || f.b === table)) list.push(f);
    }
    return list;
  }

  // Returns the newly unlocked table number, or null when the plan stays put.
  function maybeUnlockNextTable(){
    if (!state.config.autoUnlockTables) return null;
    var planned = configuredTables();
    var unlocked = state.curriculum.unlockedTables;
    var current = unlocked[unlocked.length - 1];
    var currentIndex = planned.indexOf(current);
    if (currentIndex < 0 || currentIndex >= planned.length - 1) return null;
    var facts = factsForTable(current);
    if (!facts.length) return null;
    var ready = facts.filter(function(f){ return f.seen && f.box >= 2; }).length;
    if (ready / facts.length < 0.8) return null;
    var next = planned[currentIndex + 1];
    if (unlocked.indexOf(next) === -1) unlocked.push(next);
    return next;
  }

  function totalCorrectAnswers(){
    return correctAnswersForProfile(state);
  }

  function nextRewardMilestone(count){
    var interval = state.config.rewardEvery;
    return (Math.floor(count / interval) + 1) * interval;
  }

  // Returns the number of newly earned game sessions.
  function syncRewardMilestones(){
    var reward = state.reward;
    var eligibleGames = Math.floor(totalCorrectAnswers() / state.config.rewardEvery);
    var earnedNow = Math.max(0, eligibleGames - reward.totalEarned);
    if (earnedNow){
      reward.totalEarned = eligibleGames;
      reward.availablePlays += earnedNow;
    }
    return earnedNow;
  }

  function genChoices(a, b){
    var correct = a * b;
    var candidates = new Set();
    var raw = [
      a * (b + 1), a * Math.max(1, b - 1),
      (a + 1) * b, Math.max(1, a - 1) * b,
      a + b, correct + a, correct - a, correct + b, correct - b,
      correct + 10, correct - 10
    ];
    raw.forEach(function(v){
      if (v > 0 && v !== correct) candidates.add(v);
    });
    var pool = shuffle(Array.from(candidates));
    var distractors = [];
    var i = 0;
    while (distractors.length < 3){
      if (i < pool.length){
        if (distractors.indexOf(pool[i]) === -1) distractors.push(pool[i]);
        i++;
      } else {
        var delta = Math.floor(Math.random() * 12) + 1;
        var sign = Math.random() < 0.5 ? -1 : 1;
        var candidate = correct + sign * delta;
        if (candidate > 0 && candidate !== correct && distractors.indexOf(candidate) === -1){
          distractors.push(candidate);
        }
      }
    }
    var options = distractors.concat([correct]);
    shuffle(options);
    return { correct: correct, options: options };
  }

  // Choices for "shown · ▢ = product" tasks: the answer is the hidden factor.
  function genFactorChoices(shown, hidden){
    var correct = hidden;
    var factorMax = Math.max(4, state.config.max);
    var candidates = new Set();
    [hidden - 1, hidden + 1, hidden - 2, hidden + 2, hidden - 3, hidden + 3, shown].forEach(function(v){
      if (v >= 1 && v <= factorMax && v !== correct) candidates.add(v);
    });
    var distractors = shuffle(Array.from(candidates)).slice(0, 3);
    while (distractors.length < 3){
      var c = Math.floor(Math.random() * factorMax) + 1;
      if (c !== correct && distractors.indexOf(c) === -1) distractors.push(c);
    }
    var options = distractors.concat([correct]);
    shuffle(options);
    return { correct: correct, options: options };
  }

  function genDivisionChoices(correct){
    var factorMax = Math.max(4, state.config.max);
    var candidates = new Set();
    [correct - 1, correct + 1, correct - 2, correct + 2, correct - 3, correct + 3].forEach(function(v){
      if (v >= 1 && v <= factorMax && v !== correct) candidates.add(v);
    });
    var distractors = shuffle(Array.from(candidates)).slice(0, 3);
    while (distractors.length < 3){
      var candidate = Math.floor(Math.random() * factorMax) + 1;
      if (candidate !== correct && distractors.indexOf(candidate) === -1) distractors.push(candidate);
    }
    var options = distractors.concat([correct]);
    shuffle(options);
    return { correct:correct, options:options };
  }

  function numericChoices(correct, step){
    var candidates = [correct - step, correct + step, correct + 2 * step,
      correct - 2 * step, correct + 3 * step, correct + 4 * step];
    var distractors = shuffle(candidates.filter(function(value){ return value >= 0 && value !== correct; })).slice(0, 3);
    return { correct:correct, options:shuffle(distractors.concat([correct])) };
  }

  function operationChoices(a, b, correct){
    // Different operations with the same operands reveal confusion about the
    // term. Use exact, nonnegative results and show coinciding answers once.
    var results = [correct, a + b, Math.abs(a - b), a * b];
    if (b !== 0 && a % b === 0) results.push(a / b);
    if (a !== 0 && b % a === 0) results.push(b / a);
    var options = results.filter(function(value, index, values){
      return values.indexOf(value) === index;
    });
    var anchor = options[Math.floor(Math.random() * options.length)];
    for (var distance = 1; options.length < 4; distance++){
      [anchor - distance, anchor + distance].forEach(function(value){
        if (options.length < 4 && value >= 0 && options.indexOf(value) === -1) options.push(value);
      });
    }
    return { correct:correct, options:shuffle(options) };
  }

  function hundredsChoices(correct, operation){
    var divide = operation === 'divide';
    // Include a missing/extra zero alongside nearby results.
    var scaleError = divide ? correct * 10 : correct / 10;
    var nearby = numericChoices(correct, divide ? 1 : 10).options.filter(function(value){
      return value !== correct && value !== scaleError;
    }).slice(0, 2);
    return { correct:correct, options:shuffle([correct, scaleError].concat(nearby)) };
  }

  function toRoman(number){
    if (!Number.isInteger(number) || number < 1 || number > 3999) return '';
    var pairs = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    var result = '';
    pairs.forEach(function(pair){while (number >= pair[0]){result += pair[1];number -= pair[0];}});
    return result;
  }
  function romanQuestion(direction, number){
    var min = state.config.romanMin || 1, max = state.config.romanMax || 3999;
    if (number === undefined) number = min + Math.floor(Math.random() * (max - min + 1));
    var roman = toRoman(number), parts = [];
    String(number).split('').forEach(function(digit,index,digits){
      var value = Number(digit) * Math.pow(10,digits.length-index-1);
      if (value) parts.push(direction === 'toRoman' ? value + ' = ' + toRoman(value) : toRoman(value) + ' = ' + value);
    });
    return {direction:direction,number:number,roman:roman,correct:direction === 'toRoman' ? roman : String(number),
      prompt:(direction === 'toRoman' ? number : roman) + ' = ?',
      explanation:'Zerlege nach Stellenwerten: ' + parts.join('; ') + '. ' +
        (direction === 'toRoman' ? number + ' = ' + roman : roman + ' = ' + number) + '.'};
  }
  function editKeypadValue(input,text,backspace){
    var value=input.value,start=typeof input.selectionStart==='number'?input.selectionStart:value.length;
    var end=typeof input.selectionEnd==='number'?input.selectionEnd:start;
    if(backspace){
      if(start===end){if(!start)return;start--;}
      text='';
    }else{
      var limit=input.maxLength>0?input.maxLength:Infinity;
      text=text.slice(0,Math.max(0,limit-value.length+end-start));
      if(!text)return;
    }
    input.value=value.slice(0,start)+text+value.slice(end);
    if(input.setSelectionRange)input.setSelectionRange(start+text.length,start+text.length);
  }
  function renderRomanQuestion(key, exercise){
    var revision = sessionRevision;
    questionText.classList.add('word-question');choicesWrap.classList.remove('word-choices','keypad');
    choicesWrap.innerHTML = '';feedbackText.textContent = '';feedbackText.className = 'feedback';endFeedback();
    questionExplanation = exercise.explanation;questionStartTime = Date.now();setQuestionText(exercise.prompt);
    var form = document.createElement('form');form.className = 'roman-answer';
    var input = document.createElement('input');input.type = 'text';input.value = '';input.autocomplete = 'off';
    input.inputMode = exercise.direction === 'toRoman' ? 'text' : 'numeric';
    input.maxLength = exercise.direction === 'toRoman' ? 15 : 4;
    input.setAttribute('aria-label',exercise.direction === 'toRoman' ? 'Römische Zahl eingeben' : 'Arabische Zahl eingeben');
    input.setAttribute('autocapitalize','characters');input.spellcheck = false;
    form.appendChild(input);
    function live(){return answering && revision === sessionRevision;}
    function filtered(value){return value.toUpperCase().replace(exercise.direction === 'toRoman' ? /[^IVXLCDM]/g : /[^0-9]/g,'').slice(0,input.maxLength);}
    function clean(){
      var value=input.value,normalized=filtered(value);
      if(value===normalized)return;
      var start=typeof input.selectionStart==='number'?input.selectionStart:value.length;
      var end=typeof input.selectionEnd==='number'?input.selectionEnd:start;
      input.value=normalized;
      input.setSelectionRange(filtered(value.slice(0,start)).length,filtered(value.slice(0,end)).length);
    }
    input.addEventListener('input',clean);
    var keys = document.createElement('div');keys.className = 'roman-keys';
    (exercise.direction === 'toRoman' ? ['I','V','X','L','C','D','M'] : ['0','1','2','3','4','5','6','7','8','9']).concat(['⌫']).forEach(function(symbol){
      var button = document.createElement('button');button.type = 'button';button.className = 'choice-btn';button.textContent = symbol;
      if (symbol === '⌫') button.setAttribute('aria-label','Zeichen vor dem Cursor oder Markierung löschen');
      button.addEventListener('pointerdown',function(event){event.preventDefault();});
      button.addEventListener('click',function(){
        if (!live()) return;
        editKeypadValue(input,symbol,symbol==='⌫');clean();
      });keys.appendChild(button);
    });
    form.appendChild(keys);
    var submit = document.createElement('button');submit.type = 'submit';submit.className = 'primary-btn';submit.textContent = 'Antwort prüfen';form.appendChild(submit);
    form.addEventListener('submit',function(event){
      event.preventDefault();if (!live()) return;clean();
      if (!input.value){feedbackText.textContent = 'Gib zuerst eine Zahl ein.';return;}
      input.disabled = true;submit.disabled = true;
      var answer = exercise.direction === 'toRoman' ? input.value : String(Number(input.value));
      onAnswer(key,answer,exercise.correct,null,true,exercise.number + ' = ' + exercise.roman);
    });
    choicesWrap.appendChild(form);
  }

  function renderBracketSetQuestion(key, exercise){
    var revision = sessionRevision, gapStates = [], gapButtons = [];
    questionText.classList.add('word-question','bracket-set-question');
    choicesWrap.classList.add('bracket-set-choices');
    choicesWrap.classList.remove('word-choices','keypad');
    choicesWrap.innerHTML = '';
    feedbackText.textContent = '';feedbackText.className = 'feedback';endFeedback();
    questionExplanation = exercise.explanation;questionStartTime = Date.now();
    setQuestionText('Setze die Klammern so, dass die Rechnung stimmt. Tippe dazu zwischen die Zeichen.');
    var form = document.createElement('form');form.className = 'bracket-set-form';form.noValidate = true;
    var line = document.createElement('div');line.className = 'bracket-expression';line.setAttribute('role','group');line.setAttribute('aria-label','Rechnung mit antippbaren Zwischenräumen für Klammern');
    function live(){return answering && revision === sessionRevision;}
    function renderGaps(){
      gapButtons.forEach(function(button,gap){
        var state=gapStates[gap]||0;
        button.textContent=state===1?'(':state===2?')':'';
        button.classList.toggle('opening',state===1);button.classList.toggle('closing',state===2);
        button.setAttribute('aria-pressed',state?'true':'false');
        button.setAttribute('aria-label',state===1?(gap===0?'Öffnende Klammer entfernen, Stelle '+(gap+1):'Öffnende Klammer entfernen oder schließen, Stelle '+(gap+1)):state===2?'Schließende Klammer entfernen, Stelle '+(gap+1):'Klammer an Stelle '+(gap+1)+' setzen');
      });
    }
    for (var gap = 0; gap <= exercise.tokens.length; gap++){
      (function(gapIndex){
        var button=document.createElement('button');button.type='button';button.className='bracket-gap';button.dataset.gap=String(gapIndex);
        button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Klammer an Stelle '+(gapIndex+1)+' setzen');
        button.addEventListener('click',function(){
          if(!live())return;
          var state=gapStates[gapIndex]||0,depth=0;
          for(var left=0;left<gapIndex;left++){if(gapStates[left]===1)depth++;else if(gapStates[left]===2&&depth>0)depth--;}
          // Leftmost gap can only open, rightmost gap can only close; a second tap removes the bracket.
          if(gapIndex===0){gapStates[gapIndex]=state===0?1:0;renderGaps();return;}
          if(gapIndex===exercise.tokens.length){gapStates[gapIndex]=state===0?2:0;renderGaps();return;}
          // Open bracket to the left: first tap closes it, next tap opens a new one.
          if(state===0)gapStates[gapIndex]=depth>0?2:1;
          else if(state===1){
            var anotherOpen=depth===0&&gapStates.some(function(current,index){return index!==gapIndex && current===1;});
            gapStates[gapIndex]=anotherOpen?2:0;
          }else gapStates[gapIndex]=depth>0?1:0;
          renderGaps();
        });
        gapButtons.push(button);line.appendChild(button);
      })(gap);
      if (gap < exercise.tokens.length){
        var token = document.createElement('span');token.className = 'bracket-token';token.textContent = exercise.tokens[gap];line.appendChild(token);
      }
    }
    var result=document.createElement('span');result.className='bracket-result';result.textContent='= '+exercise.correct;line.appendChild(result);
    var actions = document.createElement('div');actions.className = 'bracket-actions';
    var reset = document.createElement('button');reset.type = 'button';reset.className = 'secondary-btn';reset.textContent = 'Zurücksetzen';
    reset.addEventListener('click',function(){if(!live())return;gapStates=[];renderGaps();feedbackText.textContent='';feedbackText.className='feedback';});
    var check = document.createElement('button');check.type = 'submit';check.className = 'primary-btn';check.textContent = 'Klammern prüfen';
    form.appendChild(line);actions.appendChild(check);actions.appendChild(reset);form.appendChild(actions);
    form.addEventListener('submit',function(event){
      event.preventDefault();if(!live())return;
      var expression='';
      for(var i=0;i<=exercise.tokens.length;i++){
        if(gapStates[i]===2)expression+=')';
        if(gapStates[i]===1)expression+='(';
        if(i<exercise.tokens.length)expression+=exercise.tokens[i];
      }
      var result=evaluateBracketExpression(expression);
      if(result===null){
        feedbackText.className='feedback bad';feedbackText.textContent='Prüfe, ob jede öffnende Klammer geschlossen ist und Zahlen sowie Rechenzeichen zusammenpassen.';return;
      }
      gapButtons.forEach(function(button){button.disabled=true;});reset.disabled=true;check.disabled=true;
      onAnswer(key,result,exercise.correct,null,true,'Klammern setzen');
    });
    choicesWrap.appendChild(form);renderGaps();
  }

  function specialQuestion(skill){
    var a, b, correct, prompt, explanation;
    if (skill.kind === 'square'){
      var n = skill.number, squared = n * n;
      var root = skill.operation === 'squareRoot';
      return {prompt:root ? '√' + squared : n + ' · ' + n,
        gen:root ? genDivisionChoices(n) : genChoices(n,n),
        explanation:root ? 'Die Quadratwurzel aus ' + squared + ' ist ' + n + ', denn ' + n + ' · ' + n + ' = ' + squared + '.' :
          'Eine Zahl mal sich selbst ergibt ihr Quadrat: ' + n + ' · ' + n + ' = ' + squared + '.'};
    }
    if (skill.kind === 'precedence') return precedenceQuestion(skill.precedenceType);
    if (skill.kind === 'bracket') return bracketQuestion(skill.bracketType);
    if (skill.kind === 'riddle') return riddleQuestion(skill.riddleType);
    if (skill.kind === 'hundreds'){
      var swap = Math.random() < 0.5;
      a = swap ? skill.fact.b : skill.fact.a;
      b = swap ? skill.fact.a : skill.fact.b;
      if (skill.displayOperation === 'divide'){
        prompt = (a * b * 10) + ' : ' + (a * 10);
        correct = b;
      } else {
        prompt = (a * 10) + ' · ' + b;
        correct = a * b * 10;
      }
      return { prompt:prompt, gen:hundredsChoices(correct, skill.displayOperation) };
    }
    var concept = skill.concept;
    var operationNames = ['addition', 'subtraction', 'multiplication', 'division'].map(function(name){ return TERM_LABELS[name]; });
    var resultNames = ['sum', 'difference', 'product', 'quotient'].map(function(name){ return TERM_LABELS[name]; });
    var operationIndex = TERM_CONCEPTS.slice(0, 4).indexOf(concept);
    if (operationIndex !== -1){
      a = (Math.floor(Math.random() * 5) + 5) * 10;
      b = (Math.floor(Math.random() * 4) + 1) * 10;
      if (operationIndex === 2 || operationIndex === 3){
        a = Math.floor(Math.random() * 10) + 1;
        b = Math.floor(Math.random() * 10) + 1;
        if (operationIndex === 3) a *= b;
      }
      prompt = 'Wie heißt die Rechenart bei ' + a + ' ' + ['+', '−', '·', ':'][operationIndex] + ' ' + b + '?';
      correct = operationNames[operationIndex];
      explanation = correct + ': Das Ergebnis heißt ' + resultNames[operationIndex] + '.';
      return { prompt:prompt, gen:{ correct:correct, options:shuffle(operationNames.slice()) }, explanation:explanation };
    }
    a = (Math.floor(Math.random() * 9) + 1) * 10;
    b = (Math.floor(Math.random() * 9) + 1) * 10;
    if (concept === 'sum'){
      prompt = 'Die Summe aus ' + a + ' und ' + b;
      correct = a + b;
      explanation = 'Addition: ' + a + ' + ' + b + ' = ' + correct + '. Das Ergebnis heißt Summe.';
    } else if (concept === 'difference'){
      var large = Math.max(a, b); b = Math.min(a, b); a = large;
      prompt = 'Die Differenz aus ' + a + ' und ' + b;
      correct = a - b;
      explanation = 'Subtraktion: ' + a + ' − ' + b + ' = ' + correct + '. Das Ergebnis heißt Differenz.';
    } else {
      a = Math.floor(Math.random() * 10) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      if (concept === 'product'){
        prompt = 'Das Produkt aus ' + a + ' und ' + b;
        correct = a * b;
        explanation = 'Multiplikation: ' + a + ' · ' + b + ' = ' + correct + '. Das Ergebnis heißt Produkt.';
      } else {
        var dividend = a * b;
        prompt = 'Der Quotient aus ' + dividend + ' und ' + a;
        correct = b;
        explanation = 'Division: ' + dividend + ' : ' + a + ' = ' + correct + '. Das Ergebnis heißt Quotient.';
        b = a;
        a = dividend;
      }
    }
    return { prompt:prompt, gen:operationChoices(a, b, correct), explanation:explanation };
  }

  function precedenceQuestion(type){
    // An older saved round may still contain a retired key: simplify it too.
    type = {bracketMixed:'bracketSub',allMixed:'addDiv',bracketAll:'bracketDiv'}[type] || type;
    function number(min,max){return min + Math.floor(Math.random() * (max - min + 1));}
    var a=number(2,9),b=number(2,9),c=number(1,9),d,dividend,quotient;
    var prompt,correct,mistakes=[],steps=[],products=[],divisions=[];
    function product(x,y){products.push([x,y]);return x*y;}
    function division(n,d){divisions.push([n,d]);return n/d;}
    if(type.indexOf('div')===0 || type==='addDiv' || type==='subDiv'){
      d=number(2,9);quotient=number(2,5);
      if(Math.random()<.5){var swap=d;d=quotient;quotient=swap;}
      dividend=d*quotient;division(dividend,d);
    }
    if(type==='mulAdd' || type==='addMul'){
      correct=product(a,b)+c;
      prompt=type==='mulAdd'?a+' · '+b+' + '+c:c+' + '+a+' · '+b;
      mistakes=[type==='mulAdd'?a*(b+c):(c+a)*b,a*b-c,a+b+c];
      steps=[a+' · '+b+' = '+a*b,a*b+' + '+c+' = '+correct];
    }else if(type==='mulSub'){
      c=number(1,b-1);correct=product(a,b)-c;prompt=a+' · '+b+' − '+c;
      mistakes=[a*(b-c),a*b+c,a+b-c];steps=[a+' · '+b+' = '+a*b,a*b+' − '+c+' = '+correct];
    }else if(type==='subMul'){
      c=a*b+number(1,9);correct=c-product(a,b);prompt=c+' − '+a+' · '+b;
      mistakes=[(c-a)*b,c-a-b,c+a*b];steps=[a+' · '+b+' = '+a*b,c+' − '+a*b+' = '+correct];
    }else if(type==='divAdd' || type==='addDiv'){
      if(type==='addDiv')c=d*number(1,3);
      correct=quotient+c;prompt=type==='divAdd'?dividend+' : '+d+' + '+c:c+' + '+dividend+' : '+d;
      mistakes=[type==='divAdd'?dividend/(d+c):(c+dividend)/d,quotient*c,dividend-d+c];
      steps=[dividend+' : '+d+' = '+quotient,quotient+' + '+c+' = '+correct];
    }else if(type==='divSub'){
      c=number(1,quotient-1);correct=quotient-c;prompt=dividend+' : '+d+' − '+c;
      mistakes=[d===c?NaN:dividend/(d-c),quotient+c,dividend-d-c];
      steps=[dividend+' : '+d+' = '+quotient,quotient+' − '+c+' = '+correct];
    }else if(type==='subDiv'){
      c=dividend+d*number(1,3);correct=c-quotient;prompt=c+' − '+dividend+' : '+d;
      mistakes=[(c-dividend)/d,c-dividend-d,c+quotient];steps=[dividend+' : '+d+' = '+quotient,c+' − '+quotient+' = '+correct];
    }else if(type==='bracketMul'){
      b=number(2,7);c=number(1,9-b);correct=product(a,b+c);prompt=a+' · ('+b+' + '+c+')';
      mistakes=[a*b+c,a*b-c,a+b+c];steps=[b+' + '+c+' = '+(b+c),a+' · '+(b+c)+' = '+correct];
    }else if(type==='bracketSub'){
      b=number(3,9);c=number(1,b-2);correct=product(a,b-c);prompt=a+' · ('+b+' − '+c+')';
      mistakes=[a*b-c,a*b+c,a+b-c];steps=[b+' − '+c+' = '+(b-c),a+' · '+(b-c)+' = '+correct];
    }else if(type==='bracketDiv'){
      d=number(2,9);b=number(1,d-1);c=d-b;quotient=number(2,5);dividend=d*quotient;
      correct=division(dividend,d);prompt=dividend+' : ('+b+' + '+c+')';
      mistakes=[dividend/b+c,dividend/b,quotient+d];steps=[b+' + '+c+' = '+d,dividend+' : '+d+' = '+correct];
    }
    // Prioritize grouping/left-to-right mistakes, never lose them to random fillers.
    var options=[correct];
    mistakes.forEach(function(value){
      if(options.length<4 && Number.isFinite(value) && value>=0 && value%1===0 && options.indexOf(value)===-1)options.push(value);
    });
    var anchor=options[options.length-1];
    for(var distance=1;options.length<4;distance++){
      [anchor-distance,anchor+distance].forEach(function(value){
        if(options.length<4 && value>=0 && options.indexOf(value)===-1)options.push(value);
      });
    }
    if(!options.some(function(value){return value!==correct && Math.abs(value-correct)<=2;})){
      options[3]=correct>0 && Math.random()<.5?correct-1:correct+1;
    }
    return {prompt:prompt,gen:{correct:correct,options:shuffle(options)},
      explanation:'Klammern zuerst, dann Mal und Geteilt, danach Plus und Minus. '+steps.join('; ')+'.',
      products:products,divisions:divisions,mistakes:mistakes};
  }

  function evaluateBracketExpression(expression){
    var compact = String(expression).replace(/\s+/g,'');
    var tokens = compact.match(/\d+|[+−·()]/g) || [];
    if (!tokens.length || tokens.join('') !== compact) return null;
    var index = 0, invalid = false;
    function factor(){
      var token = tokens[index];
      if (token === '('){
        index++;
        var value = sum();
        if (tokens[index] !== ')'){invalid = true;return 0;}
        index++;
        return value;
      }
      if (!/^\d+$/.test(token || '')){invalid = true;return 0;}
      index++;
      return Number(token);
    }
    function product(){
      var value = factor();
      while (tokens[index] === '·'){
        index++;
        value *= factor();
      }
      return value;
    }
    function sum(){
      var value = product();
      while (tokens[index] === '+' || tokens[index] === '−'){
        var operator = tokens[index++], right = product();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    }
    var result = sum();
    if (invalid || index !== tokens.length || !Number.isFinite(result) || result % 1 !== 0) return null;
    return result;
  }

  function bracketChoices(correct, mistakes){
    var options = [correct];
    mistakes.forEach(function(value){
      if (options.length < 4 && Number.isFinite(value) && value >= 0 && value % 1 === 0 && options.indexOf(value) === -1) options.push(value);
    });
    var anchor = options[options.length - 1];
    for (var distance = 1; options.length < 4; distance++){
      [anchor - distance,anchor + distance].forEach(function(value){
        if (options.length < 4 && value >= 0 && options.indexOf(value) === -1) options.push(value);
      });
    }
    return shuffle(options);
  }

  function bracketQuestion(type){
    function number(min,max){ return min + Math.floor(Math.random() * (max - min + 1)); }
    var a,b,c,d,e,correct,raw,example,explanation,mistakes,variant;
    var placement = type === 'placeBasic' || type === 'placeNested';
    var nested = type === 'understandNested' || type === 'placeNested';
    if (!nested){
      variant=number(0,3);
      if (variant === 0){
        a=number(2,6);b=number(1,6);c=number(2,5);d=number(1,Math.min(8,a+b*c-1,(a+b)*c-1));
        raw=a+' + '+b+' · '+c+' − '+d;example='('+a+' + '+b+') · '+c+' − '+d;
        correct=(a+b)*c-d;mistakes=[a+b*c-d,a*(b+c-d),a*b+c-d];
        explanation='Rechne zuerst '+a+' + '+b+' = '+(a+b)+'. Dann mal '+c+' und zuletzt minus '+d+'.';
      }else if (variant === 1){
        a=number(1,10);b=number(2,5);c=number(2,9);d=number(1,c-1);
        raw=a+' + '+b+' · '+c+' − '+d;example=a+' + '+b+' · ('+c+' − '+d+')';
        correct=a+b*(c-d);mistakes=[a+b*c-d,a+b*c+d,a+b*(c+d)];
        explanation='Rechne zuerst '+c+' − '+d+' = '+(c-d)+'. Dann mal '+b+' und addiere '+a+'.';
      }else if (variant === 2){
        a=number(2,6);b=number(2,9);c=number(1,b-1);d=number(1,9);
        raw=a+' · '+b+' − '+c+' + '+d;example=a+' · ('+b+' − '+c+') + '+d;
        correct=a*(b-c)+d;mistakes=[a*b-c+d,a*b+c+d,a+b-c+d];
        explanation='Rechne zuerst '+b+' − '+c+' = '+(b-c)+'. Dann mal '+a+' und addiere '+d+'.';
      }else{
        a=number(1,8);b=number(3,9);c=number(1,b-1);d=number(2,5);
        raw=a+' + '+b+' − '+c+' · '+d;example=a+' + ('+b+' − '+c+') · '+d;
        correct=a+(b-c)*d;mistakes=[a+b-c*d,a+b*c-d,(a+b-c)*d];
        explanation='Rechne zuerst '+b+' − '+c+' = '+(b-c)+'. Dann mal '+d+' und addiere '+a+'.';
      }
    }else{
      variant=number(0,3);
      if (variant === 0){
        a=number(2,3);b=number(2,4);c=number(1,4);d=number(1,4);var inside=b*(c+d);
        e=number(1,Math.min(8,inside-1));
        raw=a+' · '+b+' · '+c+' + '+d+' − '+e;example=a+' · ('+b+' · ('+c+' + '+d+') − '+e+')';
        correct=a*(inside-e);var flat=a*b*c+d-e;
        if(flat===correct){e=1;raw=a+' · '+b+' · '+c+' + '+d+' − '+e;example=a+' · ('+b+' · ('+c+' + '+d+') − '+e+')';correct=a*(inside-e);}
        mistakes=[flat,a*(b*c+d-e),a*b*(c+d)-e];
        explanation='Beginne ganz innen: '+c+' + '+d+' = '+(c+d)+'. Dann mal '+b+', minus '+e+' und zum Schluss mal '+a+'.';
      }else if (variant === 1){
        a=number(2,3);b=number(2,4);c=number(2,8);d=number(1,c-1);e=1;
        raw=a+' · '+b+' · '+c+' − '+d+' + '+e;example=a+' · ('+b+' · ('+c+' − '+d+') + '+e+')';
        correct=a*(b*(c-d)+e);mistakes=[a*b*c-d+e,a*b*(c-d)+e,a*(b*c-d+e)];
        explanation='Rechne zuerst '+c+' − '+d+' = '+(c-d)+'. Dann mal '+b+', addiere '+e+' und zuletzt mal '+a+'.';
      }else if (variant === 2){
        a=number(1,5);b=number(2,4);c=number(2,6);d=1;e=2;
        raw=a+' + '+b+' · '+c+' − '+d+' · '+e;example='('+a+' + '+b+' · ('+c+' − '+d+')) · '+e;
        correct=(a+b*(c-d))*e;mistakes=[a+b*c-d*e,(a+b*c-d)*e,a+(b*c-d)*e];
        explanation='Rechne innen '+c+' − '+d+' = '+(c-d)+'. Dann mal '+b+', addiere '+a+' und multipliziere die äußere Klammer mit '+e+'.';
      }else{
        a=number(2,3);b=number(1,4);c=number(1,4);d=2;e=1;
        raw=a+' · '+b+' + '+c+' · '+d+' − '+e;example=a+' · ('+b+' + '+c+' · ('+d+' − '+e+'))';
        correct=a*(b+c*(d-e));mistakes=[a*b+c*d-e,a*(b+c*d-e),a*b+c*(d-e)];
        explanation='Rechne zuerst '+d+' − '+e+' = '+(d-e)+'. Dann mal '+c+', addiere '+b+' und zuletzt mal '+a+'.';
      }
    }
    if (placement){
      return {placement:true,prompt:raw,tokens:raw.match(/\d+|[+−·]/g),correct:correct,example:example,
        explanation:'Zum Beispiel: '+example+' = '+correct+'. '+explanation};
    }
    return {prompt:example,gen:{correct:correct,options:bracketChoices(correct,mistakes)},explanation:explanation};
  }

  function riddleChoices(correct, mistakes){
    var options = [correct];
    mistakes.forEach(function(value){
      if (options.length < 4 && value >= 0 && value % 1 === 0 && options.indexOf(value) === -1){
        options.push(value);
      }
    });
    // Coinciding or negative error results need distinct, nearby fillers.
    var step = correct % 10 === 0 ? 10 : 5;
    for (var distance = 1; options.length < 4; distance++){
      [correct - distance * step, correct + distance * step].forEach(function(value){
        if (options.length < 4 && value >= 0 && options.indexOf(value) === -1) options.push(value);
      });
    }
    return { correct:correct, options:shuffle(options) };
  }

  function riddleQuestion(type){
    var a = (Math.floor(Math.random() * 9) + 2) * 10;
    var b = (Math.floor(Math.random() * 5) + 1) * 10;
    var intermediate, correct, prompt, explanation, mistakes;
    if (type === 'halfAdd' || type === 'halfSubtract'){
      intermediate = a / 2;
      if (type === 'halfSubtract') b = Math.min(b, intermediate);
      correct = type === 'halfAdd' ? intermediate + b : intermediate - b;
      mistakes = type === 'halfAdd'
        ? [a + b, (a + b) / 2, intermediate, intermediate - b]
        : [a - b, (a - b) / 2, intermediate, intermediate + b];
      prompt = type === 'halfAdd'
        ? 'Addiere die Hälfte von ' + a + ' mit ' + b + '.'
        : 'Ziehe ' + b + ' von der Hälfte von ' + a + ' ab.';
      explanation = 'Die Hälfte von ' + a + ' ist ' + intermediate + '. Dann: ' + intermediate +
        (type === 'halfAdd' ? ' + ' : ' − ') + b + ' = ' + correct + '.';
    } else if (type === 'doubleAdd' || type === 'doubleSubtract'){
      intermediate = a * 2;
      if (type === 'doubleSubtract') b = Math.min(b, intermediate);
      correct = type === 'doubleAdd' ? intermediate + b : intermediate - b;
      mistakes = type === 'doubleAdd'
        ? [a + b, (a + b) * 2, intermediate, intermediate - b]
        : [a - b, (a - b) * 2, intermediate, intermediate + b];
      prompt = type === 'doubleAdd'
        ? 'Meine Zahl ist die Summe aus dem Doppelten von ' + a + ' und ' + b + '.'
        : 'Subtrahiere ' + b + ' vom Doppelten von ' + a + '.';
      explanation = 'Das Doppelte von ' + a + ' ist ' + intermediate + '. Dann: ' + intermediate +
        (type === 'doubleAdd' ? ' + ' : ' − ') + b + ' = ' + correct + '.';
    } else if (type === 'sumDouble'){
      intermediate = a + b;
      correct = intermediate * 2;
      mistakes = [a * 2 + b, a * 2 - b, intermediate, a + b * 2];
      prompt = 'Verdopple die Summe aus ' + a + ' und ' + b + '.';
      explanation = a + ' + ' + b + ' = ' + intermediate + '. Das Doppelte davon ist ' + correct + '.';
    } else if (type === 'differenceHalf'){
      a *= 2; b *= 2;
      var large = Math.max(a, b); b = Math.min(a, b); a = large;
      intermediate = a - b;
      correct = intermediate / 2;
      mistakes = [intermediate, a / 2 - b, a - b / 2, (a + b) / 2];
      prompt = 'Halbiere die Differenz aus ' + a + ' und ' + b + '.';
      explanation = a + ' − ' + b + ' = ' + intermediate + '. Die Hälfte davon ist ' + correct + '.';
    } else {
      a = Math.floor(Math.random() * 9) + 2;
      var factor = Math.floor(Math.random() * 9) + 2;
      intermediate = type === 'productAdd' ? a * factor : factor;
      prompt = type === 'productAdd'
        ? 'Addiere zum Produkt aus ' + a + ' und ' + factor + ' die Zahl ' + b + '.'
        : 'Addiere zum Quotienten aus ' + (a * factor) + ' und ' + a + ' die Zahl ' + b + '.';
      correct = intermediate + b;
      mistakes = type === 'productAdd'
        ? [a + factor + b, a * (factor + b), intermediate, intermediate - b]
        : [a * factor + b, (a * factor) / (a + b), intermediate, intermediate - b, intermediate * b];
      explanation = type === 'productAdd'
        ? a + ' · ' + factor + ' = ' + intermediate + '.'
        : (a * factor) + ' : ' + a + ' = ' + intermediate + '.';
      explanation += ' Dann: ' + intermediate + ' + ' + b + ' = ' + correct + '.';
    }
    return { prompt:prompt, gen:riddleChoices(correct, mistakes), explanation:explanation };
  }

  // ---------- Confetti ----------
  var CONFETTI_COLORS = ['#6c5ce7','#fdcb6e','#00b894','#e17055','#0984e3','#e84393'];
  var confettiLayer = null;
  function clearConfetti(){
    if (confettiLayer) confettiLayer.remove();
    confettiLayer = null;
  }
  function launchConfetti(target){
    clearConfetti();
    var layer = document.createElement('div');
    confettiLayer = layer;
    layer.className = 'confetti-layer';
    for (var i = 0; i < 60; i++){
      var p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      p.style.transform = 'rotateZ(' + Math.floor(Math.random() * 360) + 'deg)';
      p.style.width = (6 + Math.random() * 8) + 'px';
      p.style.height = (10 + Math.random() * 8) + 'px';
      p.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (Math.random() * 0.7) + 's';
      if (Math.random() < 0.4) p.style.borderRadius = '50%';
      layer.appendChild(p);
    }
    (target||document.body).appendChild(layer);
    setTimeout(function(){ if (confettiLayer === layer) clearConfetti(); }, 5000);
  }

  // ---------- Sound ----------
  var audioCtx = null;
  function getAudioCtx(){
    if (state.config.sound === false) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    // iOS suspends the context until a user gesture; all play calls happen
    // inside click handlers, so resuming here is enough.
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function tone(ctx, freq, startAt, duration, type, gainVal){
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(gainVal || 0.18, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.05);
  }
  // name: [wave, volume, frequencies played in sequence, seconds per note]
  var PINBALL_SOUNDS={flip:['triangle',.08,[150],.05],bumper:['square',.05,[330],.07],coin:['sine',.12,[1180],.08],
    ride:['triangle',.12,[392,523,659],.09],shark:['sawtooth',.06,[110,98,110,98],.13],jackpot:['square',.07,[523,659,784,1047],.11],save:['sine',.14,[440,660],.12]};
  function playPinballSound(name){
    var ctx = getAudioCtx(); if (!ctx) return;
    var s = PINBALL_SOUNDS[name], t = ctx.currentTime;
    s[2].forEach(function(freq, i){ tone(ctx, freq, t + i*s[3], s[3]+.03, s[0], s[1]); });
  }
  function playCorrectSound(){
    var ctx = getAudioCtx(); if (!ctx) return;
    var t = ctx.currentTime;
    tone(ctx, 660, t, 0.12);
    tone(ctx, 880, t + 0.12, 0.18);
  }
  function playWrongSound(){
    var ctx = getAudioCtx(); if (!ctx) return;
    var t = ctx.currentTime;
    tone(ctx, 220, t, 0.25, 'triangle', 0.12);
    tone(ctx, 180, t + 0.1, 0.3, 'triangle', 0.12);
  }
  function playFanfareSound(){
    var ctx = getAudioCtx(); if (!ctx) return;
    var t = ctx.currentTime;
    [523, 659, 784, 1047].forEach(function(f, i){
      tone(ctx, f, t + i * 0.13, 0.22, 'sine', 0.16);
    });
  }

  // ---------- DOM refs ----------
  var screenHome = document.getElementById('screen-home');
  var screenTablePractice = document.getElementById('screen-table-practice');
  var screenQuestion = document.getElementById('screen-question');
  var screenDone = document.getElementById('screen-done');

  var homeGreeting = document.getElementById('homeGreeting');
  var homeSubtitle = document.getElementById('homeSubtitle');
  var streakVal = document.getElementById('streakVal');
  var todayVal = document.getElementById('todayVal');
  var startBtn = document.getElementById('startBtn');
  var bonusBtn = document.getElementById('bonusBtn');
  var tablePracticeBtn = document.getElementById('tablePracticeBtn');
  var hundredsBtn = document.getElementById('hundredsBtn');
  var termsBtn = document.getElementById('termsBtn');
  var riddlesBtn = document.getElementById('riddlesBtn');
  var writtenBtn = document.getElementById('writtenBtn');
  var writtenForm = document.getElementById('writtenDivisionForm');
  var practiceTableGrid = document.getElementById('practiceTableGrid');
  var tablePracticeBackBtn = document.getElementById('tablePracticeBackBtn');
  var rewardBtn = document.getElementById('rewardBtn');
  var rewardNote = document.getElementById('rewardNote');

  var progressDots = document.getElementById('progressDots');
  var questionText = document.getElementById('questionText');
  var choicesWrap = document.getElementById('choicesWrap');
  var feedbackText = document.getElementById('feedbackText');
  var abortSessionBtn = document.getElementById('abortSessionBtn');

  var doneSubtitle = document.getElementById('doneSubtitle');
  var doneStreakVal = document.getElementById('doneStreakVal');
  var doneCorrectVal = document.getElementById('doneCorrectVal');
  var doneBonusBtn = document.getElementById('doneBonusBtn');
  var doneNextStageBtn = document.getElementById('doneNextStageBtn');
  var doneHomeBtn = document.getElementById('doneHomeBtn');
  var doneReward = document.getElementById('doneReward');
  var doneRewardGameBtn = document.getElementById('doneRewardGameBtn');

  var screenStickers = document.getElementById('screen-stickers');
  var stickersBtn = document.getElementById('stickersBtn');
  var stickersBackBtn = document.getElementById('stickersBackBtn');
  var stickerCountLine = document.getElementById('stickerCountLine');
  var badgeRow = document.getElementById('badgeRow');
  var stickerGrid = document.getElementById('stickerGrid');

  var screenGame = document.getElementById('screen-game');
  var screenGameChoice = document.getElementById('screen-game-choice');
  var chooseDinoBtn = document.getElementById('chooseDinoBtn');
  var chooseFlappyBtn = document.getElementById('chooseFlappyBtn');
  var chooseTowerBtn = document.getElementById('chooseTowerBtn');
  var gameChoiceBackBtn = document.getElementById('gameChoiceBackBtn');

  var screenFlappy = document.getElementById('screen-flappy');

  var screenTower = document.getElementById('screen-tower');

  var gearBtn = document.getElementById('gearBtn');
  var profileBtn = document.getElementById('profileBtn');
  var profileOverlay = document.getElementById('profileOverlay');
  var profileClose = document.getElementById('profileClose');
  var profileList = document.getElementById('profileList');
  var adminProfileList = document.getElementById('adminProfileList');
  var newProfileNameInput = document.getElementById('newProfileName');
  var addProfileBtn = document.getElementById('addProfileBtn');
  var adminOverlay = document.getElementById('adminOverlay');
  var closeAdmin = document.getElementById('closeAdmin');
  var adminTabs = Array.from(adminOverlay.querySelectorAll('[role=tab]'));
  var adminTabPanels = Array.from(adminOverlay.querySelectorAll('[role=tabpanel]'));
  var adminSaveActions = document.getElementById('adminSaveActions');
  var pinOverlay = document.getElementById('pinOverlay');
  var pinModal = pinOverlay.querySelector('.pin-modal');
  var pinInput = document.getElementById('pinInput');
  var pinError = document.getElementById('pinError');
  var pinSubmit = document.getElementById('pinSubmit');
  var pinClose = document.getElementById('pinClose');
  var accentThemeSel = document.getElementById('accentTheme');
  var rangeMinSel = document.getElementById('rangeMin');
  var rangeMaxSel = document.getElementById('rangeMax');
  var tableChoices = document.getElementById('tableChoices');
  var tasksPerDayInput = document.getElementById('tasksPerDay');
  var newFactsPerRoundInput = document.getElementById('newFactsPerRound');
  var autoUnlockTablesToggle = document.getElementById('autoUnlockTables');
  var unlockStatus = document.getElementById('unlockStatus');
  var rewardEveryInput = document.getElementById('rewardEvery');
  var soundToggle = document.getElementById('soundToggle');
  var answerModeSel = document.getElementById('answerMode');
  var gapToggle = document.getElementById('gapToggle');
  var divisionToggle = document.getElementById('divisionToggle');
  var newPinInput = document.getElementById('newPin');
  var exportBtn = document.getElementById('exportBtn');
  var importBtn = document.getElementById('importBtn');
  var importFile = document.getElementById('importFile');
  var saveAdminBtn = document.getElementById('saveAdmin');
  var resetProgressBtn = document.getElementById('resetProgress');
  var progressGrid = document.getElementById('progressGrid');
  var learningSummary = document.getElementById('learningSummary');
  var historySummary = document.getElementById('historySummary');
  var troubleList = document.getElementById('troubleList');
  var factDetail = document.getElementById('factDetail');
  var backupReminder = document.getElementById('backupReminder');
  var operationSwitch = document.getElementById('operationSwitch');
  var dashboardOperation = 'multiply';

  var questionStartTime = 0;
  var answering = false;
  var sessionRewardUnlocks = 0;
  var sessionRevision = 0;
  var questionExplanation = '', answerNote = '';
  var rewardGameChoiceOrigin = null;

  function showScreen(screen){
    if(arcade)arcade.beforeScreen(screen);
    el('screen-semi-intro').classList.toggle('active',screen===el('screen-semi-intro'));
    if (screen !== screenDone) clearConfetti();
    ['screen-paper','screen-home','screen-journey','screen-question','screen-table-practice','screen-done','screen-stickers','screen-statistics','screen-achievements','screen-game-choice','screen-game','screen-flappy','screen-tower','screen-gravity','screen-brick','screen-snake','screen-snow','screen-runner','screen-doodle','screen-tiles','screen-maze','screen-asteroid','screen-golf','screen-grab','screen-pinball','screen-merge','screen-harbor','screen-frog','screen-chicken','screen-kiosk'].map(el).forEach(function(s){s.classList.toggle('active',s===screen);});
    var game=[screenGame,screenFlappy,screenTower,el('screen-gravity'),el('screen-brick'),el('screen-snake'),el('screen-snow'),el('screen-runner'),el('screen-doodle'),el('screen-tiles'),el('screen-maze'),el('screen-asteroid'),el('screen-golf'),el('screen-grab'),el('screen-pinball'),el('screen-merge'),el('screen-harbor'),el('screen-frog'),el('screen-chicken'),el('screen-kiosk')].indexOf(screen)!==-1;
    gearBtn.style.display=game || screen===screenQuestion?'none':'';
    profileBtn.style.display=game || screen===screenQuestion?'none':'';
    abortSessionBtn.style.display=!game && screen!==screenHome?'':'none';
    abortSessionBtn.setAttribute('aria-label',screen===screenQuestion?'Runde abbrechen und zurück zur Startseite':'Zurück');
    abortSessionBtn.setAttribute('title',screen===screenQuestion?'Runde abbrechen und zurück zur Startseite':'Zurück');
    var paper=screen===el('screen-paper');
    var focused=game || paper || screen===screenQuestion;
    document.body.classList.toggle('paper-view',paper);
    document.body.classList.toggle('focused-view',focused);
    el('appBar').hidden=game || paper;
    updateGamesNav();
    var selected=screen===screenGameChoice?'navGames':screen===el('screen-statistics')||screen===el('screen-achievements')||screen===screenStickers?'navStatistics':'navLearn';
    ['navLearn','navGames','navStatistics'].forEach(function(id){el(id).setAttribute('aria-current',id===selected?'page':'false');});
    if(screen===screenGameChoice)renderGameAvailability();
    if(game&&arcade)arcade.enterFullscreen(screen);
    screen.scrollTop=0;window.scrollTo(0,0);updateViewport();
  }
  function renderStatistics(){
    var day=todayStr(),today=state.history[day]||{correct:0,wrong:0},week=0,total=0;
    Object.keys(state.history).forEach(function(date){var h=state.history[date],count=h.correct+h.wrong;total+=count;if(date>=addDays(day,-6)&&date<=day)week+=count;});
    text('statToday',today.correct+today.wrong);text('statWeek',week);text('statTotal',total);text('statGames',state.reward.gamesPlayed||0);
    var since=state.reward.gamesTrackedSince||day;text('statGamesSince','Erfasst seit '+since.slice(8,10)+'.'+since.slice(5,7)+'.'+since.slice(0,4));
    showScreen(el('screen-statistics'));
  }
  function renderAchievements(){
    var day=todayStr(),streak=state.lastCompletedDate===day||state.lastCompletedDate===addDays(day,-1)?state.streak:0;
    text('achievementSummary',streak+' Tage Lernserie · '+state.badges.length+' Abzeichen');el('achievementBadges').textContent='';
    [3,7,14,30,60,100].forEach(function(n){var badge=document.createElement('span');badge.className='badge'+(state.badges.indexOf(n)!==-1?'':' locked');iconLabel(badge,n+' Tage',state.badges.indexOf(n)!==-1?'award':'lock');el('achievementBadges').appendChild(badge);});
    showScreen(el('screen-achievements'));
  }
  function renderGameAvailability(){
    var plays=state.reward.availablePlays; text('gameAvailability',plays?plays+(plays===1?' Spiel freigeschaltet':' Spiele freigeschaltet'):'Verdiene dein nächstes Spiel mit einer Lernrunde.');
    ['Dino','Flappy','Tower','Gravity','Brick','Snake','Snow','Runner','Doodle','Tiles','Maze','Asteroid','Golf','Grab','Pinball','Merge','Harbor','Frog','Chicken','Kiosk'].forEach(function(name){el('choose'+name+'Btn').disabled=plays<1;});
  }
  var blankPaper;
  el('openPaper').addEventListener('click',function(){
    if (!blankPaper) blankPaper = BlankPaper.create(renderHome);
    showScreen(el('screen-paper'));
    blankPaper.open(root.activeProfileId);
  });
  el('navLearn').addEventListener('click',renderHome);
  el('navGames').addEventListener('click',function(){rewardGameChoiceOrigin=screenHome;showScreen(screenGameChoice);});
  el('navStatistics').addEventListener('click',renderStatistics);
  el('achievementsBtn').addEventListener('click',renderAchievements);el('achievementsBackBtn').addEventListener('click',renderStatistics);

  function renderStickers(){
    var stickers = state.stickers || [];
    stickerCountLine.textContent = stickers.length === 0
      ? "Übe jeden Tag und sammle Sticker!"
      : "Schon " + stickers.length + " Sticker gesammelt!";
    badgeRow.innerHTML = '';
    var badges = state.badges || [];
    BADGE_MILESTONES.forEach(function(m){
      var got = badges.indexOf(m) !== -1;
      var span = document.createElement('span');
      span.className = 'badge' + (got ? '' : ' locked');
      span.textContent = (got ? '🏅 ' : '🔒 ') + m + ' Tage';
      badgeRow.appendChild(span);
    });
    stickerGrid.innerHTML = '';
    if (stickers.length === 0){
      var empty = document.createElement('div');
      empty.className = 'sticker-empty';
      empty.textContent = 'Noch keine Sticker — für jeden geübten Tag gibt es einen! 💪';
      empty.style.gridColumn = '1 / -1';
      stickerGrid.appendChild(empty);
    }
    stickers.forEach(function(s){
      var d = document.createElement('div');
      d.className = 'sticker';
      d.title = s.date;
      d.textContent = s.emoji;
      stickerGrid.appendChild(d);
    });
    showScreen(screenStickers);
  }

  function repeatRoundLabel(recoveryPending){
    if (recoveryPending) return 'Serie retten: zweite Runde';
    if (state.today.mode === 'smart' || Object.prototype.hasOwnProperty.call(curriculumModes,state.today.mode)) return 'Noch einmal: '+MODE_LABELS[state.today.mode];
    if (state.today.mode === 'squares') return 'Noch einmal: Quadrate & Wurzeln 🔁';
    if (state.today.mode === 'roman') return 'Noch einmal: Römische Zahlen 🔁';
    if (state.today.mode === 'precedence') return 'Noch einmal: Punkt vor Strich 🔁';
    if (state.today.mode === 'brackets') return 'Noch einmal: Klammern verstehen 🔁';
    if (state.today.mode === 'bracketSet') return 'Noch einmal: Klammern setzen 🔁';
    if (state.today.mode === 'remainder') return 'Noch einmal: Division mit Rest 🔁';
    if (isSemiMode(state.today.mode)) return 'Noch einmal: ' + semiModeLabel(state.today.mode) + ' 🔁';
    if (state.today.mode === 'hundreds') return 'Noch einmal: Rechnen mit 100ern 🔁';
    if (state.today.mode === 'terms') return 'Noch einmal: Rechenbegriffe 🔁';
    if (state.today.mode === 'riddles') return 'Noch einmal: Zahlenrätsel 🔁';
    if (state.today.mode === 'written') return 'Noch einmal: Schriftlich dividieren 🔁';
    return state.today.focusTable
      ? 'Noch einmal: ' + state.today.focusTable + 'er-Reihe 🔁'
      : 'Noch einmal 🔁';
  }

  function renderCurriculumStatistics(){
    var container=el('curriculumStatistics');container.textContent='';
    var days=Object.keys(state.history).filter(function(date){return date>=addDays(todayStr(),-6)&&date<=todayStr();});
    var attempts=0,correct=0;
    days.forEach(function(date){attempts+=state.history[date].attempts||0;correct+=state.history[date].correct||0;});
    appendText(container,'h3','','Letzte 7 Tage');
    appendText(container,'p','',attempts?correct+' von '+attempts+(attempts===1?' Antwort':' Antworten')+' richtig · '+Math.round(correct/attempts*100)+' %':'Noch keine Antworten.');
    appendText(container,'h3','','Themen, Schwächstes zuerst');
    var rows=[];
    Object.keys(curriculum.chapters).forEach(function(c){
      var good=0,bad=0;
      chapterKeys(c).forEach(function(key){var skill=practiceSkill(key);if(skill){good+=skill.record.correctCount||0;bad+=skill.record.wrongCount||0;}});
      if(good||bad)rows.push({label:curriculum.chapters[c].label,good:good,total:good+bad,rate:good/(good+bad)});
    });
    rows.sort(function(x,y){return x.rate-y.rate||y.total-x.total;});
    if(!rows.length)appendText(container,'p','hint','Sobald dein Kind Themen übt, stehen sie hier.');
    rows.forEach(function(row){
      var line=appendText(container,'div','topic-score'+(row.rate<.8?' weak':''),'');
      appendText(line,'span','topic-score-name',row.label);
      appendText(line,'span','topic-score-value',row.good+' von '+row.total);
      var bar=appendText(line,'span','topic-score-bar','');
      appendText(bar,'i','','').style.width=Math.round(row.rate*100)+'%';
    });
  }
  // Which operation is mistaken for which, so parents know what to talk about.
  function renderApproachStatistics(){
    var container=el('approachStatistics'),ops=MathLessons.ops;container.textContent='';
    var rows=Object.keys(state.approach).filter(function(k){var e=state.approach[k];return e&&(e.right+e.wrong)>0;});
    appendText(container,'h3','','Rechenwege bei Sachaufgaben');
    if(!rows.length){appendText(container,'p','hint','Sobald dein Kind Sachaufgaben löst, siehst du hier, welche Rechenarten es verwechselt.');return;}
    rows.forEach(function(k){
      var e=state.approach[k],total=e.right+e.wrong,line=appendText(container,'div','topic-score'+(e.right/total<.8?' weak':''),'');
      appendText(line,'span','topic-score-name',ops[k]?ops[k].name:'Mehrere Schritte');appendText(line,'span','topic-score-value',e.right+' von '+total+' sofort erkannt');
      var bar=appendText(line,'span','topic-score-bar','');appendText(bar,'i','','').style.width=Math.round(e.right/total*100)+'%';
      var mixed=Object.keys(e.as||{}).sort(function(x,y){return e.as[y]-e.as[x];})[0];
      if(mixed&&ops[mixed])appendText(line,'small','approach-mixed','Am häufigsten verwechselt mit '+ops[mixed].name+' ('+e.as[mixed]+'-mal).');
    });
  }
  function appendText(parent,tag,cls,value){var node=document.createElement(tag);node.className=cls||'';node.textContent=value;parent.appendChild(node);return node;}
  // All learning records that belong to one chapter, for the parent overview.
  function chapterKeys(c){
    var keys=curriculum.keys(c);
    if(c==='terms')keys=keys.concat(TERM_CONCEPTS.map(termSkillKey));
    if(c==='divide')keys=keys.concat(semiSkillKeys('semiFree'));
    if(c==='rest')keys=keys.concat(semiSkillKeys('semiRest'));
    return keys;
  }
  // Number line with balloons. Two big units wide: 21 ticks, every tenth one is big.
  var BALLOON_COLORS=['#e8505b','#3d8bd9','#e0a21b','#3fa66f','#a066c4'];
  function balloonLine(parent,visual){
    var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 600 218');svg.setAttribute('class','curriculum-visual balloon-line');svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Zahlenstrahl von '+curriculum.format(visual.lo)+' bis '+curriculum.format(visual.lo+2*visual.big)+'.');
    function node(tag,attrs,text,into){var n=document.createElementNS(ns,tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k]);});if(text!==undefined&&text!==null)n.textContent=text;(into||svg).appendChild(n);return n;}
    function x(i){return 60+i*24;}
    node('line',{x1:x(0),y1:150,x2:x(20),y2:150,stroke:'currentColor','stroke-width':3,'stroke-linecap':'round'});
    for(var i=0;i<=20;i++){
      var large=i%10===0,half=!large&&i%5===0,reach=large?19:half?14:9;
      node('line',{x1:x(i),y1:150-reach,x2:x(i),y2:150+reach,stroke:'currentColor','stroke-width':large?3.5:half?2.4:1.8});
      if(large)node('text',{x:x(i),y:205,'text-anchor':'middle','font-size':28,'font-weight':700,fill:'currentColor'},curriculum.format(visual.lo+i*visual.small));
    }
    var layer=node('g',{});
    parent.appendChild(svg);
    return {svg:svg,layer:layer,x:x,node:node};
  }
  // state: undefined, 'ok', 'wrong' (after checking), 'ghost' = where it belongs
  function drawBalloon(api,label,index,color,state,selected){
    var px=api.x(index),g=api.node('g',{'data-label':label,'data-state':state||''},null,api.layer),ghost=state==='ghost';
    if(!ghost){
      api.node('path',{d:'M'+px+' 92Q'+(px+8)+' 122 '+px+' 150',fill:'none',stroke:'#6b7280','stroke-width':2.4},null,g);
      api.node('circle',{cx:px,cy:150,r:5.5,fill:'#374151'},null,g);
    }
    api.node('circle',{cx:px,cy:62,r:34,fill:'transparent'},null,g);
    var out=state==='ok'?'#1f9d55':state==='wrong'?'#c0392b':ghost?'#1f9d55':selected?'#111827':'none';
    var body=api.node('ellipse',{cx:px,cy:62,rx:21,ry:27,fill:ghost?'none':color,stroke:out,'stroke-width':out==='none'?0:selected&&!state?5:4},null,g);
    if(ghost)body.setAttribute('stroke-dasharray','5 4');
    if(!ghost){api.node('path',{d:'M'+(px-5)+' 92L'+px+' 85L'+(px+5)+' 92Z',fill:color},null,g);api.node('ellipse',{cx:px-8,cy:50,rx:4.5,ry:8,fill:'#ffffff',opacity:.4},null,g);}
    api.node('text',{x:px,y:71,'text-anchor':'middle','font-size':25,'font-weight':800,fill:ghost?'#1f9d55':'#ffffff'},label,g);
    return g;
  }
  function balloonIndex(visual,value){return Math.round((value-visual.lo)/visual.small);}
  // Task 1: the balloons hang on the line, the numbers are asked.
  function renderBalloonsFind(parent,visual){
    var api=balloonLine(parent,visual);
    visual.balloons.forEach(function(b,i){drawBalloon(api,b.label,balloonIndex(visual,b.value),BALLOON_COLORS[i%BALLOON_COLORS.length],'',false);});
  }
  // Task 2: the numbers are given, the balloons are set on the line (tap, drag or arrow buttons).
  function renderBalloonPlace(key,exercise){
    var form=el('curriculumForm'),revision=sessionRevision,visual=exercise.visual,controls=[],placed={},selected=visual.balloons[0].label,dragLabel=null,dragStart=null,locked=false,results=null,fine=null;
    form.textContent='';form.noValidate=true;setQuestionText(exercise.prompt);questionExplanation=exercise.explanation;
    var api=balloonLine(form,visual),svg=api.svg;
    svg.setAttribute('tabindex','0');svg.setAttribute('role','group');
    svg.setAttribute('aria-label',svg.getAttribute('aria-label')+' Wähle einen Ballon und setze ihn mit Tippen, Ziehen oder den Pfeiltasten.');
    var nudge=appendText(form,'div','balloon-nudge',''),chips=appendText(form,'div','balloon-chips','');
    var chipOf={};
    visual.balloons.forEach(function(b,i){
      var chip=appendText(chips,'button','balloon-chip','');appendText(chip,'span','balloon-chip-letter','Ballon '+b.label);appendText(chip,'span','balloon-chip-number',curriculum.format(b.value));chip.type='button';chip.setAttribute('aria-label','Ballon '+b.label+', Zahl '+curriculum.format(b.value));chip.style.setProperty('--balloon',BALLOON_COLORS[i%BALLOON_COLORS.length]);
      chip.addEventListener('click',function(){if(locked)return;selected=b.label;fine=placed[b.label]!==undefined?b.label:null;redraw();});
      chipOf[b.label]=chip;controls.push(chip);
    });
    var left=appendText(nudge,'button','secondary-btn balloon-step','◀ ein Strich'),right=appendText(nudge,'button','secondary-btn balloon-step','ein Strich ▶');
    left.type='button';right.type='button';left.setAttribute('aria-label','Ballon einen kleinen Strich nach links');right.setAttribute('aria-label','Ballon einen kleinen Strich nach rechts');controls.push(left,right);
    var check=appendText(form,'button','primary-btn','Antwort prüfen');check.type='submit';controls.push(check);
    function taken(index,label){return visual.balloons.some(function(b){return b.label!==label&&placed[b.label]===index;});}
    function moveTo(label,index){index=Math.max(0,Math.min(20,index));if(taken(index,label))return false;placed[label]=index;return true;}
    function nextFree(){for(var i=0;i<visual.balloons.length;i++)if(placed[visual.balloons[i].label]===undefined)return visual.balloons[i].label;return null;}
    function redraw(){
      api.layer.textContent='';
      visual.balloons.forEach(function(b,i){
        var color=BALLOON_COLORS[i%BALLOON_COLORS.length],state=results?(results[b.label]?'ok':'wrong'):'';
        if(placed[b.label]!==undefined)drawBalloon(api,b.label,placed[b.label],color,state,selected===b.label);
        if(results&&!results[b.label])drawBalloon(api,b.label,balloonIndex(visual,b.value),color,'ghost',false);
        chipOf[b.label].setAttribute('aria-pressed',selected===b.label?'true':'false');
        chipOf[b.label].classList.toggle('placed',placed[b.label]!==undefined);
      });
      // The fine-tuning buttons only appear for a balloon that was tapped on purpose; the space stays reserved.
      var can=!locked&&fine===selected&&placed[selected]!==undefined;left.disabled=!can;right.disabled=!can;nudge.style.visibility=can?'visible':'hidden';nudge.setAttribute('aria-hidden',can?'false':'true');
    }
    function step(direction){
      if(locked||placed[selected]===undefined)return;
      var i=placed[selected]+direction;while(i>=0&&i<=20&&taken(i,selected))i+=direction;
      if(i>=0&&i<=20){placed[selected]=i;redraw();}
    }
    left.addEventListener('click',function(){step(-1);});right.addEventListener('click',function(){step(1);});
    svg.addEventListener('keydown',function(event){if(event.key==='ArrowLeft'){event.preventDefault();step(-1);}else if(event.key==='ArrowRight'){event.preventDefault();step(1);}});
    function indexAt(event){var box=svg.getBoundingClientRect();return Math.round(((event.clientX-box.left)/box.width*600-60)/24);}
    svg.addEventListener('pointerdown',function(event){
      if(locked||!answering||revision!==sessionRevision)return;
      var hit=event.target.closest?event.target.closest('[data-label]'):null;
      dragStart=placed[hit?hit.getAttribute('data-label'):selected];
      if(hit){selected=hit.getAttribute('data-label');fine=selected;}else moveTo(selected,indexAt(event));
      dragLabel=selected;redraw();
      try{svg.setPointerCapture(event.pointerId);}catch(e){}
      event.preventDefault();
    });
    svg.addEventListener('pointermove',function(event){if(dragLabel&&!locked&&moveTo(dragLabel,indexAt(event)))redraw();});
    function release(){
      if(!dragLabel)return;
      var fresh=dragStart===undefined&&placed[dragLabel]!==undefined;dragLabel=null;dragStart=null;
      if(fresh){fine=null;if(nextFree())selected=nextFree();}
      redraw();
    }
    svg.addEventListener('pointerup',release);svg.addEventListener('pointercancel',release);
    form.onsubmit=function(event){
      event.preventDefault();if(!answering||revision!==sessionRevision||locked)return;
      var open=nextFree();
      if(open){selected=open;redraw();feedbackText.textContent='Setze bitte noch Ballon '+open+'.';return;}
      results={};var good=true;
      visual.balloons.forEach(function(b){results[b.label]=placed[b.label]===balloonIndex(visual,b.value);if(!results[b.label])good=false;});
      locked=true;controls.forEach(function(c){c.disabled=true;});redraw();
      currentPartial=visual.balloons.filter(function(b){return results[b.label];}).length;
      if(!good){var tip=curriculum.coach(exercise,visual.balloons.map(function(b){return visual.lo+placed[b.label]*visual.small;}));if(tip)questionExplanation=tip;}
      var solution=visual.balloons.map(function(b){return b.label+' = '+curriculum.format(b.value);}).join(', ');
      onAnswer(key,good?solution:'Deine Antwort',solution,null,true,solution);
    };
    redraw();
  }
  function renderCurriculumVisual(parent,visual){
    if(!visual)return;
    if(visual.kind==='balloons'){renderBalloonsFind(parent,visual);return;}
    if(MathLessons.draw(parent,visual))return;
    if(visual.kind==='counters'||visual.kind==='blocks'){
      var table=document.createElement('table');table.className='curriculum-places';var head=document.createElement('tr'),row=document.createElement('tr');
      ['T','H','Z','E'].forEach(function(label,i){
        appendText(head,'th','',label);var cell=appendText(row,'td','','');
        cell.setAttribute('aria-label',visual.digits[i]+' '+label);
        for(var j=0;j<visual.digits[i];j++)appendText(cell,'span',visual.kind==='blocks'?'place-block place-block-'+i:'place-counter',visual.kind==='blocks'?['▦','▤','┃','▪'][i]:'●');
      });table.appendChild(head);table.appendChild(row);parent.appendChild(table);return;
    }
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',visual.kind==='line'?'0 0 600 110':'0 0 300 235');svg.classList.add('curriculum-visual');svg.setAttribute('role','img');
    function shape(tag,attrs,text){var n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;svg.appendChild(n);return n;}
    if(visual.kind==='line'){
      svg.setAttribute('aria-label','Zahlenstrahl von '+visual.start+' bis '+(visual.start+10*visual.step)+' mit zehn gleichen Abschnitten; Pfeil nach '+visual.index+' Abschnitten.');
      shape('line',{x1:35,y1:55,x2:565,y2:55,stroke:'currentColor','stroke-width':2});
      for(var i=0;i<=10;i++){
        var x=35+53*i;shape('line',{x1:x,y1:45,x2:x,y2:65,stroke:'currentColor'});
        if(i===0||i===10)shape('text',{x:x,y:90,'text-anchor':'middle','font-size':20},String(visual.start+i*visual.step));
      }
      shape('text',{x:35+53*visual.index,y:35,'text-anchor':'middle','font-size':30},'↓');
    }else{
      svg.setAttribute('aria-label','Rechenstern: innen '+visual.a+', '+visual.b+', '+visual.c+'. Außen '+(visual.c==='?'?visual.ab+', '+visual.bc+', '+visual.ac:'drei gesuchte Produkte')+'.');
      shape('polygon',{points:'150,10 275,210 25,210',fill:'none',stroke:'#be514e','stroke-width':3});
      shape('polygon',{points:'25,65 275,65 150,225',fill:'var(--surface, #f4f3ff)',stroke:'#28679a','stroke-width':3});
      [[100,105,visual.a],[200,105,visual.b],[150,180,visual.c],[150,50,visual.c==='?'?visual.ab:'?'],[230,197,visual.c==='?'?visual.bc:'?'],[70,197,visual.c==='?'?visual.ac:'?']].forEach(function(v){shape('text',{x:v[0],y:v[1],'text-anchor':'middle','font-size':22,fill:'currentColor'},String(v[2]));});
    }
    parent.appendChild(svg);
  }
  var PLACE_ABBR={Hunderttausender:'HT',Zehntausender:'ZT',Tausender:'T',Hunderter:'H',Zehner:'Z',Einer:'E'};
  function solutionText(fields,placeTable){
    function value(f){return /^[0-9]{5,}$/.test(f.value)?curriculum.format(Number(f.value)):f.value;}
    if(fields.length===1)return value(fields[0]);
    if(placeTable)return fields.map(function(f){return (PLACE_ABBR[f.label]||f.label)+' '+f.value;}).join(', ');
    if(fields.length===2&&fields[0].label==='Stunde'&&fields[1].label==='Minute')return fields[0].value+':'+('0'+fields[1].value).slice(-2)+' Uhr';
    return fields.map(function(f){return f.label+': '+value(f);}).join(', ');
  }
  function renderCurriculumQuestion(key,exercise){
    if(exercise.column){renderColumnQuestion(key,exercise);return;}
    if(exercise.balloons==='place'){renderBalloonPlace(key,exercise);return;}
    if(exercise.story&&!exercise.wayFound){renderStoryWay(key,exercise);return;}
    var form=el('curriculumForm'),revision=sessionRevision,controls=[],inputs=[];
    form.textContent='';form.noValidate=true;setQuestionText(exercise.prompt);questionExplanation=exercise.explanation;
    // Some generators only repeat the answer as explanation; show it once.
    if(exercise.explanation===exercise.fields.map(function(f){return f.label+': '+f.value;}).join('; ')+'.')questionExplanation='';
    renderCurriculumVisual(form,exercise.visual);
    if(exercise.story){
      var way=exercise.story.options.filter(function(o){return o.text===exercise.story.answer;})[0];
      var solved=appendText(form,'p','way-solved tone-'+firstOp(way.op),'');appendText(solved,'b','','Dein Rechenweg: ');renderMathText(appendText(solved,'span','',''),way.text);
      if(exercise.story.bar&&currentAssisted)MathLessons.draw(form,exercise.story.bar);
    }
    // Horizontal place-value table: one digit box per column, read from left to right.
    var holder=null;
    if(exercise.placeTable){
      var table=appendText(form,'table','place-table',''),head=appendText(table,'tr','',''),row=appendText(table,'tr','','');
      table.setAttribute('role','group');table.setAttribute('aria-label','Stellenwerttafel');
      holder={head:head,row:row};
    }
    // Neighbour table: smaller neighbours | number | larger neighbours, always five columns.
    var nTable=null;
    if(exercise.neighborTable){
      var nt=exercise.neighborTable,ntable=appendText(form,'table','neighbor-table',''),top=appendText(ntable,'tr','',''),mid=appendText(ntable,'tr','','');
      ntable.setAttribute('role','group');ntable.setAttribute('aria-label','Tabelle der Nachbar-'+nt.unit);
      var cols=appendText(ntable,'colgroup','','');['','','neighbor-col-number','',''].forEach(function(cls){appendText(cols,'col',cls,'');});ntable.insertBefore(cols,ntable.firstChild);
      var lh=appendText(top,'th','neighbor-head','kleinere Nachbarn');lh.colSpan=2;appendText(top,'th','neighbor-head','Zahl');var rh=appendText(top,'th','neighbor-head','größere Nachbarn');rh.colSpan=2;
      nTable={row:mid};
    }
    exercise.fields.forEach(function(field,index){
      if(field.chips){
        var group=appendText(form,'div','curriculum-field','');appendText(group,'span','',field.label);
        var chips=chipGroup(group,field,function(){if(exercise.fields.length===1)form.onsubmit({preventDefault:function(){}});});
        inputs.push(chips);controls.push(chips);return;
      }
      var label=holder||nTable?null:appendText(form,'label','curriculum-field',field.label),input;
      if(nTable){
        if(index===2){var numberCell=appendText(nTable.row,'td','neighbor-number',curriculum.format(exercise.neighborTable.number));numberCell.setAttribute('aria-label','Zahl '+exercise.neighborTable.number);}
        var ncell=appendText(nTable.row,'td','neighbor-cell','');
        input=document.createElement('input');input.type='text';input.setAttribute('inputmode','numeric');input.autocomplete='off';input.setAttribute('enterkeyhint',index===exercise.fields.length-1?'done':'next');
        ncell.appendChild(input);
        input.addEventListener('focus',function(){if(input.select)input.select();});
        // Jump on once as many digits are typed as the answer has; spaces and dots from the keyboard are ignored.
        input.addEventListener('input',function(){input.value=input.value.replace(/[^0-9]/g,'');if(input.value.length>=field.value.length&&inputs[index+1])inputs[index+1].focus();});
      }else if(holder){
        var abbr=appendText(holder.head,'th','place-head',PLACE_ABBR[field.label]||field.label);abbr.setAttribute('title',field.label);
        var split=exercise.fields.length>4&&index===exercise.fields.length-3;
        if(split)abbr.classList.add('place-split');
        var cell=appendText(holder.row,'td','place-cell'+(split?' place-split':''),'');
        input=document.createElement('input');input.type='text';input.setAttribute('inputmode','numeric');input.setAttribute('maxlength','1');
        input.autocomplete='off';input.setAttribute('enterkeyhint','done');cell.appendChild(input);
        input.addEventListener('focus',function(){if(input.select)input.select();});
        input.addEventListener('input',function(){input.value=input.value.replace(/[^0-9]/g,'').slice(-1);if(input.value&&inputs[index+1])inputs[index+1].focus();});
        input.addEventListener('keydown',function(event){if(event.key==='Backspace'&&!input.value&&inputs[index-1]){event.preventDefault();inputs[index-1].value='';inputs[index-1].focus();}});
      }else if(field.options){
        input=document.createElement('select');appendText(input,'option','','Bitte auswählen').value='';
        shuffle(field.options.filter(function(v,i,a){return a.indexOf(v)===i;}).slice()).forEach(function(v){appendText(input,'option','',v).value=v;});
      }else{
        input=document.createElement('input');input.autocomplete='off';input.setAttribute('enterkeyhint','done');
        input.type='text';input.setAttribute('inputmode',field.format==='decimal'?'decimal':'numeric');
      }
      input.value='';input.setAttribute('aria-label',field.label);if(label)label.appendChild(input);inputs.push(input);controls.push(input);
      input.addEventListener('keydown',function(event){if(event.key==='Enter'&&!event.isComposing){event.preventDefault();if(!event.repeat)form.onsubmit(event);}});
    });
    if(holder)appendText(form,'p','hint place-legend',exercise.fields.map(function(f){return (PLACE_ABBR[f.label]||f.label)+' = '+f.label;}).join(' · '));
    var check=appendText(form,'button','primary-btn','Antwort prüfen');check.type='submit';controls.push(check);
    if(exercise.fields.length===1&&exercise.fields[0].chips)check.hidden=true;
    form.onsubmit=function(event){
      event.preventDefault();if(!answering||revision!==sessionRevision)return;
      for(var i=0;i<inputs.length;i++)if(inputs[i].value===''){feedbackText.textContent='Fülle bitte noch „'+exercise.fields[i].label+'“ aus.';inputs[i].focus();return;}
      var checked=inputs.map(function(input,i){var field=exercise.fields[i];if(field.options)return input.value===field.value;
        if(field.format==='decimal'){var typed=input.value.trim().replace(',','.');return /^[0-9]+(\.[0-9]{1,2})?$/.test(typed)&&Number(typed)===Number(field.value.replace(',','.'));}
        var whole=input.value.replace(/\s/g,'');if(/^[0-9]{1,3}(\.[0-9]{3})+$/.test(whole))whole=whole.replace(/\./g,'');
        return /^[0-9]+$/.test(whole)&&Number(whole)===Number(field.value);}),good=checked.every(Boolean);
      if(exercise.balloons==='find')currentPartial=checked.filter(Boolean).length;
      controls.forEach(function(c){c.disabled=true;});
      inputs.forEach(function(input){if(input.reveal)input.reveal();});
      if(exercise.detect){
        var at=exercise.fields[0].options.indexOf(inputs[0].value);
        logApproach(exercise.detect.op,good?true:firstOp(exercise.fields[0].ops[at]));
        if(exercise.detect.bar)MathLessons.draw(form,exercise.detect.bar);
      }
      var solution=solutionText(exercise.fields,exercise.placeTable);
      if(!good&&exercise.coach){
        var tip=curriculum.coach(exercise,inputs.map(function(input){var whole=input.value.replace(/\s/g,'');if(/^[0-9]{1,3}(\.[0-9]{3})+$/.test(whole))whole=whole.replace(/\./g,'');return /^[0-9]+$/.test(whole)?Number(whole):NaN;}));
        if(tip)questionExplanation=tip;
      }
      onAnswer(key,good?solution:'Deine Antwort',solution,null,true,solution);
    };
    // An open explanation comes first, the keyboard must not cover it.
    if(inputs.length&&!inputs[0].reveal&&el('lessonPanel').hidden!==false)inputs[0].focus();
  }
  function firstOp(op){return String(op||'').split(',')[0];}
  // Answers as buttons. The returned object behaves like an input: value, disabled, focus().
  function chipGroup(parent,field,picked){
    var box=appendText(parent,'div','chip-group'+(field.options.some(function(o){return o.length>14;})?' chip-wide':''),''),buttons=[],off=false;
    box.setAttribute('role','group');box.setAttribute('aria-label',field.label);
    var control={value:'',focus:function(){if(buttons[0]&&buttons[0].focus)buttons[0].focus();},
      reveal:function(){buttons.forEach(function(b){if(b.dataset.answer===field.value)b.classList.add('correct');else if(b.dataset.answer===control.value)b.classList.add('wrong');});}};
    Object.defineProperty(control,'disabled',{get:function(){return off;},set:function(v){off=v;buttons.forEach(function(b){b.disabled=v;});}});
    field.options.forEach(function(option,i){
      var op=field.ops&&firstOp(field.ops[i]),button=appendText(box,'button','chip'+(op?' way tone-'+op:''),'');
      button.type='button';button.dataset.answer=option;button.setAttribute('aria-pressed','false');renderMathText(appendText(button,'span','',''),option);
      button.addEventListener('click',function(){
        if(off)return;control.value=option;
        buttons.forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
        picked(option);
      });
      buttons.push(button);
    });
    return control;
  }
  // Word problems in two steps: first the way, then the calculation. A wrong way is explained and can be corrected.
  function renderStoryWay(key,exercise){
    var form=el('curriculumForm'),revision=sessionRevision,story=exercise.story,pictureShown=false;
    form.textContent='';form.noValidate=true;setQuestionText(exercise.prompt);questionExplanation=exercise.explanation;
    form.onsubmit=function(event){event.preventDefault();};
    renderCurriculumVisual(form,exercise.visual);
    appendText(form,'p','way-title','Schritt 1: Welcher Rechenweg passt?');
    var box=appendText(form,'div','chip-group way-group',''),hint;
    function picture(){if(pictureShown||!story.bar)return;pictureShown=true;pictureButton.hidden=true;MathLessons.draw(pictureHolder,story.bar);}
    story.options.forEach(function(option){
      var op=firstOp(option.op),button=appendText(box,'button','chip way tone-'+op,'');button.type='button';button.dataset.answer=option.text;
      renderMathText(appendText(button,'span','',''),option.text);
      button.addEventListener('click',function(){
        if(!answering||revision!==sessionRevision||button.disabled)return;
        if(option.text===story.answer){
          if(!currentAssisted)logApproach(story.op,true);
          exercise.wayFound=true;saveState();renderCurriculumQuestion(key,exercise);return;
        }
        if(!currentAssisted)logApproach(story.op,op);
        currentAssisted=true;button.disabled=true;button.classList.add('wrong');playWrongSound();
        hint.textContent='';hint.className='way-hint';appendText(hint,'b','','Noch nicht. ');
        hint.appendChild(document.createTextNode((option.op.indexOf(',')===-1&&op!==firstOp(story.op)?curriculum.operationMeaning[op]+' Das passt hier nicht. ':'')+story.clue));
        picture();
      });
    });
    hint=appendText(form,'div','','');hint.setAttribute('role','status');
    var pictureHolder=appendText(form,'div','way-picture',''),pictureButton=appendText(form,'button','secondary-btn way-picture-btn','Zeig mir ein Bild');
    pictureButton.type='button';pictureButton.hidden=!story.bar;pictureButton.addEventListener('click',picture);
  }

  // Written arithmetic on squared paper, in the Bavarian final form. The result
  // decides; the lines in between are help and are only marked when wrong.
  var PLACE_NAMES=['Einer','Zehner','Hunderter','Tausender','Zehntausender','Hunderttausender','Millionen'];
  var COLUMN_HELP={
    add:'Beginne bei den Einern. Wird es 10 oder mehr, schreibst du die Einer hin und die 1 als Übertrag in die nächste Spalte.',
    sub:'Reicht eine Ziffer oben nicht, entbündelst du: Streiche links daneben eine Ziffer, schreibe darüber eins weniger und rechne hier mit 10 mehr.',
    mul:'Rechne jede Ziffer der ersten Zahl mal, von rechts nach links. Bei zwei Ziffern gibt es zwei Zeilen, die Zehnerzeile endet mit 0. Dann addierst du beide.',
    div:'Beispiel 96 : 4. 9 : 4 geht 2-mal, 2 · 4 = 8, 9 − 8 = 1. Die 6 herunterholen: 16 : 4 = 4. Ergebnis 24.'};
  function renderColumnQuestion(key,exercise){
    var form=el('curriculumForm'),revision=sessionRevision,k=exercise.column,controls=[];
    form.textContent='';form.noValidate=true;setQuestionText(exercise.prompt);questionExplanation=exercise.explanation;
    var hint={add:'In die kleinen Kästchen kannst du den Übertrag schreiben.',
      sub:'Tippe oben auf eine Ziffer, um sie zu streichen. Darüber kannst du notieren.',
      mul:k.partials?'Schreibe beide Teilprodukte stellengerecht, dann die Summe.':'Rechne von rechts nach links.',
      div:'Das Ergebnis zählt. Die Zeilen darunter helfen dir beim Rechnen.'}[k.op];
    appendText(form,'p','hint column-hint',hint);
    var help=appendText(form,'details','column-help','');
    appendText(help,'summary','','So geht’s');appendText(help,'p','',COLUMN_HELP[k.op]);
    var sheet=appendText(form,'div','column-sheet column-'+k.op,'');
    function row(cls){return appendText(sheet,'div','column-row'+(cls?' '+cls:''),'');}
    function cell(parent,value,cls){return appendText(parent,'span','column-cell'+(cls?' '+cls:''),value);}
    function listen(input){
      input.addEventListener('focus',function(){if(input.select)input.select();});
      input.addEventListener('keydown',function(event){if(event.key==='Enter'&&!event.isComposing){event.preventDefault();if(!event.repeat)form.onsubmit(event);}});
    }
    function digitInput(parent,label,cls){
      var input=document.createElement('input');input.type='text';input.className='column-cell column-input'+(cls?' '+cls:'');
      input.setAttribute('inputmode','numeric');input.setAttribute('maxlength','2');input.autocomplete='off';
      input.setAttribute('aria-label',label);input.setAttribute('enterkeyhint','done');input.value='';
      parent.appendChild(input);controls.push(input);listen(input);return input;
    }
    function digitOf(input){return input.value.replace(/[^0-9]/g,'').slice(-1);}
    // Boxes typed one by one; direction is where the cursor goes after a digit.
    function walk(list,direction,filled){
      list.forEach(function(input,index){
        input.addEventListener('input',function(){
          input.value=digitOf(input);
          if(!input.value)return;
          if(filled&&filled(index))return;
          if(list[index+direction])list[index+direction].focus();
        });
        input.addEventListener('keydown',function(event){
          var back=list[index-direction];
          if(event.key==='Backspace'&&!input.value&&back){event.preventDefault();back.value='';back.focus();}
        });
      });
    }
    function answerRow(places,last,direction,width,sign,cls){
      var line=row(cls),list=[],i;
      cell(line,sign||'','column-sign');
      for(i=0;i<=last;i++)list.push(digitInput(line,places+', '+PLACE_NAMES[width-1-i]));
      for(i=last+1;i<width;i++)cell(line,'');
      if(direction)walk(list,direction);
      return {line:line,inputs:list};
    }
    // Division lines: digits are typed in reading order and stay right-aligned,
    // so a one-digit and a two-digit product both land in the right columns.
    function shiftRow(entry,expected,done){
      var list=entry.inputs,end=list.length-1;
      var last=list[end];
      last.setAttribute('maxlength','2');
      var held='';
      last.addEventListener('input',function(){
        var typed=digitOf(last);
        if(!typed){held='';return;}
        if(held&&end>0&&!list[0].value){for(var i=0;i<end-1;i++)list[i].value=list[i+1].value;list[end-1].value=held;}
        last.value=held=typed;
        var text=list.map(function(n){return n.value;}).join('').replace(/^0+(?=.)/,'');
        if(text.length>=String(expected).length&&!(text==='0'&&expected!==0)){var to=done();if(to)to.focus();}
      });
      last.addEventListener('keydown',function(event){
        if(event.key!=='Backspace'||!end)return;
        event.preventDefault();
        for(var i=end;i>0;i--)list[i].value=list[i-1].value;
        list[0].value='';held=last.value;
      });
      walk(list.slice(0,end),1);
    }
    function textRow(text,sign,width,cls){
      var line=row(cls),i,pad=width-text.length;
      cell(line,sign||'','column-sign');
      for(i=0;i<width;i++)cell(line,i<pad?'':text.charAt(i-pad));
      return line;
    }
    function smallRow(label,width,cls){
      var line=row('column-small-row'+(cls?' '+cls:'')),list=[],i;cell(line,'','column-sign');
      for(i=0;i<width;i++)list.push(digitInput(line,label+', '+PLACE_NAMES[width-1-i]+' (freiwillig)','column-small'));
      return list;
    }
    var width,result=null,partials=[],stepRows=[],quotient=[],rest=null;
    if(k.op==='div'){
      var dividend=String(k.dividend);width=dividend.length;
      sheet.style.setProperty('--cols',width+3);
      var head=row('column-equation');
      var given=appendText(head,'div','column-row','');
      cell(given,'','column-sign');
      for(var d=0;d<width;d++)cell(given,dividend.charAt(d));
      appendText(head,'span','column-text',': '+k.divisor+' =');
      var answer=appendText(head,'div','column-row column-quotient','');
      for(var q=0;q<width;q++)quotient.push(digitInput(answer,'Ergebnis, Ziffer '+(q+1)));
      appendText(answer,'span','column-text','R');
      rest=digitInput(answer,'Rest','column-rest');
      rest.addEventListener('input',function(){rest.value=rest.value.replace(/[^0-9]/g,'');});
      k.steps.forEach(function(step,i){
        stepRows.push({entry:answerRow('Schritt '+(i+1)+', abziehen',step.column,0,width,'−'),value:step.product});
        stepRows.push({entry:answerRow('Schritt '+(i+1)+', darunter',step.belowColumn,0,width,'','column-ruled'),value:step.below});
      });
      stepRows.forEach(function(step,i){
        shiftRow(step.entry,step.value,function(){
          if(i%2===0)return stepRows[i+1].entry.inputs[stepRows[i+1].entry.inputs.length-1];
          return quotient[(i+1)/2];
        });
      });
      walk(quotient,1,function(index){
        var product=stepRows[index*2];
        if(!product)return false;
        product.entry.inputs[product.entry.inputs.length-1].focus();return true;
      });
    }else{
      var texts=k.numbers.map(String);
      width=Math.max(String(k.result).length,k.op==='mul'?texts[0].length+texts[1].length+1:Math.max.apply(null,texts.map(function(t){return t.length;})));
      sheet.style.setProperty('--cols',width+1);
      if(k.op==='mul'){
        textRow(texts[0]+'·'+texts[1],'',width,'column-ruled');
        if(k.partials){
          partials.push(answerRow('Erstes Teilprodukt',width-1,-1,width));
          partials.push(answerRow('Zweites Teilprodukt',width-1,-1,width,'+'));
          walk(smallRow('Übertrag',width,'column-ruled'),-1);
        }
      }else if(k.op==='sub'){
        walk(smallRow('Notiz beim Entbündeln',width),-1);
        var top=row(),pad=width-texts[0].length;cell(top,'','column-sign');
        for(var i=0;i<width;i++){
          if(i<pad){cell(top,'');continue;}
          (function(digit,place){
            var button=appendText(top,'button','column-cell column-borrow',digit);button.type='button';
            button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',place+' '+digit+' streichen');
            button.addEventListener('click',function(){button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')==='true'?'false':'true');});
            controls.push(button);
          })(texts[0].charAt(i-pad),PLACE_NAMES[width-1-i]);
        }
        textRow(texts[1],'−',width,'column-ruled');
      }else{
        texts.forEach(function(t,index){textRow(t,index?'+':'',width);});
        walk(smallRow('Übertrag',width,'column-ruled'),-1);
      }
      result=answerRow('Ergebnis',width-1,-1,width,'','column-result');
    }
    var check=appendText(form,'button','primary-btn column-check','Antwort prüfen');check.type='submit';controls.push(check);
    // Empty boxes count as zero; a gap between digits is a mistake.
    function read(list){
      var value=0,seen=false,gap=false,hole=false;
      list.forEach(function(input){
        value=value*10+(Number(input.value)||0);
        if(input.value===''){if(seen)hole=true;}
        else{if(hole)gap=true;seen=true;}
      });
      return {value:value,filled:seen,gap:gap,endsEmpty:hole};
    }
    function flag(input){input.classList.add('column-wrong');input.setAttribute('aria-invalid','true');}
    // Red only on the digits that differ from the right-aligned solution.
    function markDigits(list,expected){
      var text=String(expected),pad=list.length-text.length,marked=0;
      list.forEach(function(input,i){
        var want=i<pad?'':text.charAt(i-pad);
        if(input.value===want||(want===''&&input.value==='0'))return;
        flag(input);marked++;
      });
      if(!marked)list.forEach(flag);
    }
    form.onsubmit=function(event){
      event.preventDefault();if(!answering||revision!==sessionRevision)return;
      var typed=read(k.op==='div'?quotient:result.inputs);
      if(!typed.filled){feedbackText.textContent='Trag zuerst dein Ergebnis ein.';(k.op==='div'?quotient[0]:result.inputs[width-1]).focus();return;}
      var good,pathWrong=false;
      if(k.op==='div'){
        // The quotient is written from the left, so unused boxes on the right are fine.
        var written=quotient.map(function(n){return n.value;}).join('');
        good=!typed.gap&&Number(written)===k.quotient&&Number(rest.value||0)===k.rest;
        if(!good){
          var solution=String(k.quotient);
          quotient.forEach(function(input,i){if(input.value!==(solution.charAt(i)||''))flag(input);});
          if(Number(rest.value||0)!==k.rest)flag(rest);
        }
        stepRows.forEach(function(step){
          var r=read(step.entry.inputs);
          if(r.filled&&(r.value!==step.value||r.gap||r.endsEmpty)){markDigits(step.entry.inputs,step.value);pathWrong=true;}
        });
      }else{
        good=typed.value===k.result&&!typed.gap&&!typed.endsEmpty;
        if(!good)markDigits(result.inputs,k.result);
        if(k.partials){
          // Both orders (tens first or ones first) are correct; trailing zeros may be left out.
          var values=partials.map(function(p){return read(p.inputs);}),expected=k.partials.slice();
          if(values[0].value===expected[1]||values[1].value===expected[0])expected.reverse();
          partials.forEach(function(entry,i){
            if(values[i].filled&&(values[i].value!==expected[i]||values[i].gap)){markDigits(entry.inputs,expected[i]);pathWrong=true;}
          });
        }
      }
      controls.forEach(function(c){c.disabled=true;});
      answerNote=good&&pathWrong?'Dein Ergebnis stimmt. Im Rechenweg sind noch Ziffern rot, schau sie dir an.':'';
      onAnswer(key,good?k.solution:'Deine Antwort',k.solution,null,true,k.solution);
    };
    if(k.op==='div')quotient[0].focus();
    else (partials.length?partials[0]:result).inputs[width-1].focus();
  }

  // Everything lives in this browser only: remind parents outside the PIN area, too.
  function renderHomeBackupHint(){
    var last = root.lastBackupDate;
    el('homeBackupHint').hidden = totalCorrectAnswers() < 100 || !!last && daysBetween(last, todayStr()) < 30;
  }

  function renderHome(){
    renderHomeBackupHint();
    // Restore the active profile's colors after leaving a reward game and
    // release the previously tapped button. Mobile Safari can otherwise keep
    // a native focus/active tint when the hidden game screen is replaced.
    applyAccentTheme(state.config.accentTheme);
    if (document.activeElement && typeof document.activeElement.blur === 'function'){
      document.activeElement.blur();
    }
    refreshDailySessionIfNeeded();
    var newlyGranted = syncRewardMilestones();
    if (newlyGranted) saveState();
    var name = state.config.childName;
    var recoveryPending = state.streakRecovery && state.streakRecovery.date === state.today.date;
    homeGreeting.textContent = name ? ("Hallo, " + name + "! 👋") : "1×1 Trainer";
    renderPlayerBadge();
    homeSubtitle.textContent = recoveryPending
      ? "Heute kannst du deine Serie mit zwei Runden retten! 🔥"
      : "Was übst du heute?";
    streakVal.textContent = state.streak;
    var doneCount = state.today.completed ? state.config.tasksPerDay : state.today.index;
    todayVal.textContent = Math.min(doneCount, state.config.tasksPerDay) + "/" + state.config.tasksPerDay;
    var availablePlays = state.reward.availablePlays;
    rewardBtn.style.display = availablePlays > 0 ? 'block' : 'none';
    rewardBtn.textContent = availablePlays === 1
      ? "Belohnungsspiel wählen 🎮"
      : "Belohnungsspiel wählen 🎮 (" + availablePlays + ")";
    var correctAnswers = totalCorrectAnswers();
    var nextMilestone = nextRewardMilestone(correctAnswers);
    var remainingAnswers = nextMilestone - correctAnswers;
    var remainingText = "noch " + remainingAnswers + " richtige" +
      (remainingAnswers === 1 ? " Antwort" : " Antworten") + " bis zum nächsten Belohnungsspiel";
    rewardNote.textContent = availablePlays > 0
      ? availablePlays + (availablePlays === 1 ? " Spiel bereit" : " Spiele bereit") +
        " · " + remainingText
      : remainingText.charAt(0).toUpperCase() + remainingText.slice(1);

    if (state.today.completed){
      startBtn.style.display = 'none';
      bonusBtn.style.display = 'block';
      bonusBtn.textContent = recoveryPending
        ? 'Serie retten: zweite Runde'
        : 'Gemischte Runde spielen';
    } else {
      startBtn.style.display = 'block';
      bonusBtn.style.display = 'none';
      startBtn.textContent = state.today.index > 0
        ? "Weiter üben!"
        : (recoveryPending ? "Erste Rettungsrunde starten" : "Los geht's!");
    }
    el('remainderBtn').disabled = practiceSkillsInRange(null, 'remainder').length === 0;
    el('remainderBtn').title = el('remainderBtn').disabled ? 'Wähle in den Einstellungen auch Zahlen größer als 1 aus.' : '';
    SESSION_MODES.forEach(function(mode){
      if (mode === 'semiFree' || mode === 'semiRest') return;
      var button = el(mode === 'mixed' ? 'startBtn' : mode === 'table' ? 'tablePracticeBtn' : mode + 'Btn');
      if (button) button.hidden = !modeAllowed(mode);
    });
    el('semiBtn').hidden = !['semi','semiFree','semiRest'].some(modeAllowed);
    ['semi','semiFree','semiRest'].forEach(function(mode){el(mode+'StartBtn').hidden = !modeAllowed(mode);});
    el('mixedLearning').hidden = !modeAllowed('mixed');
    el('mixedHomeDescription').textContent = state.config.divisionEnabled ? 'Mal- und Geteiltaufgaben aus deinem Lernplan.' : 'Malaufgaben aus deinem Lernplan.';
    el('smartLearning').hidden = !modeAllowed('smart');
    el('homeFeatured').hidden = el('mixedLearning').hidden && el('smartLearning').hidden;
    var visibleGroups = 0;
    [
      ['homeGroupArithmetic',['tablePracticeBtn','hundredsBtn','remainderBtn','mentalBtn']],
      ['homeGroupNumbers',['numbers10000Btn','numbersMillionBtn','numberLineBtn','estimateBtn','termsBtn']],
      ['homeGroupColumn',['columnAddBtn','columnSubBtn','columnMulBtn','columnDivBtn','writtenBtn']],
      ['homeGroupMethods',['semiMultiplyBtn','semiBtn']],
      ['homeGroupSizes',['quantitiesBtn','timeBtn']],
      ['homeGroupGeometry',['shapesBtn','symmetryBtn','areaBtn','cubesBtn','scaleBtn']],
      ['homeGroupData',['dataBtn','chanceBtn','combiBtn']],
      ['homeGroupApplication',STORY_MODES.map(function(mode){return mode+'Btn';}).concat('wordProblemsBtn')],
      ['homeGroupPuzzles',['patternsBtn','riddlesBtn']],
      ['homeGroupExtra',['precedenceBtn','bracketsBtn','bracketSetBtn','romanBtn','squaresBtn','numberTheoryBtn']]
    ].forEach(function(group){
      var visible = group[1].some(function(id){return !el(id).hidden;});
      el(group[0]).hidden = !visible;
      if(visible)visibleGroups++;
    });
    var byPath = state.config.topicOrder !== 'theme';
    el('homeTopicGroups').hidden = visibleGroups === 0 || byPath;
    el('homePath').hidden = !byPath;
    el('orderPathBtn').setAttribute('aria-pressed',String(byPath));el('orderThemeBtn').setAttribute('aria-pressed',String(!byPath));
    var overview = learningOverview();
    if (byPath) renderLearningPath(overview);
    renderSmartCard(overview);
    renderCompanion(overview);

    renderSuggestions();
    showScreen(screenHome);
  }

  var STATUS_TEXT={'new':'neu',learning:'im Aufbau',weak:'wackelt',secure:'sitzt'};
  function learningOverview(){
    var units={};smartUnits().forEach(function(unit){units[unit.mode]=SmartTrainer.status(recordsOf(unit));});
    var stages=SmartTrainer.stages.map(function(stage){
      var modes=stage.modes.filter(function(mode){return units[mode];}),list=modes.map(function(mode){return units[mode];});
      var all=function(name){return list.length>0&&list.every(function(s){return s.name===name;});};
      return {stage:stage,modes:modes,status:all('secure')?'secure':list.every(function(s){return s.name==='new';})?'new':'learning',done:list.filter(function(s){return s.name==='secure';}).length};
    });
    var share=SmartTrainer.progress(Object.keys(units).map(function(mode){return units[mode];})),journey=state.journey;
    if(share>journey.peak)journey.peak=share;
    if(!journey.day||journey.day.date!==todayStr())journey.day={date:todayStr(),start:journey.peak};
    return {units:units,stages:stages,share:journey.peak};
  }
  function topicLabel(mode){return mode==='semi'?'Halbschriftlich dividieren':mode==='written'?'Division in Teilschritten':mode==='mixed'?'Kleines 1×1':MODE_LABELS[mode];}
  function startTopic(mode){
    if(mode==='mixed')startSession(state.today.completed,null,'mixed');
    else if(mode==='table')tablePracticeBtn.click();
    else el((mode==='semiFree'||mode==='semiRest'?'semi':mode)+'Btn').click();
  }
  function topicButton(parent,mode,status){
    var button=appendText(parent,'button','path-topic','');button.type='button';
    appendText(button,'span','path-topic-name',topicLabel(mode));
    if(status)appendText(button,'small','path-status status-'+status,STATUS_TEXT[status]);
    button.addEventListener('click',function(){startTopic(mode);});
    return button;
  }
  // The three levels of semi-written division share one entry; the weakest one decides.
  function stageTopics(parent,entry,overview){
    var semi=entry.modes.filter(isSemiMode),semiState=['weak','learning','new','secure'].filter(function(n){return semi.some(function(m){return overview.units[m].name===n;});})[0],semiDone=false;
    entry.modes.forEach(function(mode){
      if(isSemiMode(mode)){if(!semiDone)topicButton(parent,'semi',semiState);semiDone=true;return;}
      topicButton(parent,mode,overview.units[mode].name);
      if(mode==='mixed'&&modeAllowed('table'))topicButton(parent,'table',null);
    });
  }
  var openStage = null;
  function renderLearningPath(overview){
    var host=el('homePath');host.textContent='';
    var current=overview.stages.filter(function(e){return e.modes.length&&e.status!=='secure';})[0];
    if(openStage===null&&current)openStage=current.stage.id;
    overview.stages.forEach(function(entry,i){
      if(!entry.modes.length)return;
      var box=appendText(host,'details','home-topic-group path-stage',''),head=appendText(box,'summary','','');
      box.open=entry.stage.id===openStage;
      appendText(head,'span','path-number status-'+entry.status,entry.status==='secure'?'✓':String(i+1));
      var title=appendText(head,'h2','',entry.stage.title);appendText(title,'small','',entry.done+' von '+entry.modes.length+' sitzen');
      stageTopics(appendText(box,'div','home-actions',''),entry,overview);
      box.addEventListener('toggle',function(){if(box.open)openStage=entry.stage.id;else if(openStage===entry.stage.id)openStage='';});
    });
    var extra=PLAN_GROUPS.filter(function(g){return g.extra;})[0].modes.filter(modeAllowed);
    if(extra.length){
      var more=appendText(host,'details','home-topic-group path-stage',''),summary=appendText(more,'summary','','');
      appendText(summary,'span','path-number','+');appendText(summary,'h2','','Zusatz für Neugierige');
      var list=appendText(more,'div','home-actions','');extra.forEach(function(mode){topicButton(list,mode,null);});
    }
  }
  function renderSmartCard(overview){
    var weak=Object.keys(overview.units).filter(function(m){return overview.units[m].name==='weak';}).sort(function(x,y){return overview.units[x].rate-overview.units[y].rate;});
    el('smartHint').textContent=weak.length?'Heute mit Extra-Training für: '+weak.slice(0,2).map(topicLabel).join(', ')+'.':'Deine Mischung für heute: Wiederholen, Wackeliges festigen, Neues entdecken.';
    el('smartBtn').textContent=state.today.mode==='smart'&&!state.today.completed&&state.today.index>0?'Weiter üben':'Los geht’s';
  }

  // Companion and summit trail.
  var petting = 0;
  function practisedToday(){var h=state.history[todayStr()];return !!h&&h.correct>0;}
  function petName(){var j=state.journey;return j.petName||(SummitJourney.pets[j.pet]||SummitJourney.pets.fox).name;}
  function drawPet(id,mood,share){el(id).innerHTML=SummitJourney.pet(state.journey.pet||'fox',mood,Math.floor(share*8+1e-9));}
  function petSpeech(mood){return SummitJourney.line(mood,new Date().getDate()+(mood==='cheer'?petting:0));}
  function heightText(share){return SummitJourney.metres(share)+' m von '+SummitJourney.summit+' m';}
  function renderCompanion(overview){
    var j=state.journey;SummitJourney.visit(j,todayStr(),daysBetween);
    var mood=SummitJourney.mood(j,practisedToday());
    drawPet('homePet',mood,overview.share);
    text('homePetName',j.pet?petName():'Dein Wanderfreund');
    text('homePetText',j.pet?petSpeech(mood):'Such dir ein Tier aus, das mit dir auf den Gipfel wandert!');
    el('homePet').setAttribute('aria-label',(j.pet?petName():'Wanderfreund')+' streicheln');
    text('homeHeight',heightText(overview.share));el('homeHeightBar').style.width=Math.max(1,Math.round(overview.share*100))+'%';
    text('journeyBtn',j.pet?'Zum Gipfelweg':'Tier aussuchen');
  }
  function strokePet(id,speech){
    var share=state.journey.peak,token=++petting;
    state.journey.missed=0;saveState();drawPet(id,'cheer',share);text(speech,petSpeech('cheer'));
    setTimeout(function(){if(token===petting)drawPet(id,practisedToday()?'happy':'calm',share);},2400);
  }
  el('homePet').addEventListener('click',function(){if(!state.journey.pet)renderJourney();else strokePet('homePet','homePetText');});
  el('journeyPet').addEventListener('click',function(){strokePet('journeyPet','journeyPetText');});
  el('journeyBtn').addEventListener('click',function(){renderJourney();});
  el('journeyHomeBtn').addEventListener('click',renderHome);
  el('journeySmartBtn').addEventListener('click',function(){if(modeAllowed('smart'))startSession(state.today.completed,null,'smart');else renderHome();});
  el('petNameInput').addEventListener('change',function(){state.journey.petName=String(el('petNameInput').value).trim().slice(0,20);saveState();renderJourney();});
  var GEAR=[[1,'ein rotes Halstuch'],[3,'eine warme Mütze'],[5,'ein Rucksack'],[7,'ein Gipfelorden'],[8,'die goldene Gipfelfahne']];
  function renderJourney(stageId){
    var overview=learningOverview(),share=overview.share,j=state.journey,mood=SummitJourney.mood(j,practisedToday());
    text('journeyHeight',heightText(share));
    var gain=SummitJourney.metres(share)-SummitJourney.metres(j.day.start),next=GEAR.filter(function(g){return g[0]>Math.floor(share*8+1e-9);})[0];
    text('journeySummary',(gain>0?'Heute schon '+gain+' Höhenmeter geschafft! ':'')+(next?'Bei '+SummitJourney.metres(next[0]/8)+' m wartet '+next[1]+'.':'Du stehst ganz oben. Was für eine Aussicht!'));
    el('journeyScene').innerHTML=SummitJourney.scene(share);
    var camps=el('journeyCamps');camps.textContent='';
    function place(node,p){node.style.left=p[0]/SummitJourney.width*100+'%';node.style.top=p[1]/SummitJourney.height*100+'%';}
    var active=overview.stages.filter(function(e){return e.modes.length&&(stageId?e.stage.id===stageId:e.status!=='secure');})[0]||overview.stages[0];
    overview.stages.forEach(function(entry,i){
      if(!entry.modes.length)return;
      var camp=appendText(camps,'button','journey-camp status-'+entry.status,entry.status==='secure'?'✓':String(i+1));camp.type='button';place(camp,SummitJourney.at(i/8));
      camp.setAttribute('aria-label','Lager '+(i+1)+', '+entry.stage.camp+': '+entry.stage.title+', '+entry.done+' von '+entry.modes.length+' Themen sitzen');
      camp.setAttribute('aria-pressed',String(entry===active));
      camp.addEventListener('click',function(){renderJourney(entry.stage.id);});
    });
    place(el('journeyMarker'),SummitJourney.at(share));drawPet('journeyMarker',mood==='missed'?'calm':mood,share);
    var panel=el('journeyStage');panel.textContent='';
    if(active&&active.modes.length){
      appendText(panel,'h2','',active.stage.title);appendText(panel,'p','journey-camp-name','Lager '+(overview.stages.indexOf(active)+1)+' · '+active.stage.camp);
      stageTopics(appendText(panel,'div','home-actions',''),active,overview);
    }
    drawPet('journeyPet',mood,share);text('journeyPetText',j.pet?petSpeech(mood):'Wer soll mit dir wandern?');
    el('journeyPet').setAttribute('aria-label',petName()+' streicheln');
    var choices=el('petChoices');choices.textContent='';
    Object.keys(SummitJourney.pets).forEach(function(kind){
      var button=appendText(choices,'button','pet-choice',''),picture=appendText(button,'span','','');button.type='button';button.setAttribute('aria-pressed',String(j.pet===kind));
      picture.innerHTML=SummitJourney.pet(kind,'calm',0);appendText(button,'small','',SummitJourney.pets[kind].label);
      button.addEventListener('click',function(){j.pet=kind;saveState();renderJourney(stageId);});
    });
    el('petNameField').hidden=!j.pet;el('petNameInput').value=j.petName;el('petNameInput').placeholder=petName();
    el('petSettings').open=!j.pet;
    el('journeySmartBtn').hidden=!modeAllowed('smart');
    if(!el('screen-journey').classList.contains('active'))showScreen(el('screen-journey'));
  }

  // Up to three next steps: what still wobbles, then what is new or longest ago.
  var SUGGESTION_ORDER=['storyDetect','columnAdd','numbersMillion','numberLine','quantities','columnSub','time','columnMul','estimate','columnDiv'];
  function suggestedTopics(){
    var order=SUGGESTION_ORDER.concat(GRADE4_MODES,SESSION_MODES).filter(function(mode,i,all){
      if(all.indexOf(mode)!==i||['mixed','table','semiFree','semiRest','smart'].indexOf(mode)!==-1)return false;
      if(mode==='semi')return ['semi','semiFree','semiRest'].some(modeAllowed);
      return modeAllowed(mode)&&!el(mode+'Btn').disabled;
    });
    var log=state.topicLog||{};
    function rate(mode){var e=log[mode];return e&&e.right+e.wrong>=3?e.right/(e.right+e.wrong):1;}
    var weak=order.filter(function(m){return rate(m)<.8;}).sort(function(x,y){return rate(x)-rate(y);}).slice(0,2);
    var rest=order.filter(function(m){return weak.indexOf(m)===-1;}).map(function(m,i){return {mode:m,last:log[m]?log[m].last:'',i:i};});
    rest.sort(function(x,y){return x.last<y.last?-1:x.last>y.last?1:x.i-y.i;});
    return weak.map(function(m){return {mode:m,reason:'Das wackelt noch'};}).concat(rest.map(function(r){
      return {mode:r.mode,reason:r.last?'Länger nicht geübt':'Noch nicht probiert'};})).slice(0,3);
  }
  function renderSuggestions(){
    var list=el('suggestionList'),topics=suggestedTopics();
    list.textContent='';
    el('homeSuggestions').hidden=!topics.length;
    topics.forEach(function(topic){
      var button=appendText(list,'button','suggestion','');button.type='button';
      appendText(button,'strong','',topic.mode==='semi'?'Halbschriftlich dividieren':topic.mode==='written'?'Division in Teilschritten':MODE_LABELS[topic.mode]);
      appendText(button,'small','',topic.reason);
      button.addEventListener('click',function(){el(topic.mode+'Btn').click();});
    });
  }

  function startSession(bonus, focusTable, mode){
    var requestedMode = mode || (focusTable ? 'table' : 'mixed');
    if (!modeAllowed(requestedMode)) return;
    if (state.today.date !== todayStr()){
      // The app stayed open over midnight: this is the new day's first round,
      // not a bonus round of yesterday.
      refreshDailySessionIfNeeded();
      bonus = false;
    }
    sessionRevision++;
    sessionRewardUnlocks = 0;
    var selectedTable = parseInt(focusTable, 10);
    var focused = configuredTables().indexOf(selectedTable) !== -1;
    var specialMode = Object.prototype.hasOwnProperty.call(curriculumModes,mode) || mode === 'smart' || mode === 'hundreds' || mode === 'terms' || mode === 'riddles' || mode === 'written' || mode === 'remainder' || mode === 'precedence' || mode === 'brackets' || mode === 'bracketSet' || mode === 'roman' || mode === 'squares' || isSemiMode(mode);
    if (bonus || focused || specialMode || state.today.mode !== requestedMode){
      state.today.focusTable = focused ? selectedTable : null;
      state.today.mode = specialMode ? mode : (focused ? 'table' : 'mixed');
      state.today.queue = buildQueue(state.config.tasksPerDay, state.today.focusTable, state.today.mode);
      state.today.index = 0;
      state.today.correct = 0;
      state.today.bonus = !!bonus;
      state.today.requeueCounts = {};
      saveState();
    }
    showScreen(screenQuestion);
    renderQuestion();
  }

  function abortSession(){
    // Answers and rewards are saved immediately in onAnswer(). Only discard
    // the unfinished round, never its learning records or earned rewards.
    sessionRevision++;
    answering = false;
    endFeedback();
    state.today.index = 0;
    state.today.correct = 0;
    state.today.bonus = false;
    state.today.mode = firstLearningMode();
    state.today.focusTable = null;
    state.today.requeueCounts = {};
    state.today.newFactKeys = [];
    state.today.queue = buildQueue(state.config.tasksPerDay, null, state.today.mode);
    saveState();
    renderHome();
  }

  function renderProgressDots(){
    progressDots.innerHTML = '';
    var total = state.today.queue.length;
    for (var i = 0; i < total; i++){
      var d = document.createElement('div');
      d.className = 'dot' + (i < state.today.index ? ' done' : (i >= state.today.index && i < state.today.index + currentWeight ? ' current' : ''));
      progressDots.appendChild(d);
    }
  }

  function renderMathText(element, value){
    // Keep calculations intact, while the surrounding sentence wraps normally.
    // Use DOM nodes rather than HTML so all text stays literal and safe.
    element.textContent = '';
    var expression = /√[0-9]+(?:[ \t]*=[ \t]*[0-9?▢]+)?|[0-9?▢]+(?:\u202f[0-9]+)*(?:[ \t]*(?:[+−\-·×*÷/:=]|und)[ \t]*[0-9?▢]+(?:\u202f[0-9]+)*)+/g;
    var match, cursor = 0;
    while ((match = expression.exec(value)) !== null){
      if (match.index > cursor) element.appendChild(document.createTextNode(value.slice(cursor, match.index)));
      var group = document.createElement('span');
      group.className = 'math-expression';
      if (match[0].charAt(0) === '√'){
        var digits = match[0].match(/^√([0-9]+)/)[1];
        var radical = document.createElement('span');radical.className = 'square-root';
        radical.setAttribute('role','math');radical.setAttribute('aria-label','Quadratwurzel aus ' + digits);
        var sign = document.createElement('span');sign.className = 'root-sign';sign.textContent = '√';sign.setAttribute('aria-hidden','true');
        var radicand = document.createElement('span');radicand.className = 'root-radicand';radicand.textContent = digits;radicand.setAttribute('aria-hidden','true');
        radical.appendChild(sign);radical.appendChild(radicand);group.appendChild(radical);
        group.appendChild(document.createTextNode(match[0].slice(digits.length + 1)));
      } else group.textContent = match[0];
      element.appendChild(group);
      cursor = match.index + match[0].length;
    }
    if (cursor < value.length) element.appendChild(document.createTextNode(value.slice(cursor)));
  }

  function setQuestionText(value){
    // Long texts read better small and left-aligned than as a centred headline.
    questionText.classList.toggle('story-question', value.length > 70);
    if (value.indexOf('√') !== -1 || questionText.classList.contains('word-question')) renderMathText(questionText, value);
    else questionText.textContent = value;
  }

  // Short explanation above the task. It opens by itself where it helps: a new topic in a smart round,
  // or a topic that went wrong twice. Reading it never costs anything.
  var lessonNeeded = false, lessonShown = {}, lessonKey = '';
  function lessonFor(skill){
    return skill.kind === 'curriculum' ? skill.chapter : {fact:'mixed',term:'terms',riddle:'riddles',semi:'divide'}[skill.kind] || skill.kind;
  }
  function openLesson(open){
    if (open) MathLessons.render(el('lessonPanel'), lessonKey);
    el('lessonPanel').hidden = !open;
    el('lessonToggle').setAttribute('aria-expanded', String(!!open));
    el('lessonToggle').textContent = open ? 'Erklärung schließen' : 'Erklär mir das';
    el('lessonToggle').classList.remove('attention');
  }
  function setupLesson(skill){
    questionText.classList.remove('story-question');
    lessonKey = lessonFor(skill);
    var known = !!MathLessons.lessons[lessonKey], recent = String(skill.record.recent || '');
    el('lessonBox').hidden = !known;
    if (!known) return;
    var first = state.today.mode === 'smart' && !skill.record.seen && !unitSkills(modeOfSkill(skill)).some(function(s){return s.record.seen;});
    var stuck = /00$/.test(recent) || lessonNeeded && (state.today.requeueCounts || {})[skill.key] > 0;
    lessonNeeded = false;
    var open = (first || stuck) && !lessonShown[lessonKey + sessionRevision];
    if (open) lessonShown[lessonKey + sessionRevision] = true;
    openLesson(open);
  }

  function renderQuestion(){
    answerFeedbackToken++;endFeedback();
    questionText.classList.remove('bracket-set-question');
    choicesWrap.classList.remove('bracket-set-choices');
    if (state.today.index >= state.today.queue.length){
      finishSession();
      return;
    }
    answering = true;
    var key = state.today.queue[state.today.index];
    var skill = practiceSkill(key);
    currentWeight = taskWeight(skill);currentPartial = 0;currentAssisted = false;
    renderProgressDots();
    if (!skill){
      state.today.index++;
      saveState();
      renderQuestion();
      return;
    }
    screenQuestion.classList.toggle('roman-mode',skill.kind === 'roman');
    screenQuestion.classList.toggle('semi-mode',skill.kind === 'semi');
    setupLesson(skill);
    var f = skill.fact;
    var gapTask = false;
    var gen, fmt, placeholder;
    questionExplanation = '';
    el('curriculumForm').hidden = skill.kind !== 'curriculum';
    el('precedenceHint').hidden = skill.kind !== 'precedence';
    el('bracketHint').hidden = skill.kind !== 'bracket';
    writtenForm.hidden = skill.kind !== 'written';
    el('semiDivisionForm').hidden = skill.kind !== 'semi';
    el('remainderDivisionForm').hidden = skill.kind !== 'remainder';
    questionText.hidden = skill.kind === 'written' || skill.kind === 'semi';
    choicesWrap.hidden = skill.kind === 'written' || skill.kind === 'semi';
    if (skill.kind === 'curriculum'){
      choicesWrap.hidden=true;questionText.hidden=false;questionText.classList.add('word-question');
      feedbackText.textContent='';feedbackText.className='feedback';choicesWrap.innerHTML='';
      questionStartTime=Date.now();renderCurriculumQuestion(key,curriculum.question(skill.chapter,skill.type,{balloons:currentWeight}));return;
    }
    if (skill.kind === 'roman'){renderRomanQuestion(key, romanQuestion(skill.direction));return;}
    if (skill.kind === 'remainder'){
      feedbackText.textContent = '';feedbackText.className = 'feedback';endFeedback();
      questionText.classList.remove('word-question');choicesWrap.classList.remove('word-choices');
      choicesWrap.innerHTML = '';questionStartTime = Date.now();
      renderRemainderDivision(key, remainderDivisionQuestion(skill));return;
    }
    if (skill.kind === 'semi'){
      feedbackText.textContent = '';feedbackText.className = 'feedback';endFeedback();choicesWrap.innerHTML = '';
      questionStartTime = Date.now();renderSemiDivision(key,semiDivisionQuestion(skill));return;
    }
    if (skill.kind === 'written'){
      feedbackText.textContent = '';
      feedbackText.className = 'feedback';
      endFeedback();
      choicesWrap.innerHTML = '';
      questionStartTime = Date.now();
      renderWrittenDivision(key, writtenDivisionQuestion(skill));
      return;
    }
    questionText.classList.toggle('word-question', skill.kind === 'term' || skill.kind === 'riddle');
    choicesWrap.classList.toggle('word-choices', skill.kind === 'term');
    if (skill.kind === 'bracket'){
      var bracketExercise = bracketQuestion(skill.bracketType);
      if (bracketExercise.placement){renderBracketSetQuestion(key,bracketExercise);return;}
      gen = bracketExercise.gen;
      questionExplanation = bracketExercise.explanation || '';
      fmt = function(val){ return bracketExercise.prompt + ' = ' + val; };
      placeholder = '?';
      setQuestionText(bracketExercise.prompt);
    } else if (skill.kind === 'square' || skill.kind === 'hundreds' || skill.kind === 'term' || skill.kind === 'riddle' || skill.kind === 'precedence'){
      var special = specialQuestion(skill);
      gen = special.gen;
      questionExplanation = special.explanation || '';
      fmt = function(val){ return special.prompt + ' = ' + val; };
      placeholder = '?';
      setQuestionText(special.prompt);
    } else if (skill.operation === 'divide'){
      var divideByA = state.today.focusTable === f.a
        ? true
        : (state.today.focusTable === f.b ? false : (f.a === f.b || Math.random() < 0.5));
      var divisor = divideByA ? f.a : f.b;
      var quotient = divideByA ? f.b : f.a;
      var dividend = f.a * f.b;
      gen = genDivisionChoices(quotient);
      fmt = function(val){ return dividend + " : " + divisor + " = " + val; };
      placeholder = "?";
      setQuestionText(dividend + " : " + divisor);
    } else {
      // Facts are stored with a <= b; show both orders so 3·8 and 8·3 get practiced.
      var swapFactors = state.today.focusTable === f.b
        ? true
        : (state.today.focusTable === f.a ? false : Math.random() < 0.5);
      var fx = swapFactors ? f.b : f.a;
      var fy = swapFactors ? f.a : f.b;
      // Gap tasks remain multiplication-only.
      gapTask = state.config.gapTasks && Math.random() < 0.34;
      if (gapTask){
        gen = genFactorChoices(fx, fy);
        fmt = function(val){ return fx + " · " + val + " = " + (fx * fy); };
        placeholder = "▢";
      } else {
        gen = genChoices(fx, fy);
        fmt = function(val){ return fx + " · " + fy + " = " + val; };
        placeholder = "?";
      }
      setQuestionText(gapTask ? fmt(placeholder) : (fx + " · " + fy));
    }
    feedbackText.textContent = '';
    feedbackText.className = 'feedback';
    endFeedback();

    choicesWrap.innerHTML = '';
    var answerMode = state.config.answerMode;
    if (answerMode === 'adaptive') answerMode = skill.record.seen && skill.record.box >= 2 ? 'input' : 'choice';
    if (typeof gen.correct === 'string') answerMode = 'choice';
    if (answerMode === 'input'){
      renderKeypad(key, fmt, gen.correct, placeholder, fmt(gen.correct));
    } else {
      choicesWrap.classList.remove('keypad');
      gen.options.forEach(function(opt){
        var btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = opt;
        btn.dataset.answer = String(opt);
        btn.addEventListener('click', function(){
          if (answering && gapTask) setQuestionText(fmt(gen.correct));
          onAnswer(key, opt, gen.correct, btn, false, fmt(gen.correct));
        });
        choicesWrap.appendChild(btn);
      });
    }

    questionStartTime = Date.now();
  }

  function remainderDivisionQuestion(skill){
    var fact = skill.fact;
    // A divisor of 1 cannot produce a remainder, so it is never selected here.
    var divideByA = fact.a > 1 && (fact.a === fact.b || Math.random() < 0.5);
    var divisor = divideByA ? fact.a : fact.b;
    var quotient = divideByA ? fact.b : fact.a;
    var rest = Math.random() < 0.95 ? 1 + Math.floor(Math.random() * (divisor - 1)) : 0;
    return {dividend:quotient * divisor + rest,divisor:divisor,correct:quotient,rest:rest};
  }

  function renderRemainderDivision(key, exercise){
    var form = el('remainderDivisionForm'), revision = sessionRevision;
    var skill = practiceSkill(key), mode = state.config.answerMode;
    if (mode === 'adaptive') mode = skill.record.seen && skill.record.box >= 2 ? 'input' : 'choice';
    var prompt = exercise.dividend + ' : ' + exercise.divisor;
    var correct = exercise.correct + ' R ' + exercise.rest;
    var activeInput, selectedButton = null, inputs = [], controls = [];
    form.innerHTML = '';
    choicesWrap.innerHTML = '';
    setQuestionText(prompt);
    choicesWrap.classList.toggle('keypad', mode === 'input');
    function live(){ return answering && revision === sessionRevision; }
    var row = document.createElement('div');row.className = 'remainder-answer';
    var equals = document.createElement('span');equals.textContent = '=';row.appendChild(equals);
    function field(id, label){
      var wrapper = document.createElement('label');wrapper.className = 'remainder-field';
      var caption = document.createElement('span');caption.textContent = label;
      var input = document.createElement('input');input.id = id;input.type = 'text';
      input.inputMode = 'numeric';input.pattern = '[0-9]*';input.maxLength = 3;
      input.value = '';input.placeholder = '?';input.setAttribute('aria-label', label);
      input.addEventListener('focus', function(){ activeInput = input; });
      input.addEventListener('input', function(){
        input.value = input.value.replace(/[^0-9]/g, '').slice(0, 3);
      });
      wrapper.appendChild(caption);wrapper.appendChild(input);row.appendChild(wrapper);
      inputs.push(input);return input;
    }
    var quotient = field('remainderQuotient', 'Ergebnis');
    var r = document.createElement('span');r.textContent = 'R';r.setAttribute('aria-hidden','true');row.appendChild(r);
    var rest = field('remainderRest', 'Rest');
    quotient.readOnly = mode === 'choice';
    quotient.setAttribute('enterkeyhint','next');rest.setAttribute('enterkeyhint','done');
    quotient.addEventListener('keydown', function(event){
      if (event.key === 'Enter' && live()){ event.preventDefault();rest.focus(); }
    });
    form.appendChild(row);
    var hint = document.createElement('p');hint.className = 'written-hint';
    hint.textContent = 'Trage Ergebnis und Rest ein. Auch ohne Rest gehört eine 0 ins R-Feld.';
    form.appendChild(hint);
    var check = document.createElement('button');check.type = 'submit';check.className = 'secondary-btn';
    check.textContent = 'Antwort prüfen';form.appendChild(check);
    function submit(event){
      if (event) event.preventDefault();
      if (!live()) return;
      if (!/^[0-9]{1,3}$/.test(quotient.value) || !/^[0-9]{1,3}$/.test(rest.value)){
        feedbackText.className = 'feedback bad';
        feedbackText.textContent = quotient.value === '' && mode === 'choice'
          ? 'Wähle das Ergebnis und trage den Rest ein.' : 'Fülle beide Felder aus – auch Rest 0 muss eingetragen werden.';
        if (quotient.value === '' && mode === 'choice'){
          if (controls[0]) controls[0].focus();
        } else { (quotient.value === '' ? quotient : rest).focus(); }
        return;
      }
      var chosen = Number(quotient.value) + ' R ' + Number(rest.value);
      inputs.forEach(function(input){ input.disabled = true; });check.disabled = true;
      controls.forEach(function(button){
        if (mode === 'choice') button.dataset.answer = button.textContent + ' R ' + Number(rest.value);
      });
      onAnswer(key, chosen, correct, selectedButton, true, prompt + ' = ' + correct);
    }
    form.onsubmit = submit;
    if (mode === 'choice'){
      genDivisionChoices(exercise.correct).options.forEach(function(option){
        var button = document.createElement('button');button.type = 'button';button.className = 'choice-btn';
        button.textContent = option;button.setAttribute('aria-pressed','false');
        button.addEventListener('click', function(){
          if (!live()) return;
          quotient.value = String(option);selectedButton = button;
          controls.forEach(function(control){control.setAttribute('aria-pressed',control === button ? 'true' : 'false');});
          rest.focus();
        });
        controls.push(button);choicesWrap.appendChild(button);
      });
    } else {
      activeInput = quotient;
      ['1','2','3','4','5','6','7','8','9','del','0','ok'].forEach(function(digit){
        var button = document.createElement('button');button.type = 'button';
        button.className = 'key-btn' + (digit === 'ok' ? ' key-ok' : '');
        button.textContent = digit === 'del' ? '⌫' : (digit === 'ok' ? 'OK' : digit);
        // Keep the selected field when tapping the on-screen keypad.
        button.addEventListener('pointerdown',function(event){ event.preventDefault(); });
        button.addEventListener('click',function(){
          if (!live()) return;
          if (digit === 'ok'){
            if (activeInput === quotient && quotient.value !== ''){ activeInput = rest;rest.focus(); }
            else submit();
          } else editKeypadValue(activeInput,digit,digit==='del');
        });
        controls.push(button);choicesWrap.appendChild(button);
      });
      quotient.focus();
    }
  }

  function renderSemiDivision(key,exercise){
    var form=el('semiDivisionForm'),revision=sessionRevision,remaining=exercise.dividend,parts=[],quotients=[],phase='parts';
    form.innerHTML='';form.noValidate=true;
    function node(tag,cls,value){var n=document.createElement(tag);n.className=cls||'';if(value!==undefined)n.textContent=value;return n;}
    function field(label,id){
      var wrapper=node('label','semi-field',label),input=node('input','semi-input');
      // iOS numberPad (inputmode=numeric or a numeric pattern) has no return
      // key. A plain number input uses numbers-and-punctuation with Done.
      input.id=id;input.type='number';input.min='0';input.max='999';input.step='1';input.value='';input.placeholder='?';input.autocomplete='off';
      input.setAttribute('aria-label',label);input.setAttribute('enterkeyhint','done');
      input.addEventListener('input',function(){if(/^[0-9]+$/.test(input.value))input.value=input.value.slice(0,3);});
      input.addEventListener('keydown',function(event){
        if(event.key!=='Enter'||event.isComposing)return;
        event.preventDefault();
        if(!event.repeat&&live())form.onsubmit(event);
      });
      wrapper.appendChild(input);return {wrapper:wrapper,input:input};
    }
    function focus(input){input.focus();}
    function live(){return answering&&revision===sessionRevision;}
    function say(message,bad){feedbackText.className='feedback '+(bad?'bad':'good');feedbackText.textContent=message;}
    var heading=node('div','semi-heading'),layout=node('div','semi-layout');
    var context=node('div','semi-context'),entry=node('div','semi-entry'),actions=node('div','semi-actions');
    heading.appendChild(node('h2','written-title',semiModeLabel(exercise.mode)));
    form.appendChild(heading);layout.appendChild(context);layout.appendChild(entry);form.appendChild(layout);
    function equation(parent,dividend,answer,cls){
      var row=node('div','semi-equation'+(cls?' '+cls:''));
      [String(dividend),' : ',String(exercise.divisor),' = ',String(answer)].forEach(function(value){row.appendChild(node('span','',value));});
      parent.appendChild(row);return row;
    }
    context.setAttribute('aria-label','Rechenweg untereinander');
    var original=equation(context,exercise.dividend,'','semi-original'),resultSlots=node('span','semi-result-slots');
    var digits=[];['Hunderter','Zehner','Einer'].forEach(function(label){
      var digit=node('span','semi-result-slot','_');digit.setAttribute('title',label);resultSlots.appendChild(digit);digits.push(digit);
    });
    original.children[4].appendChild(resultSlots);
    context.appendChild(node('p','semi-result-note','Bisher errechnet · Hunderter / Zehner / Einer'));
    var history=node('ol','semi-steps');history.setAttribute('aria-label','Bisherige Teilrechnungen');history.tabIndex=0;context.appendChild(history);
    var progress=node('div','semi-remaining');progress.setAttribute('aria-live','polite');context.appendChild(progress);
    var stepTitle=node('h3','semi-step-title'),breakdown=node('p','semi-instruction');entry.appendChild(stepTitle);entry.appendChild(breakdown);
    function showRemaining(){
      var sum=quotients.reduce(function(value,q){return value+q;},0),written=('00'+sum).slice(-3);
      var complete=parts.length>0&&remaining<exercise.divisor,leading=3-String(sum).length;
      digits.forEach(function(digit,index){
        digit.textContent=!parts.length||index<leading||written[index]==='0'&&!complete?'_':written[index];
      });
      resultSlots.setAttribute('aria-label',parts.length?'Bisher errechnet: '+sum:'Noch kein Teilergebnis');
      progress.textContent='';progress.hidden=parts.length===0;
      if(phase==='parts'){
        progress.appendChild(node('span','semi-next-label','Jetzt weiterteilen'));
        equation(progress,remaining,'?','semi-next-equation');
      }else{
        progress.appendChild(node('strong','',remaining?'Rest: '+remaining:'Alles aufgeteilt'));
        if(remaining)progress.appendChild(node('span','semi-rest-note',' – kleiner als '+exercise.divisor));
      }
      form.dataset.phase=phase;
    }
    var work=node('div','semi-work'),chunk=field('Teil zum Dividieren','semiChunk'),result=field('Teilergebnis','semiPartResult');
    work.appendChild(chunk.wrapper);work.appendChild(node('span','semi-operator',': '+exercise.divisor+' ='));work.appendChild(result.wrapper);entry.appendChild(work);
    chunk.input.readOnly=exercise.mode==='semi';
    var tip=node('button','secondary-btn','Tipp anzeigen');tip.type='button';
    var tipText=node('p','semi-tip');tipText.setAttribute('role','status');
    tip.addEventListener('click',function(){
      if(!live())return;
      var allowed=semiAllowedParts(remaining,exercise.divisor);
      tipText.textContent=phase==='parts'?'Passende Stellenwertanteile: '+allowed.map(function(part){return part+' ('+semiPartUnit(part)+')';}).join(' oder ')+'. Nutze die passende Einmaleins-Aufgabe.':'Addiere deine Teilergebnisse: '+quotients.join(' + ')+'. Ein Rest ist kleiner als '+exercise.divisor+'.';
    });
    var final=node('div','semi-final'),total=field('Summe deiner Teilergebnisse','semiTotal'),rest=field('Rest','semiRest');
    final.hidden=true;final.appendChild(node('p','','Addiere jetzt deine Teilergebnisse.'));
    final.appendChild(total.wrapper);if(exercise.mode==='semiRest')final.appendChild(rest.wrapper);entry.appendChild(final);
    var check=node('button','secondary-btn','Teilrechnung prüfen');check.type='submit';actions.appendChild(check);actions.appendChild(tip);entry.appendChild(actions);entry.appendChild(tipText);
    function update(){
      showRemaining();
      stepTitle.textContent='Schritt '+(parts.length+1)+': '+remaining+(parts.length?' weiter aufteilen':' aufteilen');
      var options=semiAllowedParts(remaining,exercise.divisor);
      breakdown.textContent=exercise.mode==='semi'?'Rechne den vorgegebenen Teil aus.':options.length>1?'Nimm den großen Hunderteranteil oder fasse Hunderter und Zehner zusammen.':'Nimm den größten passenden '+semiPartUnit(options[0])+'anteil.';
      chunk.input.value=exercise.mode==='semi'?String(semiSuggestedPart(remaining,exercise.divisor)):'';result.input.value='';tipText.textContent='';
      focus(exercise.mode==='semi'?result.input:chunk.input);
    }
    form.onsubmit=function(event){
      event.preventDefault();if(!live())return;
      var fields=phase==='parts'?[chunk.input,result.input]:(exercise.mode==='semiRest'?[total.input,rest.input]:[total.input]);
      var missing=fields.filter(function(input){return !input.readOnly&&!input.disabled&&input.value==='';})[0];
      if(missing){focus(missing);return;}
      if(phase==='parts'){
        var error=checkSemiPart(exercise,remaining,chunk.input.value,result.input.value);
        if(error){say(error,true);return;}
        var part=Number(chunk.input.value),q=Number(result.input.value);
        parts.push(part);quotients.push(q);remaining-=part;
        var line=node('li','');equation(line,part,q);history.appendChild(line);
        if(history.scrollHeight)history.scrollTop=history.scrollHeight;
        if(remaining>=exercise.divisor){update();say('Das stimmt! Teile jetzt die '+remaining+' weiter auf.');return;}
        phase='total';work.hidden=true;final.hidden=false;check.textContent='Ergebnis prüfen';tipText.textContent='';
        showRemaining();stepTitle.textContent='Schritt '+(parts.length+1)+': Ergebnisse addieren';breakdown.textContent='';
        say('Gut zerlegt! Addiere jetzt '+quotients.join(' + ')+'.');focus(total.input);return;
      }
      if(phase==='total'){
        if(!/^[0-9]{1,4}$/.test(total.input.value)||exercise.mode==='semiRest'&&!/^[0-9]{1,4}$/.test(rest.input.value)){say('Trage das Ergebnis'+(exercise.mode==='semiRest'?' und den Rest':'')+' ein.',true);return;}
        var enteredRest=exercise.mode==='semiRest'?Number(rest.input.value):0;
        if(enteredRest>=exercise.divisor){say('Der Rest muss kleiner als '+exercise.divisor+' sein. Du kannst sonst noch weiter teilen.',true);focus(rest.input);return;}
        if(Number(total.input.value)!==exercise.correct||enteredRest!==exercise.rest){
          var chosen=String(Number(total.input.value))+(exercise.mode==='semiRest'?' Rest '+enteredRest:'');
          var correct=String(exercise.correct)+(exercise.mode==='semiRest'?' Rest '+exercise.rest:'');
          check.disabled=true;total.input.disabled=true;rest.input.disabled=true;
          questionExplanation='Addiere deine Teilergebnisse: '+quotients.join(' + ')+' = '+exercise.correct+(exercise.rest?'. Rest: '+exercise.rest:'')+'.';
          onAnswer(key,chosen,correct,null,true,exercise.dividend+' : '+exercise.divisor+' = '+correct);return;
        }
        check.disabled=true;total.input.disabled=true;rest.input.disabled=true;
        var answer=String(exercise.correct)+(exercise.mode==='semiRest'?' Rest '+exercise.rest:'');
        questionExplanation='Dein Rechenweg passt: '+quotients.join(' + ')+' = '+exercise.correct+(exercise.rest?'. Rest: '+exercise.rest:'')+'.';
        onAnswer(key,answer,answer,null,true,exercise.dividend+' : '+exercise.divisor+' = '+answer);
      }
    };
    update();
  }

  function renderWrittenDivision(key, exercise){
    writtenForm.innerHTML = '';
    var revision = sessionRevision;
    var currentStep = 0;
    var rows = [];
    var places = ['Hunderter', 'Zehner', 'Einer'];

    function focusField(input){
      input.focus();
      if (input.setSelectionRange) input.setSelectionRange(0, (input.value || '').length);
    }
    function numberGroup(label, fixedValue){
      var group = { element:document.createElement('div'), inputs:[] };
      group.element.className = 'written-number';
      group.element.setAttribute('role', 'group');
      group.element.setAttribute('aria-label', label);
      var digits = fixedValue === undefined ? null : ('00' + fixedValue).slice(-3);
      places.forEach(function(place, index){
        var cell = document.createElement(digits ? 'span' : 'input');
        cell.className = 'written-digit';
        cell.dataset.place = place;
        if (digits){
          cell.textContent = digits[index];
        } else {
          cell.type = 'text';
          cell.inputMode = 'numeric';
          cell.maxLength = 1;
          cell.placeholder = '?';
          cell.autocomplete = 'off';
          cell.value = '';
          cell.setAttribute('aria-label', label + ': ' + place);
          cell.setAttribute('enterkeyhint', 'next');
          group.inputs.push(cell);
        }
        group.element.appendChild(cell);
      });
      return group;
    }
    function enable(group, enabled){
      group.inputs.forEach(function(input){ input.disabled = !enabled; });
    }
    function value(group){
      return Number(group.inputs.map(function(input){ return input.value || '0'; }).join(''));
    }
    function invalidField(group, expected){
      var digits = ('00' + expected).slice(-3);
      var invalid = null;
      group.inputs.forEach(function(input, index){
        var correct = (input.value === '' || /^\d$/.test(input.value)) && Number(input.value || 0) === Number(digits[index]);
        input.setAttribute('aria-invalid', correct ? 'false' : 'true');
        if (!correct && !invalid) invalid = input;
      });
      return invalid;
    }
    function wireInputs(inputs){
      inputs.forEach(function(input, index){
        function advance(){
          if (!answering || revision !== sessionRevision || input.disabled) return;
          if (index + 1 < inputs.length) focusField(inputs[index + 1]);
          else writtenForm.onsubmit({ preventDefault:function(){} });
        }
        input.addEventListener('input', function(){
          input.value = input.value.replace(/[^0-9]/g, '').slice(-1);
          input.removeAttribute('aria-invalid');
          if (input.value !== '') advance();
        });
        input.addEventListener('keydown', function(event){
          if (event.key === 'Enter'){
            event.preventDefault();
            advance();
          } else if ((event.key === 'Backspace' && input.value === '' || event.key === 'ArrowLeft') && index > 0){
            event.preventDefault(); focusField(inputs[index - 1]);
          } else if (event.key === 'ArrowRight' && index + 1 < inputs.length){
            event.preventDefault(); focusField(inputs[index + 1]);
          }
        });
      });
    }
    function separator(){
      var span = document.createElement('span');
      span.className = 'written-operator';
      span.textContent = ': ' + exercise.divisor + ' =';
      return span;
    }
    var title = document.createElement('h2');
    title.className = 'written-title';
    title.textContent = 'Schriftlich dividieren';
    writtenForm.appendChild(title);
    var totalRow = document.createElement('div');
    totalRow.className = 'written-equation written-total';
    totalRow.appendChild(numberGroup('Aufgabe: ' + exercise.dividend, exercise.dividend).element);
    totalRow.appendChild(separator());
    var total = numberGroup('Gesamtergebnis');
    enable(total, false);
    wireInputs(total.inputs);
    total.inputs[2].setAttribute('enterkeyhint', 'done');
    totalRow.appendChild(total.element);
    writtenForm.appendChild(totalRow);
    var hint = document.createElement('p');
    hint.className = 'written-hint';
    hint.textContent = 'Achte auf die Stellen: Hunderter, Zehner, Einer. Leere Felder zählen als 0. Mit Enter oder Weiter überspringst du eine Stelle. Rechne zuerst die Teilrechnungen, danach das Ergebnis oben.';
    writtenForm.appendChild(hint);
    exercise.steps.forEach(function(step, index){
      var row = document.createElement('div');
      row.className = 'written-equation written-row';
      var chunk = numberGroup('Teilrechnung ' + (index + 1) + ': Zahl zum Teilen');
      var result = numberGroup('Teilrechnung ' + (index + 1) + ': Ergebnis');
      enable(chunk, index === 0); enable(result, index === 0);
      row.appendChild(chunk.element);
      row.appendChild(separator());
      row.appendChild(result.element);
      writtenForm.appendChild(row);
      rows.push({ element:row, chunk:chunk, result:result });
      wireInputs(chunk.inputs.concat(result.inputs));
    });
    var check = document.createElement('button');
    check.type = 'submit';
    check.className = 'secondary-btn';
    check.textContent = 'Teilrechnung prüfen';
    writtenForm.appendChild(check);
    writtenForm.onsubmit = function(event){
      event.preventDefault();
      if (!answering || revision !== sessionRevision) return;
      if (currentStep < rows.length){
        var row = rows[currentStep];
        var step = exercise.steps[currentStep];
        var invalidChunk = invalidField(row.chunk, step.dividend);
        var invalidResult = invalidField(row.result, step.quotient);
        var invalid = invalidChunk || invalidResult;
        if (invalid){
          feedbackText.className = 'feedback bad';
          feedbackText.textContent = 'Prüfe diese Teilrechnung und ihre Stellen noch einmal. Beginne mit der größten Stelle des Ergebnisses.';
          focusField(invalid);
          return;
        }
        enable(row.chunk, false); enable(row.result, false);
        row.element.classList.add('written-correct');
        currentStep++;
        feedbackText.className = 'feedback good';
        feedbackText.textContent = currentStep === rows.length
          ? 'Alle Teilrechnungen stimmen! Addiere die Teilergebnisse und trage das Ergebnis oben ein.'
          : 'Richtig! Jetzt die nächste Teilrechnung.';
        if (currentStep === rows.length){
          enable(total, true);
          check.textContent = 'Ergebnis prüfen';
          focusField(total.inputs[0]);
        } else {
          enable(rows[currentStep].chunk, true); enable(rows[currentStep].result, true);
          focusField(rows[currentStep].chunk.inputs[0]);
        }
        return;
      }
      enable(total, false); check.disabled = true;
      invalidField(total, exercise.correct);
      onAnswer(key, value(total), exercise.correct, null, true,
        exercise.dividend + ' : ' + exercise.divisor + ' = ' + exercise.correct);
    };
    focusField(rows[0].chunk.inputs[0]);
  }

  function renderKeypad(key, fmt, correct, placeholder, masteryLabel){
    var typedAnswer = '';
    function updateEquation(){
      setQuestionText(fmt(typedAnswer === '' ? placeholder : typedAnswer));
    }
    updateEquation();
    choicesWrap.classList.add('keypad');
    var layout = ['1','2','3','4','5','6','7','8','9','del','0','ok'];
    layout.forEach(function(k){
      var btn = document.createElement('button');
      btn.className = 'key-btn' + (k === 'ok' ? ' key-ok' : '');
      btn.textContent = k === 'del' ? '⌫' : (k === 'ok' ? 'OK' : k);
      btn.addEventListener('click', function(){
        if (!answering) return;
        if (k === 'del'){
          typedAnswer = typedAnswer.slice(0, -1);
        } else if (k === 'ok'){
          if (typedAnswer === '') return;
          var chosen = parseInt(typedAnswer, 10);
          setQuestionText(fmt(correct));
          onAnswer(key, chosen, correct, null, true, masteryLabel);
          return;
        } else if (typedAnswer.length < 4){
          typedAnswer += k;
        }
        updateEquation();
      });
      choicesWrap.appendChild(btn);
    });
  }

  function onAnswer(key, chosen, correct, btnEl, wasTyped, masteryLabel){
    if (!answering || !modeAllowed(state.today.mode)) return;
    answering = false;
    var elapsed = Date.now() - questionStartTime;
    var learningElapsed = wasTyped ? Math.max(0, elapsed - INPUT_TIME_COMPENSATION_MS) : elapsed;
    var isCorrect = chosen === correct;
    choicesWrap.querySelectorAll('.choice-btn').forEach(function(b){
      b.classList.add('locked');
      if (b.dataset.answer === String(correct)) b.classList.add('correct');
      else if (b === btnEl) b.classList.add('wrong');
    });
    choicesWrap.querySelectorAll('.key-btn').forEach(function(b){ b.classList.add('locked'); });

    var answerResult = applyAnswerResult(key, isCorrect, elapsed, learningElapsed, currentAssisted);
    var newlyMastered = answerResult.mastered;

    if (isCorrect){
      state.today.correct += currentWeight;
      var newGameRewards = syncRewardMilestones();
      sessionRewardUnlocks += newGameRewards;
      if (newlyMastered){
        playFanfareSound();
        feedbackText.textContent = "⭐ " + masteryLabel + " sitzt jetzt! Stark!" +
          (newGameRewards ? " 🎮 Belohnungsspiel freigeschaltet!" : "");
      } else {
        if (newGameRewards) playFanfareSound();
        else playCorrectSound();
        feedbackText.textContent = GOOD_MESSAGES[Math.floor(Math.random() * GOOD_MESSAGES.length)] +
          (newGameRewards ? " 🎮 Belohnungsspiel freigeschaltet!" : "");
      }
      if (answerResult.divisionUnlocked && state.config.divisionEnabled){
        feedbackText.textContent += " ➗ Division freigeschaltet!";
      }
      feedbackText.className = 'feedback good';
      if (answerNote) feedbackText.textContent += ' ' + answerNote;
      if (currentAssisted) feedbackText.textContent += ' Beim nächsten Mal findest du auch den Rechenweg allein.';
    } else {
      playWrongSound();
      var prefix = BAD_MESSAGES_PREFIX[Math.floor(Math.random() * BAD_MESSAGES_PREFIX.length)];
      feedbackText.textContent = prefix + " Richtig ist " + correct + ".";
      feedbackText.className = 'feedback bad';
      // Missed facts come back later in the same session, capped so a hard
      // fact can't stretch the session endlessly.
      var rq = state.today.requeueCounts = state.today.requeueCounts || {};
      if ((rq[key] || 0) < 2){
        rq[key] = (rq[key] || 0) + 1;
        var basis = state.today.mode === 'smart' && rq[key] === 2 ? basisTask(key) : null;
        enqueueRetry(basis || key);
      }
      lessonNeeded = true;
      el('lessonToggle').classList.add('attention');
    }

    if (questionExplanation) feedbackText.textContent += ' ' + questionExplanation;
    renderMathText(feedbackText, feedbackText.textContent);
    // Balloons that were right count even when the task as a whole was not.
    if (!isCorrect && currentPartial > 0) state.today.correct += Math.min(currentPartial, currentWeight - 1);
    state.today.index += currentWeight;currentWeight = 1;currentPartial = 0;
    saveState();

    logTopic(state.today.mode === 'smart' ? modeOfSkill(practiceSkill(key)) : state.today.mode, isCorrect);
    var answerRevision = sessionRevision,feedbackToken = ++answerFeedbackToken;
    var hold = !isCorrect || !!answerNote;
    answerNote = '';
    awaitTap = true;
    var next = el('nextTaskBtn');
    next.hidden = false;
    screenQuestion.classList.add('answered');
    if (hold && next.focus) next.focus();
    if (feedbackText.scrollIntoView) { feedbackText.scrollIntoView({block:'nearest'}); next.scrollIntoView({block:'nearest'}); }
    if (!hold){
      setTimeout(function(){
        if (answerRevision === sessionRevision && feedbackToken === answerFeedbackToken) renderQuestion();
      }, questionExplanation ? 4500 : (newlyMastered ? 2400 : CORRECT_ADVANCE_DELAY_MS));
    }
  }

  // A task that failed twice in a smart round: step back to the topic it builds on.
  function basisTask(key){
    var mode = SmartTrainer.basis[modeOfSkill(practiceSkill(key))];
    if (!mode || !modeAllowed(mode)) return null;
    var queue = state.today.queue, skills = shuffle(unitSkills(mode)).filter(function(skill){return queue.indexOf(skill.key) === -1;});
    skills.sort(function(x,y){return SmartTrainer.score(y.record) - SmartTrainer.score(x.record);});
    return skills.length ? skills[0].key : null;
  }
  // Which operation was needed, and what was chosen instead.
  function logApproach(needed, chosen){
    if (!MathLessons.ops[needed]) needed = 'steps';
    var entry = state.approach[needed] || (state.approach[needed] = {right:0, wrong:0, as:{}});
    if (needed === chosen || chosen === true) entry.right++;
    else {
      entry.wrong++;
      if (MathLessons.ops[chosen]) entry.as[chosen] = (entry.as[chosen] || 0) + 1;
    }
  }

  // What was practised when, for the suggestions on the home screen.
  function logTopic(mode, correct){
    if (mode === 'mixed' || mode === 'table') return;
    if (mode === 'semiFree' || mode === 'semiRest') mode = 'semi';
    var log = state.topicLog || (state.topicLog = {});
    var entry = log[mode] || (log[mode] = {last:'', right:0, wrong:0});
    entry.last = todayStr();
    // Only the recent answers count, so a topic can recover.
    if (entry.right + entry.wrong >= 12){ entry.right = Math.round(entry.right / 2); entry.wrong = Math.round(entry.wrong / 2); }
    if (correct) entry.right++; else entry.wrong++;
  }

  var BADGE_MILESTONES = [7, 14, 30, 60, 100];

  function replaceDuplicateStickers(stickers){
    var missing = shuffle(STICKER_POOL.filter(function(emoji){
      return !stickers.some(function(sticker){ return sticker.emoji === emoji; });
    }));
    var seen = {};
    // Preserve the oldest copy, all dates and the album's original order.
    stickers.slice().sort(function(a, b){
      return String(a.date).localeCompare(String(b.date));
    }).forEach(function(sticker){
      if (seen[sticker.emoji] && missing.length) sticker.emoji = missing.pop();
      seen[sticker.emoji] = true;
    });
  }

  function pickNextSticker(stickers){
    var counts = {};
    STICKER_POOL.forEach(function(emoji){ counts[emoji] = 0; });
    var latest = null;
    (stickers || []).forEach(function(sticker){
      if (Object.prototype.hasOwnProperty.call(counts, sticker.emoji)) counts[sticker.emoji]++;
      if (!latest || sticker.date >= latest.date) latest = sticker;
    });
    var candidates = STICKER_POOL.filter(function(emoji){
      return !latest || emoji !== latest.emoji;
    });
    var lowestCount = Math.min.apply(null, candidates.map(function(emoji){ return counts[emoji]; }));
    candidates = candidates.filter(function(emoji){ return counts[emoji] === lowestCount; });
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function finishSession(){
    var wasBonus = state.today.bonus;
    var focusedTable = state.today.focusTable;
    var newSticker = null;
    var newBadge = null;
    var unlockedTable = null;
    var streakRecovered = false;
    if (!wasBonus){
      state.today.completed = true;
      var today = state.today.date;
      completeRegularStreak(today);

      state.stickers = state.stickers || [];
      var hasStickerToday = state.stickers.some(function(s){ return s.date === today; });
      if (!hasStickerToday){
        newSticker = pickNextSticker(state.stickers);
        state.stickers.push({ date: today, emoji: newSticker });
      }
      if (state.today.mode === 'mixed' || state.today.mode === 'table') unlockedTable = maybeUnlockNextTable();
    } else {
      streakRecovered = completeStreakRecovery(state.today.date);
    }
    state.badges = state.badges || [];
    BADGE_MILESTONES.forEach(function(m){
      if (state.streak >= m && state.badges.indexOf(m) === -1){
        state.badges.push(m);
        newBadge = m;
      }
    });
    saveState();

    if (newSticker || newBadge || unlockedTable || streakRecovered){
      var parts = [];
      if (newSticker) parts.push("Dein Sticker für heute: " + newSticker);
      if (streakRecovered) parts.push("🔥 Serie gerettet: " + state.streak + " Tage!");
      if (newBadge) parts.push("🏅 Neues Abzeichen: " + newBadge + "-Tage-Serie!");
      if (unlockedTable) parts.push("🔓 Die " + unlockedTable + "er-Reihe ist jetzt freigeschaltet!");
      if (sessionRewardUnlocks) parts.push("🎮 Belohnungsspiel freigeschaltet!");
      doneReward.textContent = parts.join(" — ");
      doneReward.style.display = 'block';
    } else if (sessionRewardUnlocks){
      doneReward.textContent = "🎮 Belohnungsspiel freigeschaltet!";
      doneReward.style.display = 'block';
    } else {
      doneReward.style.display = 'none';
    }

    var recoveryPending = state.streakRecovery && state.streakRecovery.date === state.today.date;
    doneSubtitle.textContent = streakRecovered
      ? "Doppelte Runde geschafft — deine Serie ist wieder da! 🔥"
      : (recoveryPending
        ? "Eine zweite Runde noch, dann ist deine Serie gerettet! 💪"
        : (focusedTable
          ? (wasBonus
            ? "Du hast die " + focusedTable + "er-Reihe noch einmal geschafft! 🌈"
            : "Du hast die " + focusedTable + "er-Reihe geschafft!")
          : (wasBonus ? "Noch eine Runde geschafft! Extra-Übung hilft immer. 🌈"
            : "Du hast alle Aufgaben für heute geschafft.")));
    doneStreakVal.textContent = state.streak;
    if (!recoveryPending && !streakRecovered && ['hundreds', 'terms', 'riddles', 'written','semi','semiFree','semiRest','remainder','precedence','brackets','bracketSet','roman','squares'].indexOf(state.today.mode) !== -1){
      doneSubtitle.textContent = { squares:'Quadrate und Wurzeln geübt! 🌟', roman:'Römische Zahlen geübt! 🌟', precedence:'Punkt vor Strich geübt! 🌟', brackets:'Klammern verstanden! 🌟', bracketSet:'Klammern gesetzt! 🌟', remainder:'Division mit Rest geübt! 🌟', hundreds:'Rechnen mit 100ern geschafft! 🌟',
        terms:'Rechenbegriffe geübt! 🌟', riddles:'Zahlenrätsel gelöst! 🌟', written:'Schriftlich dividiert! 🌟',semi:'Halbschriftlich dividiert! 🌟',semiFree:'Deinen eigenen Rechenweg gefunden! 🌟',semiRest:'Mit Rest dividiert! 🌟' }[state.today.mode];
    }
    if (state.today.mode === 'smart' && !recoveryPending && !streakRecovered) doneSubtitle.textContent = 'Genau die richtige Mischung für dich! 🌟';
    var before = state.journey.peak, climbed = learningOverview().share, gained = SummitJourney.metres(climbed) - SummitJourney.metres(Math.min(before, state.journey.day.start));
    state.journey.missed = 0;saveState();
    drawPet('donePet','happy',climbed);
    text('doneHeight', gained > 0 ? 'Heute ' + gained + ' Höhenmeter geklettert!' : 'Ihr seid auf ' + SummitJourney.metres(climbed) + ' m.');
    doneCorrectVal.textContent = state.today.correct + "/" + state.today.queue.length;
    doneRewardGameBtn.style.display = state.reward.availablePlays > 0 ? 'block' : 'none';
    doneRewardGameBtn.style.marginBottom = state.reward.availablePlays > 0 ? '12px' : '';
    doneBonusBtn.style.display = 'block';
    doneBonusBtn.textContent = repeatRoundLabel(recoveryPending);
    iconLabel(doneBonusBtn, doneBonusBtn.textContent.replace(/ (🔁|🔥)/g, ''), 'retry');
    // Number line: the next stage can be started by hand before it unlocks by itself.
    var nextStage = state.today.mode === 'numberLine' ? numberLineNextStage(state.today.queue) : null;
    doneNextStageBtn.style.display = nextStage ? 'block' : 'none';
    doneNextStageBtn.dataset.stage = nextStage || '';
    if (nextStage) doneNextStageBtn.textContent = nextStage === 'gap' ? 'Weiter mit dem Abstand zu den Nachbarn' : 'Weiter mit der Nachbar-Tabelle';
    showScreen(screenDone);
    playFanfareSound();
    launchConfetti();
  }

  // Feedback stays until the child asks for the next task (or, after a plain
  // correct answer, until the short pause is over). Scrolling never skips it.
  var awaitTap = false,answerFeedbackToken = 0;
  function endFeedback(){awaitTap=false;el('nextTaskBtn').hidden=true;screenQuestion.classList.remove('answered');}
  function nextTask(){
    if (!awaitTap || !screenQuestion.classList.contains('active')) return;
    endFeedback();
    renderQuestion();
  }
  el('nextTaskBtn').addEventListener('click', nextTask);

  startBtn.addEventListener('click', function(){ startSession(false); });
  function navigateBack(){
    if (screenQuestion.classList.contains('active')) abortSession();
    else if (screenStickers.classList.contains('active') || el('screen-achievements').classList.contains('active')) renderStatistics();
    else if (screenGameChoice.classList.contains('active')) gameChoiceBackBtn.click();
    else renderHome();
  }
  abortSessionBtn.addEventListener('click', navigateBack);
  // Match the header back action; never intercept a game's swipe controls.
  var edgeBackTouch=null;
  function canSwipeBack(){return !(arcade&&arcade.isFullscreen())&&abortSessionBtn.style.display!=='none'&&!document.querySelector('.modal-overlay.active');}
  document.addEventListener('touchstart',function(e){
    edgeBackTouch=null;
    if(!canSwipeBack()||e.touches.length!==1)return;
    var touch=e.touches[0],target=e.target;
    if(touch.clientX>32||target&&target.closest&&target.closest('input,textarea,select,[contenteditable="true"]'))return;
    edgeBackTouch={id:touch.identifier,x:touch.clientX,y:touch.clientY,time:performance.now(),screen:document.querySelector('.screen.active')};
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!edgeBackTouch)return;
    if(e.touches.length!==1){edgeBackTouch=null;return;}
    var touch=e.touches[0],dx=touch.clientX-edgeBackTouch.x,dy=Math.abs(touch.clientY-edgeBackTouch.y);
    if(touch.identifier!==edgeBackTouch.id||dx<-8||dy>20&&dy>Math.abs(dx)*.7){edgeBackTouch=null;return;}
    if(dx>16&&dx>dy*2&&e.cancelable)e.preventDefault();
  },{passive:false});
  document.addEventListener('touchend',function(e){
    var start=edgeBackTouch;edgeBackTouch=null;
    if(!start||!canSwipeBack()||e.touches.length||start.screen!==document.querySelector('.screen.active'))return;
    var touch=Array.from(e.changedTouches).find(function(t){return t.identifier===start.id;});if(!touch)return;
    var dx=touch.clientX-start.x,dy=Math.abs(touch.clientY-start.y);
    if(dx<72||dy>dx*.45||performance.now()-start.time>900)return;
    if(e.cancelable)e.preventDefault();
    navigateBack();
  },{passive:false});
  document.addEventListener('touchcancel',function(){edgeBackTouch=null;},{passive:true});

  bonusBtn.addEventListener('click', function(){ startSession(true, null); });
  ['semiMultiply','numbers10000','wordProblems','numberTheory','columnAdd','columnSub','columnMul','columnDiv','quantities','time','numbersMillion','numberLine','estimate'].concat(GRADE4_CHAPTERS,'smart').forEach(function(mode){el(mode+'Btn').addEventListener('click',function(){startSession(state.today.completed,null,mode);});});
  el('lessonToggle').addEventListener('click',function(){openLesson(el('lessonPanel').hidden);});
  ['path','theme'].forEach(function(order){el(order==='path'?'orderPathBtn':'orderThemeBtn').addEventListener('click',function(){state.config.topicOrder=order;saveState();renderHome();});});
  el('doneJourneyBtn').addEventListener('click',function(){renderJourney();});
  doneBonusBtn.addEventListener('click', function(){ startSession(true, state.today.focusTable, state.today.mode); });
  doneNextStageBtn.addEventListener('click', function(){
    var stage = doneNextStageBtn.dataset.stage;
    if (stage !== 'gap' && stage !== 'table') return;
    numberLineForce = stage;
    try { startSession(true, null, 'numberLine'); } finally { numberLineForce = null; }
  });
  hundredsBtn.addEventListener('click', function(){ startSession(state.today.completed, null, 'hundreds'); });
  termsBtn.addEventListener('click', function(){ startSession(state.today.completed, null, 'terms'); });
  riddlesBtn.addEventListener('click', function(){ startSession(state.today.completed, null, 'riddles'); });
  writtenBtn.addEventListener('click', function(){ startSession(state.today.completed, null, 'written'); });
  el('remainderBtn').addEventListener('click', function(){ startSession(state.today.completed, null, 'remainder'); });
  el('squaresBtn').addEventListener('click', function(){startSession(state.today.completed,null,'squares');});
  el('romanBtn').addEventListener('click', function(){startSession(state.today.completed,null,'roman');});
  el('precedenceBtn').addEventListener('click', function(){ startSession(state.today.completed, null, 'precedence'); });
  el('bracketsBtn').addEventListener('click', function(){ startSession(state.today.completed, null, 'brackets'); });
  el('bracketSetBtn').addEventListener('click', function(){ startSession(state.today.completed, null, 'bracketSet'); });
  el('semiBtn').addEventListener('click',function(){if (['semi','semiFree','semiRest'].some(modeAllowed)) showScreen(el('screen-semi-intro'));});
  ['semi','semiFree','semiRest'].forEach(function(mode){
    el(mode+'StartBtn').addEventListener('click',function(){startSession(state.today.completed,null,mode);});
  });
  el('semiIntroBackBtn').addEventListener('click',renderHome);
  tablePracticeBtn.addEventListener('click', function(){
    if (!modeAllowed('table')) return;
    practiceTableGrid.innerHTML = '';
    configuredTables().forEach(function(table){
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'practice-table-btn';
      button.textContent = table + 'er-Reihe';
      button.addEventListener('click', function(){
        startSession(state.today.completed, table);
      });
      practiceTableGrid.appendChild(button);
    });
    showScreen(screenTablePractice);
  });
  tablePracticeBackBtn.addEventListener('click', function(){ renderHome(); });
  doneHomeBtn.addEventListener('click', function(){ renderHome(); });
  stickersBtn.addEventListener('click', function(){ renderStickers(); });
  stickersBackBtn.addEventListener('click', function(){ renderHome(); });
  function openRewardGameChoice(){
    if (!state.reward || state.reward.availablePlays < 1) return;
    rewardGameChoiceOrigin = screenDone.classList.contains('active') ? screenDone : screenHome;
    showScreen(screenGameChoice);
  }
  rewardBtn.addEventListener('click', openRewardGameChoice);
  doneRewardGameBtn.addEventListener('click', openRewardGameChoice);
  gameChoiceBackBtn.addEventListener('click', function(){
    if (rewardGameChoiceOrigin === screenDone){
      applyAccentTheme(state.config.accentTheme);
      if (document.activeElement && typeof document.activeElement.blur === 'function'){
        document.activeElement.blur();
      }
      showScreen(screenDone);
    } else {
      renderHome();
    }
    rewardGameChoiceOrigin = null;
  });

  // The games live in arcade/runtime.js; this app only passes its host object.
  arcade=ArcadeRuntime.create(arcadeHost);

  var lastModalFocus=null;
  function openModal(node){lastModalFocus=document.activeElement;node.classList.add('active');updateViewport();var focus=node.querySelector('input:not([hidden]),button');if(focus)focus.focus();}
  function closeModal(node){if(node===el('playerOverlay')&&!state.config.childName.trim())return;node.classList.remove('active');if(lastModalFocus&&lastModalFocus.focus)lastModalFocus.focus();updateViewport();}
  document.addEventListener('keydown',function(e){
    var modal=document.querySelector('.modal-overlay.active');if(!modal)return;
    if(e.key==='Escape'){e.preventDefault();closeModal(modal);return;}
    if(e.key==='Tab'){var nodes=Array.from(modal.querySelectorAll('button,input,select,[tabindex="0"]')).filter(function(n){return !n.disabled&&n.getClientRects().length>0;});if(!nodes.length)return;var first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  });
  el('playerOverlay').addEventListener('click',function(e){if(e.target===el('playerOverlay'))closeModal(el('playerOverlay'));});
  function avatarSvg(input){
    var a=normalizeAvatar(input),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 240 320');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    function shape(tag,attrs){var n=document.createElementNS(ns,tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,String(attrs[k]));});svg.appendChild(n);return n;}
    function path(d,fill,stroke,width){return shape('path',{d:d,fill:fill||'none',stroke:stroke||'none','stroke-width':width||3,'stroke-linecap':'round','stroke-linejoin':'round'});}
    function ellipse(cx,cy,rx,ry,fill){return shape('ellipse',{cx:cx,cy:cy,rx:rx,ry:ry,fill:fill});}
    function rect(x,y,w,h,fill,r){return shape('rect',{x:x,y:y,width:w,height:h,rx:r||0,fill:fill});}
    var suit={dinosaur:'#66a96f',astronaut:'#e9edf5',superhero:'#4186d4',halloween:'#70409d',pumpkin:'#ed963c',christmas:'#d64c62',easter:'#eae3f4'}[a.outfit];
    var dirndl=a.outfit==='dirndl',tracht=a.outfit==='tracht';
    var top=suit||(dirndl?'#ffffff':tracht?'#eef4fb':a.topColor),pants=suit||(dirndl?'#2f6db0':tracht?'#85552f':a.bottomColor);
    function shade(color,factor){return '#'+[1,3,5].map(function(i){return Math.max(0,Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*factor))).toString(16).padStart(2,'0');}).join('');}
    var topSeam=shade(top,.76),pantSeam=shade(pants,.72);
    ellipse(120,303,66,9,'#d9dce9');
    if(a.outfit==='superhero')path('M83 143 53 277Q120 250 187 277L157 143Z','#ed6b70');
    if(a.outfit==='dinosaur'){path('M155 208Q218 237 190 271L151 255Z','#66a96f');for(var i=0;i<4;i++)path('M'+(174+i*6)+' '+(225+i*9)+'l19 2-13 13Z','#b4d482');}
    var longHair=['long','waves','longCurls','shoulderCurls'].indexOf(a.hair)!==-1;
    if(a.hair==='shoulderCurls')path('M68 99Q59 49 120 47Q181 49 172 99C170 119 178 133 173 147Q170 159 157 155L83 155Q70 159 67 147C62 133 70 119 68 99Z',a.hairColor);
    else if(longHair){var hairEnd=a.hair==='long'?212:183;path('M65 96Q58 45 120 47Q182 45 175 96L183 '+hairEnd+'Q163 '+(hairEnd+20)+' 147 '+(hairEnd-1)+'L93 '+(hairEnd-1)+'Q76 '+(hairEnd+20)+' 57 '+hairEnd+'Z',a.hairColor);}
    if(a.hair==='waves')for(var side=0;side<2;side++)for(var i=0;i<4;i++)ellipse(side?173:67,102+i*24,15,23,a.hairColor);
    if(a.hair==='longCurls')for(var side=0;side<2;side++)for(var i=0;i<6;i++)ellipse((side?173:67)+(i%2?4:-3),88+i*19,16,17,a.hairColor);
    if(a.hair==='ponytail')path('M158 70Q199 59 195 109Q180 140 191 180Q156 170 162 119Z',a.hairColor);
    if(a.hair==='braids')for(var side=0;side<2;side++){for(var i=0;i<6;i++)ellipse((side?173:67)+(i%2?3:-3),116+i*13,11-i*.6,11,a.hairColor);rect(side?168:62,188,12,6,'#e98eaf',3);}
    if(a.hair==='bun'){ellipse(120,42,26,23,a.hairColor);path('M100 49Q120 38 140 49','none','#e5a0be',4);}
    if(a.outfit==='easter'){ellipse(98,42,15,35,suit);ellipse(142,42,15,35,suit);ellipse(98,42,7,25,'#e9aec8');ellipse(142,42,7,25,'#e9aec8');}
    var everyday=a.outfit==='everyday',short=everyday&&['shorts','sportshorts','culottes'].indexOf(a.bottom)!==-1,skirt=everyday&&['skirt','pleated','longskirt'].indexOf(a.bottom)!==-1;
    rect(88,220,28,68,a.skin,12);rect(124,220,28,68,a.skin,12);
    if(dirndl){
      path('M86 205H154L178 264Q120 280 62 264Z',pants);
      path('M92 214 76 264M106 218 100 270M134 218 140 270M148 214 164 264','none',shade(pants,.78),2);
    }else if(tracht){
      rect(86,213,68,30,pants,7);
      path('M86 234H118L117 262H82ZM122 234H154L158 262H123Z',pants);
      path('M84 255H116M124 255H156','none','#d9b56b',2);
    }else if(skirt){
      var hem=a.bottom==='longskirt'?280:258;
      path('M88 207H152L'+(a.bottom==='longskirt'?174:166)+' '+hem+'H'+(a.bottom==='longskirt'?66:74)+'Z',pants);
      if(a.bottom==='pleated')for(var i=0;i<5;i++)path('M'+(94+i*13)+' 222L'+(85+i*18)+' 256','none',pantSeam,2);
      if(a.bottom==='longskirt')path('M96 229 83 274M144 229 157 274','none',pantSeam,2);
    }else{
      var wide=everyday&&['wide','culottes'].indexOf(a.bottom)!==-1,slim=everyday&&a.bottom==='leggings';
      rect(86,215,68,25,pants,6);
      if(wide){path('M86 231H116L117 '+(short?262:284)+'H77ZM124 231H154L163 '+(short?262:284)+'H123Z',pants);}
      else {rect(slim?90:86,231,slim?25:31,short?24:53,pants,slim?9:6);rect(slim?125:123,231,slim?25:31,short?24:53,pants,slim?9:6);}
      if(everyday&&a.bottom==='cargo'){rect(83,245,26,20,pantSeam,3);rect(131,245,26,20,pantSeam,3);path('M87 251H105M135 251H153','none',pants,2);}
      if(everyday&&a.bottom==='sportshorts')path('M91 236v16M149 236v16','none','#fff6e9',4);
      if(everyday&&a.bottom==='jeans')path('M92 228q0 12 14 12M148 228q0 12-14 12M120 225v12','none',pantSeam,2);
    }
    if(a.bottom==='rainbow'&&everyday)for(var i=0;i<5;i++){rect(86,238+i*9,31,5,['#ee9a76','#e9ca6f','#7bbd98','#7caad9','#c889be'][i]);rect(123,238+i*9,31,5,['#ee9a76','#e9ca6f','#7bbd98','#7caad9','#c889be'][i]);}
    if(tracht){
      // Knee socks and Haferlschuhe: sturdy brown leather, turned-up toe, laced on the outer side.
      rect(89,265,26,18,'#8c9a80',4);rect(125,265,26,18,'#8c9a80',4);
      path('M96 266v15M102 266v15M108 266v15M132 266v15M138 266v15M144 266v15M89 267H115M125 267H151','none','#66755b',1.5);
      path('M86 280Q101 274 114 280Q120 286 119 294L116 298H84Q77 297 78 290Q79 283 86 280ZM154 280Q139 274 126 280Q120 286 121 294L124 298H156Q163 297 162 290Q161 283 154 280Z','#5a3420');
      path('M79 298H117M123 298H161','none','#2b170d',5);
      path('M81 293H116M124 293H159','none','#e2c48f',1.2);
      path('M84 283 97 281 100 290 87 292ZM156 283 143 281 140 290 153 292Z','#76492d');
      path('M86 283 99 287M85 288 98 283M154 283 141 287M155 288 142 283','none','#f1dcae',1.6);
    }else if(dirndl){
      rect(89,263,26,20,'#ffffff',4);rect(125,263,26,20,'#ffffff',4);
      path('M89 267H115M125 267H151','none','#cfd6e4',2);
      rect(81,280,37,19,'#2f2b33',9);rect(122,280,37,19,'#2f2b33',9);
      path('M87 285Q100 279 112 285M128 285Q140 279 153 285','none','#2f2b33',4);
      ellipse(110,285,2.5,2.5,'#d8dbe2');ellipse(130,285,2.5,2.5,'#d8dbe2');
    }else{
      var shoe={white:'#fafafa',red:'#d65864',yellow:'#e9ba46',purple:'#8364b7'}[a.shoes];
      rect(80,278,38,21,shoe,9);rect(122,278,38,21,shoe,9);path('M84 293H114M126 293H156','none','#b2afc5',3);
      if(a.shoes==='yellow'){rect(88,267,27,23,shoe,5);rect(125,267,27,23,shoe,5);}
    }
    // Arms and sleeves share one centreline; garment width covers shoulder skin.
    var longSleeves=!!suit||tracht||['longsleeve','sweater','hoodie','cardigan'].indexOf(a.top)!==-1,tank=everyday&&a.top==='tank';
    path('M87 159Q74 163 69 183L64 216 63 230M153 159Q166 163 171 183L176 216 177 230','none',a.skin,17);
    if(!tank){var sleeves=path(longSleeves?'M87 159Q74 163 69 183L64 216M153 159Q166 163 171 183L176 216':'M87 159Q74 163 69 183M153 159Q166 163 171 183','none',top,25);sleeves.setAttribute('data-avatar-part',longSleeves?'long-sleeves':'short-sleeves');}
    if(everyday&&a.top==='hoodie')path('M94 153Q120 170 146 153L140 140Q120 128 100 140Z',topSeam);
    path(tank?'M98 147H108Q120 160 132 147H142L151 216Q120 229 89 216Z':'M85 153Q120 133 155 153L163 211Q120 235 77 211Z',top);
    if(longSleeves)path('M56 214l16 3M168 217l16-3','none',topSeam,5);
    if(tracht){
      // Checked shirt, neckerchief, braces with breast band and edelweiss, flap of the leather trousers.
      path('M92 155V214M104 147V222M116 164V224M128 160V223M140 149V218M152 156V213M85 162H155M83 176H157M81 190H159M79 204H161','none','#5b93d1',1.6);
      path('M104 143 120 168 136 143Q120 152 104 143Z','#c6323c');
      path('M96 147 100 216M144 147 140 216','none','#6d4324',9);
      rect(95,175,50,17,'#6d4324',5);path('M99 179H141M99 188H141','none','#9dbb7c',1.5);
      for(var i=0;i<6;i++){var turn=i*Math.PI/3;ellipse(120+5*Math.cos(turn),183.5+5*Math.sin(turn),3,3,'#fbfbf4');}ellipse(120,183.5,2.6,2.6,'#e8b93c');
      path('M79 213Q120 225 161 213','none','#6d4324',7);
      path('M100 220Q120 225 140 220L137 240Q120 247 103 240Z','#754a29');
      path('M105 225Q120 229 135 225M106 236Q120 241 134 236','none','#9dbb7c',1.8);
      ellipse(104,222,2.6,2.6,'#e9dcc0');ellipse(136,222,2.6,2.6,'#e9dcc0');
    }
    if(dirndl){
      // Blouse with puffed sleeves, laced bodice and apron with the bow at the side.
      ellipse(79,166,17,15,'#ffffff');ellipse(161,166,17,15,'#ffffff');
      path('M68 177Q79 183 89 176M151 176Q161 183 172 177','none','#cfd6e4',3);
      path('M104 143Q108 166 120 166Q132 166 136 143Z',a.skin);
      path('M89 150 101 147Q104 180 120 180Q136 180 139 147L151 150 162 210Q120 229 78 210Z',pants);
      path('M101 147Q104 180 120 180Q136 180 139 147','none','#e9c778',2);
      path('M112 186 128 196M128 186 112 196M112 198 128 208M128 198 112 208','none','#e8ebf2',2);
      path('M97 213Q120 221 143 213L157 262Q120 272 83 262Z','#f3a6bd');
      path('M108 222 100 264M132 222 140 264','none','#d9789a',1.5);
      path('M78 209Q120 229 162 209','none','#c9557b',8);
      path('M147 217Q165 206 163 222Q160 228 147 219Q158 232 162 244M147 219Q146 233 150 246','none','#c9557b',4);
    }
    if(everyday&&a.top==='sweater'){path('M81 214Q120 229 159 214','none',topSeam,6);for(var i=0;i<9;i++)path('M'+(88+i*8)+' 215v6','none',top,1.5);}
    if(everyday&&a.top==='hoodie'){path('M106 153v23M134 153v23','none','#fff4df',2);path('M99 197 94 211Q120 220 146 211L141 197Z','none',topSeam,2);}
    if(everyday&&a.top==='polo'){path('M98 146 120 155 110 169ZM142 146 120 155 130 169Z',topSeam);path('M120 156v22','none',topSeam,2);ellipse(120,163,1.6,1.6,'#fff4df');ellipse(120,173,1.6,1.6,'#fff4df');}
    if(everyday&&a.top==='cardigan'){path('M107 145 120 170 133 145 134 218Q120 223 106 218Z','#fff3df');path('M104 146 116 173 115 219M136 146 124 173 125 219','none',topSeam,3);for(var i=0;i<3;i++)ellipse(128,181+i*13,2,2,topSeam);}
    if(everyday&&a.top==='stripes')for(var i=0;i<5;i++)path('M83 '+(165+i*10)+'H157','none',topSeam,4);
    if(everyday&&a.top==='rainbow')for(var i=0;i<5;i++)path('M92 '+(196+i*4)+'Q120 '+(160+i*4)+' 148 '+(196+i*4),'none',['#ed7d81','#e9b962','#88b88c','#73aad2','#a57db9'][i],4);
    if(everyday&&a.bottom==='overalls'){rect(99,178,42,47,pants,7);path('M95 148 105 190M145 148 135 190','none',pants,10);ellipse(105,188,3,3,'#e9c778');ellipse(135,188,3,3,'#e9c778');path('M109 201v12h22v-12Z','none',pantSeam,2);}
    if(a.outfit==='pumpkin'){path('M100 172l-7 12h14ZM140 172l-7 12h14ZM98 197Q120 213 142 197Z','#67453a');}
    if(a.outfit==='superhero')path('M120 163l21 13-21 27-21-27Z','#ffe082');
    if(a.outfit==='astronaut'){rect(102,169,36,31,'#7894b3',5);ellipse(112,180,3,3,'#82d3ca');ellipse(127,180,3,3,'#ed9a8c');}
    if(a.outfit==='christmas'){path('M80 209H160','none','#39445a',9);rect(114,203,14,13,'#f4cf77',2);}
    rect(108,129,24,25,a.skin,8);
    if(a.outfit==='astronaut')ellipse(120,99,64,63,'#e5edf7');
    ellipse(120,100,51,48,a.hair==='bald'?a.skin:a.hairColor);ellipse(70,106,8,12,a.skin);ellipse(170,106,8,12,a.skin);ellipse(120,106,47,46,a.skin);
    if(a.hair==='short'||a.hair==='ponytail'||a.hair==='bun')path('M72 102Q63 48 120 50Q179 48 168 103L152 77Q123 95 85 77Z',a.hairColor);
    if(a.hair==='bob'||longHair||a.hair==='braids'){
      path('M70 106Q59 48 120 48Q181 48 170 106L157 92Q134 88 120 66Q106 88 83 92Z',a.hairColor);
      if(a.hair==='bob'){path('M72 91Q62 116 69 139L87 137 82 92ZM168 91Q178 116 171 139L153 137 158 92Z',a.hairColor);}
      if(a.hair==='long'){
        // Back hair is behind the torso; two tapered locks lie over the shirt to the navel.
        path('M72 91Q65 138 78 169Q82 187 91 202Q102 207 105 195Q87 164 84 92ZM168 91Q175 138 162 169Q158 187 149 202Q138 207 135 195Q153 164 156 92Z',a.hairColor);
        path('M77 116Q77 163 96 196M163 116Q163 163 144 196','none','rgba(255,255,255,.14)',2);
      }
      if(a.hair==='waves')for(var side=0;side<2;side++)path(side?'M163 95Q179 117 166 134Q157 151 172 178':'M77 95Q61 117 74 134Q83 151 68 178','none',a.hairColor,14);
    }
    if(a.hair==='longCurls')for(var side=0;side<2;side++)for(var i=0;i<4;i++){ellipse(side?164:76,100+i*22,10,14,a.hairColor);path('M'+(side?165:75)+' '+(94+i*22)+'q-7 4 0 9','none','rgba(255,255,255,.16)',2);}
    if(a.hair==='shoulderCurls'){
      // Continuous, inward-falling waves rather than separate round curls or tufts.
      path('M76 91C70 108 82 121 77 136Q75 146 85 154Q94 158 98 149C84 143 90 132 87 123C80 112 85 99 85 92ZM164 91C170 108 158 121 163 136Q165 146 155 154Q146 158 142 149C156 143 150 132 153 123C160 112 155 99 155 92Z',a.hairColor);
      path('M78 103C78 118 86 121 83 134Q82 144 90 149M162 103C162 118 154 121 157 134Q158 144 150 149','none','rgba(255,255,255,.13)',1.5);
    }
    if(a.hair==='spiky')path('M72 91 70 58 86 64 92 42 108 58 125 36 136 59 157 49 160 69 174 66 167 99 146 78 116 86 85 78Z',a.hairColor);
    if(a.hair==='curls')for(var i=0;i<8;i++){var t=Math.PI+i*Math.PI/7;ellipse(120+45*Math.cos(t),89+30*Math.sin(t),14,14,a.hairColor);}
    path('M90 98q9-5 18 0M132 98q9-5 18 0','none',a.hairColor,3);
    ellipse(99,109,8,9,'#fff9f1');ellipse(141,109,8,9,'#fff9f1');ellipse(100,109,5,6,a.eyes);ellipse(140,109,5,6,a.eyes);ellipse(101,109,2,3,'#252437');ellipse(139,109,2,3,'#252437');ellipse(102,107,1.4,1.4,'white');ellipse(140,107,1.4,1.4,'white');
    if(a.gender==='female')path('M91 107l-4-3M149 107l4-3','none','#51445b',2);
    path('M120 112l-3 10h6','none','#a97d66',2);path('M108 132q12 10 24 0','none','#955768',3);
    if(a.glasses==='yes'){shape('rect',{x:84,y:101,width:29,height:22,rx:8,fill:'none',stroke:'#423f61','stroke-width':3});shape('rect',{x:127,y:101,width:29,height:22,rx:8,fill:'none',stroke:'#423f61','stroke-width':3});path('M113 109Q120 105 127 109M74 107H84M156 107H166','none','#423f61',3);}
    if(a.outfit==='halloween')path('M58 77Q120 60 182 77L158 88H81ZM87 73 119 10 151 73Z','#654183');
    if(a.outfit==='christmas'){path('M73 73Q93 15 156 53L174 73Z','#d64c62');path('M76 75H164','none','#fff5e5',13);ellipse(160,50,12,12,'#fff5e5');}
    a.accessory.forEach(function(v){
      if(v==='star')path('M120 175l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z','#f6d074');
      if(v==='bow')path('M143 69l-17-10v23l17-10 17 10V59Z','#ed80ac');
      if(v==='crown')path('M87 61 81 35 105 47 120 27 135 47 159 35 153 61Z','#edc260');
      if(v==='headphones'){path('M67 105V88a53 53 0 0 1 106 0v17','none','#585c83',7);rect(62,96,13,28,'#8b91c8',5);rect(165,96,13,28,'#8b91c8',5);}
      if(v==='wand'){path('M180 225l20-64','none','#825e9e',5);path('M203 144l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z','#f4cf76');}
      if(v==='herz'){
        // Gingerbread heart from the fair, hung around the neck on a ribbon.
        path('M101 141Q103 165 110 184M139 141Q137 165 130 184','none','#2f6db0',4);
        path('M120 229C101 217 86 204 86 192C86 176 109 172 120 186C131 172 154 176 154 192C154 204 139 217 120 229Z','#9a5a2a','#6b3a16',2);
        path('M120 223C104 212 91 202 91 192C91 181 109 178 120 192C131 178 149 181 149 192C149 202 136 212 120 223Z','none','#ffffff',2.6).setAttribute('stroke-dasharray','0.1 5');
        var lettering=shape('text',{x:120,y:204,'text-anchor':'middle','font-size':17,'font-weight':800,'font-family':'Snell Roundhand, Marker Felt, cursive',fill:'#fff',stroke:'#d9426a','stroke-width':3,'paint-order':'stroke'});
        lettering.textContent='Servus';
        ellipse(101,190,2.4,2.4,'#f7a8c0');ellipse(139,190,2.4,2.4,'#f7a8c0');ellipse(120,214,2.4,2.4,'#8fd0f7');
      }
      if(v==='bag'){path('M89 151 159 225','none','#cf9d64',6);rect(131,208,39,36,'#dca573',9);path('M138 220H161','none','#946744',3);}
    });return svg;
  }
  function renderPlayerBadge(){
    profileBtn.textContent='';profileBtn.appendChild(makeIcon('user'));profileBtn.setAttribute('aria-label','Profil von '+(state.config.childName||'dir'));
    var button=el('homeAvatarBtn');button.textContent='';button.appendChild(avatarSvg(state.config.avatar));button.setAttribute('aria-label',(state.config.childName||'Mein Avatar')+' – Name und Avatar gestalten');
  }
  var avatarDraft=null,avatarInputs={};
  function openPlayerEditor(){
    avatarDraft=normalizeAvatar(state.config.avatar);el('playerName').value=state.config.childName;el('playerError').textContent='';el('avatarFields').textContent='';avatarInputs={};
    var labels={gender:'Geschlecht',skin:'Hautfarbe',eyes:'Augenfarbe',hairColor:'Haarfarbe',hair:'Frisur',glasses:'Brille',top:'Oberteil',bottom:'Unterteil',shoes:'Schuhe',outfit:'Kostüme und saisonale Outfits',accessory:'Accessoires'};
    function preview(){el('avatarClothesHint').hidden=avatarDraft.outfit==='everyday';el('avatarPreview').textContent='';el('avatarPreview').appendChild(avatarSvg(avatarDraft));}
    Object.keys(AVATAR_OPTIONS).forEach(function(key){
      var field=document.createElement(key==='accessory'?'fieldset':'div');field.className='field';var label=document.createElement(key==='accessory'?'legend':'label');label.textContent=labels[key];label.setAttribute('for','avatar-'+key);field.appendChild(label);
      if(key==='eyes'){var eyePicker=document.createElement('input');eyePicker.type='color';eyePicker.id='avatar-eyes';eyePicker.className='avatar-eye-picker';eyePicker.value=avatarDraft.eyes;eyePicker.setAttribute('aria-label',labels.eyes);avatarInputs.eyes=eyePicker;function updateEyes(){if(/^#[0-9a-f]{6}$/i.test(eyePicker.value)){avatarDraft.eyes=eyePicker.value.toLowerCase();preview();}}eyePicker.addEventListener('input',updateEyes);eyePicker.addEventListener('change',updateEyes);field.appendChild(eyePicker);}
      else if(key==='accessory'){AVATAR_OPTIONS[key].forEach(function(o){var l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=avatarDraft.accessory.indexOf(o[0])!==-1;c.addEventListener('change',function(){avatarDraft.accessory=avatarDraft.accessory.filter(function(v){return v!==o[0];});if(c.checked)avatarDraft.accessory.push(o[0]);preview();});l.appendChild(c);l.appendChild(document.createTextNode(' '+o[1]));field.appendChild(l);});}
      else {var select=document.createElement('select');select.id='avatar-'+key;AVATAR_OPTIONS[key].forEach(function(o){var option=document.createElement('option');option.value=o[0];option.textContent=o[1];select.appendChild(option);});select.value=avatarDraft[key];avatarInputs[key]=select;select.addEventListener('change',function(){avatarDraft[key]=select.value;preview();});
        if(key==='top'||key==='bottom'){
          var row=document.createElement('div');row.className='garment-row';row.appendChild(select);
          var colorLabel=document.createElement('label'),picker=document.createElement('input');colorLabel.className='garment-color';colorLabel.textContent='Farbe';picker.type='color';picker.id='avatar-'+key+'Color';picker.value=avatarDraft[key+'Color'];picker.setAttribute('aria-label','Farbe für '+labels[key]);
          function updateColor(){if(/^#[0-9a-f]{6}$/i.test(picker.value)){avatarDraft[key+'Color']=picker.value;preview();}}
          picker.addEventListener('input',updateColor);picker.addEventListener('change',updateColor);avatarInputs[key+'Color']=picker;colorLabel.appendChild(picker);row.appendChild(colorLabel);field.appendChild(row);
        }else field.appendChild(select);}
      el('avatarFields').appendChild(field);
    });
    el('avatarSettings').scrollTop=0;var first=!state.config.childName.trim();el('playerClose').hidden=first;el('cancelPlayerBtn').hidden=first;text('playerTitle',first?'Willkommen! Wer bist du?':'Dein Name und Avatar');preview();openModal(el('playerOverlay'));
    // Do not open the keyboard immediately: show the full avatar first.
    el('savePlayerBtn').focus();
  }
  el('homeAvatarBtn').addEventListener('click',openPlayerEditor);
  el('editPlayerBtn').addEventListener('click',function(){closeModal(profileOverlay);openPlayerEditor();});
  el('playerClose').addEventListener('click',function(){closeModal(el('playerOverlay'));});el('cancelPlayerBtn').addEventListener('click',function(){closeModal(el('playerOverlay'));});
  el('playerForm').addEventListener('submit',function(e){e.preventDefault();var name=el('playerName').value.trim().slice(0,80);if(!name){text('playerError','Bitte gib deinen Namen ein.');el('playerName').focus();return;}state.config.childName=name;state.config.avatar=normalizeAvatar(avatarDraft);saveState();closeModal(el('playerOverlay'));renderHome();});


  // ---------- Profiles ----------
  function openProfileOverlay(){
    profileList.innerHTML = '';
    Object.keys(root.profiles).forEach(function(id){
      var p = root.profiles[id];
      var btn = document.createElement('button');
      btn.className = id === root.activeProfileId ? 'primary-btn' : 'secondary-btn';
      btn.style.marginTop = '12px';
      btn.textContent = p.config.childName || 'Ohne Namen';
      btn.addEventListener('click', function(){
        closeModal(profileOverlay);
        if (id === root.activeProfileId){renderHome();return;}
        openPinPrompt(function(){setActiveProfile(id);renderHome();});
      });
      profileList.appendChild(btn);
    });
    openModal(profileOverlay);
  }

  profileBtn.addEventListener('click', openProfileOverlay);
  profileClose.addEventListener('click', function(){ closeModal(profileOverlay); });
  profileOverlay.addEventListener('click', function(e){
    if (e.target === profileOverlay) closeModal(profileOverlay);
  });

  function renderAdminProfiles(){
    adminProfileList.innerHTML = '';
    var ids = Object.keys(root.profiles);
    ids.forEach(function(id){
      var p = root.profiles[id];
      var row = document.createElement('div');
      row.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:6px 0; border-bottom:1px solid #f0eff8;';
      var nameSpan = document.createElement('span');
      nameSpan.textContent = (p.config.childName || 'Ohne Namen') + (id === root.activeProfileId ? ' ✓ aktiv' : '');
      if (id === root.activeProfileId) nameSpan.style.fontWeight = '700';
      row.appendChild(nameSpan);
      if (ids.length > 1){
        var del = document.createElement('button');
        del.textContent = 'Löschen';
        del.style.cssText = 'border:none; background:none; color:var(--bad); font-weight:600; cursor:pointer; font-size:0.85rem;';
        del.addEventListener('click', function(){
          if (!mayDiscardChanges()) return;
          if (!confirm('Profil "' + (p.config.childName || 'Ohne Namen') + '" mit gesamtem Fortschritt löschen?')) return;
          delete root.profiles[id];
          if (root.activeProfileId === id){
            setActiveProfile(Object.keys(root.profiles)[0]);
          } else {
            saveState();
          }
          openAdmin(); // refresh all admin fields for the (possibly new) active profile
          showAdminTab('adminPanelManage');
        });
        row.appendChild(del);
      }
      adminProfileList.appendChild(row);
    });
  }

  addProfileBtn.addEventListener('click', function(){
    var name = newProfileNameInput.value.trim();
    if (!name || !mayDiscardChanges()) return;
    var id = 'p' + Date.now();
    var prof = defaultProfile();
    prof.config.childName = name;
    root.profiles[id] = prof;
    setActiveProfile(id);
    newProfileNameInput.value = '';
    openAdmin(); // refresh admin fields for the new active profile
    showAdminTab('adminPanelManage');
  });

  // ---------- Admin ----------
  function populateRangeSelects(){
    rangeMinSel.innerHTML = '';
    rangeMaxSel.innerHTML = '';
    for (var i = 1; i <= 20; i++){
      var o1 = document.createElement('option'); o1.value = i; o1.textContent = i;
      var o2 = document.createElement('option'); o2.value = i; o2.textContent = i;
      rangeMinSel.appendChild(o1);
      rangeMaxSel.appendChild(o2);
    }
  }

  function selectedTablesFromControls(){
    var selected = [];
    tableChoices.querySelectorAll('input[type=checkbox]').forEach(function(input){
      if (input.checked) selected.push(parseInt(input.value, 10));
    });
    return selected;
  }

  function renderTableChoices(preferred){
    var min = parseInt(rangeMinSel.value, 10);
    var max = parseInt(rangeMaxSel.value, 10);
    if (min > max){ var temp = min; min = max; max = temp; }
    preferred = preferred || selectedTablesFromControls();
    var hasPreferredInRange = preferred.some(function(v){ return v >= min && v <= max; });
    tableChoices.innerHTML = '';
    for (var table = min; table <= max; table++){
      var label = document.createElement('label');
      label.className = 'table-choice';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.value = table;
      input.checked = hasPreferredInRange ? preferred.indexOf(table) !== -1 : true;
      label.appendChild(input);
      label.appendChild(document.createTextNode(table + 'er'));
      tableChoices.appendChild(label);
    }
    updateUnlockStatus();
  }

  function updateUnlockStatus(){
    var selected = selectedTablesFromControls();
    if (!autoUnlockTablesToggle.checked){
      unlockStatus.textContent = 'Alle gewählten Reihen sind sofort aktiv.';
    } else if (selected.length){
      var saved = configuredTables();
      var reflectsSavedPlan = state.config.autoUnlockTables && selected.join(',') === saved.join(',');
      if (reflectsSavedPlan){
        var active = activeTables();
        var nextIndex = selected.indexOf(active[active.length - 1]) + 1;
        unlockStatus.textContent = 'Aktiv: ' + active.map(function(v){ return v + 'er'; }).join(', ') +
          (nextIndex < selected.length ? ' · Als Nächstes: ' + selected[nextIndex] + 'er.' : ' · Alle Reihen freigeschaltet.');
      } else {
        unlockStatus.textContent = 'Startet mit der ' + selected[0] + 'er-Reihe; die nächsten werden bei 80 % Lernstand freigeschaltet.';
      }
    } else {
      unlockStatus.textContent = 'Wähle mindestens eine Reihe aus.';
    }
  }

  var BOX_COLORS = ["#e74c3c", "#e67e22", "#f1c40f", "#a8d861", "#6dc06d", "#27ae60", "#1e8e5a", "#0f6b45"];

  function renderFactDetail(key){
    var skill = practiceSkill(key);
    if (!skill) return;
    var f = skill.fact;
    var record = skill.record;
    var attempts = record.correctCount + record.wrongCount;
    var accuracy = attempts ? Math.round(record.correctCount / attempts * 100) : 0;
    var timedAttempts = Number(record.timedAttemptCount) || 0;
    var average = timedAttempts ? (record.totalResponseMs / timedAttempts / 1000).toFixed(1) + ' s' : '–';
    var label;
    if (skill.operation === 'divide'){
      label = (f.a * f.b) + ' : ' + f.a + ' = ' + f.b;
      if (f.a !== f.b) label += ' / ' + (f.a * f.b) + ' : ' + f.b + ' = ' + f.a;
    } else {
      label = f.a + ' · ' + f.b + ' = ' + (f.a * f.b);
    }
    var lockText = skill.operation === 'divide' && !record.unlocked ? ' · noch gesperrt' : '';
    factDetail.textContent = label + ' · Stufe ' + record.box + ' · ' + accuracy + ' % richtig · Ø ' + average +
      ' · zuletzt ' + (record.lastPracticedDate || 'noch nie') + ' · fällig ' + record.dueDate + lockText;
  }

  function renderLearningDashboard(){
    renderCurriculumStatistics();renderApproachStatistics();
    var today = todayStr();
    var pool = factsInRange().map(function(f){
      return practiceSkill(dashboardOperation === 'divide' ? divisionSkillKey(f.a, f.b) : factKey(f.a, f.b));
    });
    var available = pool.filter(function(skill){
      return dashboardOperation === 'multiply' || skill.record.unlocked;
    });
    var newCount = available.filter(function(skill){ return !skill.record.seen; }).length;
    var dueCount = available.filter(function(skill){ return skill.record.seen && skill.record.dueDate === today; }).length;
    var overdueCount = available.filter(function(skill){ return skill.record.seen && skill.record.dueDate < today; }).length;
    var mastered = available.filter(function(skill){ return skill.record.box >= MAX_BOX - 1; }).length;
    learningSummary.innerHTML = '<div><strong>' + newCount + '</strong>Neu</div>' +
      '<div><strong>' + dueCount + '</strong>Heute fällig</div>' +
      '<div><strong>' + overdueCount + '</strong>Überfällig</div>' +
      '<div><strong>' + mastered + '</strong>Gemeistert</div>' +
      (dashboardOperation === 'divide'
        ? '<div><strong>' + (pool.length - available.length) + '</strong>Gesperrt</div>'
        : '');

    historySummary.innerHTML = '<div class="hint">Letzte 7 Tage: Genauigkeit ' +
      (dashboardOperation === 'divide' ? 'Division' : 'Multiplikation') + '</div>';
    for (var offset = 6; offset >= 0; offset--){
      var date = addDays(today, -offset);
      var historyDay = state.history[date] || {};
      var day = historyDay.byOperation && historyDay.byOperation[dashboardOperation]
        ? historyDay.byOperation[dashboardOperation]
        : { attempts:0, correct:0 };
      var percent = day.attempts ? Math.round(day.correct / day.attempts * 100) : 0;
      var row = document.createElement('div');
      row.className = 'history-row';
      var label = document.createElement('span');
      label.textContent = date.slice(8, 10) + '.' + date.slice(5, 7) + '.';
      var bar = document.createElement('div');
      bar.className = 'history-bar';
      var fill = document.createElement('i');
      fill.style.width = percent + '%';
      bar.appendChild(fill);
      var value = document.createElement('small');
      value.textContent = day.attempts ? percent + '% (' + day.attempts + ')' : '–';
      row.appendChild(label);
      row.appendChild(bar);
      row.appendChild(value);
      historySummary.appendChild(row);
    }

    troubleList.innerHTML = '';
    var trouble = available.filter(function(skill){ return skill.record.seen && skill.record.wrongCount > 0; });
    trouble.sort(function(x, y){
      var xAttempts = x.record.correctCount + x.record.wrongCount;
      var yAttempts = y.record.correctCount + y.record.wrongCount;
      var rateDiff = (y.record.wrongCount / yAttempts) - (x.record.wrongCount / xAttempts);
      return rateDiff || y.record.wrongCount - x.record.wrongCount;
    });
    if (!trouble.length){
      troubleList.textContent = 'Noch keine auffälligen Aufgaben.';
    } else {
      trouble.slice(0, 5).forEach(function(skill){
        var button = document.createElement('button');
        button.type = 'button';
        var f = skill.fact;
        button.textContent = (skill.operation === 'divide'
          ? (f.a * f.b) + ':' + f.a + '/' + f.b
          : f.a + '·' + f.b) + ' · ' + skill.record.wrongCount + ' mal falsch';
        button.addEventListener('click', function(){ renderFactDetail(skill.key); });
        troubleList.appendChild(button);
      });
    }
  }

  function renderBackupReminder(){
    var last = root.lastBackupDate;
    var old = !last || daysBetween(last, todayStr()) >= 30;
    backupReminder.className = 'backup-reminder' + (old ? ' warning' : '');
    backupReminder.textContent = !last
      ? 'Noch kein Backup erstellt. Der Fortschritt liegt nur auf diesem Gerät.'
      : old
        ? 'Letztes Backup: ' + last + '. Bitte wieder sichern.'
        : 'Letztes Backup: ' + last + '.';
  }

  function renderProgressGridTable(){
    var cfg = state.config;
    var tables = activeTables();
    var planned = configuredTables();
    var html = '<tr><th></th>';
    for (var b = cfg.min; b <= cfg.max; b++) html += '<th>' + b + '</th>';
    html += '</tr>';
    for (var a = cfg.min; a <= cfg.max; a++){
      html += '<tr><th>' + a + '</th>';
      for (var b2 = cfg.min; b2 <= cfg.max; b2++){
        var key = factKey(Math.min(a,b2), Math.max(a,b2));
        var f = state.facts[key];
        var record = f ? (dashboardOperation === 'divide' ? f.division : f) : null;
        var skillKey = dashboardOperation === 'divide' ? 'd:' + key : key;
        var box = record ? record.box : 0;
        var seen = record && record.seen;
        var baseActive = f && factUsesOnlyTables(f, planned) && factTouchesTables(f, tables);
        var unlocked = dashboardOperation === 'multiply' || (record && record.unlocked);
        var active = baseActive && unlocked && (dashboardOperation === 'multiply' || state.config.divisionEnabled);
        var cellClass = 'box-cell' + (active ? '' : ' inactive') + (!unlocked ? ' locked' : '');
        var color = seen ? BOX_COLORS[Math.min(box, BOX_COLORS.length - 1)] : '#d7d6e0';
        var info = !unlocked ? 'gesperrt bis Multiplikationsstufe 4'
          : (seen ? ('Stufe ' + box + ' | fällig ' + record.dueDate) : 'noch nicht geübt');
        html += '<td><button type="button" class="' + cellClass +
          '" data-key="' + skillKey + '" style="background:' + color + '" title="' +
          (dashboardOperation === 'divide'
            ? (a*b2) + ':' + a + ' = ' + b2
            : a + '·' + b2 + ' = ' + (a*b2)) + ' | ' + info + '" aria-label="' +
          (dashboardOperation === 'divide' ? 'Division ' : 'Multiplikation ') + a + ' und ' + b2 + ', ' + info + '">&nbsp;</button></td>';
      }
      html += '</tr>';
    }
    progressGrid.innerHTML = html;
  }

  function selectDashboardOperation(operation){
    dashboardOperation = operation === 'divide' ? 'divide' : 'multiply';
    operationSwitch.querySelectorAll('button').forEach(function(button){
      var selected = button.dataset.operation === dashboardOperation;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    factDetail.textContent = 'Tippe auf eine Aufgabe, um Details zu sehen.';
    renderLearningDashboard();
    renderProgressGridTable();
  }

  function showAdminTab(panelId, moveFocus){
    adminTabs.forEach(function(tab){
      var selected = tab.getAttribute('aria-controls') === panelId;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    adminTabPanels.forEach(function(panel){
      var selected = panel.id === panelId;
      panel.hidden = !selected;
      panel.classList.toggle('active', selected);
    });
    adminSaveActions.hidden = (panelId === 'adminPanelOverview' || panelId === 'adminPanelManage') && !adminChanged();
  }

  var planInputs = [], planGroupViews = [];
  var MODE_HINTS = {mixed:'Malaufgaben, wahlweise mit Division',table:'Eine Reihe gezielt',hundreds:'6 · 400, 2400 : 6',remainder:'17 : 5 = 3 R 2',
    numbers10000:'Stellenwerte, Zahlenstrahl (Einstieg)',numbersMillion:'Stellenwerte, Ergänzen, Ordnen',numberLine:'Luftballons am Zahlenstrahl finden und setzen',estimate:'Runden, Fehler finden, Probe',terms:'Summe, Differenz und Co.',
    columnAdd:'Kästchenform mit Übertrag',columnSub:'Abziehverfahren mit Entbündeln',columnMul:'Ein- und zweistellige Malnehmer',columnDiv:'Teiler bis 10, auch mit Rest',written:'Hunderter, Zehner, Einer einzeln',
    semiMultiply:'In Teilschritten malnehmen',semi:'Mit vorgeschlagenen Anteilen',semiFree:'Anteile selbst wählen',semiRest:'Anteile wählen, Rest angeben',
    quantities:'m, kg, l, €, Komma, ½ und ¼',time:'Uhrzeiten und Dauer',wordProblems:'Alle Arten durcheinander',smart:'Wählt Aufgaben nach dem Lernstand aus',mental:'Schlau rechnen, Rechenweg wählen',patterns:'Päckchen, Umkehraufgaben, ANNA-Zahlen',
    shapes:'Flächen, Körper, Würfelnetze',symmetry:'Spiegeln, Vergrößern, Muster',area:'Außen herum oder innen drin',cubes:'Baupläne, Einheitswürfel',scale:'Pläne lesen, Strecken umrechnen',
    data:'Säulen, Tabellen, Fahrpläne',chance:'Sicher, möglich, unmöglich',combi:'Wie viele Möglichkeiten?',storyDetect:'Nur den Rechenweg finden',storyPlus:'Zusammen, weg, Unterschied',storyTimes:'Gruppen, Verteilen, Rest',
    storyMoney:'Preise, Rückgeld, Sparen',storyTime:'Anfang, Ende, Dauer',storySize:'Meter, Kilogramm, Liter',storyGeo:'Zaun, Fliesen, Schatzkarte',storyData:'Diagramm, Fahrplan, Glück',storyMulti:'Mehrere Schritte, Fallen, rückwärts',riddles:'Gesuchte Zahl finden',
    precedence:'Gymnasium Klasse 5',brackets:'Gymnasium Klasse 5',bracketSet:'Gymnasium Klasse 5',roman:'Zahlenbereich unter „Üben“',squares:'Weiterführend',numberTheory:'Mit Primzahlen und Quersumme'};
  function sameModes(a,b){return a.length === b.length && a.every(function(mode){return b.indexOf(mode) !== -1;});}
  function planPresetModes(level){
    if (level === '4') return GRADE4_MODES.slice();
    if (level === '5') return ['precedence','brackets','bracketSet','written','semiFree','semiRest','remainder','roman'];
    return SESSION_MODES.slice();
  }
  function updatePlanSummary(){
    var selected = selectedLearningModes();
    planGroupViews.forEach(function(view){
      var on = view.inputs.filter(function(input){return input.checked;}).length;
      view.count.textContent = on + ' von ' + view.inputs.length;
      view.count.classList.toggle('none', !on);
      view.toggle.textContent = on === view.inputs.length ? 'Alle abwählen' : 'Alle wählen';
    });
    el('learningPlanSummary').textContent = selected.length + ' von ' + SESSION_MODES.length + ' Themen aktiv';
    ['4','5','All'].forEach(function(level){
      el('plan'+level+'Btn').setAttribute('aria-pressed', String(sameModes(selected, planPresetModes(level))));
    });
  }
  function renderLearningPlan(modes){
    var container = el('learningPlanChoices');container.innerHTML = '';el('learningPlanError').textContent = '';
    planInputs = [];planGroupViews = [];
    PLAN_GROUPS.forEach(function(group){
      var box = document.createElement('details'), summary = document.createElement('summary'), view = {inputs:[]};
      box.className = 'plan-group' + (group.extra ? ' plan-group-extra' : '');
      appendText(summary,'span','plan-group-title',group.title);
      view.count = appendText(summary,'span','plan-group-count','');
      box.appendChild(summary);
      view.toggle = appendText(box,'button','plan-group-toggle','');view.toggle.type = 'button';
      group.modes.forEach(function(mode){
        var label = document.createElement('label'), input = document.createElement('input'), text = document.createElement('span');
        input.type = 'checkbox';input.value = mode;input.checked = modes.indexOf(mode) !== -1;
        appendText(text,'strong','',MODE_LABELS[mode]);appendText(text,'small','',MODE_HINTS[mode]);
        label.appendChild(input);label.appendChild(text);box.appendChild(label);
        input.addEventListener('change',updatePlanSummary);
        view.inputs.push(input);planInputs.push(input);
      });
      view.toggle.addEventListener('click',function(){
        var all = view.inputs.every(function(input){return input.checked;});
        view.inputs.forEach(function(input){input.checked = !all;});
        updatePlanSummary();
      });
      planGroupViews.push(view);container.appendChild(box);
    });
    updatePlanSummary();
  }
  function selectedLearningModes(){
    var checked = planInputs.filter(function(input){return input.checked;}).map(function(input){return input.value;});
    return SESSION_MODES.filter(function(mode){return checked.indexOf(mode) !== -1;});
  }
  ['4','5','All'].forEach(function(level){
    el('plan'+level+'Btn').addEventListener('click',function(){
      renderLearningPlan(planPresetModes(level));
      el('romanMin').value = level === '5' ? 100 : 1;el('romanMax').value = level === '4' ? 1000 : 3999;
    });
  });

  function openAdmin(){
    populateRangeSelects();
    renderLearningPlan(state.config.allowedModes);
    el('adminActiveProfile').textContent = 'Einstellungen für: ' + (state.config.childName || 'dieses Profil');
    el('romanMin').value = state.config.romanMin;el('romanMax').value = state.config.romanMax;
    renderAdminProfiles();
    accentThemeSel.value = state.config.accentTheme || 'purple';
    rangeMinSel.value = state.config.min;
    rangeMaxSel.value = state.config.max;
    renderTableChoices(configuredTables());
    tasksPerDayInput.value = state.config.tasksPerDay;
    newFactsPerRoundInput.value = state.config.newFactsPerRound;
    autoUnlockTablesToggle.checked = state.config.autoUnlockTables;
    updateUnlockStatus();
    rewardEveryInput.value = state.config.rewardEvery;
    soundToggle.checked = state.config.sound !== false;
    answerModeSel.value = state.config.answerMode || 'choice';
    gapToggle.checked = !!state.config.gapTasks;
    divisionToggle.checked = !!state.config.divisionEnabled;
    newPinInput.value = '';
    el('pinChangeStatus').textContent = '';
    openedDraft = adminDraft();
    selectDashboardOperation('multiply');
    renderBackupReminder();
    showAdminTab('adminPanelLearning', false);
    adminOverlay.classList.add('active');updateViewport();
  }
  var openedDraft = '';
  function adminDraft(){
    return JSON.stringify([selectedLearningModes(),el('romanMin').value,el('romanMax').value,rangeMinSel.value,rangeMaxSel.value,
      selectedTablesFromControls(),tasksPerDayInput.value,newFactsPerRoundInput.value,autoUnlockTablesToggle.checked,
      rewardEveryInput.value,accentThemeSel.value,soundToggle.checked,answerModeSel.value,gapToggle.checked,divisionToggle.checked].map(String));
  }
  function adminChanged(){ return !!openedDraft && adminDraft() !== openedDraft; }
  function mayDiscardChanges(){ return !adminChanged() || confirm('Ungespeicherte Änderungen verwerfen?'); }
  function closeAdminModal(saved){
    if (saved !== true && !mayDiscardChanges()) return;
    openedDraft = '';
    adminOverlay.classList.remove('active');updateViewport();
  }
  adminOverlay.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){ e.preventDefault(); closeAdminModal(); }
  });

  var pendingPinAction = null;
  function openPinPrompt(action){
    pendingPinAction = typeof action === 'function' ? action : null;
    el('pinPurpose').textContent = pendingPinAction ? 'Bitte PIN eingeben, um das Kind zu wechseln.' : 'Bitte PIN eingeben, um Einstellungen zu ändern.';
    pinInput.value = '';
    pinError.textContent = '';
    pinOverlay.classList.add('active');updateViewport();
    // Keep focus inside the original tap gesture so mobile browsers open the
    // numeric keyboard immediately. The animation-frame retry covers slower
    // modal rendering without delaying the primary focus call.
    pinInput.focus();
    requestAnimationFrame(function(){ pinInput.focus(); });
  }
  function closePinPrompt(){
    pendingPinAction = null;
    pinOverlay.classList.remove('active');updateViewport();
  }
  function submitPin(){
    if (pinInput.value === (root.pin || "6969")){
      var action = pendingPinAction;
      closePinPrompt();
      if (action) action();else openAdmin();
    } else {
      pinError.textContent = 'Falscher PIN. Nochmal versuchen.';
      pinInput.value = '';
      pinInput.focus();
      pinModal.classList.remove('shake');
      void pinModal.offsetWidth;
      pinModal.classList.add('shake');
    }
  }

  gearBtn.addEventListener('click', openPinPrompt);
  pinClose.addEventListener('click', closePinPrompt);
  pinOverlay.addEventListener('click', function(e){
    if (e.target === pinOverlay) closePinPrompt();
  });
  pinSubmit.addEventListener('click', submitPin);
  pinInput.addEventListener('keydown', function(e){
    if (e.key === 'Enter') submitPin();
  });

  closeAdmin.addEventListener('click', closeAdminModal);
  adminOverlay.addEventListener('click', function(e){
    if (e.target === adminOverlay) closeAdminModal();
  });
  adminTabs.forEach(function(tab, index){
    tab.addEventListener('click', function(){
      showAdminTab(tab.getAttribute('aria-controls'), false);
    });
    tab.addEventListener('keydown', function(e){
      var nextIndex = index;
      if (e.key === 'ArrowRight') nextIndex = (index + 1) % adminTabs.length;
      else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + adminTabs.length) % adminTabs.length;
      else if (e.key === 'Home') nextIndex = 0;
      else if (e.key === 'End') nextIndex = adminTabs.length - 1;
      else return;
      e.preventDefault();
      showAdminTab(adminTabs[nextIndex].getAttribute('aria-controls'), true);
    });
  });
  rangeMinSel.addEventListener('change', function(){ renderTableChoices(selectedTablesFromControls()); });
  rangeMaxSel.addEventListener('change', function(){ renderTableChoices(selectedTablesFromControls()); });
  tableChoices.addEventListener('change', updateUnlockStatus);
  autoUnlockTablesToggle.addEventListener('change', updateUnlockStatus);
  operationSwitch.addEventListener('click', function(e){
    var button = e.target.closest && e.target.closest('button[data-operation]');
    if (button) selectDashboardOperation(button.dataset.operation);
  });
  progressGrid.addEventListener('click', function(e){
    var cell = e.target.closest && e.target.closest('.box-cell');
    if (cell && cell.dataset.key) renderFactDetail(cell.dataset.key);
  });

  saveAdminBtn.addEventListener('click', function(){
    var min = parseInt(rangeMinSel.value, 10);
    var max = parseInt(rangeMaxSel.value, 10);
    if (min > max){ var t = min; min = max; max = t; }
    var tasks = parseInt(tasksPerDayInput.value, 10);
    if (!tasks || tasks < 1) tasks = 5;
    if (tasks > 20) tasks = 20;
    var newFactsPerRound = parseInt(newFactsPerRoundInput.value, 10);
    if (!newFactsPerRound || newFactsPerRound < 1) newFactsPerRound = 2;
    if (newFactsPerRound > 10) newFactsPerRound = 10;
    var tables = selectedTablesFromControls().filter(function(v){ return v >= min && v <= max; });
    if (!tables.length) tables = [min];
    var rewardEvery = parseInt(rewardEveryInput.value, 10);
    if (!rewardEvery || rewardEvery < 1) rewardEvery = 10;
    if (rewardEvery > 100) rewardEvery = 100;
    var rewardIntervalChanged = rewardEvery !== state.config.rewardEvery;
    var roundBefore = roundSettings();
    var wasAutoUnlocking = state.config.autoUnlockTables;

    var allowed = selectedLearningModes();
    if (!allowed.length){el('learningPlanError').textContent = 'Bitte mindestens ein Thema auswählen.';return;}
    state.config.allowedModes = allowed;
    state.config.romanMin = Math.max(1,Math.min(3999,parseInt(el('romanMin').value,10)||1));
    state.config.romanMax = Math.max(state.config.romanMin,Math.min(3999,parseInt(el('romanMax').value,10)||3999));
    state.config.min = min;
    state.config.max = max;
    state.config.enabledTables = tables;
    state.config.tasksPerDay = tasks;
    state.config.newFactsPerRound = newFactsPerRound;
    state.config.newFactsPerDay = newFactsPerRound;
    state.config.autoUnlockTables = autoUnlockTablesToggle.checked;
    state.config.rewardEvery = rewardEvery;
    state.config.accentTheme = ACCENT_THEMES[accentThemeSel.value] ? accentThemeSel.value : 'purple';
    state.config.sound = soundToggle.checked;
    state.config.answerMode = answerModeSel.value;
    state.config.gapTasks = gapToggle.checked;
    state.config.divisionEnabled = divisionToggle.checked;
    state.curriculum.unlockedTables = state.curriculum.unlockedTables.filter(function(v){
      return tables.indexOf(v) !== -1;
    });
    if (state.config.autoUnlockTables && (!wasAutoUnlocking || !state.curriculum.unlockedTables.length)){
      state.curriculum.unlockedTables = [tables[0]];
    }
    if (rewardIntervalChanged){
      // Preserve unlocked games, but rebase the counter so toggling this
      // setting cannot grant duplicates or postpone the next interval.
      state.reward.totalEarned = Math.floor(totalCorrectAnswers() / rewardEvery);
    }

    ensureFactPool();
    if (roundSettings() !== roundBefore){
      var done = state.today.completed;
      state.today.newFactKeys = [];
      state.today.focusTable = null;
      state.today.mode = firstLearningMode();
      state.today.queue = buildQueue(tasks, null, state.today.mode);
      state.today.index = 0;
      state.today.correct = 0;
      state.today.completed = done;
      state.today.bonus = false;
      state.today.requeueCounts = {};
    }
    applyAccentTheme(state.config.accentTheme);
    saveState();

    closeAdminModal(true);
    renderHome();
    showNotice('Gespeichert');
  });

  function roundSettings(){
    var cfg = state.config;
    return JSON.stringify([cfg.allowedModes,cfg.min,cfg.max,cfg.enabledTables,cfg.tasksPerDay,cfg.newFactsPerRound,
      cfg.autoUnlockTables,cfg.gapTasks,cfg.divisionEnabled,cfg.romanMin,cfg.romanMax,cfg.answerMode]);
  }
  var noticeTimer = 0;
  function showNotice(text){
    var notice = el('savedNotice');
    notice.textContent = text;
    notice.classList.add('visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function(){ notice.classList.remove('visible'); notice.textContent = ''; }, 2500);
  }
  el('savePinBtn').addEventListener('click', function(){
    if (!/^\d{4}$/.test(newPinInput.value)){ el('pinChangeStatus').textContent = 'Die PIN braucht genau 4 Ziffern.'; return; }
    root.pin = newPinInput.value;
    saveState();
    newPinInput.value = '';
    el('pinChangeStatus').textContent = 'Neue PIN gespeichert.';
  });

  exportBtn.addEventListener('click', function(){
    root.lastBackupDate = todayStr();
    saveState();
    // After a load error, hand out the stored data rather than the empty stand-in.
    var content = loadFailed && unreadableData !== null ? unreadableData
      : JSON.stringify(Object.assign({ app:'mathTrainer' }, root), null, 2);
    var blob = new Blob([content], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '1x1-trainer-backup-' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    renderBackupReminder();
  });

  importBtn.addEventListener('click', function(){ importFile.click(); });
  importFile.addEventListener('change', function(){
    var file = importFile.files && importFile.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(){
      try{
        var parsed = JSON.parse(reader.result);
        // Backups of the sibling vocabulary trainer have the same outer shape.
        if (!parsed || (parsed.app && parsed.app !== 'mathTrainer') || !parsed.profiles || !parsed.activeProfileId || !parsed.profiles[parsed.activeProfileId] ||
            !Object.keys(parsed.profiles).every(function(id){ return parsed.profiles[id] && parsed.profiles[id].facts; })){
          alert('Diese Datei ist kein gültiges 1×1-Trainer-Backup.');
        } else if (confirm('Backup einspielen? Der aktuelle Stand auf diesem Gerät wird überschrieben.')){
          for (var id in parsed.profiles) normalizeProfile(parsed.profiles[id]);
          if (!parsed.pin) parsed.pin = "6969";
          if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed.lastBackupDate || '')) parsed.lastBackupDate = null;
          root = parsed;
          loadFailed = false; unreadableData = null;
          showStorageNotice('');
          state = root.profiles[root.activeProfileId];
          ensureFactPool();
          applyAccentTheme(state.config.accentTheme);
          saveState();
          renderHome();
          openAdmin();
          alert('Backup erfolgreich geladen!');
        }
      } catch(e){
        alert('Datei konnte nicht gelesen werden.');
      }
      importFile.value = '';
    };
    reader.readAsText(file);
  });

  resetProgressBtn.addEventListener('click', function(){
    if (!confirm('Wirklich den gesamten Lernfortschritt von ' + (state.config.childName || 'diesem Profil') + ' löschen? Das kann nicht rückgängig gemacht werden. Vorher lässt er sich unter „Exportieren“ sichern.')) return;
    var cfg = state.config;
    var fresh = defaultProfile();
    fresh.config = cfg;
    normalizeProfile(fresh);
    root.profiles[root.activeProfileId] = fresh;
    state = fresh;
    ensureFactPool();
    applyAccentTheme(state.config.accentTheme);
    saveState();
    renderProgressGridTable();
    renderHome();
  });

  function keepModalInputVisible(){
    var modal=document.querySelector('.modal-overlay.active'),active=document.activeElement;
    if(!modal||!active||!/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))return;
    var viewport=window.visualViewport;if(viewport&&viewport.scale&&viewport.scale!==1)return;
    var panel=modal.getBoundingClientRect(),field=active.getBoundingClientRect();
    if(!Number.isFinite(panel.bottom)||!Number.isFinite(field.bottom))return;
    if(field.bottom>panel.bottom-16)modal.scrollTop=(modal.scrollTop||0)+field.bottom-panel.bottom+16;
    else if(field.top<panel.top+16)modal.scrollTop=Math.max(0,(modal.scrollTop||0)+field.top-panel.top-16);
  }
  function keepLearningInputVisible(){
    var active=document.activeElement,viewport=window.visualViewport;
    if(!document.body.classList.contains('learning-input-viewport')||!active||
       !/^(INPUT|TEXTAREA)$/.test(active.tagName)||!viewport||viewport.scale&&viewport.scale!==1)return;
    var panel=screenQuestion.getBoundingClientRect(),field=active.getBoundingClientRect();
    if(!Number.isFinite(panel.bottom)||!Number.isFinite(field.bottom))return;
    var bottom=Math.min(panel.bottom,(viewport.offsetTop||0)+viewport.height)-12;
    var top=Math.max(panel.top,viewport.offsetTop||0)+12;
    if(field.bottom>bottom)screenQuestion.scrollTop=(screenQuestion.scrollTop||0)+field.bottom-bottom;
    else if(field.top<top)screenQuestion.scrollTop=Math.max(0,(screenQuestion.scrollTop||0)+field.top-top);
  }
  var lastViewport=null,viewportStyles=Object.create(null),viewportFrame=0,viewportResizeGames=false;
  function setViewportStyle(name,value){
    if(viewportStyles[name]===value)return;
    viewportStyles[name]=value;document.documentElement.style.setProperty(name,value);
  }
  function updateViewport(){
    var viewport=window.visualViewport;
    var active=document.activeElement,editing=active&&/^(INPUT|TEXTAREA)$/.test(active.tagName);
    var standalone=navigator.standalone===true||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
    var modal=document.querySelector('.modal-overlay.active');
    var screen=document.querySelector('.screen.active');
    // iOS can emit viewport events while typing without changing the layout.
    // Ignore those events; even rewriting the same scroll position can flicker.
    var size=[window.innerWidth,window.innerHeight,viewport&&Math.round(viewport.width),viewport&&Math.round(viewport.height),window.devicePixelRatio].join('|');
    var position=[viewport&&Math.round(viewport.offsetTop||0),viewport&&viewport.scale,window.scrollY||0,standalone].join('|');
    if(lastViewport&&lastViewport.size===size&&lastViewport.position===position&&lastViewport.active===active&&lastViewport.modal===modal&&lastViewport.screen===screen)return;
    viewportResizeGames=viewportResizeGames||!lastViewport||lastViewport.size!==size;
    lastViewport={size:size,position:position,active:active,modal:modal,screen:screen};
    var modalViewport=modal&&viewport&&viewport.height>0&&(!viewport.scale||viewport.scale===1);
    setViewportStyle('--modal-height',modalViewport?Math.round(viewport.height)+'px':standalone?'100vh':'100dvh');
    setViewportStyle('--modal-top',modalViewport?Math.round(viewport.offsetTop||0)+'px':'0px');
    var learningViewport=!!(viewport&&viewport.height>0&&editing&&!modal&&screen===screenQuestion&&(!viewport.scale||viewport.scale===1));
    if(document.body.classList.contains('learning-input-viewport')!==learningViewport)document.body.classList.toggle('learning-input-viewport',learningViewport);
    setViewportStyle('--app-top',learningViewport?Math.round(viewport.offsetTop||0)+'px':'0px');
    var height=learningViewport?viewport.height:0;
    // Installed iOS apps can report dvh/visualViewport without the safe areas
    // on launch. With no browser toolbar, vh is the full app window height.
    setViewportStyle('--app-height',height>0?Math.round(height)+'px':standalone?'100vh':'100dvh');
    if(viewportFrame)cancelAnimationFrame(viewportFrame);
    viewportFrame=requestAnimationFrame(function(){
      viewportFrame=0;keepModalInputVisible();keepLearningInputVisible();
      if(viewportResizeGames){viewportResizeGames=false;if(arcade)arcade.resize();}
    });
  }
  function settleViewport(){
    updateViewport();
    requestAnimationFrame(function(){updateViewport();requestAnimationFrame(updateViewport);});
    // Safari finishes toolbar and rotation animations after the first frames.
    setTimeout(updateViewport,300);setTimeout(updateViewport,800);
  }
  window.addEventListener('resize',updateViewport);
  window.addEventListener('load',settleViewport);
  window.addEventListener('pageshow',settleViewport);
  window.addEventListener('orientationchange',settleViewport);
  document.addEventListener('focusin',updateViewport);
  document.addEventListener('focusout',function(){requestAnimationFrame(updateViewport);});
  if(window.visualViewport){window.visualViewport.addEventListener('resize',updateViewport);window.visualViewport.addEventListener('scroll',function(){requestAnimationFrame(updateViewport);});}
  if(window.ResizeObserver)new window.ResizeObserver(arcade.resizeSnow).observe(el('snowWrap'));
  if(window.ResizeObserver)new window.ResizeObserver(arcade.resizeRunner).observe(el('runnerWrap'));
  if(window.ResizeObserver)arcade.extraKinds.forEach(function(kind){new window.ResizeObserver(arcade.resizeExtra).observe(el(kind+'Wrap'));});
  // ---------- init ----------
  ensureFactPool();
  applyAccentTheme(state.config.accentTheme);
  saveState();
  // Ask the browser not to clear the progress when space runs low.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){});
  if (loadFailed) showStorageNotice('Die gespeicherten Lernstände konnten nicht geladen werden. Sie wurden nicht überschrieben und es wird nichts gespeichert. Bitte die App neu laden oder im Elternbereich exportieren bzw. eine Sicherung einspielen.');
  renderHome();
  settleViewport();
  // Never overwrite what another tab saved: reload as soon as this one is used again.
  function reloadIfStale(){ if (staleData && !document.hidden) location.reload(); }
  window.addEventListener('storage', function(event){ if (event.key === ROOT_KEY && event.newValue !== null) staleData = true; });
  window.addEventListener('focus', reloadIfStale);
  document.addEventListener('visibilitychange', reloadIfStale);
  document.addEventListener('pointerdown', reloadIfStale, true);
  // An installed app resumed from the background may still show yesterday.
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden && screenHome.classList.contains('active') && state.today.date !== todayStr()) renderHome();
  });

  var demoMatch=location.search.match(/[?&]demo=(flappy|tower|gravity|brick|snake|snow|runner|doodle|tiles|maze|asteroid|golf|grab|pinball|merge|harbor|frog|chicken|kiosk)(?:&|$)/);
  if(demoMatch)arcade.startDemo(demoMatch[1]);

  if(!demoMatch&&!loadFailed&&!state.config.childName.trim())openPlayerEditor();

  if ('serviceWorker' in navigator && location.protocol !== 'file:'){
    navigator.serviceWorker.register('sw.js').catch(function(){ /* offline support only */ });
  }

})();
