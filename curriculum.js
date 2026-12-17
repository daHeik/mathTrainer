/* Eigene, variierte Aufgaben zu den fotografierten Lernzielen. Keine Buchbilder. */
(function(root){
  'use strict';
  var chapters = {
    terms:{label:'Fachbegriffe',types:['roles','operation','result','translate']},
    multiply:{label:'Halbschriftlich multiplizieren',types:['split','shortcut','tens','double','star','starGap']},
    divide:{label:'Halbschriftlich dividieren',types:['tens','inverse','relation']},
    rest:{label:'Dividieren mit Rest',types:['division','proof','baskets','divisors','prime','multiple','digitRest']},
    numbers:{label:'Zahlenraum bis 10.000',types:['place','decompose','bundle','digits','counters','move','crossSum','word','writeWord','line','neighbor','previous','next','sequence','sequenceRule','blocks']},
    stories:{label:'Sachaufgaben',types:['multiply','divide','rest','roundUp','twoStep','question','money']},
    // Grade 4 Bavaria (LehrplanPLUS 3/4).
    colAdd:{label:'Schriftlich addieren',types:['three','four','five','mixed','addends']},
    colSub:{label:'Schriftlich subtrahieren',types:['plain','borrow','zeros','big','mixed']},
    colMul:{label:'Schriftlich multiplizieren',types:['one','oneBig','two','twoBig','zero']},
    colDiv:{label:'Schriftlich dividieren (Endform)',types:['plain','big','rest','zero','ten']},
    quantities:{label:'Größen umwandeln',types:['length','weight','volume','money','commaLength','commaMoney','fraction','compare','price']},
    time:{label:'Zeit und Zeitspannen',types:['units','end','duration','start','fraction']},
    million:{label:'Zahlen bis 1 Million',types:['place','decompose','complete','neighbor','compare','line','sequence','word','writeWord']},
    numberLine:{label:'Nachbarzahlen am Zahlenstrahl',types:['thousand','tenThousand','hundredThousand','gap','table']},
    estimate:{label:'Überschlag und Kontrolle',types:['round','sum','difference','product','plausible','findError','inverse']}
  };
  // The six older chapters use their own generator below.
  var baseChapters=['terms','multiply','divide','rest','numbers','stories'];
  // grade4.js adds chapters and types here. Its generator answers first; null falls back to the one in this file.
  var extensions={};
  function extend(added,generator){
    Object.keys(added).forEach(function(c){
      if(!chapters[c])chapters[c]=added[c];
      else added[c].types.forEach(function(t){if(chapters[c].types.indexOf(t)===-1)chapters[c].types.push(t);});
      extensions[c]=generator;
    });
  }
  function number(a,b){return a+Math.floor(Math.random()*(b-a+1));}
  function pick(a){return a[number(0,a.length-1)];}
  function digitSum(n){return String(n).split('').reduce(function(s,d){return s+Number(d);},0);}
  function word(n){
    var small=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'];
    if(n<20)return small[n];
    if(n<100)return (n%10?(n%10===1?'ein':small[n%10])+'und':'')+['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'][Math.floor(n/10)];
    if(n<1000)return (Math.floor(n/100)===1?'ein':small[Math.floor(n/100)])+'hundert'+(n%100?word(n%100):'');
    if(n===1000000)return 'eine Million';
    // "einhundertein" + "tausend", not "einhunderteinstausend".
    return (Math.floor(n/1000)===1?'ein':word(Math.floor(n/1000)).replace(/eins$/,'ein'))+'tausend'+(n%1000?word(n%1000):'');
  }
  // From five digits on, groups of three are separated by a narrow space.
  function show(n){var t=String(n);return n>=10000?t.replace(/\B(?=(\d{3})+$)/g,'\u202f'):t;}
  function comma(cents){return Math.floor(cents/100)+','+(cents%100<10?'0':'')+cents%100;}
  function clock(minutes){var h=Math.floor(minutes/60)%24,m=minutes%60;return h+':'+(m<10?'0':'')+m;}
  function digitsOf(n){return String(n).split('').map(Number);}
  // Long division as written in Bavarian schools: per place a subtraction and the next digit brought down.
  function divisionSteps(dividend,divisor){
    var d=digitsOf(dividend),current=0,started=false,steps=[];
    for(var i=0;i<d.length;i++){
      current=current*10+d[i];
      var q=Math.floor(current/divisor);
      if(!started&&!q&&i<d.length-1)continue;
      started=true;
      var product=q*divisor;current-=product;
      var more=i<d.length-1;
      steps.push({column:i,product:product,below:more?current*10+d[i+1]:current,belowColumn:more?i+1:i});
    }
    return steps;
  }
  // Does the subtraction need unbundling, and does it have to pass a zero?
  function borrows(a,b){return String(b).split('').reverse().some(function(v,i){return Number(v)>Math.floor(a/Math.pow(10,i))%10;});}
  function writtenTask(chapter,type){
    var a,b,numbers,column;
    if(chapter==='colAdd'){
      var size={three:[100,899],four:[1000,8999],five:[10000,89999],mixed:[10000,99999],addends:[100,9999]}[type];
      a=number(size[0],size[1]);b=type==='mixed'?number(100,9999):number(size[0],size[1]);
      numbers=type==='addends'?[a,b,number(size[0],size[1])]:[a,b];
      column={op:'add',numbers:numbers,result:numbers.reduce(function(x,y){return x+y;},0)};
    }else if(chapter==='colSub'){
      if(type==='plain'){a=number(5,9)*100+number(5,9)*10+number(5,9);b=number(1,4)*100+number(0,4)*10+number(0,4);}
      else if(type==='zeros'){var ones=number(0,8);a=number(2,9)*1000+ones;b=number(11,98)*10+number(ones+1,9);}
      else{
        var range={borrow:[1000,9999],big:[100000,999999],mixed:[10000,99999]}[type];
        a=number(range[0],range[1]);b=type==='mixed'?number(100,9999):number(Math.floor(range[0]/10),a-1);
        if(!borrows(a,b)){a=type==='borrow'?5234:type==='big'?532041:40213;b=type==='borrow'?2768:type==='big'?187465:7586;}
      }
      column={op:'sub',numbers:[a,b],result:a-b};
    }else if(chapter==='colMul'){
      if(type==='one'){a=number(102,999);b=number(2,9);}
      else if(type==='oneBig'){a=number(1002,9999);b=number(2,9);}
      else if(type==='two'){a=number(23,99);b=number(12,99);}
      else if(type==='twoBig'){a=number(102,999);b=number(12,99);}
      else{a=number(1,9)*100+number(1,9);b=pick([number(2,9)*10,number(12,99)]);}
      if(b>10&&b%10===0&&type!=='zero')b+=number(1,9);
      column={op:'mul',numbers:[a,b],result:a*b,partials:b>9?[a*Math.floor(b/10)*10,a*(b%10)]:null};
    }else{
      var divisor=type==='ten'?10:number(2,9),quotient,rest=0;
      if(type==='big')quotient=number(1001,Math.floor(99999/divisor));
      else if(type==='zero'){quotient=number(1,9)*100+number(1,9);}
      else quotient=number(102,Math.floor(9999/divisor));
      if(type==='rest'||type==='ten')rest=number(1,divisor-1);
      var dividend=quotient*divisor+rest;
      column={op:'div',dividend:dividend,divisor:divisor,quotient:quotient,rest:rest,steps:divisionSteps(dividend,divisor)};
    }
    var sign={add:' + ',sub:' − ',mul:' · '}[column.op],prompt,explanation,solution;
    if(column.op==='div'){
      prompt='Rechne schriftlich: '+show(column.dividend)+' : '+column.divisor;
      solution=show(column.quotient)+(column.rest?' R '+column.rest:'');
      explanation='Probe: '+show(column.quotient)+' · '+column.divisor+(column.rest?' + '+column.rest:'')+' = '+show(column.dividend)+'.';
    }else{
      prompt='Rechne schriftlich: '+column.numbers.map(show).join(sign);
      solution=show(column.result);
      explanation=column.partials?'Teilprodukte: '+show(column.partials[0])+' und '+show(column.partials[1])+'.':
        column.op==='sub'?'Probe: '+show(column.result)+' + '+show(column.numbers[1])+' = '+show(column.numbers[0])+'.':
        column.numbers.map(show).join(sign)+' = '+solution+'.';
    }
    column.solution=solution;
    return {prompt:prompt,fields:[],explanation:explanation,visual:null,column:column};
  }
  // Number line with balloons: the line always spans two big units, small ticks are a tenth of a big one.
  // "find": balloons hang on the line, the numbers are asked. "place": the numbers are given, balloons are set.
  var LINE_UNITS={thousand:1000,tenThousand:10000,hundredThousand:100000};
  var NEIGHBOR_UNITS=[[1,'Einer'],[10,'Zehner'],[100,'Hunderter'],[1000,'Tausender'],[10000,'Zehntausender'],[100000,'Hunderttausender']];
  // Table with five columns: two smaller neighbours, the number, two larger neighbours. A number that is
  // itself a whole unit has neighbours one full unit away on both sides.
  function neighborTable(){
    var unit=pick(NEIGHBOR_UNITS),step=unit[0],whole=step>1&&Math.random()<.35,n,below,above;
    for(;;){
      n=whole?number(1,1000000/step-1)*step:number(10000,999999);
      if(!whole&&step>1&&n%step===0)continue;
      below=n%step?n-n%step:n-step;above=n-n%step+step;
      if(below-step>=0&&above+step<=1000000)break;
    }
    var values=[below-step,below,above,above+step],labels=['Zweiter kleinerer Nachbar','Erster kleinerer Nachbar','Erster größerer Nachbar','Zweiter größerer Nachbar'];
    var explanation=(n%step===0?show(n)+' ist selbst ein ganzer '+unit[1]+'. Seine Nachbar-'+unit[1]+' liegen darum eine ganze Einheit ('+show(step)+') darunter und darüber: '+show(below)+' und '+show(above)+'. ':
      'Die Nachbar-'+unit[1]+' von '+show(n)+' sind '+show(below)+' (darunter) und '+show(above)+' (darüber). ')+'Dann geht es in Schritten von '+show(step)+' weiter.';
    return {prompt:'Trage die Nachbar-'+unit[1]+' von '+show(n)+' ein.',
      fields:values.map(function(v,i){return {label:labels[i],value:String(v)};}),explanation:explanation,visual:null,placeTable:false,
      neighborTable:{number:n,unit:unit[1],step:step},coach:{kind:'table',n:n,unit:unit[1],step:step,below:below,above:above,whole:n%step===0}};
  }
  // "gap": how far is a number from its neighbours? Whole units are asked on purpose, they are a full unit from both.
  function gapTask(type){
    var big=LINE_UNITS[type],small=big/10,whole=Math.random()<.35,n,lo,below,above,names={thousand:'Tausender',tenThousand:'Zehntausender',hundredThousand:'Hunderttausender'}[type];
    if(whole){n=number(1,1000000/big-1)*big;lo=n-big;below=n-big;above=n+big;}
    else{
      var base=number(0,1000000/big-1)*big,options=[];
      n=base+number(1,9)*small;below=base;above=base+big;
      if(base+2*big<=1000000)options.push(base);
      if(base>=big)options.push(base-big);
      lo=pick(options);
    }
    var down=n-below,up=above-n;
    var explanation=(whole?show(n)+' ist selbst ein ganzer '+names+'. Die Nachbarn liegen darum auf beiden Seiten eine ganze Einheit weit weg: '+show(below)+' und '+show(above)+'. ':
      'Die Nachbar-'+names+' von '+show(n)+' sind '+show(below)+' und '+show(above)+'. ')+show(n)+' − '+show(below)+' = '+show(down)+' und '+show(above)+' − '+show(n)+' = '+show(up)+'.';
    return {prompt:'Ballon A hängt bei '+show(n)+'. Wie weit ist er von den benachbarten '+names+'n entfernt?',
      fields:[{label:'Abstand zum kleineren Nachbarn',value:String(down)},{label:'Abstand zum größeren Nachbarn',value:String(up)}],
      explanation:explanation,visual:{kind:'balloons',mode:'find',lo:lo,big:big,small:small,balloons:[{label:'A',value:n}]},placeTable:false,balloons:'gap',
      coach:{kind:'gap',n:n,big:big,names:names,below:below,above:above,whole:whole}};
  }
  // Stage 1: find / place ('thousand' ... 'hundredThousand'); stage 2: 'gap'; stage 3: 'table'. app.js unlocks them in this order.
  function balloonTask(type,options){
    if(type==='table')return neighborTable();
    if(type==='gap')return gapTask(pick(['thousand','tenThousand','hundredThousand']));
    var mode=pick(['find','place']);
    var big=LINE_UNITS[type],small=big/10,lo=number(type==='thousand'?1:0,1000000/big-2)*big,count=Math.max(1,Math.min(3,Math.floor(options&&options.balloons)||3)),at=[];
    // Three different small ticks inside the line, never on a big tick and never closer than three ticks.
    while(at.length<count){
      var t=number(1,19);
      if(t===10||at.some(function(o){return Math.abs(o-t)<3;}))continue;
      at.push(t);
    }
    at.sort(function(x,y){return x-y;});
    var balloons=at.map(function(t,i){return {label:'ABCDE'.charAt(i),value:lo+t*small};});
    var fields=balloons.map(function(b){return {label:'Ballon '+b.label,value:String(b.value)};});
    var names={thousand:'Tausender',tenThousand:'Zehntausender',hundredThousand:'Hunderttausender'}[type];
    var prompt=mode==='find'
      ?(count===1?'Welche Zahl gehört zum Luftballon A?':'Welche Zahlen gehören zu den Luftballons '+balloons.map(function(b){return b.label;}).join(', ').replace(/, ([^,]*)$/,' und $1')+'?')
      :(count===1?'Setze den Luftballon an die Stelle, die zu seiner Zahl gehört.':'Setze jeden Luftballon an die Stelle, die zu seiner Zahl gehört.');
    var explanation='Ein kleiner Strich ist '+show(small)+', ein großer Strich '+show(big)+'. Zähle die kleinen Striche ab dem großen Strich links vom Ballon: Er zeigt den Nachbar-'+names+'.';
    return {prompt:prompt,fields:fields,explanation:explanation,visual:{kind:'balloons',mode:mode,lo:lo,big:big,small:small,balloons:balloons},placeTable:false,balloons:mode,weight:count,coach:{kind:mode,lo:lo,big:big,small:small,names:names,balloons:balloons}};
  }
  // Short, kind feedback for a wrong answer: what probably went wrong, how to do it, and a memory aid.
  // values: the child's answers as numbers, in the order of exercise.fields (for "place" the values of the chosen ticks).
  function coach(exercise,values){
    var c=exercise&&exercise.coach;if(!c||!values)return '';
    function close(v,w){return Math.abs(v-w)<.5;}
    var tips=[],merke='';
    if(c.kind==='find'||c.kind==='place'){
      var counting='Zähle die Sprünge zwischen den Strichen, nicht die Striche selbst – wie bei Treppenstufen: Der Boden zählt nicht als Stufe.';
      c.balloons.forEach(function(b,i){
        var v=values[i];if(!isFinite(v)||close(v,b.value))return;
        var left=Math.floor(b.value/c.big)*c.big,k=(b.value-left)/c.small,delta=Math.round((v-b.value)/c.small),who='Ballon '+b.label+': ';
        if(c.kind==='find'&&v%c.big===0&&v!==b.value)tips.push(who+'Du hast einen großen Strich abgelesen ('+show(v)+'). Der Ballon hängt '+(b.value>v?'rechts':'links')+' davon. Zähle von dort die kleinen Striche, jeder zählt '+show(c.small)+'.');
        else if(Math.abs(delta)===1)tips.push(who+'Du bist genau einen Strich daneben. '+counting);
        else if(v>0&&(v*10===b.value||v===b.value*10))tips.push(who+'Die Nullen stimmen nicht. Ein kleiner Strich ist '+show(c.small)+', ein großer '+show(c.big)+'.');
        else if(c.kind==='place'&&Math.abs(delta)>=2&&Math.abs(delta)<=18&&((v-c.lo)/c.small%10)+((b.value-c.lo)/c.small%10)===10)tips.push(who+'Das sieht gespiegelt aus: Du hast vom falschen großen Strich aus gezählt. Zahlen wachsen nach rechts, wie auf dem Lineal.');
        else tips.push(who+'Suche erst die zwei großen Striche, zwischen denen die Zahl liegt: '+show(left)+' und '+show(left+c.big)+'. Von '+show(left)+' aus sind es '+k+' kleine Striche zu je '+show(c.small)+': '+show(left)+' + '+k+' · '+show(c.small)+' = '+show(b.value)+'.');
      });
      merke='Merke: Erst den Abschnitt suchen (zwischen welchen großen Strichen?), dann zählen. Nach rechts wird es immer mehr.';
      tips=tips.slice(0,2);
    }else if(c.kind==='gap'){
      var down=c.n-c.below,up=c.above-c.n,dv=values[0],uv=values[1];
      if(c.whole&&(dv===0||uv===0))tips.push(show(c.n)+' ist selbst ein ganzer '+c.names+'. Der Nachbar ist nie die Zahl selbst, sondern der davor ('+show(c.below)+') und der danach ('+show(c.above)+'). Beide sind eine ganze Einheit weit weg: '+show(c.big)+'.');
      else if(close(dv,up)&&close(uv,down)&&down!==up)tips.push('Die beiden Abstände sind vertauscht. Zum kleineren Nachbarn geht es nach links: '+show(c.n)+' − '+show(c.below)+' = '+show(down)+'. Zum größeren nach rechts: '+show(c.above)+' − '+show(c.n)+' = '+show(up)+'.');
      else if(dv+uv!==(c.whole?2*c.big:c.big))tips.push('Mach die Probe: Die beiden Abstände ergeben zusammen '+(c.whole?'zwei ganze Einheiten ('+show(2*c.big)+')':'genau eine ganze Einheit ('+show(c.big)+')')+'. Bei dir kommt '+(isFinite(dv+uv)?show(dv+uv):'etwas anderes')+' heraus.');
      else tips.push('Rechne immer groß minus klein: '+show(c.n)+' − '+show(c.below)+' = '+show(down)+' und '+show(c.above)+' − '+show(c.n)+' = '+show(up)+'.');
      merke=c.whole?'Merke: Dein eigenes Haus ist nicht dein Nachbar. Ein ganzer '+c.names+' hat links und rechts je einen vollen Schritt bis zum Nachbarn.':'Merke: Die Probe rettet dich – beide Abstände zusammen ergeben genau '+show(c.big)+'.';
    }else if(c.kind==='table'){
      var v=values,zeros=String(c.step).length-1;
      if(c.whole&&v.some(function(x){return x===c.n;}))tips.push(show(c.n)+' ist selbst ein ganzer '+c.unit+'. Die Zahl ist nicht ihr eigener Nachbar: Die Nachbarn sind '+show(c.below)+' und '+show(c.above)+'.');
      else if(c.step>1&&v.some(function(x){return isFinite(x)&&x%c.step!==0;}))tips.push('Nachbar-'+c.unit+' sind glatte Zahlen: Sie enden auf '+['','eine Null','zwei Nullen','drei Nullen','vier Nullen','fünf Nullen'][zeros]+'. Alles rechts von der '+c.unit+'stelle wird zu Nullen.');
      else if(close(v[0],c.above+c.step)&&close(v[3],c.below-c.step)||close(v[1],c.above)&&close(v[2],c.below))tips.push('Links stehen die kleineren, rechts die größeren Zahlen – wie am Zahlenstrahl: Nach rechts wird es mehr.');
      else if(close(v[1],c.below)&&close(v[2],c.above))tips.push('Die ersten Nachbarn stimmen! Dann geht es in gleichen Schritten weiter: '+show(c.step)+' weniger nach links, '+show(c.step)+' mehr nach rechts.');
      else if(v[1]>=c.n||v[2]<=c.n)tips.push('Der Nachbar links muss kleiner als '+show(c.n)+' sein, der rechts größer.');
      else tips.push('Mach aus '+show(c.n)+' die glatte Zahl darunter: '+show(c.below)+'. Eine Stufe höher ist '+show(c.above)+'. Dann geht es in Schritten von '+show(c.step)+' weiter.');
      merke=c.step===1?'Merke: Vorgänger ist eins weniger, Nachfolger eins mehr.':'Merke: Wie ein Sandwich – die Zahl liegt als Belag zwischen zwei glatten Brotscheiben. Die Nachbarn sind wie Treppenstufen, jede genau '+show(c.step)+' höher.';
    }
    return tips.length||merke?tips.join(' ')+' '+merke:'';
  }
  function gradeFour(chapter,type,options){
    if(chapter.indexOf('col')===0)return writtenTask(chapter,type);
    if(chapter==='numberLine')return balloonTask(type,options);
    var prompt='',fields=[],explanation='',visual=null,placeTable=false,a,b,c,n;
    function numeric(label,value){fields.push({label:label,value:String(value)});}
    function choice(label,value,options){fields.push({label:label,value:String(value),options:options.map(String)});}
    function decimal(label,value){fields.push({label:label,value:value,format:'decimal'});}
    if(chapter==='quantities'){
      if(type==='length'){
        var l=pick([['km','m',1000],['m','cm',100],['cm','mm',10]]);a=number(2,9);b=number(1,l[2]-1);
        if(Math.random()<.5){prompt=a+' '+l[0]+' '+b+' '+l[1]+' = ? '+l[1];numeric(l[1],a*l[2]+b);}
        else{prompt=(a*l[2]+b)+' '+l[1]+' = ? '+l[0]+' ? '+l[1];numeric(l[0],a);numeric(l[1],b);}
        explanation='1 '+l[0]+' = '+l[2]+' '+l[1]+'.';
      }else if(type==='weight'||type==='volume'){
        var u=type==='weight'?['kg','g']:['l','ml'];a=number(1,9);b=pick([5,50,75,250,400,500,750,number(1,999)]);
        if(Math.random()<.5){prompt=a+' '+u[0]+' '+b+' '+u[1]+' = ? '+u[1];numeric(u[1],a*1000+b);}
        else{prompt=show(a*1000+b)+' '+u[1]+' = ? '+u[0]+' ? '+u[1];numeric(u[0],a);numeric(u[1],b);}
        explanation='1 '+u[0]+' = 1000 '+u[1]+'.';
      }else if(type==='money'){
        a=number(2,48);b=pick([number(1,9),number(1,9)*10,number(11,99)]);
        prompt=a+' € '+b+' ct = ? ct';numeric('Cent',a*100+b);explanation='1 € = 100 ct.';
      }else if(type==='commaLength'||type==='commaMoney'){
        var unit=type==='commaLength'?['m','cm']:['€','ct'];a=number(1,9);b=pick([number(1,9),number(1,9)*10,number(11,99)]);n=a*100+b;
        if(Math.random()<.5){prompt='Schreibe mit Komma: '+a+' '+unit[0]+' '+b+' '+unit[1];decimal(unit[0]==='m'?'Meter':'Euro',comma(n));}
        else{prompt=comma(n)+' '+unit[0]+' = ? '+unit[1];numeric(unit[1],n);}
        explanation=comma(n)+' '+unit[0]+' = '+a+' '+unit[0]+' '+b+' '+unit[1]+'.';
      }else if(type==='fraction'){
        var f=pick([['½',2],['¼',4],['¾',4]]),big=pick([['l','ml',1000],['kg','g',1000],['km','m',1000],['m','cm',100]]);
        n=big[2]/f[1]*(f[0]==='¾'?3:1);prompt=f[0]+' '+big[0]+' = ? '+big[1];numeric(big[1],n);explanation='1 '+big[0]+' = '+big[2]+' '+big[1]+', davon '+f[0]+'.';
      }else if(type==='compare'){
        var pair=pick([['m','cm',100],['kg','g',1000],['km','m',1000],['l','ml',1000],['cm','mm',10]]);
        a=number(1,8)*pair[2]+number(1,pair[2]-1);b=pick([a,a+number(1,pair[2]),Math.max(1,a-number(1,pair[2]))]);
        var left=Math.floor(a/pair[2])+' '+pair[0]+' '+a%pair[2]+' '+pair[1],sign=a<b?'<':a>b?'>':'=';
        prompt='Vergleiche: '+left+'  ○  '+show(b)+' '+pair[1];choice('Zeichen',sign,['<','>','=']);explanation=left+' = '+show(a)+' '+pair[1]+'.';
      }else{
        var thing=pick(['Hefte','Stifte','Brezen','Sticker']);a=number(2,5);b=a+number(1,4);c=pick([40,50,60,80,90,120,150]);
        prompt=a+' '+thing+' kosten '+comma(a*c)+' €. Wie viel kosten '+b+' '+thing+'?';decimal('Preis in €',comma(b*c));
        explanation='Eines kostet '+comma(c)+' €, '+b+' kosten '+comma(b*c)+' €.';
      }
    }else if(chapter==='time'){
      var start=number(7,17)*60+number(0,11)*5,length=number(0,2)*60+number(1,11)*5;
      if(type==='units'){
        var t=pick([['h','min',60],['min','s',60],['Tage','h',24]]);a=number(2,t[0]==='Tage'?4:5);b=number(1,t[2]-1);
        if(Math.random()<.5){prompt=a+' '+t[0]+' '+b+' '+t[1]+' = ? '+t[1];numeric(t[1],a*t[2]+b);}
        else{prompt=(a*t[2]+b)+' '+t[1]+' = ? '+t[0]+' ? '+t[1];numeric(t[0],a);numeric(t[1],b);}
        explanation=(t[0]==='Tage'?'1 Tag':'1 '+t[0])+' = '+t[2]+' '+t[1]+'.';
      }else if(type==='end'){
        prompt='Der Bus fährt um '+clock(start)+' Uhr ab und braucht '+(length>=60?Math.floor(length/60)+' h ':'')+length%60+' min. Wann kommt er an?';
        n=start+length;numeric('Stunde',Math.floor(n/60)%24);numeric('Minute',n%60);explanation='Ankunft um '+clock(n)+' Uhr.';
      }else if(type==='start'){
        n=start+length;prompt='Der Film endet um '+clock(n)+' Uhr und dauert '+(length>=60?Math.floor(length/60)+' h ':'')+length%60+' min. Wann beginnt er?';
        numeric('Stunde',Math.floor(start/60));numeric('Minute',start%60);explanation='Rückwärts gerechnet: Beginn um '+clock(start)+' Uhr.';
      }else if(type==='duration'){
        n=start+length;prompt='Wie lange dauert es von '+clock(start)+' Uhr bis '+clock(n)+' Uhr?';
        numeric('Stunden',Math.floor(length/60));numeric('Minuten',length%60);explanation='Von '+clock(start)+' bis '+clock(n)+' Uhr sind es '+Math.floor(length/60)+' h '+length%60+' min.';
      }else{
        var part=pick([['Eine Viertelstunde','min',15],['Eine halbe Stunde','min',30],['Eine Dreiviertelstunde','min',45],['Eine halbe Minute','s',30],['Ein halber Tag','h',12],['Eine Viertelminute','s',15]]);
        prompt=part[0]+' = ? '+part[1];numeric(part[1],part[2]);
      }
    }else if(chapter==='million'){
      n=number(10000,999999);var digits=digitsOf(number(100000,999999)),names=['Hunderttausender','Zehntausender','Tausender','Hunderter','Zehner','Einer'];
      if(type==='place'){n=Number(digits.join(''));prompt=['HT','ZT','T','H','Z','E'].map(function(s,i){return digits[i]+' '+s;}).join(' + ');numeric('Zahl',n);}
      else if(type==='decompose'){n=Number(digits.join(''));prompt='Trage '+show(n)+' in die Stellenwerttafel ein.';placeTable=true;names.forEach(function(s,i){numeric(s,digits[i]);});}
      else if(type==='complete'){var goal=pick([1000,10000,100000,1000000]);a=number(1,99)*goal/100;prompt=show(a)+' + ? = '+show(goal);numeric('Ergänzung',goal-a);}
      else if(type==='neighbor'){var p=pick([[1000,'Tausender'],[10000,'Zehntausender'],[100000,'Hunderttausender']]);if(n%p[0]===0)n++;if(n<p[0])n+=p[0];
        prompt='Nenne die benachbarten '+p[1]+' von '+show(n)+'.';numeric('Kleinerer Nachbar',Math.floor(n/p[0])*p[0]);numeric('Größerer Nachbar',(Math.floor(n/p[0])+1)*p[0]);}
      else if(type==='compare'){a=n;b=pick([a,Number(String(a).split('').reverse().join('').replace(/^0+/,''))||a+1,a+pick([-1000,-90,90,1000])]);
        prompt='Vergleiche: '+show(a)+'  ○  '+show(b);choice('Zeichen',a<b?'<':a>b?'>':'=',['<','>','=']);}
      else if(type==='line'){var step=pick([1000,10000,100000]),from=step===100000?0:number(0,8)*step*10,index=number(1,9);
        visual={kind:'line',start:from,step:step,index:index};prompt='Welche Zahl markiert der Pfeil am Zahlenstrahl?';numeric('Zahl',from+index*step);}
      else if(type==='sequence'){var jump=pick([500,2000,2500,5000,10000,25000])*(Math.random()<.5?-1:1);a=number(2,6)*100000+number(0,9)*1000;
        prompt='Zahlenfolge: '+[a,a+jump,a+2*jump].map(show).join(', ')+', …';numeric('Nächste Zahl',a+3*jump);}
      else if(type==='word'){prompt='Schreibe als Zahl: '+word(n);numeric('Zahl',n);}
      else{prompt='Welches Zahlwort gehört zu '+show(n)+'?';choice('Zahlwort',word(n),[word(n),word(n+1000>999999?n-1000:n+1000),word(n-100),word(n+10>999999?n-10:n+10)]);}
    }else{
      var to=function(value,place){return Math.round(value/place)*place;};
      var placeName={10:'Zehner',100:'Hunderter',1000:'Tausender'};
      if(type==='round'){var pl=pick([10,100,1000]);n=number(pl*2,pl*pl>100000?99999:pl*98);if(n%pl===0)n+=pl/2-1;
        prompt='Runde '+show(n)+' auf '+placeName[pl]+'.';numeric('Gerundet',to(n,pl));explanation='Ab 5 an der Stelle rechts daneben wird aufgerundet.';}
      else if(type==='sum'||type==='difference'){a=number(4100,9899);b=number(1100,3899);var minus=type==='difference';
        prompt='Überschlage mit gerundeten Tausendern: '+a+(minus?' − ':' + ')+b;
        numeric(a+' gerundet',to(a,1000));numeric(b+' gerundet',to(b,1000));numeric('Überschlag',minus?to(a,1000)-to(b,1000):to(a,1000)+to(b,1000));}
      else if(type==='product'){a=number(105,895);b=number(3,9);prompt='Überschlage mit gerundeten Hundertern: '+a+' · '+b;
        numeric(a+' gerundet',to(a,100));numeric('Überschlag',to(a,100)*b);}
      else if(type==='plausible'){a=number(190,890);b=number(4,9);var right=Math.random()<.5;n=right?a*b:a*b+pick([-1,1])*pick([1500,2000,2500]);if(n<a)n=a*b+2000; // well beyond the rounding error of at most 450
        prompt='Prüfe mit einem Überschlag: Kann '+a+' · '+b+' = '+show(n)+' stimmen?';choice('Entscheidung',right?'Ja, das kann stimmen':'Nein, das kann nicht stimmen',['Ja, das kann stimmen','Nein, das kann nicht stimmen']);
        explanation='Überschlag: '+to(a,100)+' · '+b+' = '+show(to(a,100)*b)+'.';}
      else if(type==='findError'){a=number(2100,5899);b=number(1100,3899);var place=pick([[1,'Einer'],[10,'Zehner'],[100,'Hunderter'],[1000,'Tausender']]),sum=a+b,digit=Math.floor(sum/place[0])%10;
        var wrong=sum+(digit===9?-1:1)*place[0];prompt='In '+a+' + '+b+' = '+show(wrong)+' steckt ein Fehler. Finde ihn.';
        choice('Falsche Stelle',place[1],['Einer','Zehner','Hunderter','Tausender']);numeric('Richtiges Ergebnis',sum);}
      else{if(Math.random()<.5){a=number(2000,9000);b=number(200,1900);prompt=a+' − '+b+' = '+(a-b)+'. Welche Zahl muss bei der Probe '+(a-b)+' + '+b+' herauskommen?';numeric('Ergebnis der Probe',a);}
        else{b=number(3,9);c=number(102,899);prompt=show(b*c)+' : '+b+' = '+c+'. Mit welcher Rechnung machst du die Probe?';
          choice('Probe',c+' · '+b,[c+' · '+b,c+' + '+b,c+' : '+b,show(b*c)+' · '+b]);}}
    }
    if(!explanation)explanation=fields.map(function(f){return f.label+': '+f.value;}).join('; ')+'.';
    return {prompt:prompt,fields:fields,explanation:explanation,visual:visual,placeTable:placeTable};
  }
  function keys(chapter){return chapters[chapter].types.map(function(type){return 'k:'+chapter+':'+type;});}
  // Keep retired records for earned rewards and existing backups, never schedule them.
  var retiredKeys = ['k:stories:units'];
  function allKeys(){return Object.keys(chapters).reduce(function(a,c){return a.concat(keys(c));},[]).concat(retiredKeys);}
  // options.balloons (1..3): how many balloons a number-line task carries; each one counts as one task of the round.
  function question(chapter,type,options){
    if(!chapters[chapter] || chapters[chapter].types.indexOf(type) === -1)return null;
    if(extensions[chapter]){var extended=extensions[chapter](chapter,type,options);if(extended)return extended;}
    if(baseChapters.indexOf(chapter)===-1)return gradeFour(chapter,type,options);
    var a=number(2,9),b=number(12,99),n=number(1000,9999),d=number(2,10),q=number(12,99),r=number(0,d-1);
    var prompt='',fields=[],explanation='',visual=null,placeTable=false;
    function field(label,value,options){fields.push({label:label,value:String(value),options:options});}
    function numeric(label,value){field(label,value);}
    if(chapter==='terms'){
      var ops=['Addition','Subtraktion','Multiplikation','Division'],results=['Summe','Differenz','Produkt','Quotient'],i=number(0,3),sign=['+','−','·',':'][i];
      if(type==='roles'){
        var roles=[['1. Summand','2. Summand'],['Minuend','Subtrahend'],['1. Faktor','2. Faktor'],['Dividend','Divisor']];
        var pos=number(0,1);prompt='Wie heißt die '+(pos===0?'erste':'zweite')+' Zahl bei '+(i===3?a*b:a+b)+' '+sign+' '+a+'?';
        field('Fachbegriff',roles[i][pos],['1. Summand','2. Summand','Minuend','Subtrahend','1. Faktor','2. Faktor','Dividend','Divisor']);
        explanation=roles[i].join(' '+sign+' ')+' = '+results[i]+'.';
      }else if(type==='operation'){prompt='Wie heißt die Rechenart mit dem Zeichen '+sign+'?';field('Rechenart',ops[i],ops);}
      else if(type==='result'){prompt='Wie heißt das Ergebnis einer '+ops[i]+'?';field('Ergebnisname',results[i],results);}
      else{prompt='Berechne die Differenz aus '+n+' und '+b+'.';numeric('Differenz',n-b);explanation=n+' − '+b+' = '+(n-b)+'.';}
    }else if(chapter==='multiply'){
      if(type==='split'){
        b=pick([number(12,99),number(102,110)]);prompt=a+' · '+b+' – Zerlege die zweite Zahl nach Stellenwerten.';
        [100,10,1].forEach(function(p){var part=Math.floor(b/p)%10*p;if(part)numeric(a+' · '+part,a*part);});numeric('Summe der Teilergebnisse',a*b);
        explanation='Multipliziere jeden Stellenwertanteil und addiere die Teilergebnisse.';
      }else if(type==='shortcut'){
        b=number(2,10)*10-1;prompt=a+' · '+b+' – Rechne mit der nächsten Zehnerzahl und ziehe das Zuviel ab.';
        numeric(a+' · '+(b+1),a*(b+1));numeric('Davon abziehen',a);numeric('Ergebnis',a*b);explanation=a+' · '+(b+1)+' − '+a+' = '+a*b+'.';
      }else if(type==='tens'){b=number(1,99);prompt=b+' · 10';numeric('Ergebnis',b*10);}
      else if(type==='double'){a=pick([2,4,6,8]);prompt=a+' · '+b+' = '+a/2+' · ?';numeric('Fehlender Faktor',b*2);explanation='Ein Faktor halbiert, der andere verdoppelt: Das Produkt bleibt gleich.';}
      else {b=number(2,9)*10;var c=number(2,9);visual={kind:'star',a:a,b:b,c:type==='starGap'?'?':c,ab:a*b,bc:b*c,ac:a*c};
        prompt=type==='star'?'Multipliziere benachbarte Innenzahlen. Berechne die Sternensumme.':'Welche Innenzahl fehlt? Außen steht jeweils das Produkt der benachbarten Innenzahlen.';
        if(type==='star'){numeric(a+' · '+b,a*b);numeric(b+' · '+c,b*c);numeric(a+' · '+c,a*c);numeric('Sternensumme',a*b+b*c+a*c);}else numeric('Fehlende Innenzahl',c);
      }
    }else if(chapter==='divide'){
      if(type==='tens'){q=number(2,Math.floor(100/d));prompt=q*d*10+' : '+d*10;numeric('Quotient',q);explanation='Teile beide Zahlen zuerst durch 10: '+q*d+' : '+d+' = '+q+'.';}
      else if(type==='inverse'){prompt='? : 10 = '+q;numeric('Dividend',q*10);}
      else{prompt=q*d+' : '+d+' = '+q+'. Wie viel ist '+q*d*2+' : '+d+'?';numeric('Quotient',q*2);explanation='Doppelter Dividend, gleicher Divisor: doppelter Quotient.';}
    }else if(chapter==='rest'){
      n=d*q+r;
      if(type==='division'||type==='proof'){prompt=n+' : '+d+' – Gib Quotient und Rest an, auch bei Rest 0.';numeric('Quotient',q);numeric('Rest',r);if(type==='proof')numeric('Probe: '+q+' · '+d+' + '+r,n);explanation=q+' · '+d+' + '+r+' = '+n+'. Der Rest ist kleiner als '+d+'.';}
      else if(type==='baskets'){prompt='Beim Teilen durch '+d+': Wie viele verschiedene Reste sind möglich (einschließlich 0)?';numeric('Anzahl der Rest-Körbe',d);explanation='Die möglichen Reste sind 0 bis '+(d-1)+'.';}
      else if(type==='divisors'){n=number(12,50);var ds=[];for(var j=1;j<=n;j++)if(n%j===0)ds.push(j);prompt='Welche Liste enthält ALLE Teiler von '+n+'?';field('Teilerliste',ds.join(', '),[ds.join(', '),ds.slice(1).join(', '),ds.concat([n+1]).join(', '),[1,n+1].join(', ')]);explanation='Teiler teilen ohne Rest. Prüfe die Faktorpaare.';}
      else if(type==='prime'){n=pick([1,2,3,7,11,17,23,31,53,59,4,9,15,21,35,49,51]);var prime=n>=2;for(var k=2;k*k<=n;k++)if(n%k===0)prime=false;prompt='Ist '+n+' eine Primzahl?';field('Entscheidung',prime?'Ja':'Nein',['Ja','Nein']);explanation='Eine Primzahl hat genau zwei Teiler: 1 und sich selbst. 1 ist keine Primzahl.';}
      else if(type==='multiple'){n=number(2,9)*10;b=n*number(2,9);prompt='Welche Zahl ist ein Vielfaches von '+n+'?';field('Vielfaches',b,[b,b+1,b+2,b+3].map(String));}
      else{n=number(100,999);prompt='Berechne die Quersumme von '+n+' und den Rest bei '+n+' : 9.';numeric('Quersumme',digitSum(n));numeric('Rest',n%9);explanation='Zahl und Quersumme haben beim Teilen durch 9 denselben Rest.';}
    }else if(chapter==='numbers'){
      var digits=String(n).split('').map(Number),p=pick([1,10,100,1000]),labels={1:'Einer',10:'Zehner',100:'Hunderter',1000:'Tausender'};
      if(type==='place'){prompt=digits[0]+' T + '+digits[1]+' H + '+digits[2]+' Z + '+digits[3]+' E';numeric('Zahl',n);}
      else if(type==='decompose'){prompt='Trage '+n+' in die Stellenwerttafel ein.';placeTable=true;['Tausender','Hunderter','Zehner','Einer'].forEach(function(s,i){numeric(s,digits[i]);});}
      else if(type==='bundle'){a=number(1,8);b=number(10,19);prompt=a+' T + '+b+' H – Bündle und gib die Zahl an.';numeric('Zahl',a*1000+b*100);explanation='10 Hunderter sind 1 Tausender.';}
      else if(type==='digits'){digits=digits.map(function(v){return v||1;});prompt='Bilde mit allen Ziffern '+digits.join(', ')+' die kleinste und die größte Zahl.';digits.sort();numeric('Kleinste Zahl',Number(digits.join('')));numeric('Größte Zahl',Number(digits.reverse().join('')));}
      else if(type==='counters'||type==='blocks'){visual={kind:type,digits:digits};prompt=type==='counters'?'Lies die Plättchen in der Stellenwerttafel.':'Lies die Stellenwerte: Blöcke = 1000, Platten = 100, Stangen = 10, Würfel = 1.';numeric('Zahl',n);}
      else if(type==='move'){digits=digits.map(function(v){return Math.max(1,Math.min(8,v));});n=Number(digits.join(''));visual={kind:'counters',digits:digits};prompt='Nimm ein Plättchen bei den Tausendern weg und lege eines bei den Zehnern dazu.';numeric('Neue Zahl',n-1000+10);numeric('Neue Quersumme',digitSum(n-990));explanation='Der Wert sinkt um 990. Die Quersumme bleibt gleich.';}
      else if(type==='crossSum'){digits=[number(1,8),number(1,8),number(1,7),number(3,9)];n=Number(digits.join(''));visual={kind:'counters',digits:digits};prompt='Nimm drei Einer-Plättchen weg und lege zwei Zehner-Plättchen dazu.';numeric('Neue Zahl',n+17);numeric('Neue Quersumme',digitSum(n)-1);explanation='Die Zahl steigt um 17; die Quersumme sinkt um 1.';}
      else if(type==='word'){prompt='Schreibe als Zahl: '+word(n);numeric('Zahl',n);}
      else if(type==='writeWord'){prompt='Welches Zahlwort gehört zu '+n+'?';field('Zahlwort',word(n),[n,n+1,n-1,n===9999?n-10:n+10].map(word));}
      else if(type==='line'){var step=pick([1,10,100]),start=number(0,Math.floor((10000-step*10)/(step*10)))*step*10,index=number(1,9);visual={kind:'line',start:start,step:step,index:index};prompt='Welche Zahl markiert der Pfeil am Zahlenstrahl?';numeric('Zahl',start+index*step);}
      else if(type==='neighbor'){n=number(1,9999);if(n%p===0)n=Math.min(9999,n+1);if(p===1)p=10;prompt='Gib die benachbarten '+labels[p]+' von '+n+' an.';numeric('Kleinerer Nachbar',Math.floor((n-1)/p)*p);numeric('Größerer Nachbar',(Math.floor(n/p)+1)*p);}
      else if(type==='previous'||type==='next'){n=pick([number(1,9999),1000,3999,9999]);prompt=(type==='previous'?'Vorgänger':'Nachfolger')+' von '+n;numeric('Zahl',n+(type==='previous'?-1:1));}
      else{var stepSize=pick([25,30,50,100,125,150,200])*(Math.random()<.5?-1:1),startN=number(1000,8000);prompt='Zahlenfolge: '+[startN,startN+stepSize,startN+2*stepSize].join(', ')+', …';if(type==='sequenceRule')field('Regel',(stepSize>0?'+':'−')+Math.abs(stepSize),['+'+Math.abs(stepSize),'−'+Math.abs(stepSize),'+'+Math.abs(stepSize*2),'−'+Math.abs(stepSize*2)]);else numeric('Nächste Zahl',startN+3*stepSize);}
    }else if(chapter==='stories'){
      if(type==='multiply'){prompt=a+' Schachteln enthalten jeweils '+b+' Stifte. Wie viele Stifte sind es insgesamt?';numeric('Stifte',a*b);explanation=a+' · '+b+' = '+a*b+' Stifte.';}
      else if(type==='divide'){prompt=d*q+' kg Äpfel werden in Beutel zu je '+d+' kg gefüllt. Wie viele Beutel werden voll?';numeric('Beutel',q);explanation=d*q+' : '+d+' = '+q+' Beutel.';}
      else if(type==='rest'){r=number(1,d-1);prompt=d*q+r+' Murmeln werden gerecht auf '+d+' Kinder verteilt. Wie viele bekommt jedes Kind und wie viele bleiben übrig?';numeric('Murmeln je Kind',q);numeric('Übrige Murmeln',r);explanation='Jedes Kind bekommt '+q+' Murmeln; '+r+' bleiben übrig.';}
      else if(type==='roundUp'){r=number(1,d-1);prompt=d*q+r+' Kinder fahren mit Kleinbussen. In jeden Bus passen '+d+' Kinder. Wie viele Busse braucht die Gruppe mindestens?';numeric('Busse',q+1);explanation=q+' Busse reichen für '+d*q+' Kinder. Für die übrigen '+r+' braucht ihr einen weiteren Bus.';}
      else if(type==='twoStep'){var cost=a*b,paid=cost+number(1,9)*10;prompt=a+' Eintrittskarten kosten je '+b+' €. Die Gruppe bezahlt '+paid+' €. Wie viel Wechselgeld bekommt sie?';numeric('Gesamtpreis in €',cost);numeric('Wechselgeld in €',paid-cost);explanation='Erst multiplizieren, dann den Preis vom bezahlten Geld abziehen.';}
      else if(type==='question'){prompt='Ein Kurs mit 10 Stunden kostet '+q*10+' €. Welche Frage lässt sich mit diesen Angaben beantworten?';field('Passende Frage','Was kostet eine Stunde?',['Was kostet eine Stunde?','Wie alt ist die Kursleiterin?','Wie viele Kinder kommen?','Wie lange dauert die Fahrt?']);}
      else if(type==='money'){b=number(11,99);prompt=b+' Münzen zu je 10 Cent. Wie viele Cent sind das? Wie viele ganze Euro und übrige Cent?';numeric('Insgesamt Cent',b*10);numeric('Ganze Euro',Math.floor(b/10));numeric('Übrige Cent',b%10*10);}
    }
    if(!explanation)explanation=fields.map(function(f){return f.label+': '+f.value;}).join('; ')+'.';
    return {prompt:prompt,fields:fields,explanation:explanation,visual:visual,placeTable:placeTable};
  }
  root.TestCurriculum={extend:extend,tools:{number:number,pick:pick,comma:comma,clock:clock,show:show,digitSum:digitSum},coach:coach,chapters:chapters,baseChapters:baseChapters,divisionSteps:divisionSteps,format:show,retiredKeys:retiredKeys,keys:keys,allKeys:allKeys,question:question,word:word};
})(typeof window !== 'undefined' ? window : globalThis);
