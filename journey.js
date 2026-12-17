/* Gipfelweg und Begleiter: gezeichnete Lernübersicht. Nur Darstellung und Stimmung, kein Einfluss auf Lernstände. */
(function(root){
  'use strict';
  var SUMMIT=2962,W=400,H=640;
  // Trail from the valley to the summit; camps sit at equal shares of its length.
  var TRAIL=[[58,600],[150,588],[262,574],[338,546],[300,512],[196,494],[96,470],[72,432],[140,404],[246,392],[318,362],[276,328],[178,312],[118,280],[160,248],[236,234],[268,204],[226,178],[178,158],[196,128],[214,98]];
  var LENGTHS=[0];TRAIL.forEach(function(p,i){if(i)LENGTHS.push(LENGTHS[i-1]+Math.sqrt(Math.pow(p[0]-TRAIL[i-1][0],2)+Math.pow(p[1]-TRAIL[i-1][1],2)));});
  var TOTAL=LENGTHS[LENGTHS.length-1];
  function at(share){
    var d=Math.max(0,Math.min(1,share))*TOTAL,i=1;while(i<LENGTHS.length-1&&LENGTHS[i]<d)i++;
    var t=(d-LENGTHS[i-1])/(LENGTHS[i]-LENGTHS[i-1]),a=TRAIL[i-1],b=TRAIL[i];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  }
  function path(points){return 'M'+points.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1);}).join(' L');}
  function walked(share){var d=share*TOTAL;return TRAIL.filter(function(p,i){return LENGTHS[i]<d;}).concat([at(share)]);}
  function tree(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><rect x="-2.5" y="-6" width="5" height="10" fill="#6d4c35"/><path d="M0-44L15-20H8L18-4H-18L-8-20H-15Z" fill="#2f6b4f"/><path d="M0-44L15-20H8L18-4H0Z" fill="#27593f"/></g>';}
  function scene(share){
    var trees=[[26,560,.9],[112,548,.7],[208,546,.85],[372,596,1.1],[374,500,.8],[30,500,.75],[150,452,.6],[356,448,.65],[40,396,.55],[204,438,.6]].map(function(t){return tree(t[0],t[1],t[2]);}).join('');
    return '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true" focusable="false"><defs>'+
      '<linearGradient id="jSky" x2="0" y2="1"><stop stop-color="#7db9e8"/><stop offset=".55" stop-color="#cfe8f7"/><stop offset="1" stop-color="#fdf1dc"/></linearGradient>'+
      '<linearGradient id="jRock" x2="0" y2="1"><stop stop-color="#8e9bb0"/><stop offset=".5" stop-color="#7c8c8c"/><stop offset="1" stop-color="#6f9a6b"/></linearGradient>'+
      '<linearGradient id="jMeadow" x2="0" y2="1"><stop stop-color="#8fc07a"/><stop offset="1" stop-color="#5f9f62"/></linearGradient></defs>'+
      '<rect width="400" height="640" fill="url(#jSky)"/><circle cx="330" cy="72" r="27" fill="#ffe08a"/><circle cx="330" cy="72" r="40" fill="#ffe08a" opacity=".28"/>'+
      '<g class="j-cloud" fill="#fff" opacity=".9"><path d="M36 96a15 15 0 0 1 24-12a20 20 0 0 1 37 6a13 13 0 0 1 3 25H46a13 13 0 0 1-10-19Z"/></g><g class="j-cloud j-cloud-2" fill="#fff" opacity=".75"><path d="M292 160a11 11 0 0 1 18-9a15 15 0 0 1 28 5a10 10 0 0 1 2 18h-41a10 10 0 0 1-7-14Z"/></g>'+
      '<path d="M0 330L70 214L118 272L170 190L250 300L320 200L400 310V640H0Z" fill="#b5c8dc"/><path d="M70 214L90 240L74 248L60 238L50 247ZM320 200L342 230L324 236L308 226L299 231Z" fill="#f4f9fd"/>'+
      '<path d="M0 520L84 360L128 268L170 176L214 84L258 168L300 246L342 350L400 452V640H0Z" fill="url(#jRock)"/><path d="M214 84L258 168L300 246L342 350L400 452V640H262L286 480L246 380L270 290L232 210Z" fill="#54657a" opacity=".28"/>'+
      '<path d="M214 84L258 168L270 190L246 182L236 206L216 180L200 206L186 178L162 194L170 176Z" fill="#fff"/><path d="M214 84L258 168L270 190L246 182L236 206L222 160Z" fill="#dbe7f3"/>'+
      '<path d="M0 470Q80 428 170 452T400 420V640H0Z" fill="url(#jMeadow)"/><path d="M0 566Q110 522 220 556T400 532V640H0Z" fill="#78b36b"/>'+
      '<ellipse cx="318" cy="390" rx="40" ry="9" fill="#5aa7cf"/><ellipse cx="312" cy="388" rx="24" ry="4" fill="#a9dbef"/>'+trees+
      '<g transform="translate(118 566) scale(.8)"><path d="M-4 0h40v-22h-40z" fill="#a5673f"/><path d="M-12-20L16-44L44-20Z" fill="#7b3f2b"/><path d="M10 0v-14h11V0z" fill="#5b3423"/><path d="M25-17h7v7h-7z" fill="#ffe08a"/></g>'+
      '<path d="'+path(TRAIL)+'" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>'+
      '<path d="'+path(TRAIL)+'" fill="none" stroke="#b08a5b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 11"/>'+
      (share>.004?'<path d="'+path(walked(share))+'" fill="none" stroke="#e8552d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>':'')+
      '<g class="j-flag"><path d="M214 98V48" stroke="#4b3a2c" stroke-width="3.5" stroke-linecap="round"/><path d="M215 50Q230 43 243 51T264 50V70Q252 76 241 70T215 71Z" fill="'+(share>=1?'#f2b824':'#e8552d')+'"/></g></svg>';
  }

  // ------------------------------------------------------------------ Begleiter
  var PETS={
    fox:{label:'Fuchs',name:'Fredi',fur:'#e8793a',dark:'#b9531f',light:'#fff3e6',ears:'point',tail:'bushy'},
    cat:{label:'Katze',name:'Mimi',fur:'#8d97a8',dark:'#5e6878',light:'#f3f5f9',ears:'point',tail:'slim'},
    dog:{label:'Hund',name:'Balu',fur:'#c99058',dark:'#7d4d27',light:'#fff1de',ears:'flop',tail:'slim'},
    marmot:{label:'Murmeltier',name:'Moni',fur:'#a97c50',dark:'#6b4a2c',light:'#ecd3b0',ears:'round',tail:'bushy'}};
  // mood: happy (practised today), calm, missed (was alone for some days), cheer (being petted).
  // gear: number of camps reached; the pet gets its equipment along the way.
  function pet(kind,mood,gear){
    var p=PETS[kind]||PETS.fox,sad=mood==='missed',glad=mood==='happy'||mood==='cheer';
    var ears=p.ears==='point'?'<path d="M56 62L48 20L86 44Z"/><path d="M144 62L152 20L114 44Z"/><path d="M60 52L56 32L75 44ZM140 52L144 32L125 44Z" fill="'+p.light+'"/>':
      p.ears==='round'?'<circle cx="60" cy="46" r="15"/><circle cx="140" cy="46" r="15"/><circle cx="60" cy="46" r="7" fill="'+p.light+'"/><circle cx="140" cy="46" r="7" fill="'+p.light+'"/>':
      '<path d="M58 46Q28 50 34 96Q46 106 58 92Z" fill="'+p.dark+'"/><path d="M142 46Q172 50 166 96Q154 106 142 92Z" fill="'+p.dark+'"/>';
    var eyes=mood==='cheer'?'<path d="M68 84q9-11 18 0M114 84q9-11 18 0" fill="none" stroke="#2b2330" stroke-width="4.5" stroke-linecap="round"/>':
      '<g class="pet-eyes"><ellipse cx="78" cy="'+(sad?85:83)+'" rx="8" ry="'+(sad?8:10)+'" fill="#2b2330"/><ellipse cx="122" cy="'+(sad?85:83)+'" rx="8" ry="'+(sad?8:10)+'" fill="#2b2330"/><circle cx="81" cy="79" r="3" fill="#fff"/><circle cx="125" cy="79" r="3" fill="#fff"/></g>'+
      (sad?'<path d="M64 71L84 65M136 71L116 65" stroke="'+p.dark+'" stroke-width="4" stroke-linecap="round"/>':'');
    var mouth=glad?'<path d="M86 108Q100 126 114 108Z" fill="#7c2f35"/><path d="M93 114Q100 122 107 114Z" fill="#f0858c"/>':sad?'<path d="M91 115Q100 108 109 115" fill="none" stroke="#2b2330" stroke-width="3.5" stroke-linecap="round"/>':'<path d="M89 109Q95 116 100 109Q105 116 111 109" fill="none" stroke="#2b2330" stroke-width="3.5" stroke-linecap="round"/>';
    var tail=p.tail==='bushy'?'<path d="M146 184Q196 180 184 124Q168 128 160 146Q150 160 140 166Z" fill="'+p.fur+'"/><path d="M184 124Q168 128 163 142Q178 148 187 140Z" fill="'+(kind==='fox'?p.light:p.dark)+'"/>':'<path d="M142 180Q186 178 178 138" fill="none" stroke="'+p.fur+'" stroke-width="13" stroke-linecap="round"/>';
    return '<svg class="pet pet-'+mood+'" viewBox="0 0 200 210" aria-hidden="true" focusable="false"><ellipse cx="100" cy="200" rx="58" ry="7" fill="#000" opacity=".13"/>'+
      '<g class="pet-tail">'+tail+'</g><g class="pet-body"><path d="M58 198Q50 138 100 130Q150 138 142 198Z" fill="'+p.fur+'"/><path d="M76 198Q74 152 100 148Q126 152 124 198Z" fill="'+p.light+'"/>'+
      (gear>=5?'<path d="M57 152q-15 4-15 22v16q0 8 9 8h9z" fill="#2f6b9a"/><path d="M66 140q-8 22 0 44M134 140q8 22 0 44" fill="none" stroke="#2f6b9a" stroke-width="6" stroke-linecap="round"/>':'')+
      '<ellipse cx="78" cy="198" rx="17" ry="8" fill="'+p.fur+'"/><ellipse cx="122" cy="198" rx="17" ry="8" fill="'+p.fur+'"/>'+
      (gear>=1?'<path d="M66 134Q100 154 134 134L130 148Q100 164 70 148Z" fill="#d43d3d"/><path d="M90 152L100 178L112 152Z" fill="#b62f2f"/>':'')+
      (gear>=7?'<circle cx="122" cy="168" r="10" fill="#f2b824" stroke="#c98c0c" stroke-width="2.5"/><path d="M122 161l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#fff6d8"/>':'')+'</g>'+
      '<g class="pet-head"><g fill="'+p.fur+'" class="pet-ears">'+ears+'</g><path d="M48 84Q48 36 100 36Q152 36 152 84Q152 132 100 136Q48 132 48 84Z" fill="'+p.fur+'"/>'+
      '<path d="M100 92Q74 84 58 104Q68 132 100 136Q132 132 142 104Q126 84 100 92Z" fill="'+p.light+'"/>'+(kind==='cat'?'<path d="M100 40v17M86 42l3 13M114 42l-3 13" stroke="'+p.dark+'" stroke-width="5" stroke-linecap="round"/>':'')+
      eyes+'<path d="M92 97Q100 92 108 97Q106 105 100 106Q94 105 92 97Z" fill="#2b2330"/>'+mouth+(glad?'<circle cx="61" cy="101" r="8" fill="#f08a7b" opacity=".5"/><circle cx="139" cy="101" r="8" fill="#f08a7b" opacity=".5"/>':'')+
      (gear>=3?'<path d="M58 54Q62 18 100 18Q138 18 142 54Q100 42 58 54Z" fill="#2c7a64"/><path d="M54 56Q100 38 146 56L144 66Q100 49 56 66Z" fill="#f4efe2"/><circle cx="100" cy="16" r="9" fill="#f4efe2"/>':'')+'</g>'+
      (mood==='cheer'?'<g class="pet-hearts" fill="#e2445c"><path d="M30 52c-8-7-4-16 3-14c3 1 4 4 4 4s1-3 4-4c7-2 11 7 3 14l-7 6z"/><path d="M162 34c-6-5-3-12 2-11c2 1 3 3 3 3s1-2 3-3c5-1 8 6 2 11l-5 5z"/></g>':'')+'</svg>';
  }
  var LINES={
    happy:['Heute war super! Meine Pfoten tun richtig gut weh.','Wir sind ein starkes Team!','Ich hab den Gipfel schon fast gerochen.','Du hast geübt. Ich bin stolz auf dich!'],
    calm:['Da bist du ja! Gehen wir ein Stück?','Meine Pfoten kribbeln. Auf zum Gipfel!','Ich hab die Brotzeit schon eingepackt.','Heute schaffen wir ein paar Meter, oder?'],
    missed:['Da bist du ja wieder! Ich hab dich ein bisschen vermisst.','Juhu, Besuch! Ohne dich war es ganz schön still hier.','Schön, dass du da bist. Ich hab auf dich gewartet.'],
    cheer:['Hihi, das kitzelt!','Mehr kraulen, bitte!','Du bist die beste Gesellschaft.']};
  function line(mood,seed){var l=LINES[mood]||LINES.calm;return l[Math.abs(seed||0)%l.length];}
  function mood(journey,practised){return practised?'happy':journey.missed>=2?'missed':'calm';}
  // Remembers the visit. A pause never costs height; the pet only says that it waited.
  function visit(journey,today,daysBetween){
    if(journey.lastVisit===today)return;
    var away=journey.lastVisit?daysBetween(journey.lastVisit,today):0;
    journey.missed=away>1?away:0;journey.lastVisit=today;
  }
  function normalize(value){
    var j=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
    if(!PETS[j.pet])j.pet='';
    j.petName=String(j.petName||'').slice(0,20);
    j.peak=Math.max(0,Math.min(1,Number(j.peak)||0));
    j.missed=Math.max(0,Math.min(999,Math.floor(Number(j.missed)||0)));
    if(!/^\d{4}-\d{2}-\d{2}$/.test(j.lastVisit||''))j.lastVisit=null;
    if(!j.day||typeof j.day!=='object'||!/^\d{4}-\d{2}-\d{2}$/.test(j.day.date||''))j.day=null;
    else j.day.start=Math.max(0,Math.min(1,Number(j.day.start)||0));
    return j;
  }
  function metres(share){return Math.round(share*SUMMIT);}
  root.SummitJourney={summit:SUMMIT,width:W,height:H,at:at,scene:scene,pets:PETS,pet:pet,line:line,mood:mood,visit:visit,normalize:normalize,metres:metres};
})(typeof window !== 'undefined' ? window : globalThis);
