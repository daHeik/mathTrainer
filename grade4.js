/* Stoff der Jahrgangsstufe 4 (LehrplanPLUS Bayern): Kopfrechnen, Muster, Geometrie, Daten, Zufall, Kombinatorik
   und Sachaufgaben je Themenbereich. Alle Texte, Zahlen und Bilder sind eigene, zufällig variierte Aufgaben. */
(function(root){
  'use strict';
  var C=root.TestCurriculum,T=C.tools,number=T.number,pick=T.pick,show=T.show,comma=T.comma,clock=T.clock;
  // Types are listed from easy to hard: the adaptive round introduces them in this order.
  var chapters={
    mental:{label:'Kopfrechnen plus und minus',types:['analogyAdd','analogySub','steps','nearHundred','closeSub','method']},
    patterns:{label:'Muster und Platzhalter',types:['packs','inverse','backwards','symbols','placeholder','anna','digitSum']},
    shapes:{label:'Formen und Körper',types:['quad','solid','guess','angles','lines','net','opposite']},
    symmetry:{label:'Symmetrie und Muster',types:['axes','mirror','mirrorPoint','ornament','enlarge']},
    area:{label:'Umfang und Flächeninhalt',types:['areaGrid','perimeterGrid','perimeterRect','both','missingSide','square']},
    cubes:{label:'Würfelgebäude und Rauminhalt',types:['plan','build','box','view','complete']},
    scale:{label:'Maßstab und Pläne',types:['route','planToReal','realToPlan','ratio']},
    data:{label:'Tabellen, Diagramme, Fahrpläne',types:['bar','barCompare','statement','table','timetable','barTotal']},
    chance:{label:'Zufall und Wahrscheinlichkeit',types:['words','dice','likelier','wheel','fill']},
    combi:{label:'Kombinieren',types:['tree','outfits','three','order','handshake','digits']},
    quantities:{label:'Größen umwandeln',types:['reference','order','gap']},
    stories:{label:'Sachaufgaben',types:['multiply','divide','rest','roundUp','twoStep','question','money']},
    storyDetect:{label:'Rechenweg-Detektiv',types:['plusMinus','timesDivide','allFour','twoSteps','findQuestion']},
    storyPlus:{label:'Sachaufgaben: plus und minus',types:['join','takeAway','compare','start','trap']},
    storyTimes:{label:'Sachaufgaben: mal und geteilt',types:['groups','pack','share','timesAs','timesTrap','restOver','restUp']},
    storyMoney:{label:'Sachaufgaben: Geld',types:['total','change','saving','unitPrice','enough']},
    storyTime:{label:'Sachaufgaben: Zeit',types:['arrive','leave','duration','laps']},
    storySize:{label:'Sachaufgaben: Längen, Gewichte, Liter',types:['cut','weigh','pour','trip']},
    storyGeo:{label:'Sachaufgaben: Geometrie',types:['fence','tiles','map','crate','fenceRolls']},
    storyData:{label:'Sachaufgaben: Daten und Zufall',types:['chart','combine','bus','luck']},
    storyMulti:{label:'Knifflige Sachaufgaben',types:['mulAdd','mulSub','subDiv','extraInfo','missingInfo','queue','backwards']}
  };

  function ex(prompt,fields,explanation,visual,extra){
    var e={prompt:prompt,fields:fields,explanation:explanation,visual:visual||null,placeTable:false};
    if(extra)Object.keys(extra).forEach(function(k){e[k]=extra[k];});
    return e;
  }
  function num(label,value){return {label:label,value:String(value)};}
  function euro(label,cents){return {label:label,value:comma(cents),format:'decimal'};}
  function tap(label,value,options){return {label:label,value:String(value),options:options.map(String),chips:true};}
  function unique(list){return list.filter(function(v,i){return list.indexOf(v)===i;});}
  function shuffled(list){var a=list.slice();for(var i=a.length-1;i>0;i--){var j=number(0,i),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function duration(minutes){var h=Math.floor(minutes/60),m=minutes%60;return h?h+' h'+(m?' '+m+' min':''):m+' min';}
  function distance(m){var km=Math.floor(m/1000),rest=m%1000;return (km?km+' km':'')+(km&&rest?' ':'')+(rest||!km?rest+' m':'');}
  function moment(minutes){return [num('Stunde',Math.floor(minutes/60)%24),num('Minute',minutes%60)];}

  // ---------------------------------------------------------------- Sachaufgaben
  var SIGN={add:' + ',sub:' − ',mul:' · ',div:' : '};
  // What each operation tells. Children choose by the kind of story, never by a signal word.
  var MEANING={
    add:'Plus heißt: Mengen kommen zusammen.',
    sub:'Minus heißt: Etwas geht weg, oder du suchst den Unterschied.',
    mul:'Mal heißt: Es gibt mehrere gleich große Gruppen.',
    div:'Geteilt heißt: Du verteilst gerecht oder packst gleich große Päckchen.'};
  var NAMES=['Mia','Ben','Lina','Emil','Zoe','Paul','Ida','Noah','Frida','Anton','Ella','Max'];
  function twoNames(){var n=pick(NAMES),m;do{m=pick(NAMES);}while(m===n);return [n,m];}
  function term(op,x,y,unit){
    var big=Math.max(x,y),small=Math.min(x,y),pair=op==='sub'||op==='div'?[big,small]:[x,y];
    return show(pair[0])+SIGN[op]+show(pair[1])+(unit||'');
  }
  function fourWays(op,x,y){return [op].concat(['add','sub','mul','div'].filter(function(o){return o!==op;})).map(function(o){return {op:o,text:term(o,x,y)};});}
  // Pictures for the story: a whole made of parts, two bars to compare, or equal groups.
  function parts(op,list,total){return {kind:'bars',rows:[{label:'',parts:list.map(function(p){return {text:String(p[0]),size:p[1],tone:p[2]||op};})}],total:String(total)};}
  function compareBars(a,an,b,bn,diff,sizeA,sizeB){
    var small=Math.min(sizeA,sizeB),gap=Math.abs(sizeA-sizeB);
    function row(name,text,size){return {label:name,parts:size===small?[{text:text,size:small,tone:'plain'},{text:diff,size:gap,tone:'gap'}]:[{text:text,size:size,tone:'plain'}]};}
    return {kind:'bars',rows:[row(an,a,sizeA),row(bn,b,sizeB)],total:''};
  }
  function groupBars(op,count,each,total){
    var shown=Math.min(count==='?'?5:count,8),list=[];
    for(var i=0;i<shown;i++)list.push([i===shown-1&&(count==='?'||count>8)?'…':each,1]);
    return {kind:'bars',rows:[{label:'',parts:list.map(function(p){return {text:String(p[0]),size:1,tone:op};})}],total:String(total),note:(count==='?'?'Wie viele':count)+' gleich große Teile'};
  }
  // A story with a chosen way first and a calculation second.
  function story(o){
    var fields=o.fields||[num(o.unit,o.value)],options=o.options||fourWays(o.op,o.x,o.y);
    return ex(o.text,fields,o.solution+' '+o.clue,o.visual,{story:{op:options[0].op,options:shuffled(options),answer:options[0].text,clue:o.clue,bar:o.bar||null}});
  }
  function calc(op,x,y,value,unit){return term(op,x,y)+' = '+show(value)+(unit?' '+unit:'')+'.';}

  var JOIN=[
    ['👻 Im Geisterschloss spuken {a} Gespenster. Zur Mitternachtsparty kommen {b} aus dem Nachbarschloss dazu. Wie viele Gespenster spuken jetzt?','Gespenster'],
    ['🐹 Hamster Bruno stopft {a} Körner in die linke Backe und {b} in die rechte. Wie viele Körner schleppt er?','Körner'],
    ['🐉 Drache Fauchi röstet {a} Marshmallows, seine Oma röstet {b}. Wie viele Marshmallows liegen auf dem Teller?','Marshmallows'],
    ['🦄 Auf der Glitzerwiese grasen {a} Einhörner mit rosa Mähne und {b} mit blauer Mähne. Wie viele Einhörner sind es?','Einhörner'],
    ['🧦 Das Sockenmonster hat schon {a} linke und {b} rechte Socken geklaut. Wie viele Socken hat es?','Socken']];
  var AWAY=[
    ['🦝 Ein Waschbär findet {a} Kekse. {b} futtert er sofort auf. Wie viele Kekse bleiben für später?','Kekse'],
    ['🎈 Auf dem Schulfest schweben {a} Luftballons. Ein frecher Igel bringt {b} zum Platzen. Wie viele Ballons sind noch heil?','Ballons'],
    ['🐧 Auf der Eisscholle drängeln {a} Pinguine. {b} rutschen mit dem Bauch ins Wasser. Wie viele stehen noch oben?','Pinguine'],
    ['🧟 In der Geisterbahn warten {a} Besucher. {b} rennen kreischend wieder hinaus. Wie viele bleiben?','Besucher']];
  var COMPARE=[
    ['🐸 Frosch Quaki hüpft {a} cm weit, Frosch Platsch {b} cm. Wie viele Zentimeter hüpft Quaki weiter?','cm','Quaki','Platsch'],
    ['🍦 Eisbär Olaf verkauft {a} Kugeln Eis, Pinguin Pit {b} Kugeln. Wie groß ist der Unterschied?','Kugeln','Olaf','Pit'],
    ['🚀 Rakete Rosi fliegt {a} km hoch, Rakete Rudi {b} km. Wie viele Kilometer fehlen Rudi bis zu Rosis Höhe?','km','Rosi','Rudi']];
  function fillIn(text,values){return text.replace(/\{(\w+)\}/g,function(all,k){return typeof values[k]==='number'?show(values[k]):values[k];});}
  function storyPlus(type){
    var a=number(230,4800),b=number(120,a-60),t,names=twoNames();
    if(type==='join'){t=pick(JOIN);return story({text:fillIn(t[0],{a:a,b:b}),op:'add',x:a,y:b,unit:t[1],value:a+b,solution:calc('add',a,b,a+b,t[1]),
      clue:'Zwei Mengen kommen zusammen. Du suchst das Ganze.',bar:parts('add',[[show(a),a],[show(b),b,'plain']],'?')});}
    if(type==='takeAway'){t=pick(AWAY);return story({text:fillIn(t[0],{a:a,b:b}),op:'sub',x:a,y:b,unit:t[1],value:a-b,solution:calc('sub',a,b,a-b,t[1]),
      clue:'Vom Ganzen geht ein Teil weg. Du suchst den Rest.',bar:parts('sub',[[show(b),b,'gap'],['?',a-b]],show(a))});}
    if(type==='compare'){t=pick(COMPARE);return story({text:fillIn(t[0],{a:a,b:b}),op:'sub',x:a,y:b,unit:t[1],value:a-b,solution:calc('sub',a,b,a-b,t[1]),
      clue:'Du vergleichst zwei Mengen. Den Unterschied findest du mit Minus.',bar:compareBars(show(a),t[2],show(b),t[3],'?',a,b)});}
    if(type==='start'){
      t=pick([['🎁 {n} verschenkt {b} Murmeln. Danach sind noch {a} übrig. Wie viele Murmeln waren es am Anfang?','Murmeln'],
        ['🏴‍☠️ Pirat Plankenbein verliert {b} Goldstücke im Sturm. Jetzt liegen noch {a} in der Truhe. Wie viele waren es vor dem Sturm?','Goldstücke'],
        ['🐿️ Eichhörnchen Flitzi frisst {b} Nüsse. {a} Nüsse bleiben im Versteck. Wie viele hatte Flitzi gesammelt?','Nüsse']]);
      return story({text:fillIn(t[0],{n:names[0],a:a,b:b}),op:'add',x:a,y:b,unit:t[1],value:a+b,solution:calc('add',a,b,a+b,t[1]),
        clue:'Gesucht ist der Anfang. Leg in Gedanken alles wieder zurück: Rest und Weggenommenes zusammen.',bar:parts('add',[[show(a)+' übrig',a],[show(b)+' weg',b,'gap']],'? am Anfang')});
    }
    // The signal word points the wrong way on purpose.
    var more=Math.random()<.5,thing=pick(['Sticker','Muscheln','Monsterkarten','Glitzersteine']);
    return story({text:'🕵️ '+names[0]+' hat '+show(a)+' '+thing+'. Das sind '+show(b)+(more?' mehr als ':' weniger als ')+'bei '+names[1]+'. Wie viele '+thing+' hat '+names[1]+'?',
      op:more?'sub':'add',x:a,y:b,unit:thing,value:more?a-b:a+b,solution:calc(more?'sub':'add',a,b,more?a-b:a+b,thing),
      clue:'Achtung, Falle! Frag dich: Wer hat mehr? '+(more?names[0]+' hat mehr, also hat '+names[1]+' weniger: minus.':names[0]+' hat weniger, also hat '+names[1]+' mehr: plus.'),
      bar:compareBars(show(a),names[0],'?',names[1],show(b),a,more?a-b:a+b)});
  }

  var GROUPS=[
    ['🐙 {a} Kraken stricken Pullover. Jeder Krake verbraucht {b} Wollknäuel. Wie viele Wollknäuel sind das?','Wollknäuel'],
    ['🦖 Im Dino-Kino gibt es {a} Reihen mit je {b} Plätzen. Wie viele Dinos finden Platz?','Plätze'],
    ['🧙 Hexe Wackelzahn kocht {a} Kessel Suppe. In jeden Kessel wirft sie {b} Gummiwürmer. Wie viele Gummiwürmer braucht sie?','Gummiwürmer'],
    ['🤖 {a} Roboter putzen die Schule. Jeder verliert dabei {b} Schrauben. Wie viele Schrauben liegen herum?','Schrauben']];
  var PACK=[
    ['🥕 Hase Hoppel hat {t} Karotten. Immer {d} kommen in ein Bündel. Wie viele Bündel werden es?','Bündel'],
    ['🧁 Bäckerin Krümel packt {t} Muffins in Schachteln. In jede passen {d}. Wie viele Schachteln werden voll?','Schachteln'],
    ['🧜 Eine Meerjungfrau fädelt {t} Perlen auf. Für jede Kette braucht sie {d} Perlen. Wie viele Ketten werden fertig?','Ketten']];
  var SHARE=[
    ['🏴‍☠️ {d} Piraten teilen {t} Goldstücke gerecht. Wie viele bekommt jeder?','Goldstücke je Pirat'],
    ['🐵 {d} Affen teilen sich {t} Bananen gerecht, ohne zu streiten. Wie viele bekommt jeder Affe?','Bananen je Affe'],
    ['🚌 {t} Koffer werden gleichmäßig auf {d} Busse verteilt. Wie viele Koffer kommen in jeden Bus?','Koffer je Bus']];
  function storyTimes(type){
    var d=number(3,9),q=number(12,96),r=number(1,d-1),total=d*q,t,names=twoNames();
    if(type==='groups'){t=pick(GROUPS);return story({text:fillIn(t[0],{a:d,b:q}),op:'mul',x:d,y:q,unit:t[1],value:total,solution:calc('mul',d,q,total,t[1]),
      clue:'Es gibt '+d+' gleich große Gruppen mit je '+q+'. Du suchst alles zusammen.',bar:groupBars('mul',d,q,'?')});}
    if(type==='pack'){t=pick(PACK);return story({text:fillIn(t[0],{t:total,d:d}),op:'div',x:total,y:d,unit:t[1],value:q,solution:calc('div',total,d,q,t[1]),
      clue:'Die ganze Menge ist schon bekannt. Du packst immer '+d+' zusammen und zählst die Päckchen.',bar:groupBars('div','?',d,show(total))});}
    if(type==='share'){t=pick(SHARE);return story({text:fillIn(t[0],{t:total,d:d}),op:'div',x:total,y:d,unit:t[1],value:q,solution:calc('div',total,d,q),
      clue:'Das Ganze wird in '+d+' gleich große Teile verteilt. Du suchst einen Teil.',bar:groupBars('div',d,'?',show(total))});}
    if(type==='timesAs'){
      t=pick([['🦒 Giraffe Gerda frisst {d}-mal so viele Blätter wie Ziege Zilli. Zilli frisst {q} Blätter. Wie viele frisst Gerda?','Blätter'],
        ['🎮 {n} hat {q} Punkte. {m} hat {d}-mal so viele. Wie viele Punkte hat {m}?','Punkte']]);
      return story({text:fillIn(t[0],{d:d,q:q,n:names[0],m:names[1]}),op:'mul',x:d,y:q,unit:t[1],value:total,solution:calc('mul',d,q,total,t[1]),
        clue:'„'+d+'-mal so viele“ heißt: die Menge '+d+'-mal nebeneinander.',bar:groupBars('mul',d,q,'?')});
    }
    if(type==='timesTrap'){
      t=pick([['🕵️ Elefant Elmo wiegt heute {t} kg. Das ist {d}-mal so viel wie seine kleine Schwester. Wie viel wiegt die Schwester?','kg'],
        ['🕵️ {n} sammelt {t} Kastanien. Das sind {d}-mal so viele wie bei {m}. Wie viele Kastanien hat {m}?','Kastanien']]);
      return story({text:fillIn(t[0],{t:total,d:d,n:names[0],m:names[1]}),op:'div',x:total,y:d,unit:t[1],value:q,solution:calc('div',total,d,q,t[1]),
        clue:'Achtung, Falle! Die große Menge kennst du schon. Gesucht ist die kleine: also geteilt.',bar:groupBars('div',d,'?',show(total))});
    }
    var n=total+r;
    if(type==='restOver'){
      t=pick(['🍬 {t} Bonbons werden gerecht auf {d} Trolle verteilt. Wie viele bekommt jeder Troll, und wie viele bleiben übrig?','🥚 Huhn Henriette packt {t} Eier in Schachteln zu je {d}. Wie viele Schachteln werden voll, und wie viele Eier bleiben übrig?']);
      return story({text:fillIn(t,{t:n,d:d}),op:'div',x:n,y:d,fields:[num(t.charAt(0)==='\ud83c'?'Bonbons je Troll':'Volle Schachteln',q),num('Übrig',r)],
        solution:show(n)+' : '+d+' = '+q+' R '+r+'.',clue:'Es wird gleichmäßig aufgeteilt. Der Rest bleibt übrig und ist kleiner als '+d+'.',bar:groupBars('div',d,'?',show(n))});
    }
    t=pick([['🎢 {t} Monster wollen Achterbahn fahren. In einen Wagen passen {d}. Wie viele Wagen brauchen sie mindestens?','Wagen'],
      ['⛵ {t} Enten machen einen Ausflug. In jedes Boot passen {d} Enten. Wie viele Boote brauchen sie mindestens?','Boote']]);
    return story({text:fillIn(t[0],{t:n,d:d}),op:'div',x:n,y:d,unit:t[1],value:q+1,solution:show(n)+' : '+d+' = '+q+' R '+r+', also '+(q+1)+' '+t[1]+'.',
      clue:'Niemand darf stehen bleiben. Für den Rest brauchst du noch eins mehr.',bar:groupBars('div','?',d,show(n))});
  }

  function storyMoney(type){
    var n=number(3,8),price=number(5,39)*10+pick([0,5,9]);
    if(price+n*100===n*price)price+=10; // 3 · 1,50 € would equal 3 + 1,50 €
    var total=n*price,name=pick(NAMES);
    if(type==='total'){
      var thing=pick([['🍕 Für die Klassenparty kauft {n} Mini-Pizzen. Eine kostet {p} €.','kosten alle zusammen'],['🎃 Vampir Viktor kauft {n} Tuben Zahnpasta. Eine Tube kostet {p} €.','bezahlt er'],['🐶 Hund Wuschel bekommt {n} Quietsche-Enten. Eine kostet {p} €.','kosten sie zusammen']]);
      var text=fillIn(thing[0].replace('kauft {n}','kauft '+(thing[0].indexOf('Klassenparty')>0?name+' ':'')+'{n}'),{n:n,p:comma(price)});
      return story({text:text+' Wie viel '+thing[1]+'?',fields:[euro('Preis in €',total)],options:[{op:'mul',text:n+' · '+comma(price)+' €'},{op:'add',text:comma(price)+' € + '+n},{op:'div',text:comma(price)+' € : '+n}],
        solution:n+' · '+comma(price)+' € = '+comma(total)+' €.',clue:'Jedes Stück kostet gleich viel: gleich große Gruppen, also mal. Rechne in Cent, dann stört das Komma nicht.',bar:groupBars('mul',n,comma(price)+' €','?')});
    }
    if(type==='change'){
      var bill=pick([1000,2000,5000]),cost=number(Math.floor(bill/20)+5,bill/10-1)*10+pick([0,5]);
      return story({text:pick(['🍦 '+name+' kauft einen Riesen-Eisbecher für ','🧸 '+name+' kauft einen singenden Teddy für ','📚 '+name+' kauft ein Witzebuch für '])+comma(cost)+' € und bezahlt mit einem '+bill/100+'-€-Schein. Wie viel Geld gibt es zurück?',
        fields:[euro('Rückgeld in €',bill-cost)],options:[{op:'sub',text:bill/100+' € − '+comma(cost)+' €'},{op:'add',text:bill/100+' € + '+comma(cost)+' €'},{op:'mul',text:'2 · '+comma(cost)+' €'}],
        solution:bill/100+' € − '+comma(cost)+' € = '+comma(bill-cost)+' €.',clue:'Vom Schein geht der Preis weg. Ergänze bis zum nächsten ganzen Euro, dann weiter.',bar:parts('sub',[[comma(cost)+' €',cost,'gap'],['?',bill-cost]],bill/100+' €')});
    }
    if(type==='saving'){
      var weekly=number(3,9),weeks=number(6,15);
      return story({text:'🛹 '+name+' spart jede Woche '+weekly+' € für '+pick(['ein Skateboard','einen Roller mit Raketenklingel','ein Trampolin'])+'. Das kostet '+weekly*weeks+' €. Nach wie vielen Wochen reicht das Geld?',
        op:'div',x:weekly*weeks,y:weekly,unit:'Wochen',value:weeks,solution:calc('div',weekly*weeks,weekly,weeks,'Wochen'),clue:'Wie oft passen '+weekly+' € in den Preis? Das ist Aufteilen.',bar:groupBars('div','?',weekly+' €',weekly*weeks+' €')});
    }
    if(type==='unitPrice'){
      var few=number(2,5),many=few+number(1,4),one=number(4,30)*10,what=pick([['🥨','Brezen'],['🦆','Badeenten'],['🖍️','Glitzerstifte'],['🍩','Donuts']]);
      return story({text:what[0]+' '+few+' '+what[1]+' kosten '+comma(few*one)+' €. Wie viel kosten '+many+' '+what[1]+'?',fields:[euro('Preis für 1 in €',one),euro('Preis für '+many+' in €',many*one)],
        options:[{op:'div,mul',text:'erst : '+few+', dann · '+many},{op:'mul,div',text:'erst · '+few+', dann : '+many},{op:'add',text:comma(few*one)+' € + '+(many-few)+' €'}],
        solution:'1 kostet '+comma(one)+' €, '+many+' kosten '+comma(many*one)+' €.',clue:'Geh über die Eins: erst der Preis für ein Stück, dann für alle.',bar:groupBars('div',few,'?',comma(few*one)+' €')});
    }
    var items=[number(200,900),number(200,900),number(200,900)],sum=items[0]+items[1]+items[2],ok=Math.random()<.5,has=ok?Math.ceil((sum+40)/100):Math.floor((sum-40)/100);
    return story({text:'🛒 '+name+' hat '+has+' € und möchte einen Gruselkürbis ('+comma(items[0])+' €), eine Wackelpudding-Maschine ('+comma(items[1])+' €) und Glibberschleim ('+comma(items[2])+' €) kaufen. Reicht das Geld?',
      fields:[euro('Alles zusammen in €',sum),tap('Reicht das Geld?',ok?'Ja':'Nein',['Ja','Nein'])],options:[{op:'add',text:'alle Preise zusammenzählen'},{op:'sub',text:'die Preise voneinander abziehen'},{op:'mul',text:'den ersten Preis · 3'}],
      solution:'Zusammen sind es '+comma(sum)+' €.',clue:'Die Preise kommen zusammen. Danach vergleichst du mit '+has+' €.',bar:parts('add',items.map(function(i,k){return [comma(i)+' €',i,k%2?'plain':'add'];}),'?')});
  }

  function storyTime(type){
    var start=number(8,17)*60+number(0,11)*5,len=number(5,32)*5,end=start+len,name=pick(NAMES);
    var forward={op:'add',text:'Uhrzeit + Dauer (vorwärts)'},back={op:'sub',text:'Uhrzeit − Dauer (rückwärts)'},between={op:'sub',text:'von der ersten bis zur zweiten Uhrzeit zählen'};
    var line={kind:'timeline',from:clock(start)+' Uhr',to:clock(end)+' Uhr',length:duration(len)};
    function hide(k){var l={};Object.keys(line).forEach(function(x){l[x]=line[x];});l[k]='?';return l;}
    if(type==='arrive')return story({text:pick(['🐌 Schnecke Flitza startet um {s} Uhr zum Salatbeet. Sie braucht {l}. Wann kommt sie an?','🎬 Der Film „Das Monster unterm Sofa“ beginnt um {s} Uhr und dauert {l}. Wann ist er zu Ende?']).replace('{s}',clock(start)).replace('{l}',duration(len)),
      fields:moment(end),options:[forward,back,{op:'sub',text:between.text}],solution:'Um '+clock(end)+' Uhr.',clue:'Start und Dauer sind bekannt. Die Zeit läuft vorwärts. Geh erst zur nächsten vollen Stunde.',bar:hide('to')});
    if(type==='leave')return story({text:pick(['🎂 Die Geburtstagstorte muss um {e} Uhr fertig sein. Sie braucht {l}. Wann muss sie spätestens in den Ofen?','🚲 {n} will um {e} Uhr am Schwimmbad sein. Der Weg dauert {l}. Wann muss es spätestens losgehen?']).replace('{e}',clock(end)).replace('{l}',duration(len)).replace('{n}',name),
      fields:moment(start),options:[back,forward,{op:'sub',text:between.text}],solution:'Um '+clock(start)+' Uhr.',clue:'Das Ende ist bekannt. Du musst auf der Uhr zurückgehen.',bar:hide('from')});
    if(type==='duration')return story({text:pick(['😴 Faultier Fred schläft von {s} Uhr bis {e} Uhr. Wie lange schläft er?','🎢 Der Besuch im Freizeitpark dauert von {s} Uhr bis {e} Uhr. Wie lange ist das?']).replace('{s}',clock(start)).replace('{e}',clock(end)),
      fields:[num('Stunden',Math.floor(len/60)),num('Minuten',len%60)],options:[between,{op:'add',text:'beide Uhrzeiten zusammenzählen'},{op:'mul',text:'Stunden · Minuten'}],
      solution:'Es sind '+duration(len)+'.',clue:'Anfang und Ende sind bekannt. Gesucht ist die Zeit dazwischen.',bar:hide('length')});
    var rounds=number(4,9),each=number(6,18),all=rounds*each;
    return story({text:pick(['🏃 {n} läuft {r} Runden um den Sportplatz. Jede Runde dauert {m} Minuten.','🎠 {n} fährt {r}-mal Karussell. Jede Fahrt dauert {m} Minuten.']).replace('{n}',name).replace('{r}',rounds).replace('{m}',each)+' Wie viele Stunden und Minuten sind das?',
      fields:[num('Stunden',Math.floor(all/60)),num('Minuten',all%60)],options:fourWays('mul',rounds,each),solution:rounds+' · '+each+' min = '+all+' min = '+duration(all)+'.',
      clue:'Jede Runde dauert gleich lang: also mal. 60 Minuten sind 1 Stunde.',bar:groupBars('mul',rounds,each+' min','?')});
  }

  function storySize(type){
    var name=pick(NAMES);
    if(type==='cut'){
      var pieceLength=pick([10,20,25,30,50]),count=number(4,12),rest=number(0,pieceLength-1),cm=pieceLength*count+rest,m=Math.floor(cm/100);
      if(!m){count+=Math.ceil(100/pieceLength);cm=pieceLength*count+rest;m=Math.floor(cm/100);}
      return story({text:'🍝 Koch Nudelini hat eine Riesennudel von '+m+' m '+cm%100+' cm. Er schneidet Stücke von je '+pieceLength+' cm ab. Wie viele ganze Stücke werden es, und wie viel Zentimeter bleiben übrig?',
        fields:[num('Ganze Stücke',count),num('Rest in cm',rest)],options:[{op:'div',text:cm+' cm : '+pieceLength+' cm'},{op:'mul',text:cm+' cm · '+pieceLength},{op:'sub',text:cm+' cm − '+pieceLength+' cm'},{op:'div',text:m+' m : '+pieceLength+' cm'}],
        solution:cm+' : '+pieceLength+' = '+count+(rest?' R '+rest:'')+'.',clue:'Erst alles in dieselbe Einheit, hier cm. Dann: Wie oft passt ein Stück hinein?',bar:groupBars('div','?',pieceLength+' cm',cm+' cm')});
    }
    if(type==='weigh'){
      var cats=number(3,8),each=number(3,9)*50,bowl=number(2,9)*100,all=cats*each+bowl;
      return story({text:'🐱 '+cats+' Kätzchen sitzen zusammen in einem Korb auf der Waage. Jedes wiegt '+each+' g, der leere Korb wiegt '+bowl+' g. Was zeigt die Waage an?',
        fields:[num('kg',Math.floor(all/1000)),num('g',all%1000)],options:[{op:'mul,add',text:'erst '+cats+' · '+each+' g, dann + '+bowl+' g'},{op:'mul,sub',text:'erst '+cats+' · '+each+' g, dann − '+bowl+' g'},{op:'add',text:each+' g + '+bowl+' g'}],
        solution:show(all)+' g = '+Math.floor(all/1000)+' kg '+all%1000+' g.',clue:'Alle Kätzchen wiegen gleich viel (mal). Der Korb kommt dazu (plus). 1000 g = 1 kg.',bar:parts('mul',Array.apply(null,Array(Math.min(cats,6))).map(function(){return [each,each];}).concat([['Korb '+bowl,bowl,'add']]),'?')});
    }
    if(type==='pour'){
      var glass=pick([200,250,500]),litres=pick(glass===200?[1,2,3,4]:[1,2,3,4,5]),drinks=litres*1000/glass;
      return story({text:'🧃 '+name+' mixt '+litres+' l Monster-Limonade. In jedes Glas passen '+glass+' ml. Wie viele Gläser werden voll?',unit:'Gläser',value:drinks,
        options:[{op:'div',text:show(litres*1000)+' ml : '+glass+' ml'},{op:'mul',text:litres+' · '+glass+' ml'},{op:'sub',text:show(litres*1000)+' ml − '+glass+' ml'}],
        solution:show(litres*1000)+' ml : '+glass+' ml = '+drinks+'.',clue:'1 l = 1000 ml. Dann: Wie oft passt ein Glas in die ganze Limonade?',bar:groupBars('div','?',glass+' ml',litres+' l')});
    }
    var total=number(60,140)*100,first=number(15,50)*100,second=number(5,12)*100,left=total-first-second;
    return story({text:'🥾 Die Wanderung zur Burg Wackelstein ist '+distance(total)+' lang. Bis zur ersten Pause schafft die Klasse '+distance(first)+', danach noch '+distance(second)+'. Wie weit ist es noch?',
      fields:[num('km',Math.floor(left/1000)),num('m',left%1000)],options:[{op:'sub,sub',text:'vom ganzen Weg beide Strecken abziehen'},{op:'add',text:'alle drei Strecken zusammenzählen'},{op:'sub',text:'nur die erste Strecke abziehen'}],
      solution:show(total)+' m − '+show(first)+' m − '+show(second)+' m = '+show(left)+' m.',clue:'Der ganze Weg ist bekannt, zwei Teile sind schon geschafft. Gesucht ist der Rest.',bar:parts('sub',[[show(first)+' m',first,'gap'],[show(second)+' m',second,'gap'],['?',left]],show(total)+' m')});
  }

  function storyGeo(type){
    var w=number(4,15),h=number(3,w-1),around=2*(w+h),name=pick(NAMES);
    var aroundWay={op:'add,mul',text:'alle vier Seiten zusammenzählen (Rand)'},insideWay={op:'mul',text:w+' · '+h+' (Fläche innen)'},half={op:'add',text:w+' + '+h};
    if(type==='fence')return story({text:pick(['🐑 Die Schafwiese ist {w} m lang und {h} m breit. Bauer Zottel zäunt sie ringsum ein. Wie viele Meter Zaun braucht er?','🖼️ {n} klebt eine Glitzerborte rund um ein Plakat. Es ist {w} dm lang und {h} dm breit. Wie viele dm Borte sind nötig?']).replace('{w}',w).replace('{h}',h).replace('{n}',name),
      unit:'Gesamte Länge',value:around,options:[aroundWay,insideWay,half],solution:w+' + '+h+' + '+w+' + '+h+' = '+around+'.',clue:'Ein Zaun läuft außen herum. Das ist der Umfang.',bar:{kind:'rect',w:w,h:h,mode:'around'}});
    if(type==='tiles')return story({text:pick(['🐸 Froschkönig Quak fliest sein Bad: {w} Fliesen in jeder Reihe, {h} Reihen. Wie viele Fliesen braucht er?','🍫 Eine Riesen-Schokolade hat {h} Reihen mit je {w} Stückchen. Wie viele Stückchen sind es?']).replace('{w}',w).replace('{h}',h),
      unit:'Stück',value:w*h,options:[insideWay,aroundWay,half],solution:w+' · '+h+' = '+w*h+'.',clue:'Die ganze Fläche innen wird ausgelegt: gleich lange Reihen, also mal.',bar:{kind:'rect',w:w,h:h,mode:'inside'}});
    if(type==='map'){
      var one=pick([100,200,250,500]),cm=number(3,9),real=one*cm;
      return story({text:'🗺️ Auf der Schatzkarte ist 1 cm in Wirklichkeit '+one+' m lang. Vom Totenkopf bis zum Schatz sind es auf der Karte '+cm+' cm. Wie weit müssen die Piraten wirklich laufen?',
        fields:[num('km',Math.floor(real/1000)),num('m',real%1000)],options:[{op:'mul',text:cm+' · '+one+' m'},{op:'div',text:one+' m : '+cm},{op:'add',text:one+' m + '+cm+' m'}],solution:cm+' · '+one+' m = '+show(real)+' m.',
        clue:'Jeder Zentimeter steht für '+one+' m: lauter gleich große Stücke, also mal.',bar:groupBars('mul',cm,one+' m','?')});
    }
    if(type==='crate'){
      var l=number(3,6),b=number(2,5),layers=number(2,5);
      return story({text:'📦 In eine Kiste passen '+l+' Zauberwürfel nebeneinander, '+b+' hintereinander und '+layers+' Schichten übereinander. Wie viele Zauberwürfel passen hinein?',fields:[num('Würfel in einer Schicht',l*b),num('Würfel insgesamt',l*b*layers)],
        options:[{op:'mul',text:'eine Schicht ausrechnen, dann · '+layers},{op:'add',text:l+' + '+b+' + '+layers},{op:'mul,add',text:'eine Schicht ausrechnen, dann + '+layers}],solution:l+' · '+b+' = '+l*b+', '+l*b+' · '+layers+' = '+l*b*layers+'.',
        clue:'Jede Schicht ist gleich groß. Schicht für Schicht stapeln heißt: mal.',bar:groupBars('mul',layers,l*b,'?')});
    }
    var roll=pick([10,20,25]),rolls=Math.ceil(around/roll),cost=number(11,39);
    return story({text:'🦙 Das Lama-Gehege ist '+w+' m lang und '+h+' m breit. Der Zaun ringsum wird in ganzen Rollen zu '+roll+' m verkauft. Eine Rolle kostet '+cost+' €. Wie viel kostet der Zaun mindestens?',
      fields:[num('Umfang in m',around),num('Anzahl Rollen',rolls),num('Preis in €',rolls*cost)],options:[{op:'add,mul',text:'erst Umfang, dann Rollen, dann Preis'},{op:'mul',text:w+' · '+h+', dann · '+cost},{op:'add',text:'erst Umfang, dann + '+cost}],
      solution:around+' m Zaun, '+rolls+(rolls===1?' Rolle, ':' Rollen, ')+rolls*cost+' €.',clue:'Zaun ist Umfang. Es gibt nur ganze Rollen, also aufrunden.',bar:{kind:'rect',w:w,h:h,mode:'around'}});
  }

  function storyMulti(type){
    var a=number(3,9),b=number(12,48),c=number(15,95),names=twoNames(),t;
    if(type==='mulAdd'){t=pick([['🐝 {a} Bienen sammeln je {b} Tröpfchen Nektar. Die Königin legt noch {c} dazu. Wie viele Tröpfchen sind im Topf?','Tröpfchen'],['🎪 Im Zirkus sitzen {a} Reihen mit je {b} Flöhen. {c} Flöhe stehen hinten. Wie viele Flöhe schauen zu?','Flöhe']]);
      return story({text:fillIn(t[0],{a:a,b:b,c:c}),fields:[num('Erster Schritt: '+a+' · '+b,a*b),num(t[1]+' insgesamt',a*b+c)],options:[{op:'mul,add',text:'erst '+a+' · '+b+', dann + '+c},{op:'add,mul',text:'erst '+b+' + '+c+', dann · '+a},{op:'add',text:a+' + '+b+' + '+c}],
        solution:a+' · '+b+' = '+a*b+', '+a*b+' + '+c+' = '+(a*b+c)+'.',clue:'Gleich große Gruppen: mal. Dann kommt noch etwas dazu: plus.',bar:parts('mul',Array.apply(null,Array(Math.min(a,6))).map(function(){return [b,b];}).concat([[c,c,'add']]),'?')});}
    if(type==='mulSub'){var budget=a*b+c;
      return story({text:'🎉 Die Klasse hat '+budget+' € in der Kasse. Sie kauft '+a+' Karten für das Gruselmuseum zu je '+b+' €. Wie viel Geld bleibt übrig?',fields:[num('Erster Schritt: alle Karten in €',a*b),num('Übrig in €',c)],
        options:[{op:'mul,sub',text:'erst '+a+' · '+b+', dann '+budget+' − Ergebnis'},{op:'sub',text:budget+' − '+b},{op:'mul,add',text:'erst '+a+' · '+b+', dann + '+budget}],solution:a+' · '+b+' = '+a*b+', '+budget+' − '+a*b+' = '+c+'.',
        clue:'Erst der Preis für alle Karten, dann geht er vom Geld weg.',bar:parts('mul',Array.apply(null,Array(Math.min(a,6))).map(function(){return [b,b];}).concat([['?',c,'sub']]),budget+' €')});}
    if(type==='subDiv'){var all=a*b+c;
      return story({text:'🍪 Oma Krümelmeier backt '+all+' Kekse. '+c+' verbrennen, weil sie tanzt. Den Rest verteilt sie gerecht auf '+a+' Dosen. Wie viele Kekse kommen in jede Dose?',fields:[num('Erster Schritt: gute Kekse',a*b),num('Kekse je Dose',b)],
        options:[{op:'sub,div',text:'erst '+all+' − '+c+', dann : '+a},{op:'div,sub',text:'erst '+all+' : '+a+', dann − '+c},{op:'add,div',text:'erst '+all+' + '+c+', dann : '+a}],solution:all+' − '+c+' = '+a*b+', '+a*b+' : '+a+' = '+b+'.',
        clue:'Erst gehen die verbrannten weg, dann wird gerecht verteilt.',bar:parts('div',[[c+' verbrannt',c,'gap'],['Rest : '+a,a*b,'div']],all)});}
    if(type==='extraInfo'){var age=number(40,64),km=number(20,90),per=number(3,8);if(km+per===a*per)km++;
      return story({text:'🚌 Busfahrer Brummel ist '+age+' Jahre alt. Er fährt '+km+' km zum Zoo. In jeder der '+a+' Bankreihen sitzen '+per+' Kinder. Wie viele Kinder fahren mit?',fields:[num('Kinder',a*per)],
        options:[{op:'mul',text:a+' · '+per},{op:'add',text:km+' + '+per},{op:'add',text:age+' + '+km},{op:'mul',text:a+' · '+km}],solution:a+' · '+per+' = '+a*per+' Kinder.',
        clue:'Alter und Kilometer brauchst du nicht. Streiche, was nicht zur Frage gehört.',bar:groupBars('mul',a,per,'?')});}
    if(type==='missingInfo'){
      t=pick([['🎈 '+names[0]+' kauft 6 Luftballons und bezahlt mit einem 10-€-Schein. Wie viel Rückgeld gibt es?','der Preis für einen Ballon',['die Farbe der Ballons','das Alter von '+names[0],'die Uhrzeit']],
        ['🚂 Der Zug fährt um 9:15 Uhr in München los. Wann kommt er in Nürnberg an?','die Fahrzeit',['der Preis der Fahrkarte','die Anzahl der Wagen','der Name des Lokführers']],
        ['🥞 Für jedes Kind gibt es 3 Pfannkuchen. Wie viele Pfannkuchen müssen gebacken werden?','die Anzahl der Kinder',['die Größe der Pfanne','der Preis der Eier','die Farbe der Teller']],
        ['🏊 Ein Schwimmbecken ist 25 m lang. Wie weit schwimmt '+names[0]+' heute?','die Anzahl der Bahnen',['die Wassertemperatur','die Tiefe des Beckens','die Farbe der Badekappe']]]);
      return ex(t[0]+' Da fehlt etwas! Welche Angabe brauchst du?',[tap('Diese Angabe fehlt',t[1],[t[1]].concat(t[2]))],'Ohne diese Angabe kannst du nicht rechnen: '+t[1]+'.');}
    if(type==='queue'){var left=number(6,18),right=number(5,15),people=left+right-1;
      return story({text:'🍦 Vor der Eisdiele steht eine Schlange. '+names[0]+' ist von vorn an '+left+'. Stelle und von hinten an '+right+'. Stelle. Wie viele Kinder stehen an?',unit:'Kinder',value:people,
        options:[{op:'add,sub',text:left+' + '+right+', dann − 1'},{op:'add',text:left+' + '+right},{op:'sub',text:Math.max(left,right)+' − '+Math.min(left,right)}],solution:left+' + '+right+' − 1 = '+people+'.',
        clue:names[0]+' wird von beiden Seiten mitgezählt. Zieh deshalb 1 ab. Eine Skizze hilft!',bar:parts('add',[[left-1+' davor',left-1],[names[0],2,'gap'],[right-1+' dahinter',right-1,'plain']],'?')});}
    var start=number(10,60),plus=number(5,40),result=(start+plus)*a;
    return story({text:'🧙 Zauberer Zisch hat Frösche im Hut. Er zaubert '+plus+' dazu. Dann macht er mit einem Spruch aus jedem Frosch '+a+' Frösche. Jetzt sind es '+result+'. Wie viele Frösche waren am Anfang im Hut?',
      fields:[num('Erster Schritt rückwärts',start+plus),num('Frösche am Anfang',start)],options:[{op:'div,sub',text:'rückwärts: erst : '+a+', dann − '+plus},{op:'add,mul',text:'vorwärts: erst + '+plus+', dann · '+a},{op:'sub,div',text:'rückwärts: erst − '+plus+', dann : '+a}],
      solution:result+' : '+a+' = '+(start+plus)+', '+(start+plus)+' − '+plus+' = '+start+'.',clue:'Das Ende ist bekannt. Geh rückwärts und dreh jede Rechnung um. Das Letzte kommt zuerst.'});
  }

  // Choosing the way is the whole task: nothing is calculated.
  function storyDetect(type){
    if(type==='twoSteps'){var m=storyMulti(pick(['mulAdd','mulSub','subDiv']));return detect(m);}
    if(type==='findQuestion'){
      var n=pick(NAMES),a=number(12,30),b=number(3,9),cases=[
        ['🎟️ '+n+' hat '+a+' € und gibt '+b+' € für Zuckerwatte aus.',a+' € − '+b+' €','sub','Wie viel Geld bleibt übrig?',['Wie viel kosten '+b+' Zuckerwatten?','Wie viel Geld bekommt jedes Kind?','Wie viel Geld ist es zusammen?']],
        ['🐧 '+b+' Pinguine fangen je '+a+' Fische.',b+' · '+a,'mul','Wie viele Fische fangen alle zusammen?',['Wie viele Fische bleiben übrig?','Wie viele Fische bekommt jeder?','Wie viele Fische fehlen noch?']],
        ['🍓 '+a*b+' Erdbeeren werden auf '+b+' Kinder verteilt.',a*b+' : '+b,'div','Wie viele Erdbeeren bekommt jedes Kind?',['Wie viele Erdbeeren sind es zusammen?','Wie viele Kinder kommen noch dazu?','Wie viel kosten die Erdbeeren?']],
        ['🚴 '+n+' fährt am Samstag '+a+' km und am Sonntag '+b+' km.',a+' km + '+b+' km','add','Wie weit ist das an beiden Tagen zusammen?',['Wie viel weiter war es am Samstag?','Wie lange dauert die Fahrt?','Wie weit ist es an '+b+' Samstagen?']]],k=pick(cases);
      return ex(k[0]+' Welche Frage passt zur Rechnung '+k[1]+'?',[tap('Passende Frage',k[3],[k[3]].concat(k[4]))],MEANING[k[2]]);
    }
    var source=type==='plusMinus'?storyPlus(pick(['join','takeAway','compare','start','trap'])):type==='timesDivide'?storyTimes(pick(['groups','pack','share','timesAs','timesTrap'])):
      pick([function(){return storyPlus(pick(['join','takeAway','compare','start','trap']));},function(){return storyTimes(pick(['groups','pack','share','timesAs']));}])();
    return detect(source);
  }
  function detect(source){
    var s=source.story,field=tap('Welcher Rechenweg passt?',s.answer,s.options.map(function(o){return o.text;}));
    field.ops=s.options.map(function(o){return o.op;});
    return ex(source.prompt,[field],(MEANING[s.op]?MEANING[s.op]+' ':'')+s.clue,null,{detect:{op:s.op,bar:s.bar}});
  }

  // The seven older keys keep their progress and take their stories from the same pool.
  function stories(type){
    if(type==='multiply')return storyTimes(pick(['groups','timesAs']));
    if(type==='divide')return storyTimes(pick(['pack','share']));
    if(type==='rest')return storyTimes('restOver');
    if(type==='roundUp')return storyTimes('restUp');
    if(type==='twoStep')return storyMulti(pick(['mulAdd','mulSub','subDiv']));
    if(type==='question')return storyDetect('findQuestion');
    return storyMoney(pick(['total','change','saving']));
  }

  // ---------------------------------------------------------------- Rechnen und Muster
  function mental(type){
    var zeros,a,b;
    if(type==='analogyAdd'||type==='analogySub'){
      zeros=Math.pow(10,number(2,5));a=number(3,9);b=number(2,zeros===100000?10-a:9);if(b<1)b=1;
      if(type==='analogyAdd')return ex(show(a*zeros)+' + '+show(b*zeros),[num('Summe',(a+b)*zeros)],'Kleine Schwester-Aufgabe: '+a+' + '+b+' = '+(a+b)+'. Dann die Nullen wieder anhängen.');
      if(b>=a){var s=a;a=b+1;b=s;}if(b===a)a++;
      return ex(show(a*zeros)+' − '+show(b*zeros),[num('Differenz',(a-b)*zeros)],'Kleine Schwester-Aufgabe: '+a+' − '+b+' = '+(a-b)+'. Dann die Nullen wieder anhängen.');
    }
    if(type==='steps'){
      var big=pick([10,100,1000]);a=number(34,79)*big;b=pick([1,2])*10*big+number(2,9)*big;var ten=Math.floor(b/(10*big))*10*big,minus=Math.random()<.5;
      return ex('Rechne in zwei Schritten: '+show(a)+(minus?' − ':' + ')+show(b),[num(show(a)+(minus?' − ':' + ')+show(ten),minus?a-ten:a+ten),num('Ergebnis',minus?a-b:a+b)],'Zerlege '+show(b)+' in '+show(ten)+' und '+show(b-ten)+'. Erst den großen Teil, dann den kleinen.');
    }
    if(type==='nearHundred'){
      var hundred=number(2,8)*100;a=number(210,890);
      if(Math.random()<.5)return ex('Rechne schlau: '+a+' + '+(hundred-1),[num(a+' + '+hundred,a+hundred),num('Ergebnis',a+hundred-1)],hundred-1+' ist fast '+hundred+'. Du hast 1 zu viel dazugetan, also wieder 1 weg.');
      a+=hundred;return ex('Rechne schlau: '+a+' − '+(hundred-1),[num(a+' − '+hundred,a-hundred),num('Ergebnis',a-hundred+1)],hundred-1+' ist fast '+hundred+'. Du hast 1 zu viel weggenommen, also wieder 1 dazu.');
    }
    if(type==='closeSub'){
      var thousand=number(2,9)*pick([100,1000]),down=number(2,9),up=number(1,9);
      return ex(show(thousand+up)+' − '+show(thousand-down),[num('Differenz',up+down)],'Die Zahlen liegen nah beieinander. Ergänze: '+show(thousand-down)+' + '+down+' = '+show(thousand)+', dann noch + '+up+'.');
    }
    var ways=['Im Kopf','Ergänzen','Schriftlich'],way=pick(ways);
    var task=way==='Im Kopf'?show(number(2,9)*1000)+' + '+show(number(2,9)*1000):way==='Ergänzen'?(function(){var base=number(3,9)*1000;return show(base+number(1,8))+' − '+show(base-number(1,8));})():show(number(13,48)*1000+number(123,987))+' + '+show(number(13,48)*1000+number(123,987));
    return ex('Welcher Weg ist bei '+task+' am schlauesten?',[tap('Rechenweg',way,ways)],way==='Im Kopf'?'Glatte Zahlen rechnest du im Kopf.':way==='Ergänzen'?'Die Zahlen liegen ganz nah beieinander. Zähle den kleinen Sprung dazwischen.':'Viele verschiedene Ziffern: Schreibe sie untereinander.');
  }
  function smallestWithDigitSum(s,digits){var d=[];for(var i=0;i<digits;i++)d.push(0);d[0]=1;s--;for(i=digits-1;i>=0&&s>0;i--){var add=Math.min(9-d[i],s);d[i]+=add;s-=add;}return Number(d.join(''));}
  function largestWithDigitSum(s,digits){var t='';for(var i=0;i<digits;i++){var add=Math.min(9,s);t+=add;s-=add;}return Number(t);}
  function patterns(type){
    var a,b,c;
    if(type==='packs'){
      a=number(11,40)*10;b=number(30,60)*5;var da=pick([10,20,50,100]),db=pick([-10,-5,5,10]),rows=[0,1,2].map(function(i){return (a+i*da)+' + '+(b+i*db)+' = '+(a+b+i*(da+db));});
      return ex('Schönes Päckchen: '+rows.join(';  ')+'. Wie geht es weiter?',[num('1. Zahl',a+3*da),num('2. Zahl',b+3*db),num('Ergebnis',a+b+3*(da+db))],'Die 1. Zahl wird immer um '+da+' größer, die 2. Zahl um '+Math.abs(db)+(db>0?' größer':' kleiner')+'.');
    }
    if(type==='inverse'){
      var op=pick(['add','sub','mul','div']);a=number(12,90)*10;b=number(11,60)*10;c=number(3,9);
      if(op==='add')return ex('▢ + '+b+' = '+(a+b),[num('Platzhalter',a)],'Umkehraufgabe: '+(a+b)+' − '+b+' = '+a+'.');
      if(op==='sub')return ex('▢ − '+b+' = '+a,[num('Platzhalter',a+b)],'Umkehraufgabe: '+a+' + '+b+' = '+(a+b)+'.');
      if(op==='mul')return ex('▢ · '+c+' = '+show(a*c),[num('Platzhalter',a)],'Umkehraufgabe: '+show(a*c)+' : '+c+' = '+a+'.');
      return ex('▢ : '+c+' = '+a,[num('Platzhalter',a*c)],'Umkehraufgabe: '+a+' · '+c+' = '+show(a*c)+'.');
    }
    if(type==='backwards'){
      a=number(6,40);b=number(3,9);c=number(10,90);
      return ex('Ich denke mir eine Zahl. Ich rechne · '+b+' und dann + '+c+'. Ich erhalte '+(a*b+c)+'. Wie heißt meine Zahl?',[num('Meine Zahl',a)],'Rückwärts: '+(a*b+c)+' − '+c+' = '+a*b+', dann '+a*b+' : '+b+' = '+a+'.');
    }
    if(type==='symbols'){
      c=pick([2,3,4,5]);b=number(11,60)*5;var diamond=number(12,80)*5,heart=diamond+b;
      return ex('Gleiche Zeichen bedeuten gleiche Zahlen. ♥ + ♥ = '+show(2*heart)+' ;  ♦ + '+b+' = ♥ ;  ▲ : '+c+' = ♦',[num('♥',heart),num('♦',diamond),num('▲',diamond*c)],'Fang bei ♥ an, dort fehlt nur ein Zeichen: '+show(2*heart)+' : 2 = '+heart+'. Dann ♦ = '+heart+' − '+b+' und ▲ = '+diamond+' · '+c+'.');
    }
    if(type==='placeholder'){
      b=number(6,12)*10;c=number(4,9);a=number(60,b*c-40);
      return ex('Finde die kleinste Zahl, die passt: '+a+' + ▢ > '+b+' · '+c,[num('Kleinste Zahl',b*c-a+1)],b+' · '+c+' = '+b*c+'. Mit '+(b*c-a)+' wäre es genau gleich. Es soll aber größer sein, also eins mehr.');
    }
    if(type==='anna'){
      a=number(2,9);b=number(1,a-1);var big=a*1001+b*110,small=b*1001+a*110;
      return ex('ANNA-Zahlen haben das Muster A N N A, zum Beispiel 3223. Bilde aus '+a+' und '+b+' beide ANNA-Zahlen und ziehe die kleinere ab.',[num('Größere ANNA-Zahl',big),num('Kleinere ANNA-Zahl',small),num('Differenz',big-small)],'Alle Differenzen von ANNA-Zahlen sind Vielfache von 891: hier '+(a-b)+' · 891 = '+show(big-small)+'.');
    }
    c=number(5,25);var low=Math.random()<.5;
    return ex('Die Quersumme ist die Summe aller Ziffern, bei 765 also 7 + 6 + 5 = 18. Wie heißt die '+(low?'kleinste':'größte')+' vierstellige Zahl mit der Quersumme '+c+'?',[num('Zahl',low?smallestWithDigitSum(c,4):largestWithDigitSum(c,4))],low?'Vorne so klein wie möglich (aber nicht 0), hinten große Ziffern.':'Vorne so groß wie möglich, also zuerst Neunen.');
  }

  // ---------------------------------------------------------------- Geometrie
  var SOLIDS={'Würfel':[8,12,6],'Quader':[8,12,6],'Pyramide':[5,8,5],'Dreiecksprisma':[6,9,5]};
  // Folds a net of six squares: returns for every cell the direction its face points to.
  function fold(cells){
    var key=function(c){return c[0]+','+c[1];},set={},faces={};cells.forEach(function(c){set[key(c)]=c;});
    function neg(v){return v.map(function(x){return -x;});}
    (function walk(c,normal,right,down){
      if(faces[key(c)])return;faces[key(c)]=normal.join();
      [[1,0,right,neg(normal),down],[-1,0,neg(right),normal,down],[0,1,down,right,neg(normal)],[0,-1,neg(down),right,normal]].forEach(function(m){
        var next=[c[0]+m[0],c[1]+m[1]];if(set[key(next)])walk(next,m[2],m[3],m[4]);
      });
    })(cells[0],[0,0,1],[1,0,0],[0,1,0]);
    return cells.map(function(c){return faces[key(c)];});
  }
  function isCubeNet(cells){var f=fold(cells);return f.every(Boolean)&&unique(f).length===6;}
  function randomHexomino(){
    var cells=[[0,0]];
    while(cells.length<6){var c=pick(cells),d=pick([[1,0],[-1,0],[0,1],[0,-1]]),n=[c[0]+d[0],c[1]+d[1]];if(!cells.some(function(x){return x[0]===n[0]&&x[1]===n[1];}))cells.push(n);}
    var mx=Math.min.apply(null,cells.map(function(x){return x[0];})),my=Math.min.apply(null,cells.map(function(x){return x[1];}));
    return cells.map(function(x){return [x[0]-mx,x[1]-my];});
  }
  function netOf(wanted){for(;;){var n=randomHexomino();if(isCubeNet(n)===wanted)return n;}}
  function shapes(type){
    if(type==='quad'){
      var q=pick([['Ich habe 4 gleich lange Seiten und 4 rechte Winkel.','Quadrat'],['Ich habe 4 rechte Winkel. Nur die gegenüberliegenden Seiten sind gleich lang.','Rechteck'],['Ich habe 3 Ecken und 3 Seiten.','Dreieck'],['Ich habe keine Ecke. Mein Rand ist überall gleich weit von der Mitte entfernt.','Kreis']]);
      return ex('Welche Fläche bin ich? '+q[0],[tap('Fläche',q[1],['Quadrat','Rechteck','Dreieck','Kreis'])],'Ecken zählen, dann die Seiten vergleichen: Es ist das '.replace('das',q[1]==='Kreis'?'der':'das')+q[1]+'.');
    }
    if(type==='solid'){
      var s=pick(Object.keys(SOLIDS)),v=SOLIDS[s];
      return ex('Zähle beim Körper „'+s+'“.',[num('Ecken',v[0]),num('Kanten',v[1]),num('Flächen',v[2])],'Gehe der Reihe nach: erst oben, dann unten, dann die Seiten. Die gestrichelten Kanten zählen mit.',{kind:'solid',name:s});
    }
    if(type==='guess'){
      var g=pick([['Ich habe 6 gleich große quadratische Flächen.','Würfel'],['Ich habe 6 Flächen. Es sind Rechtecke und nicht alle gleich groß.','Quader'],['Ich habe keine Ecke und keine Kante. Ich rolle in jede Richtung.','Kugel'],['Ich habe zwei Kreise als Flächen. Ich sehe aus wie eine Dose.','Zylinder'],['Ich habe unten einen Kreis und oben eine Spitze, wie eine Eistüte.','Kegel'],['Ich habe unten ein Quadrat und 4 Dreiecke, die sich oben in einer Spitze treffen.','Pyramide']]);
      return ex('Wer bin ich? '+g[0],[tap('Körper',g[1],['Würfel','Quader','Kugel','Zylinder','Kegel','Pyramide'])],'Stell dir die Flächen vor. Das passt nur zu: '+g[1]+'.');
    }
    if(type==='angles'){
      var p=pick([[[[0,0],[6,0],[6,4],[0,4]],4],[[[0,0],[6,0],[0,4]],1],[[[0,0],[4,0],[7,4],[0,4]],2],[[[2,0],[8,0],[6,4],[0,4]],0],[[[3,0],[6,4],[0,4]],0]]);
      return ex('Wie viele rechte Winkel hat die Figur?',[num('Rechte Winkel',p[1])],'Ein rechter Winkel sieht aus wie die Ecke eines Blattes Papier. Halte in Gedanken ein Blatt an jede Ecke.',{kind:'poly',points:p[0],w:8,h:4});
    }
    if(type==='lines'){
      var l=pick(['parallel','senkrecht zueinander','weder noch']);
      return ex('Wie liegen die beiden Geraden zueinander?',[tap('Lage',l,['parallel','senkrecht zueinander','weder noch'])],l==='parallel'?'Parallel: Sie haben überall den gleichen Abstand, wie Bahnschienen.':l==='weder noch'?'Sie würden sich schneiden, aber nicht im rechten Winkel.':'Senkrecht: Sie treffen sich im rechten Winkel, wie beim Pluszeichen.',{kind:'lines',angle:pick([0,15,-20]),turn:l==='parallel'?0:l==='weder noch'?pick([35,50,-40]):90});
    }
    if(type==='net'){
      var yes=Math.random()<.5;
      return ex('Kannst du daraus einen Würfel falten?',[tap('Würfelnetz?',yes?'Ja':'Nein',['Ja','Nein'])],yes?'Ja: Jede der 6 Flächen bekommt einen eigenen Platz.':'Nein: Beim Falten liegen zwei Flächen übereinander, und eine Seite bleibt offen.',{kind:'net',cells:netOf(yes)});
    }
    var net=netOf(true),f=fold(net),letters=['A','B','C','D','E','F'],i=number(0,5),opposite=f[i].split(',').map(function(x){return x==='0'?'0':String(-Number(x));}).join(),j=f.indexOf(opposite);
    return ex('Falte das Netz in Gedanken zum Würfel. Welche Fläche liegt gegenüber von '+letters[i]+'?',[tap('Gegenüber',letters[j],letters.filter(function(x,k){return k!==i;}))],'Flächen mit genau einer Fläche dazwischen liegen sich gegenüber. Nachbarn können nie gegenüber liegen.',{kind:'net',cells:net,letters:letters,mark:i});
  }
  function rectCells(w,h){var c=[];for(var y=0;y<h;y++)for(var x=0;x<w;x++)c.push([x,y]);return c;}
  function borderLength(cells){var n=0;cells.forEach(function(c){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){if(!cells.some(function(o){return o[0]===c[0]+d[0]&&o[1]===c[1]+d[1];}))n++;});});return n;}
  // Rectangle, sometimes with a corner cut out: never with a hole.
  function gridShape(){
    var w=number(3,6),h=number(2,5),cutW=number(0,w-1),cutH=cutW?number(1,h-1):0;
    return rectCells(w,h).filter(function(c){return !(c[0]>=w-cutW&&c[1]<cutH);});
  }
  function symmetry(type){
    if(type==='axes'){
      var s=pick([['square','Quadrat',4],['rect','Rechteck',2],['triangle','gleichseitige Dreieck',3],['heart','Herz',1],['parallelogram','Parallelogramm',0],['hexagon','regelmäßige Sechseck',6],['arrow','Pfeilbild',1]]);
      return ex('Wie viele Symmetrieachsen hat das '+s[1]+'?',[num('Symmetrieachsen',s[2])],s[2]?'Falte in Gedanken: An jeder Symmetrieachse liegen beide Hälften genau aufeinander.':'Egal, wie du faltest: Die Hälften liegen nie genau aufeinander. Das ist die Falle beim Parallelogramm!',{kind:'figure',name:s[0]});
    }
    if(type==='mirror'){
      var w=3,h=4,cells,wrongA,wrongB,right,k=function(c){return c.map(function(x){return x.join();}).sort().join('|');};
      do{cells=rectCells(w,h).filter(function(){return Math.random()<.5;});
        right=cells.map(function(c){return [w-1-c[0],c[1]];});wrongA=cells.map(function(c){return [c[0],c[1]];});wrongB=cells.map(function(c){return [w-1-c[0],h-1-c[1]];});
      }while(cells.length<4||unique([k(right),k(wrongA),k(wrongB)]).length<3);
      var options=shuffled([right,wrongA,wrongB]),letter='ABC'.charAt(options.indexOf(right));
      return ex('Spiegle die Figur an der roten Achse. Welches Bild ist richtig?',[tap('Spiegelbild',letter,['A','B','C'])],'Was nah an der Achse liegt, bleibt nah an der Achse. Links und rechts tauschen, oben bleibt oben.',{kind:'mirror',w:w,h:h,cells:cells,options:options});
    }
    if(type==='mirrorPoint'){
      var d=number(2,9);
      return ex('Punkt P liegt '+d+' Kästchen links von der Symmetrieachse. Wo liegt sein Spiegelpunkt? Wie viele Kästchen sind es von P bis zum Spiegelpunkt?',[num('Kästchen rechts von der Achse',d),num('Kästchen von P bis zum Spiegelpunkt',2*d)],'Punkt und Spiegelpunkt sind gleich weit von der Achse entfernt: '+d+' + '+d+' = '+2*d+'.');
    }
    if(type==='ornament'){
      var signs=shuffled(['▲','●','■','♥']).slice(0,number(3,4));if(Math.random()<.4)signs.push(signs[0]);
      var row=[];for(var i=0;i<signs.length*2+1;i++)row.push(signs[i%signs.length]);var position=number(signs.length*2+3,40);
      return ex('Das Muster geht immer so weiter: '+row.join(' ')+' … Welches Zeichen steht an Stelle '+position+'?',[tap('Zeichen',signs[(position-1)%signs.length],unique(signs))],'Das Muster wiederholt sich nach '+signs.length+' Zeichen. Rechne '+position+' : '+signs.length+' und schau auf den Rest.');
    }
    var a=number(2,6),b=number(1,5),factor=pick([2,3]);if(a===b)b++;
    if(Math.random()<.5)return ex('Vergrößere das Rechteck im Maßstab '+factor+' : 1. Wie lang werden die Seiten?',[num('Lange Seite in Kästchen',Math.max(a,b)*factor),num('Kurze Seite in Kästchen',Math.min(a,b)*factor)],factor+' : 1 heißt: Jede Länge wird '+factor+'-mal so lang.',{kind:'grid',cells:rectCells(Math.max(a,b),Math.min(a,b))});
    var big=Math.max(a,b)*2,small=Math.min(a,b)*2;
    return ex('Verkleinere das Rechteck im Maßstab 1 : 2. Wie lang werden die Seiten?',[num('Lange Seite in Kästchen',big/2),num('Kurze Seite in Kästchen',small/2)],'1 : 2 heißt: Jede Länge wird halb so lang.',{kind:'grid',cells:rectCells(big,small)});
  }
  function area(type){
    var w=number(4,15),h=number(2,w-1),cells;
    if(type==='areaGrid'||type==='perimeterGrid'){
      cells=gridShape();
      if(type==='areaGrid')return ex('Wie groß ist der Flächeninhalt? Zähle die Kästchen innen.',[num('Kästchen',cells.length)],'Flächeninhalt ist alles innen. Zähle Reihe für Reihe.',{kind:'grid',cells:cells});
      return ex('Wie lang ist der Umfang? Jede Kästchenkante ist 1 cm lang.',[num('Umfang in cm',borderLength(cells))],'Umfang ist einmal außen herum. Setze an einer Ecke an und zähle die Kanten, nicht die Kästchen.',{kind:'grid',cells:cells,outline:true});
    }
    if(type==='perimeterRect')return ex('Ein Rechteck ist '+w+' cm lang und '+h+' cm breit. Wie groß ist der Umfang?',[num('Umfang in cm',2*(w+h))],w+' + '+h+' + '+w+' + '+h+' = '+2*(w+h)+'. Alle vier Seiten zählen!',{kind:'rect',w:w,h:h,mode:'around'});
    if(type==='both'){
      w=number(4,8);h=number(2,5);if(w===h)w++;
      return ex('Bestimme beides: den Umfang (außen herum) und den Flächeninhalt (innen).',[num('Umfang in cm',2*(w+h)),num('Flächeninhalt in Kästchen',w*h)],'Umfang: '+w+' + '+h+' + '+w+' + '+h+' = '+2*(w+h)+'. Flächeninhalt: '+h+' Reihen mit je '+w+' Kästchen, '+h+' · '+w+' = '+w*h+'.',{kind:'grid',cells:rectCells(w,h),labels:[w+' cm',h+' cm']});
    }
    if(type==='missingSide')return ex('Ein Rechteck hat einen Umfang von '+2*(w+h)+' cm. Eine Seite ist '+w+' cm lang. Wie lang ist die andere Seite?',[num('Andere Seite in cm',h)],'Der halbe Umfang ist eine lange und eine kurze Seite: '+(w+h)+' cm. '+(w+h)+' − '+w+' = '+h+'.');
    return ex('Ein Quadrat hat einen Umfang von '+4*w+' cm. Wie lang ist eine Seite?',[num('Seite in cm',w)],'Ein Quadrat hat 4 gleich lange Seiten: '+4*w+' : 4 = '+w+'.');
  }
  // heights[row][column]; the last row is in front.
  function building(visible){
    var rows=number(2,3),cols=number(2,3),h=[],r,c;
    for(r=0;r<rows;r++){h.push([]);for(c=0;c<cols;c++)h[r].push(number(1,3));}
    // In a picture without a plan every column must be visible: never lower behind or to the left of a higher one.
    if(visible)for(r=rows-1;r>=0;r--)for(c=cols-1;c>=0;c--)h[r][c]=Math.min(4,Math.max(r<rows-1?h[r+1][c]:1,c<cols-1?h[r][c+1]:1)+(Math.random()<.45?1:0));
    return h;
  }
  function sumOf(h){return h.reduce(function(s,r){return s+r.reduce(function(x,y){return x+y;},0);},0);}
  function cubes(type){
    var h=building(type==='build');
    if(type==='plan')return ex('Der Bauplan zeigt, wie viele Würfel auf jedem Feld übereinander stehen. Wie viele Würfel brauchst du?',[num('Würfel',sumOf(h))],'Zähle alle Zahlen im Bauplan zusammen: '+h.map(function(r){return r.join(' + ');}).join(' + ')+' = '+sumOf(h)+'.',{kind:'plan',heights:h});
    if(type==='build')return ex('Aus wie vielen Würfeln besteht das Gebäude? Unter jedem Würfel steht wieder ein Würfel.',[num('Würfel',sumOf(h))],'Zähle Turm für Turm. Der Bauplan wäre: '+h.map(function(r){return r.join(' ');}).join(' | ')+'.',{kind:'cubes',heights:h});
    if(type==='box'){
      var a=number(2,5),b=number(2,4),c=number(2,5);
      return ex('Eine Schachtel wird mit Einheitswürfeln gefüllt: '+a+' nebeneinander, '+b+' hintereinander, '+c+' Schichten.',[num('Würfel in einer Schicht',a*b),num('Würfel insgesamt',a*b*c)],a+' · '+b+' = '+a*b+' in einer Schicht, '+c+' Schichten: '+a*b+' · '+c+' = '+a*b*c+'.');
    }
    if(type==='view'){
      var front=h[0].map(function(v,i){return Math.max.apply(null,h.map(function(r){return r[i];}));});
      return ex('Du schaust von vorn auf das Gebäude (Pfeil). Wie hoch siehst du jeden Turm von links nach rechts?',front.map(function(v,i){return num((i+1)+'. Turm von links',v);}),'Von vorn siehst du in jeder Spalte nur den höchsten Turm.',{kind:'plan',heights:h,arrow:true});
    }
    var side=3,total=27,have;do{h=[0,1,2].map(function(){return [0,1,2].map(function(){return number(0,3);});});have=sumOf(h);}while(have<8||have>24);
    return ex('Wie viele Würfel fehlen noch bis zum großen Würfel mit '+side+' · '+side+' · '+side+' kleinen Würfeln?',[num('Schon verbaut',have),num('Es fehlen',total-have)],'Der große Würfel hat 3 · 3 = 9 Würfel je Schicht, also 27. 27 − '+have+' = '+(total-have)+'.',{kind:'plan',heights:h});
  }
  function scale(type){
    if(type==='route'){
      var cols='ABCDEF',x=number(0,2),y=number(1,3),dx=number(1,3),dy=number(1,3),left=Math.random()<.5;if(left)x=5-x;
      var tx=left?x-dx:x+dx,ty=y+dy,goal=cols.charAt(tx)+ty;
      return ex('Starte in '+cols.charAt(x)+y+'. Gehe '+dx+' Kästchen nach '+(left?'links':'rechts')+' und '+dy+' nach oben. Wo landest du?',[tap('Feld',goal,unique([goal,cols.charAt(tx)+(y),cols.charAt(left?Math.min(5,x+dx):Math.max(0,x-dx))+ty,cols.charAt(x)+ty,cols.charAt(Math.max(0,tx-1))+Math.max(1,ty-1)]).slice(0,4))],'Erst der Buchstabe (nach rechts oder links), dann die Zahl (nach oben).',{kind:'map',start:[x,y]});
    }
    var one=pick([[1,'m'],[5,'m'],[10,'m'],[100,'m'],[500,'m'],[2,'km']]),cm=number(3,9);
    if(type==='planToReal')return ex('Im Plan steht 1 cm für '+one[0]+' '+one[1]+' in Wirklichkeit. Ein Weg ist im Plan '+cm+' cm lang. Wie lang ist er in Wirklichkeit?',[num('Wirkliche Länge in '+one[1],cm*one[0])],'Vom Plan zur Wirklichkeit wird es größer: '+cm+' · '+one[0]+' '+one[1]+' = '+show(cm*one[0])+' '+one[1]+'.');
    if(type==='realToPlan')return ex('Im Plan steht 1 cm für '+one[0]+' '+one[1]+' in Wirklichkeit. Eine Strecke ist wirklich '+show(cm*one[0])+' '+one[1]+' lang. Wie viele Zentimeter sind das im Plan?',[num('Länge im Plan in cm',cm)],'Von der Wirklichkeit zum Plan wird es kleiner: '+show(cm*one[0])+' : '+one[0]+' = '+cm+'.');
    var r=pick([10,100,1000]),big=cm*r;
    return ex('Ein Plan hat den Maßstab 1 : '+r+'. Eine Strecke ist im Plan '+cm+' cm lang. Wie lang ist sie in Wirklichkeit?',[num('Zentimeter',big),num('Das sind ganze Meter',Math.floor(big/100))],'1 : '+r+' heißt: 1 cm im Plan sind '+r+' cm in Wirklichkeit. '+cm+' · '+r+' cm = '+show(big)+' cm.');
  }

  // ---------------------------------------------------------------- Daten, Zufall, Kombinieren
  var SURVEYS=[['Lieblingsmonster der Klasse 4b',['Vampir','Yeti','Zombie','Krake']],['Verkaufte Eiskugeln',['Mo','Di','Mi','Do']],['Gelesene Bücher',['Ida','Max','Zoe','Ben']],['Gezählte Tiere am See',['Ente','Frosch','Reiher','Biber']]];
  function chartData(){var s=pick(SURVEYS),step=pick([1,2,5,10]),v;do{v=s[1].map(function(){return number(1,10)*step;});}while(unique(v).length<4);return {title:s[0],names:s[1],values:v,step:step};}
  function data(type){
    var d=chartData(),i=number(0,3),j=(i+number(1,3))%4,visual={kind:'bar',title:d.title,names:d.names,values:d.values,step:d.step};
    if(type==='bar')return ex('Lies im Diagramm ab: Welcher Wert gehört zu „'+d.names[i]+'“?',[num('Wert',d.values[i])],'Geh vom oberen Rand der Säule gerade nach links zur Zahl. Eine Linie zählt '+d.step+'.',visual);
    if(type==='barCompare'){if(d.values[i]<d.values[j]){var s=i;i=j;j=s;}return ex('Wie viel mehr hat „'+d.names[i]+'“ als „'+d.names[j]+'“?',[num('Unterschied',d.values[i]-d.values[j])],d.values[i]+' − '+d.values[j]+' = '+(d.values[i]-d.values[j])+'.',visual);}
    if(type==='barTotal'){var sum=d.values.reduce(function(x,y){return x+y;},0);return ex('Wie viel ist es bei allen vier zusammen?',[num('Zusammen',sum)],d.values.join(' + ')+' = '+sum+'.',visual);}
    if(type==='statement'){
      var max=d.names[d.values.indexOf(Math.max.apply(null,d.values))],min=d.names[d.values.indexOf(Math.min.apply(null,d.values))],ok=Math.random()<.5;
      var t=pick([['„'+(ok?max:min)+'“ hat den höchsten Wert.',ok],['„'+(ok?min:max)+'“ hat den niedrigsten Wert.',ok],['„'+d.names[i]+'“ hat mehr als „'+d.names[j]+'“.',d.values[i]>d.values[j]]]);
      return ex('Stimmt das? '+t[0],[tap('Aussage',t[1]?'Stimmt':'Stimmt nicht',['Stimmt','Stimmt nicht'])],'Die Werte sind: '+d.names.map(function(n,k){return n+' '+d.values[k];}).join(', ')+'.',visual);
    }
    if(type==='table'){
      var g1=number(8,16),g2=number(8,16),b1=number(8,16),b2=number(8,16);
      return ex('In der Tabelle fehlen Zahlen. Ergänze sie.',[num('Kinder der 4a, die nicht schwimmen',b1),num('Alle Kinder zusammen',g1+g2+b1+b2)],'In jeder Zeile gilt: die beiden Teile ergeben „zusammen“. '+(g1+b1)+' − '+g1+' = '+b1+'. Alle: '+(g1+g2)+' + '+(b1+b2)+' = '+(g1+g2+b1+b2)+'.',{kind:'table',head:['','kann schwimmen','noch nicht','zusammen'],rows:[['4a',g1,'?',g1+b1],['4b',g2,b2,g2+b2],['alle',g1+g2,b1+b2,'?']]});
    }
    var t=timetable(),k=number(0,3);
    return ex('Der Bus fährt um '+t.rows[k][0]+' Uhr am Marktplatz ab. Wie viele Minuten dauert die Fahrt bis zum Zoo?',[num('Minuten',t.ride)],'Zähle von der Abfahrt bis zur Ankunft. Geh erst zur vollen Stunde, wenn eine dazwischen liegt.',{kind:'table',head:['Marktplatz ab','Zoo an'],rows:t.rows});
  }
  function timetable(){var first=number(12,15)*60+number(0,11)*5,ride=number(11,38),gap=pick([15,20,30]),rows=[0,1,2,3].map(function(i){return [clock(first+i*gap),clock(first+i*gap+ride)];});return {first:first,ride:ride,gap:gap,rows:rows};}
  function balls(red,blue){return red+(red===1?' rote Kugel':' rote')+' und '+blue+' blaue '+(blue===1?'Kugel':'Kugeln');}
  function chance(type){
    var r=number(1,6),b=number(1,6);
    if(type==='words'){
      var w=pick(['sicher','möglich, aber nicht sicher','unmöglich']);if(w==='sicher')b=0;if(w==='unmöglich')r=0;if(!r&&!b)b=4;
      return ex('Du ziehst mit verbundenen Augen eine Kugel. Wie wahrscheinlich ist es, dass sie rot ist?',[tap('Es ist …',w,['sicher','möglich, aber nicht sicher','unmöglich'])],w==='sicher'?'Es sind nur rote Kugeln drin.':w==='unmöglich'?'Es ist keine einzige rote Kugel drin.':'Es gibt rote und blaue Kugeln. Beides kann passieren.',{kind:'bag',red:r,blue:b});
    }
    if(type==='dice'){
      var d=pick([['eine Zahl kleiner als 7','sicher'],['eine 8','unmöglich'],['eine 6','möglich, aber nicht sicher'],['eine gerade Zahl','möglich, aber nicht sicher'],['eine Zahl größer als 0','sicher'],['eine 0','unmöglich'],['eine Zahl größer als 4','möglich, aber nicht sicher']]);
      return ex('Du würfelst einmal mit einem normalen Spielwürfel. Wie sicher ist es, '+d[0]+' zu würfeln?',[tap('Es ist …',d[1],['sicher','möglich, aber nicht sicher','unmöglich'])],'Auf dem Würfel stehen die Zahlen 1 bis 6. Prüfe, wie viele davon passen: alle, einige oder keine.');
    }
    if(type==='likelier'){
      if(Math.random()<.25)b=r;var a=r>b?'rot':r<b?'blau':'beides gleich';
      return ex('Du ziehst eine Kugel, ohne hinzusehen. Welche Farbe ist wahrscheinlicher?',[tap('Wahrscheinlicher',a,['rot','blau','beides gleich'])],balls(r,b)+(r===b?'. Es sind gleich viele, also ist beides gleich wahrscheinlich.':'. Die Farbe mit mehr Kugeln ist wahrscheinlicher.'),{kind:'bag',red:r,blue:b});
    }
    if(type==='wheel'){
      var n=8,one=number(1,6),two;do{two=number(1,6);}while(two===one);
      return ex('Du gewinnst bei Rot. Welches Glücksrad nimmst du?',[tap('Glücksrad',one>two?'A':'B',['A','B','egal'])],'Beide Räder haben 8 gleich große Felder. A hat '+one+' rote, B hat '+two+'. Mehr rote Felder heißt bessere Chance.',{kind:'wheels',fields:n,red:[one,two]});
    }
    if(r===b)r++;var more=Math.max(r,b),less=Math.min(r,b);
    return ex('Im Säckchen '+(more===1?'ist ':'sind ')+balls(more,less)+'. Wie viele blaue Kugeln musst du dazulegen, damit beide Farben gleich wahrscheinlich sind?',[num('Blaue Kugeln dazu',more-less)],'Gleich wahrscheinlich heißt: gleich viele. '+more+' − '+less+' = '+(more-less)+'.',{kind:'bag',red:more,blue:less});
  }
  function combi(type){
    var a=number(2,5),b=number(2,5),c=number(2,3);
    if(type==='tree'){a=number(2,3);b=number(2,3);return ex('Monster Mampf mag '+a+' Hüte und '+b+' Brillen. Das Baumdiagramm zeigt alle Verkleidungen. Wie viele sind es?',[num('Verkleidungen',a*b)],'Jeder Weg von oben nach unten ist eine Möglichkeit: '+a+' · '+b+' = '+a*b+'.',{kind:'tree',a:a,b:b});}
    if(type==='outfits'){var t=pick([['🦩 Flamingo Flora hat '+a+' Sonnenbrillen und '+b+' Schals.','Wie viele verschiedene Kombinationen aus einer Brille und einem Schal kann sie tragen?'],['🍧 Es gibt '+a+' Eissorten und '+b+' Soßen.','Wie viele verschiedene Becher mit einer Sorte und einer Soße gibt es?']]);
      return ex(t[0]+' '+t[1],[num('Möglichkeiten',a*b)],'Zu jedem der '+a+' Dinge passen alle '+b+' anderen: '+a+' · '+b+' = '+a*b+'.');}
    if(type==='three')return ex('👕 Im Koffer liegen '+a+' T-Shirts, '+b+' Hosen und '+c+' Paar Socken. Wie viele verschiedene Outfits sind möglich?',[num('Outfits',a*b*c)],a+' · '+b+' · '+c+' = '+a*b*c+'. Erst T-Shirt und Hose, dann mal die Socken.');
    if(type==='order'){var n=pick([3,3,4]);return ex((n===3?'🐕 Ein Dackel, ein Pudel und ein Mops':'🐕 Ein Dackel, ein Pudel, ein Mops und ein Dalmatiner')+' stellen sich für ein Foto in eine Reihe. Wie viele verschiedene Reihenfolgen gibt es?',[num('Reihenfolgen',n===3?6:24)],(n===3?'3 · 2 · 1 = 6':'4 · 3 · 2 · 1 = 24')+'. Für jeden Platz ist ein Hund weniger übrig.');}
    if(type==='handshake'){var p=number(3,6);return ex('🤝 '+p+' Roboter begrüßen sich. Jeder gibt jedem genau einmal die Hand. Wie oft werden Hände geschüttelt?',[num('Händeschütteln',p*(p-1)/2)],'Der erste schüttelt '+(p-1)+' Hände, der nächste eine weniger und so weiter: '+Array.apply(null,Array(p-1)).map(function(x,i){return p-1-i;}).join(' + ')+' = '+p*(p-1)/2+'. Kein Paar doppelt zählen!');}
    var ds=shuffled([1,2,3,4,5,6,7,8,9]).slice(0,3).sort();
    return ex('Du hast die Ziffernkarten '+ds.join(', ')+'. Wie viele verschiedene dreistellige Zahlen kannst du damit legen? Wie heißt die größte?',[num('Anzahl',6),num('Größte Zahl',Number(ds.slice().reverse().join('')))],'3 · 2 · 1 = 6 Zahlen. Geh der Reihe nach vor: erst alle mit '+ds[0]+' vorne, dann mit '+ds[1]+', dann mit '+ds[2]+'.');
  }
  function storyData(type){
    if(type==='chart'){
      var d=chartData(),i=number(0,3),j=(i+number(1,3))%4,twice=Math.random()<.5,value=twice?2*d.values[i]:d.values[i]+d.values[j];
      return story({text:'📊 '+d.title+': '+(twice?'Nächstes Mal soll es bei „'+d.names[i]+'“ doppelt so viel werden. Wie viel ist das?':'Wie viel haben „'+d.names[i]+'“ und „'+d.names[j]+'“ zusammen?'),unit:'Ergebnis',value:value,
        visual:{kind:'bar',title:d.title,names:d.names,values:d.values,step:d.step},options:twice?[{op:'mul',text:'ablesen, dann · 2'},{op:'add',text:'ablesen, dann + 2'},{op:'div',text:'ablesen, dann : 2'}]:[{op:'add',text:'beide ablesen, dann +'},{op:'sub',text:'beide ablesen, dann −'},{op:'mul',text:'beide ablesen, dann ·'}],
        solution:twice?'2 · '+d.values[i]+' = '+value+'.':d.values[i]+' + '+d.values[j]+' = '+value+'.',clue:twice?'Doppelt heißt: die Menge zweimal.':'Zusammen heißt hier: zwei Mengen kommen zusammen.'});
    }
    if(type==='combine'){
      var a=number(3,6),b=number(3,6);
      return story({text:'🍕 In der Pizzeria „Zum müden Ofen“ gibt es '+a+' Teigsorten und '+b+' Beläge. Jede Pizza hat einen Teig und einen Belag. Wie viele verschiedene Pizzen sind möglich?',op:'mul',x:a,y:b,unit:'Pizzen',value:a*b,solution:calc('mul',a,b,a*b,'Pizzen'),clue:'Zu jedem Teig passen alle Beläge: gleich große Gruppen, also mal.',bar:groupBars('mul',a,b,'?')});
    }
    if(type==='bus'){
      var t=timetable(),walk=number(5,12),k=number(1,3),arrive=t.first+k*t.gap+t.ride,limit=arrive+walk+number(0,t.gap-1),leave=t.first+k*t.gap;
      return story({text:'🚌 Ein Pinguin will spätestens um '+clock(limit)+' Uhr im Zoo-Café sein. Von der Haltestelle „Zoo“ watschelt er noch '+walk+' Minuten. Welchen Bus muss er spätestens nehmen?',fields:moment(leave),visual:{kind:'table',head:['Marktplatz ab','Zoo an'],rows:t.rows},
        options:[{op:'sub',text:'von '+clock(limit)+' Uhr '+walk+' min zurück, dann im Plan suchen'},{op:'add',text:'zu '+clock(limit)+' Uhr '+walk+' min dazu, dann im Plan suchen'},{op:'sub',text:'einfach den letzten Bus nehmen'}],
        solution:'Er muss spätestens um '+clock(limit-walk)+' Uhr am Zoo ankommen. Es passt der Bus um '+clock(leave)+' Uhr.',clue:'Das Ende ist bekannt: rückwärts rechnen. Dann im Fahrplan die letzte passende Ankunft suchen.'});
    }
    var r1=number(2,5),total=number(6,10),blue=total-r1;if(blue===r1)blue++;
    return ex('🎪 Auf dem Jahrmarkt gewinnst du bei einer roten Kugel. Im Sack sind '+balls(r1,blue)+'. Der Budenbesitzer ruft: „Du gewinnst fast sicher!“ Hat er recht?',[tap('Was stimmt?',r1>blue?'Gewinnen ist wahrscheinlicher':'Verlieren ist wahrscheinlicher',['Gewinnen ist wahrscheinlicher','Verlieren ist wahrscheinlicher','Beides ist gleich wahrscheinlich'])],r1+' rote gegen '+blue+' blaue: Die Farbe mit mehr Kugeln hat die bessere Chance. Sicher wäre es nur ohne blaue Kugeln.',{kind:'bag',red:r1,blue:blue});
  }
  function quantities(type){
    if(type==='reference'){
      var q=pick([['ungefähr 1 kg','1 Packung Mehl',['1 Blatt Papier','1 Fahrrad','1 Gummibärchen']],['ungefähr 100 g','1 Tafel Schokolade',['1 Büroklammer','1 Schulranzen','1 Katze']],['ungefähr 1 g','1 Büroklammer',['1 Apfel','1 Buch','1 Hamster']]]),l=pick([['ungefähr 1 m','die Breite einer Zimmertür',['die Länge eines Bleistifts','die Höhe eines Kirchturms','die Dicke eines Buches']],['ungefähr 1 cm','die Breite eines Fingers',['die Länge eines Schuhs','die Höhe eines Tisches','die Länge eines Autos']],['ungefähr 1 mm','die Dicke einer Münze am Rand',['die Länge einer Hand','die Breite eines Hefts','die Höhe eines Stuhls']]]);
      if(Math.random()<.5)return ex('Was wiegt '+q[0]+'?',[tap('Passt am besten',q[1],[q[1]].concat(q[2]))],'Merke dir zu jeder Größe ein Ding, das du kennst: '+q[1]+' wiegt '+q[0]+'.');
      return ex('Was ist '+l[0]+' lang?',[tap('Passt am besten',l[1],[l[1]].concat(l[2]))],'Merke dir zu jeder Größe ein Ding, das du kennst: '+l[1]+' ist '+l[0]+'.');
    }
    if(type==='order'){
      var kind=pick([['km','m',1000,'längste'],['kg','g',1000,'schwerste'],['l','ml',1000,'größte'],['m','cm',100,'längste']]),base=number(2,7),values=unique([base*kind[2]+number(1,9)*kind[2]/100,base*kind[2]-number(1,9)*kind[2]/100,base*kind[2]+number(10,90)*kind[2]/100,base*kind[2]]);
      var texts=values.map(function(v,i){return i%2?show(v)+' '+kind[1]:Math.floor(v/kind[2])+' '+kind[0]+(v%kind[2]?' '+v%kind[2]+' '+kind[1]:'');}),best=texts[values.indexOf(Math.max.apply(null,values))];
      return ex('Welche Angabe ist die '+kind[3]+'?',[tap('Größte Angabe',best,texts)],'Wandle alles in '+kind[1]+' um: '+texts.map(function(t,i){return t+' = '+show(values[i])+' '+kind[1];}).join(', ')+'.');
    }
    if(type==='gap'){
      var g=pick([['m','cm',100],['kg','g',1000],['l','ml',1000]]),whole=number(2,6),part=number(1,19)*g[2]/100*5%g[2],miss=number(3,30)*g[2]/100,sum=whole*g[2]+part+miss;
      return ex('▢ '+g[1]+' + '+whole+' '+g[0]+(part?' '+part+' '+g[1]:'')+' = '+show(sum)+' '+g[1],[num(g[1],miss)],'Erst alles in '+g[1]+': '+show(whole*g[2]+part)+' '+g[1]+'. Dann '+show(sum)+' − '+show(whole*g[2]+part)+' = '+miss+'.');
    }
    return null;
  }

  var generators={mental:mental,patterns:patterns,shapes:shapes,symmetry:symmetry,area:area,cubes:cubes,scale:scale,data:data,chance:chance,combi:combi,quantities:quantities,stories:stories,
    storyDetect:storyDetect,storyPlus:storyPlus,storyTimes:storyTimes,storyMoney:storyMoney,storyTime:storyTime,storySize:storySize,storyGeo:storyGeo,storyData:storyData,storyMulti:storyMulti};
  C.extend(chapters,function(chapter,type){return generators[chapter](type);});
  C.operationMeaning=MEANING;
  C.isCubeNet=isCubeNet;
})(typeof window !== 'undefined' ? window : globalThis);
