/* Kurze Erklärungen mit Merksatz und die Bilder zu Aufgaben und Sachaufgaben. Keine Fremdbilder, alles gezeichnet. */
(function(root){
  'use strict';
  // One colour, one sign and one word for every operation, everywhere in the app.
  var OPS={
    add:{sign:'+',name:'Plus',hint:'zusammen'},
    sub:{sign:'−',name:'Minus',hint:'weg oder Unterschied'},
    mul:{sign:'·',name:'Mal',hint:'gleiche Gruppen'},
    div:{sign:':',name:'Geteilt',hint:'verteilen oder einpacken'}};
  var STORY='Lies, stell es dir vor, dann erst rechnen. Frag: Kommen Mengen {add|zusammen}? Geht etwas {sub|weg}? Gibt es {mul|gleiche Gruppen}? Wird {div|gerecht verteilt}?';
  // {op|text} colours a part of the sentence. merke = one sentence to remember, steps = how to do it, trap = what is easily mixed up.
  var LESSONS={
    mixed:{title:'Einmaleins und Umkehraufgaben',merke:'{mul|3 · 8} und {mul|8 · 3} sind Zwillinge. {div|24 : 8} ist ihre Umkehrung.',steps:['Nimm eine leichte Nachbaraufgabe, zum Beispiel mal 5 oder mal 10.','Geh von dort eine Gruppe weiter oder zurück: 6 · 8 = 5 · 8 + 8 = 48.'],trap:'Mal ist nicht plus: 3 · 8 sind drei Achter, nicht 3 + 8.'},
    hundreds:{title:'Rechnen mit großen Nullen',merke:'Rechne erst die kleine Aufgabe, dann häng die Nullen wieder an.',steps:['6 · 400: Denk an {mul|6 · 4 = 24}.','Zwei Nullen anhängen: 2400.','Geteilt geht es rückwärts: {div|2400 : 6 = 400}.'],trap:'Zähle die Nullen. 5 · 4 = 20 hat schon selbst eine Null: 5 · 400 = 2000.'},
    remainder:{title:'Geteilt mit Rest',merke:'Der Rest ist immer kleiner als die Zahl, durch die du teilst.',steps:['17 : 5: Welche 5er-Zahl passt gerade noch hinein? 15.','{div|15 : 5 = 3}.','17 − 15 = 2 bleibt übrig: 3 R 2.'],trap:'Ist der Rest zu groß, passt noch ein Päckchen hinein.'},
    terms:{title:'Rechenwörter',merke:'{add|Summe} = plus, {sub|Differenz} = minus, {mul|Produkt} = mal, {div|Quotient} = geteilt.',steps:['Lies zuerst das Rechenwort.','Schreib das passende Zeichen darüber.'],trap:'Differenz ist der Unterschied: die größere Zahl minus die kleinere.'},
    mental:{title:'Schlau im Kopf rechnen',merke:'Schau dir erst die Zahlen an, dann wähle den Weg.',steps:['Glatte Zahlen: kleine Schwester-Aufgabe, dann Nullen anhängen.','Fast glatt (299): mit 300 rechnen und 1 ausgleichen.','Zahlen liegen nah beieinander (5003 − 4998): den kleinen Sprung dazwischen zählen.'],trap:'Bei plus 299: erst + 300, dann − 1. Bei minus 299: erst − 300, dann + 1.'},
    multiply:{title:'Halbschriftlich malnehmen',merke:'Zerlege die große Zahl und nimm jeden Teil mal.',steps:['4 · 23: {mul|4 · 20 = 80}','{mul|4 · 3 = 12}','{add|80 + 12 = 92}'],trap:'Vergiss keinen Teil. Auch die Einer werden malgenommen.'},
    divide:{title:'Halbschriftlich teilen',merke:'Zerlege in Teile, die sich leicht teilen lassen.',steps:['84 : 3 = 60 : 3 und 24 : 3','{div|60 : 3 = 20} und {div|24 : 3 = 8}','{add|20 + 8 = 28}'],trap:'Zerlege nur die vordere Zahl. Die 3 bleibt immer ganz.'},
    written:{title:'Teilen nach Stellen',merke:'Erst die Hunderter, dann die Zehner, dann die Einer teilen.',steps:['848 : 8 = 800 : 8 und 48 : 8','100 + 6 = 106'],trap:'Fehlt eine Stelle, steht im Ergebnis eine 0.'},
    numbers:{title:'Stellenwerte',merke:'Jede Stelle ist 10-mal so viel wert wie die rechts daneben.',steps:['Von rechts: Einer, Zehner, Hunderter, Tausender.','10 Einer tauschst du in 1 Zehner.'],trap:'Eine 0 hält den Platz frei: 4056 ist nicht 456.'},
    million:{title:'Zahlen bis 1 Million',merke:'Lies in Dreierpäckchen: erst die Tausender, dann der Rest.',steps:['345 678: dreihundertfünfundvierzig-tausend …','… sechshundertachtundsiebzig.','Vergleichen: von links nach rechts, die erste andere Ziffer entscheidet.'],trap:'Mehr Stellen heißt größere Zahl: 10 000 ist mehr als 9999.'},
    numberLine:{title:'Zahlenstrahl',merke:'Finde zuerst heraus, wie viel ein kleiner Strich zählt.',steps:['Lies zwei beschriftete Striche ab.','Teile den Abstand durch die Anzahl der kleinen Schritte.','Dann weiterzählen.'],trap:'Zähle die Sprünge, nicht die Striche.'},
    estimate:{title:'Überschlag',merke:'Erst runden, dann im Kopf rechnen. Der Überschlag ist dein Fehler-Alarm.',steps:['Schau auf die Ziffer rechts daneben.','0 bis 4: abrunden. 5 bis 9: aufrunden.','Passt dein Ergebnis ungefähr dazu?'],trap:'Überschlag heißt ungefähr. Er muss nicht genau stimmen.'},
    colAdd:{title:'Schriftlich addieren',merke:'Einer unter Einer, von rechts nach links, {add|Übertrag} nicht vergessen.',steps:['Beginne bei den Einern.','Ab 10: Einer hinschreiben, 1 in die nächste Spalte.'],trap:'Verschieden lange Zahlen: rechts ausrichten, nicht links.'},
    colSub:{title:'Schriftlich subtrahieren',merke:'Oben zu klein? Beim Nachbarn links 1 entbündeln, das sind 10 für dich.',steps:['5 minus 7 geht nicht: entbündeln.','15 minus 7 gleich 8.','Der Nachbar links hat jetzt 1 weniger.'],trap:'Nie einfach umdrehen! Es heißt oben minus unten, nicht 7 minus 5.'},
    colMul:{title:'Schriftlich malnehmen',merke:'Zwei Ziffern, zwei Zeilen. Danach zusammenzählen.',steps:['Zehnerziffer: ganze Zahl mal, die Zeile endet mit 0.','Einerziffer: ganze Zahl mal.','Beide Zeilen {add|addieren}.'],trap:'Den Übertrag erst nach dem Malnehmen dazuzählen.'},
    colDiv:{title:'Schriftlich teilen',merke:'{div|Teilen}, {mul|malnehmen}, {sub|abziehen}, herunterholen. Immer wieder!',steps:['Wie oft passt die Zahl hinein?','Zurückrechnen mit mal.','Abziehen und die nächste Ziffer herunterholen.'],trap:'Passt es 0-mal, schreibst du mitten im Ergebnis eine 0.'},
    quantities:{title:'Größen umwandeln',merke:'kilo heißt tausend: 1 km = 1000 m, 1 kg = 1000 g. Und 1 l = 1000 ml.',steps:['1 m = 100 cm, 1 € = 100 ct, 1 cm = 10 mm.','Große in kleine Einheit: die Zahl wird größer.','Kleine in große Einheit: die Zahl wird kleiner.'],trap:'3 m 8 cm sind 3,08 m, nicht 3,8 m.'},
    time:{title:'Uhrzeit und Dauer',merke:'Eine Stunde hat 60 Minuten, nicht 100.',steps:['Geh zuerst zur nächsten vollen Stunde.','Dann die ganzen Stunden.','Zum Schluss die restlichen Minuten.'],trap:'9:50 plus 20 Minuten ist 10:10, nicht 9:70.'},
    patterns:{title:'Muster und Platzhalter',merke:'Rückwärts wird aus {add|plus} {sub|minus} und aus {mul|mal} {div|geteilt}.',steps:['Was verändert sich von einer Aufgabe zur nächsten?','Bei einem Platzhalter: rechne die Umkehraufgabe.','Bei Zeichen-Rätseln: fang dort an, wo nur ein Zeichen fehlt.'],trap:'Beim Rückwärtsrechnen kommt der letzte Schritt zuerst.'},
    shapes:{title:'Formen und Körper',merke:'Flächen sind flach. Körper kannst du in die Hand nehmen.',steps:['Ecken: Hier treffen sich Kanten.','Kanten: Hier treffen sich zwei Flächen.','Rechter Winkel: wie die Ecke eines Blattes.','Parallel: gleicher Abstand. Senkrecht: im rechten Winkel.'],trap:'Jeder Würfel ist auch ein Quader, aber nicht jeder Quader ist ein Würfel.',visual:{kind:'solid',name:'Quader'}},
    symmetry:{title:'Symmetrie',merke:'Falten! An der Symmetrieachse liegen beide Hälften genau aufeinander.',steps:['Jeder Punkt ist auf beiden Seiten gleich weit von der Achse weg.','Links und rechts tauschen, oben bleibt oben.','Muster: Wie viele Zeichen, bis es von vorn beginnt?'],trap:'Verschieben ist nicht Spiegeln.'},
    area:{title:'Umfang und Flächeninhalt',merke:'{sub|Umfang = Zaun außen herum.} {mul|Flächeninhalt = Teppich innen drin.}',steps:['Umfang: alle Seiten {add|zusammenzählen}.','Flächeninhalt: Reihen {mul|mal} Kästchen in einer Reihe.'],trap:'Frag immer: Brauche ich einen Zaun oder einen Teppich?',visual:{kind:'rect',w:6,h:4,mode:'both'}},
    cubes:{title:'Würfelgebäude',merke:'Der Bauplan verrät, wie hoch jeder Turm ist.',steps:['Alle Türme zusammenzählen.','Schachtel füllen: erst eine Schicht, dann mal Anzahl der Schichten.','Von vorn siehst du nur den höchsten Turm jeder Spalte.'],trap:'Versteckte Würfel zählen mit.',visual:{kind:'cubes',heights:[[3,2],[2,1]]}},
    scale:{title:'Maßstab und Pläne',merke:'Vom Plan zur Wirklichkeit: {mul|mal}. Von der Wirklichkeit zum Plan: {div|geteilt}.',steps:['Lies nach, wofür 1 cm steht.','Jeder Zentimeter ist ein gleich großes Stück.','2 : 1 vergrößert, 1 : 2 verkleinert.'],trap:'Die erste Zahl gehört zum Plan, die zweite zur Wirklichkeit.'},
    data:{title:'Tabellen und Diagramme',merke:'Erst Überschrift und Zahlen am Rand lesen, dann die Frage.',steps:['Wie viel zählt eine Linie?','Vom Ende der Säule gerade nach links gehen.','„Wie viel mehr“ heißt: Unterschied, also {sub|minus}.'],trap:'Eine Linie zählt nicht immer 1.'},
    chance:{title:'Zufall',merke:'Sicher = immer. Unmöglich = nie. Möglich = kann sein, muss nicht.',steps:['Zähle, was passt.','Zähle, was nicht passt.','Mehr passende heißt: wahrscheinlicher.'],trap:'Auch Unwahrscheinliches kann passieren. Es ist nicht unmöglich.',visual:{kind:'bag',red:5,blue:1}},
    combi:{title:'Kombinieren',merke:'Jedes passt zu jedem? Dann nimm {mul|mal}.',steps:['Geh der Reihe nach vor, dann vergisst du nichts.','Ein Baumdiagramm zeigt alle Wege.','Reihenfolgen: 3 · 2 · 1.'],trap:'Nicht {add|plus}: Zu jedem T-Shirt passt jede Hose.',visual:{kind:'tree',a:3,b:2}},
    riddles:{title:'Zahlenrätsel',merke:'Übersetze Satz für Satz in Rechenzeichen.',steps:['Das Doppelte: {mul|mal 2}.','Die Hälfte: {div|geteilt durch 2}.','Schreib jeden Schritt auf.'],trap:'Lies bis zum Ende, bevor du rechnest.'},
    rest:{title:'Teiler und Vielfache',merke:'Ein Teiler passt ohne Rest hinein. Ein Vielfaches steht in der Malreihe.',steps:['Teiler immer in Paaren suchen: 12 = 1 · 12 = 2 · 6 = 3 · 4.','Vielfache von 4: 4, 8, 12, 16 …'],trap:'Teiler sind höchstens so groß wie die Zahl, Vielfache mindestens.'},
    stories:{title:'Sachaufgaben knacken',merke:STORY,steps:['Was ist gesucht? Unterstreiche die Frage.','Was weiß ich? Streiche, was du nicht brauchst.','Mal eine Skizze.','Rechnen, dann prüfen: Kann das sein?'],trap:'Verlass dich nie auf ein einzelnes Wort. „Mehr“ kann plus oder minus sein!',visual:'ops'},
    storyDetect:{title:'Welcher Rechenweg passt?',merke:STORY,steps:['Stell dir die Geschichte wie einen Film vor.','Was passiert mit den Mengen?','Erst dann wählst du das Zeichen.'],trap:'Verlass dich nie auf ein einzelnes Wort. „Mehr“ kann plus oder minus sein!',visual:'ops'},
    storyPlus:{title:'Plus oder minus?',merke:'Suchst du das {add|Ganze}? Plus. Suchst du einen {sub|Teil oder den Unterschied}? Minus.',steps:['Mal einen Streifen für das Ganze.','Trag ein, was du weißt.','Wo steht das Fragezeichen?'],trap:'„{n} hat 5 mehr als ich“: Wer hat mehr? Erst überlegen, dann rechnen.'.replace('{n}','Mia'),visual:{kind:'bars',rows:[{label:'',parts:[{text:'Teil',size:3,tone:'add'},{text:'Teil',size:2,tone:'plain'}]}],total:'Ganzes'}},
    storyTimes:{title:'Mal oder geteilt?',merke:'Alles zusammen gesucht? {mul|Mal}. Das Ganze ist schon bekannt? {div|Geteilt}.',steps:['Gibt es gleich große Gruppen?','Kenne ich das Ganze schon?','Bleibt ein Rest: übrig lassen oder eins mehr nehmen?'],trap:'„6 Kraken mit je 8 Armen“ ist nicht 6 + 8. Jeder Krake bringt 8 mit.',visual:{kind:'bars',rows:[{label:'',parts:[{text:'8',size:1,tone:'mul'},{text:'8',size:1,tone:'mul'},{text:'8',size:1,tone:'mul'}]}],total:'3 · 8 = 24'}},
    storyMoney:{title:'Rechnen mit Geld',merke:'Preis für mehrere gesucht? Geh über die Eins!',steps:['Mehrere gleiche Dinge: {mul|mal}.','Verschiedene Preise: {add|plus}.','Rückgeld: {sub|minus}.','Wandle in Cent um, wenn das Komma stört.'],trap:'2,5 € gibt es nicht. Schreib 2,50 €.'},
    storyTime:{title:'Zeit-Geschichten',merke:'Was fehlt: Anfang, Ende oder Dauer? Zeichne einen Zeitstrahl.',steps:['Ende gesucht: {add|vorwärts}.','Anfang gesucht: {sub|rückwärts}.','Dauer gesucht: von Anfang bis Ende zählen.'],trap:'60 Minuten sind 1 Stunde. Nie mit 100 rechnen.',visual:{kind:'timeline',from:'Anfang',to:'Ende',length:'Dauer'}},
    storySize:{title:'Längen, Gewichte, Liter',merke:'Erst alles in die gleiche Einheit, dann rechnen.',steps:['Welche Einheiten kommen vor?','In die kleinere Einheit umwandeln.','Rechnen und am Ende wieder schön schreiben.'],trap:'3 m und 50 cm kannst du nicht einfach zusammenzählen.'},
    storyGeo:{title:'Geometrie-Geschichten',merke:'{sub|Zaun oder Rand = Umfang.} {mul|Boden oder Fliesen = Fläche.}',steps:['Mal die Figur auf.','Schreib die Längen an alle Seiten.','Außen herum oder innen drin?'],trap:'Beim Umfang zählen alle vier Seiten, nicht nur zwei.',visual:{kind:'rect',w:6,h:4,mode:'both'}},
    storyData:{title:'Daten-Geschichten',merke:'Erst ablesen und aufschreiben, dann rechnen.',steps:['Welche Zahlen brauche ich aus dem Bild?','Schreib sie heraus.','Überlege: zusammen, Unterschied oder Vielfaches?'],trap:'Beim Fahrplan zählt die Ankunft, wenn du pünktlich sein musst.'},
    storyMulti:{title:'Knifflige Aufgaben',merke:'Große Aufgaben bestehen aus kleinen. Schreib jeden Schritt einzeln auf.',steps:['Was kann ich sofort ausrechnen?','Was mache ich mit diesem Ergebnis?','Kennst du nur das Ende: rechne rückwärts.'],trap:'Nicht jede Zahl im Text wird gebraucht.'},
    precedence:{title:'Punkt vor Strich',merke:'Erst {mul|mal} und {div|geteilt}, dann {add|plus} und {sub|minus}.',steps:['Klammern kommen immer zuerst.'],trap:'3 · 4 + 2 ist 14, nicht 18.'},
    bracket:{title:'Klammern',merke:'Was in der Klammer steht, rechnest du zuerst.',steps:['Bei mehreren Klammern: ganz innen anfangen.'],trap:'2 · (3 + 4) ist 14, nicht 10.'},
    square:{title:'Quadratzahlen',merke:'Eine Zahl mal sich selbst ergibt eine Quadratzahl.',steps:['{mul|7 · 7 = 49}.','Die Wurzel fragt zurück: Welche Zahl mal sich selbst ergibt 49?'],trap:'7 · 7 ist nicht 7 · 2.'},
    roman:{title:'Römische Zahlen',merke:'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.',steps:['Kleiner hinter groß: plus. VI = 6.','Kleiner vor groß: minus. IV = 4.'],trap:'Nie mehr als drei gleiche Zeichen hintereinander.'}
  };

  var NS='http://www.w3.org/2000/svg';
  var TONE={add:'#1a7a50',sub:'#b4472d',mul:'#2463b4',div:'#7a44ad',plain:'#5f6c7b',gap:'#f2c14e'};
  function element(parent,tag,cls,text){var n=document.createElement(tag);n.className=cls||'';if(text!==undefined)n.textContent=text;parent.appendChild(n);return n;}
  function canvas(parent,w,h,label,cls){
    var svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('class','math-picture'+(cls?' '+cls:''));svg.setAttribute('role','img');svg.setAttribute('aria-label',label);parent.appendChild(svg);
    return function draw(tag,attrs,text){var n=document.createElementNS(NS,tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k]);});if(text!==undefined)n.textContent=text;svg.appendChild(n);return n;};
  }
  var INK={stroke:'currentColor','stroke-width':2.5,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'};
  function ink(more){var o={};Object.keys(INK).forEach(function(k){o[k]=INK[k];});Object.keys(more).forEach(function(k){o[k]=more[k];});return o;}
  function label(draw,x,y,text,size,more){var o={x:x,y:y,'text-anchor':'middle','font-size':size||20,'font-weight':700,fill:'currentColor'};if(more)Object.keys(more).forEach(function(k){o[k]=more[k];});draw('text',o,String(text));}
  function pts(list){return list.map(function(p){return p.join(',');}).join(' ');}
  function cellsDraw(draw,cells,size,ox,oy,fill,stroke){cells.forEach(function(c){draw('rect',{x:ox+c[0]*size,y:oy+c[1]*size,width:size,height:size,fill:fill||'#cfe2fb',stroke:stroke||'#2463b4','stroke-width':2});});}
  function extent(cells){return [Math.max.apply(null,cells.map(function(c){return c[0];}))+1,Math.max.apply(null,cells.map(function(c){return c[1];}))+1];}

  // Many equal parts do not fit on a phone: "77 77 … 8-mal" keeps the numbers readable.
  function shorten(parts){
    var chars=parts.reduce(function(s,p){return s+Math.max(2,p.text.length);},0);if(chars<=12)return parts;
    var run=parts.filter(function(p){return p.text===parts[0].text&&p.tone===parts[0].tone;});if(run.length<4)return parts;
    return [run[0],run[1],{text:'… '+run.length+'-mal',size:run[0].size*(run.length-2),tone:run[0].tone}].concat(parts.slice(run.length));
  }
  var DRAW={
    // Bar picture: what is the whole, what are the parts, where is the question mark.
    bars:function(parent,v){
      var box=element(parent,'div','bar-picture','');box.setAttribute('role','img');
      box.setAttribute('aria-label','Streifenbild: '+v.rows.map(function(r){return (r.label?r.label+': ':'')+r.parts.map(function(p){return p.text;}).join(', ');}).join('; ')+(v.total?'. Ganzes: '+v.total:'')+'.');
      if(v.total)element(box,'div','bar-total',v.total);
      v.rows.forEach(function(r){
        var row=element(box,'div','bar-row','');if(r.label)element(row,'span','bar-label',r.label);
        var track=element(row,'div','bar-track',''),largest=Math.max.apply(null,v.rows.map(function(x){return x.parts.reduce(function(s,p){return s+p.size;},0);})),sum=r.parts.reduce(function(s,p){return s+p.size;},0);
        shorten(r.parts).forEach(function(p){var part=element(track,'span','bar-part tone-'+p.tone,p.text);part.style.flexGrow=String(p.size);});
        if(sum<largest){var rest=element(track,'span','bar-part bar-empty','');rest.style.flexGrow=String(largest-sum);}
      });
      if(v.note)element(box,'div','bar-note',v.note);
    },
    ops:function(parent){
      var box=element(parent,'div','op-cards','');
      Object.keys(OPS).forEach(function(k){var card=element(box,'div','op-card tone-'+k,'');element(card,'b','',OPS[k].sign);element(card,'span','',OPS[k].hint);});
    },
    timeline:function(parent,v){
      var d=canvas(parent,400,110,'Zeitstrahl: Anfang '+v.from+', Dauer '+v.length+', Ende '+v.to+'.');
      d('path',ink({d:'M50 62 Q200 -22 350 62',stroke:TONE.mul,'stroke-dasharray':'7 6'}));
      d('line',ink({x1:20,y1:70,x2:380,y2:70}));d('circle',{cx:50,cy:70,r:7,fill:TONE.add});d('circle',{cx:350,cy:70,r:7,fill:TONE.sub});
      label(d,60,100,v.from,19);label(d,340,100,v.to,19);label(d,200,48,v.length,21);
    },
    rect:function(parent,v){
      var d=canvas(parent,320,190,'Rechteck, '+v.w+' lang und '+v.h+' breit.'),inside=v.mode!=='around',around=v.mode!=='inside';
      d('rect',{x:60,y:34,width:200,height:112,fill:inside?'#cfe2fb':'#ffffff00',stroke:around?TONE.sub:'currentColor','stroke-width':around?7:2});
      label(d,160,24,v.w,20);label(d,286,97,v.h,20);label(d,160,174,v.w,20);label(d,34,97,v.h,20);
      if(inside)label(d,160,around?88:97,'innen: Fläche',18,{fill:TONE.mul});if(around)label(d,160,inside?114:97,'außen herum: Umfang',16,{fill:TONE.sub});
    },
    grid:function(parent,v){
      var e=extent(v.cells),size=Math.min(34,300/e[0],190/e[1]),pad=v.labels?34:12,w=e[0]*size+pad*2,h=e[1]*size+pad*2,d=canvas(parent,w,h,'Figur im Kästchengitter: '+e[0]+' Kästchen breit, '+e[1]+' hoch.','picture-small');
      cellsDraw(d,v.cells,size,pad,pad,v.outline?'#fbe3db':null,v.outline?'#d79a88':null);
      if(v.outline)v.cells.forEach(function(c){[[1,0,1,0,1,1],[-1,0,0,0,0,1],[0,1,0,1,1,1],[0,-1,0,0,1,0]].forEach(function(s){
        if(!v.cells.some(function(o){return o[0]===c[0]+s[0]&&o[1]===c[1]+s[1];}))d('line',{x1:pad+(c[0]+s[2])*size,y1:pad+(c[1]+s[3])*size,x2:pad+(c[0]+s[4])*size,y2:pad+(c[1]+s[5])*size,stroke:TONE.sub,'stroke-width':4,'stroke-linecap':'round'});});});
      if(v.labels){label(d,w/2,22,v.labels[0],15);label(d,w-16,h/2,v.labels[1],15,{transform:'rotate(90 '+(w-16)+' '+h/2+')'});}
    },
    solid:function(parent,v){
      var d=canvas(parent,260,180,'Körper: '+v.name,'picture-small'),back={'stroke-dasharray':'6 6',opacity:.6};
      function line(a,b,hidden){var o=ink({x1:a[0],y1:a[1],x2:b[0],y2:b[1]});if(hidden)Object.keys(back).forEach(function(k){o[k]=back[k];});d('line',o);}
      if(v.name==='Würfel'||v.name==='Quader'){
        var w=v.name==='Würfel'?95:150,h=v.name==='Würfel'?95:80,x=v.name==='Würfel'?55:30,y=65,o=v.name==='Würfel'?42:45,f=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],b=f.map(function(p){return [p[0]+o,p[1]-o];});
        d('polygon',{points:pts([f[0],f[1],f[2],f[3]]),fill:'#cfe2fb'});d('polygon',{points:pts([f[0],b[0],b[1],f[1]]),fill:'#e6f0fd'});d('polygon',{points:pts([f[1],b[1],b[2],f[2]]),fill:'#aecdf4'});
        [0,1,2,3].forEach(function(i){var n=(i+1)%4;line(f[i],f[n]);line(b[i],b[n],i===2||i===3);line(f[i],b[i],i===3);});
      }else if(v.name==='Pyramide'){
        var p=[[35,150],[165,150],[220,105],[90,105]],t=[128,18];d('polygon',{points:pts([p[0],p[1],t]),fill:'#cfe2fb'});d('polygon',{points:pts([p[1],p[2],t]),fill:'#aecdf4'});
        line(p[0],p[1]);line(p[1],p[2]);line(p[2],p[3],true);line(p[3],p[0],true);p.forEach(function(q,i){line(q,t,i===3);});
      }else{
        var a=[[35,150],[125,150],[80,60]],c=a.map(function(q){return [q[0]+95,q[1]-35];});d('polygon',{points:pts(a),fill:'#cfe2fb'});d('polygon',{points:pts([a[1],c[1],c[2],a[2]]),fill:'#aecdf4'});
        line(a[0],a[1]);line(a[1],a[2]);line(a[2],a[0]);line(c[0],c[1],true);line(c[1],c[2]);line(c[2],c[0],true);line(a[0],c[0],true);line(a[1],c[1]);line(a[2],c[2]);
      }
    },
    poly:function(parent,v){var s=30,d=canvas(parent,v.w*s+30,v.h*s+30,'Vieleck mit '+v.points.length+' Ecken.','picture-small');d('polygon',ink({points:pts(v.points.map(function(p){return [p[0]*s+15,p[1]*s+15];})),fill:'#cfe2fb'}));},
    lines:function(parent,v){
      var d=canvas(parent,280,170,'Zwei Geraden g und h.','picture-small');
      function line(cx,cy,deg,name){var r=deg*Math.PI/180,x=Math.cos(r)*115,y=Math.sin(r)*115,k=deg%180===90||Math.abs(y)>75?75/Math.abs(y):1;d('line',ink({x1:cx-x*k,y1:cy-y*k,x2:cx+x*k,y2:cy+y*k,stroke:name==='g'?TONE.mul:TONE.sub,'stroke-width':4}));label(d,cx+x*k*.88+(Math.abs(x)<40?14:0),cy+y*k*.88-9,name,18);}
      if(v.turn){line(140,85,v.angle,'g');line(140,85,v.angle+v.turn,'h');}else{line(140,58,v.angle,'g');line(140,116,v.angle,'h');}
    },
    net:function(parent,v){
      var e=extent(v.cells),s=Math.min(42,290/e[0],200/e[1]),d=canvas(parent,e[0]*s+8,e[1]*s+8,'Netz aus sechs Quadraten.','picture-small');cellsDraw(d,v.cells,s,4,4);
      if(v.letters)v.cells.forEach(function(c,i){if(i===v.mark)d('rect',{x:4+c[0]*s,y:4+c[1]*s,width:s,height:s,fill:TONE.gap,stroke:TONE.mul,'stroke-width':2});label(d,4+(c[0]+.5)*s,4+(c[1]+.5)*s+7,v.letters[i],20,i===v.mark?{fill:'#2d2d3a'}:{fill:'#17375f'});});
    },
    figure:function(parent,v){
      var d=canvas(parent,200,170,'Figur','picture-small'),f={fill:'#cfe2fb',stroke:TONE.mul,'stroke-width':3,'stroke-linejoin':'round'},hex=[];
      function poly(p){f.points=pts(p);d('polygon',f);}
      for(var i=0;i<6;i++)hex.push([100+70*Math.cos(i*Math.PI/3),85+70*Math.sin(i*Math.PI/3)]);
      if(v.name==='square')poly([[40,25],[160,25],[160,145],[40,145]]);
      else if(v.name==='rect')poly([[20,45],[180,45],[180,125],[20,125]]);
      else if(v.name==='triangle')poly([[100,20],[175,150],[25,150]]);
      else if(v.name==='parallelogram')poly([[60,40],[185,40],[140,130],[15,130]]);
      else if(v.name==='hexagon')poly(hex);
      else if(v.name==='arrow')poly([[15,65],[110,65],[110,30],[185,85],[110,140],[110,105],[15,105]]);
      else{f.d='M100 150 C10 90 20 25 62 25 C85 25 97 40 100 55 C103 40 115 25 138 25 C180 25 190 90 100 150Z';d('path',f);}
    },
    mirror:function(parent,v){
      var s=26,w=v.w*s,h=v.h*s,d=canvas(parent,w*2+56,h+16,'Figur links neben einer roten Symmetrieachse.','picture-small'),k;
      function panel(dd,cells,x){for(var y=0;y<v.h;y++)for(var i=0;i<v.w;i++)dd('rect',{x:x+i*s,y:8+y*s,width:s,height:s,fill:'#ffffff',stroke:'#b8c4d3'});cellsDraw(dd,cells,s,x,8);}
      panel(d,v.cells,28);panel(d,[],28+w);label(d,28+w*1.5,8+h/2+10,'?',32,{fill:'#5f6c7b'});d('line',{x1:28+w,y1:0,x2:28+w,y2:h+16,stroke:'#c8261c','stroke-width':5});
      var row=element(parent,'div','picture-options','');
      for(k=0;k<v.options.length;k++){var one=element(row,'div','picture-option','');element(one,'b','','ABC'.charAt(k));panel(canvas(one,w+8,h+16,'Bild '+'ABC'.charAt(k)),v.options[k],4);}
    },
    plan:function(parent,v){
      var s=48,rows=v.heights.length,cols=v.heights[0].length,d=canvas(parent,cols*s+20,rows*s+(v.arrow?62:20),'Bauplan: '+v.heights.map(function(r){return r.join(' ');}).join(', ')+(v.arrow?'. Blick von unten (vorn).':'.'),'picture-small');
      v.heights.forEach(function(r,y){r.forEach(function(n,x){d('rect',{x:10+x*s,y:10+y*s,width:s,height:s,fill:n?'#fff3d1':'#ffffff',stroke:'#a5731a','stroke-width':2});label(d,10+(x+.5)*s,10+(y+.5)*s+8,n,24,{fill:'#4a3408'});});});
      if(v.arrow)label(d,10+cols*s/2,rows*s+48,'↑ vorn',20);
    },
    cubes:function(parent,v){
      // Isometric view from the front right. Draw back to front, left to right, bottom to top.
      var a=30,b=17,c=34,rows=v.heights.length,cols=v.heights[0].length,top=Math.max.apply(null,v.heights.map(function(r){return Math.max.apply(null,r);})),ox=rows*a+12,oy=top*c+12,d=canvas(parent,(rows+cols)*a+24,(rows+cols)*b+top*c+24,'Würfelgebäude aus Türmen: '+v.heights.map(function(r){return r.join(' ');}).join(', ')+'.','picture-small');
      function p(x,y,z){return [ox+(x-y)*a,oy+(x+y)*b-z*c];}
      for(var y=0;y<rows;y++)for(var x=0;x<cols;x++)for(var z=0;z<v.heights[y][x];z++){
        [[[p(x,y,z+1),p(x+1,y,z+1),p(x+1,y+1,z+1),p(x,y+1,z+1)],'#ffe3a3'],[[p(x,y+1,z+1),p(x+1,y+1,z+1),p(x+1,y+1,z),p(x,y+1,z)],'#eeb550'],[[p(x+1,y,z+1),p(x+1,y+1,z+1),p(x+1,y+1,z),p(x+1,y,z)],'#cf9330']].forEach(function(f){d('polygon',{points:pts(f[0]),fill:f[1],stroke:'#6b4a10','stroke-width':1.6,'stroke-linejoin':'round'});});
      }
    },
    map:function(parent,v){
      var s=36,d=canvas(parent,6*s+42,6*s+42,'Plan mit den Spalten A bis F und den Zeilen 1 bis 6. Start in '+'ABCDEF'.charAt(v.start[0])+v.start[1]+'.','picture-small'),i,j;
      for(i=0;i<6;i++){for(j=0;j<6;j++)d('rect',{x:34+i*s,y:6+j*s,width:s,height:s,fill:(i+j)%2?'#e3f3e6':'#f4fbf5',stroke:'#8bb894'});label(d,34+(i+.5)*s,6*s+32,'ABCDEF'.charAt(i),18);label(d,18,6+(5.5-i)*s+7,i+1,18);}
      d('circle',{cx:34+(v.start[0]+.5)*s,cy:6+(6.5-v.start[1])*s,r:12,fill:TONE.sub,stroke:'#fff','stroke-width':3});
    },
    bar:function(parent,v){
      var lines=10,d=canvas(parent,420,270,'Säulendiagramm '+v.title+': '+v.names.map(function(n,i){return n+' '+v.values[i];}).join(', ')+'.'),i,color=['#2463b4','#1a7a50','#b4472d','#7a44ad'];
      label(d,230,20,v.title,17);
      for(i=0;i<=lines;i++){var y=235-i*20;d('line',{x1:52,y1:y,x2:410,y2:y,stroke:i?'#cdd5df':'currentColor','stroke-width':i?1:2});if(i%2===0)label(d,44,y+5,i*v.step,15,{'text-anchor':'end','font-weight':500});}
      v.values.forEach(function(n,k){var h=n/v.step*20;d('rect',{x:74+k*86,y:235-h,width:52,height:h,rx:3,fill:color[k]});label(d,100+k*86,258,v.names[k],16);});
    },
    table:function(parent,v){
      var t=element(parent,'table','data-table',''),h=element(t,'tr','','');v.head.forEach(function(x){element(h,'th','',x);});
      v.rows.forEach(function(r){var tr=element(t,'tr','','');r.forEach(function(x){element(tr,'td',x==='?'?'missing':'',String(x));});});
    },
    bag:function(parent,v){
      var all=[],i,d=canvas(parent,260,190,'Säckchen mit '+v.red+' roten und '+v.blue+' blauen Kugeln.','picture-small');
      for(i=0;i<v.red;i++)all.push('r');for(i=0;i<v.blue;i++)all.push('b');all=all.map(function(x,k){return [x,(k*7)%Math.max(1,all.length)+k/100];}).sort(function(x,y){return x[1]-y[1];});
      d('path',{d:'M95 30 Q130 46 165 30 L176 48 Q250 90 228 160 Q215 184 130 184 Q45 184 32 160 Q10 90 84 48Z',fill:'#f4e8d4',stroke:'#8a6a3b','stroke-width':3});d('path',{d:'M84 48 Q130 64 176 48',fill:'none',stroke:'#8a6a3b','stroke-width':5});
      all.forEach(function(x,k){var row=Math.floor(k/5),n=Math.min(5,all.length-row*5),cx=130+(k%5-(n-1)/2)*35,cy=160-row*34;d('circle',{cx:cx,cy:cy,r:15,fill:x[0]==='r'?'#c8261c':'#2463b4',stroke:'#fff','stroke-width':2});label(d,cx,cy+5,x[0],14,{fill:'#fff'});});
    },
    wheels:function(parent,v){
      var d=canvas(parent,340,185,'Zwei Glücksräder mit je '+v.fields+' Feldern. Rad A hat '+v.red[0]+' rote, Rad B '+v.red[1]+' rote Felder.');
      v.red.forEach(function(n,w){var cx=85+w*170,cy=88;for(var i=0;i<v.fields;i++){var a=i*2*Math.PI/v.fields,b=(i+1)*2*Math.PI/v.fields;d('path',{d:'M'+cx+' '+cy+' L'+(cx+72*Math.cos(a))+' '+(cy+72*Math.sin(a))+' A72 72 0 0 1 '+(cx+72*Math.cos(b))+' '+(cy+72*Math.sin(b))+'Z',fill:i<n?'#c8261c':'#e8edf3',stroke:'#4a5563','stroke-width':2});}
        d('circle',{cx:cx,cy:cy,r:9,fill:'#4a5563'});label(d,cx,182,'ABC'.charAt(w),20);});
    },
    tree:function(parent,v){
      var d=canvas(parent,360,170,'Baumdiagramm: '+v.a+' Äste, jeder teilt sich in '+v.b+'.'),n=v.a*v.b,i,j;
      for(i=0;i<v.a;i++){var x=360*(i+.5)/v.a;d('line',ink({x1:180,y1:18,x2:x,y2:75}));for(j=0;j<v.b;j++){var y=360*(i*v.b+j+.5)/n;d('line',ink({x1:x,y1:75,x2:y,y2:140}));d('rect',{x:y-13,y:136,width:26,height:24,rx:6,fill:['#1a7a50','#f2c14e','#7a44ad'][j]});}d('circle',{cx:x,cy:75,r:15,fill:['#2463b4','#b4472d','#5f6c7b'][i%3]});}
      d('circle',{cx:180,cy:16,r:8,fill:'currentColor'});
    }
  };
  function draw(parent,visual){if(visual==='ops'){DRAW.ops(parent);return true;}if(!visual||!DRAW[visual.kind])return false;DRAW[visual.kind](parent,visual);return true;}
  // "{mul|3 · 8}" becomes a coloured span; everything else stays plain text.
  function rich(parent,text){
    var re=/\{(\w+)\|([^}]*)\}/g,m,at=0;
    while((m=re.exec(text))){if(m.index>at)parent.appendChild(document.createTextNode(text.slice(at,m.index)));element(parent,'span','ink-'+m[1],m[2]);at=m.index+m[0].length;}
    if(at<text.length)parent.appendChild(document.createTextNode(text.slice(at)));
  }
  function render(parent,key){
    var l=LESSONS[key];if(!l)return false;
    parent.textContent='';element(parent,'h3','',l.title);
    var merke=element(parent,'p','lesson-merke','');element(merke,'b','','Merke: ');rich(merke,l.merke);
    if(l.visual)draw(parent,l.visual);
    var list=element(parent,'ol','lesson-steps','');l.steps.forEach(function(s){rich(element(list,'li','',''),s);});
    if(l.trap){var trap=element(parent,'p','lesson-trap','');element(trap,'b','','Nicht verwechseln: ');rich(trap,l.trap);}
    return true;
  }
  root.MathLessons={lessons:LESSONS,ops:OPS,draw:draw,kinds:Object.keys(DRAW),rich:rich,render:render};
})(typeof window !== 'undefined' ? window : globalThis);
