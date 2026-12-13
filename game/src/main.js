// THE LAKE FIGHTS BACK — 36 Named Fish, 8 Boss Catches, 5 Rods and One Rival Racing You to the Legend.
// Cast, hook on the bite, then ride the tension meter: hold to reel (tension climbs),
// release to let it fall. Keep the line in the green zone to drain the fish; over 95%
// the line can snap. Every catch feeds the LAKE ANGER meter — angrier lake, bigger and
// wilder fish. Land all 8 boss catches, ending with OLD MOTHER OF THE DEEP (42kg),
// before your rival KAPTEN ROKO does.
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 1280, H = 800;
function fit(){ const s = Math.min(innerWidth/W, innerHeight/H); cv.width=W; cv.height=H;
  cv.style.width=(W*s)+'px'; cv.style.height=(H*s)+'px';
  cv.style.position='fixed'; cv.style.left=((innerWidth-W*s)/2)+'px'; cv.style.top=((innerHeight-H*s)/2)+'px'; }
addEventListener('resize', fit); fit();
const statusEl = document.getElementById('status');

const qs = new URLSearchParams(location.search);
let seed = parseInt(qs.get('seed')||'7',10)>>>0;
const rnd = ()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
const ri = (a,b)=>a+Math.floor(rnd()*(b-a+1));
const rf = (a,b)=>a+rnd()*(b-a);
const pick = a=>a[Math.floor(rnd()*a.length)];
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));

// ---------- content: 36 named fish, 8 bosses, 5 rods, 4 zones ----------
const ZONES = [
  {n:'SUNLIT PIER',  sub:'calm water, friendly fish', c:'#ffd166', water:'#a8e6d5'},
  {n:'GOLDEN REEDS', sub:'amber shallows, quick bites', c:'#ff9f1c', water:'#b8e6c9'},
  {n:'BLUE KARST',   sub:'deep blue holes, strong fish', c:'#1d7fd1', water:'#9fd8e8'},
  {n:'THE DEEP',     sub:'Zona Dalam — bosses live here', c:'#7b2d8b', water:'#b9c8e8'},
];
const RARITY = ['COMMON','RARE','EPIC','LEGENDARY'];
const RARITY_C = ['#5a7d2a','#1d7fd1','#7b2d8b','#e63b2e'];
// name, zone, rarity, base kg, colour, accent
const FISH = [
  ['Sunny Perch',0,0,0.6,'#ffb703','#e63b2e'],['Bubble Guppy',0,0,0.2,'#4dc3ff','#ff5d8f'],
  ['Lemon Tetra',0,0,0.3,'#ffe74d','#ff8a00'],['Pebble Minnow',0,0,0.2,'#b8c4ce','#5a7d2a'],
  ['Ribbon Koi',0,1,2.4,'#fff3e0','#e63b2e'],['Splash Carp',0,0,1.8,'#ff9f1c','#7b2d8b'],
  ['Mint Darter',0,1,0.5,'#2ec4a6','#ffd166'],['Pearl Shiner',0,1,0.4,'#f1fa8c','#1d7fd1'],
  ['Dockside Bream',0,0,1.2,'#90be6d','#22303a'],
  ['Golden Reedfish',1,1,2.8,'#ffb703','#e63b2e'],['Amber Pike',1,2,5.5,'#f4841f','#22303a'],
  ['Honey Catfish',1,1,4.2,'#e0a458','#7b2d8b'],['Sunset Gourami',1,1,1.6,'#ff5d8f','#ffb703'],
  ['Copper Loach',1,0,0.9,'#c97b4a','#2ec4a6'],['Firefly Eel',1,2,3.1,'#43aa8b','#ffe74d'],
  ['Marigold Barb',1,0,0.7,'#ff8a00','#fff3e0'],['Tiger Rasbora',1,1,0.8,'#ffd166','#22303a'],
  ['Velvet Snakehead',1,2,6.4,'#5a189a','#ff5d8f'],
  ['Blue Karst Trout',2,1,3.6,'#4dc3ff','#ff5d8f'],['Sapphire Arowana',2,3,9.8,'#1d7fd1','#ffe74d'],
  ['Cobalt Sturgeon',2,2,11.5,'#4361ee','#bfe9ff'],['Indigo Gar',2,2,8.2,'#3a0ca3','#4dc3ff'],
  ['Crystal Paddlefish',2,3,13.0,'#caf0f8','#7b2d8b'],['Azure Mahseer',2,2,7.4,'#00b4d8','#ffb703'],
  ['Storm Barbel',2,1,4.9,'#6c757d','#ffe74d'],['Opal Discus',2,2,2.2,'#ffafcc','#1d7fd1'],
  ['Midnight Wolffish',2,3,12.6,'#343a40','#e63b2e'],
  ['Abyss Lanternfish',3,2,3.3,'#22223b','#ffe74d'],['Ghost Koi',3,3,6.6,'#f8f9fa','#7b2d8b'],
  ['Ironjaw Catfish',3,2,15.8,'#495057','#ffb703'],['Void Angler',3,3,10.4,'#10002b','#2ec4a6'],
  ['Bone Pike',3,2,9.1,'#e9ecef','#e63b2e'],['Drowned Emperor',3,3,18.9,'#7b2d8b','#ffd166'],
  ['Eel Serpent',3,2,7.7,'#2d6a4f','#ffe74d'],['Pale Leviathan Fry',3,3,16.2,'#d8f3dc','#1d7fd1'],
  ['Starless Sturgeon',3,2,14.4,'#3d405b','#ff9f1c'],
].map((f,i)=>({id:i,n:f[0],zone:f[1],rar:f[2],kg:f[3],c:f[4],a:f[5]}));
const BOSSES = [
  {n:'GRUMPY GRANDFATHER CARP',kg:8, c:'#ff9f1c',a:'#7b2d8b'},
  {n:'MADAME WHISKERS',        kg:14,c:'#ff5d8f',a:'#22303a'},
  {n:'THE REED KING',          kg:19,c:'#ffb703',a:'#2d6a4f'},
  {n:'CAPTAIN SPLASH',         kg:24,c:'#4dc3ff',a:'#e63b2e'},
  {n:'IRONJAW OF THE KARST',   kg:29,c:'#6c757d',a:'#ffb703'},
  {n:'THE DROWNED BELL',       kg:34,c:'#4361ee',a:'#ffe74d'},
  {n:'EEL SERPENT PRIME',      kg:38,c:'#2d6a4f',a:'#ffe74d'},
  {n:'OLD MOTHER OF THE DEEP', kg:42,c:'#e63b2e',a:'#ffd166'},
];
const RODS = [
  {n:'BAMBOO TWIG',  price:0,    power:1, c:'#90be6d', txt:'Bends like a noodle.'},
  {n:'PIER PRO',     price:300,  power:2, c:'#1d7fd1', txt:'Steady reel, honest drag.'},
  {n:'REED RUNNER',  price:800,  power:3, c:'#ff9f1c', txt:'Built for amber shallows.'},
  {n:'HARPOON OAK',  price:1800, power:4, c:'#e63b2e', txt:'Oak heart. Boss-rated.'},
  {n:'LEGEND LANCE', price:4000, power:5, c:'#7b2d8b', txt:'Forged for the Old Mother.'},
];
const BAITS = [
  {n:'WORM',    txt:'bites fast',        bite:0.7, luck:0},
  {n:'SHRIMP',  txt:'rarer fish',        bite:1.0, luck:1},
  {n:'GLOW LURE',txt:'bosses notice',bite:1.3, luck:2},
];
const ROKO_INTENTS = [
  '2 boss lagi — Zona Dalam','umpan glow lure sudah siap','perahuku lebih cepat, kawan',
  'Old Mother itu punyaku','satu cast lagi, lihat saja','angin berpihak padaku',
];

// ---------- state ----------
let G;
function newRun(){
  G = { mode:'fish', phase:'idle', day:1, clock:360, coins:120, combo:0, bestCombo:0,
        score:0, anger:8, zone:0, rod:0, owned:[true,false,false,false,false], bait:0,
        dex:FISH.map(()=>false), bosses:0, roko:0, rokoScore:0, rokoTimer:80, intent:0,
        power:0, powerDir:1, held:false, bobber:null, waitT:0, biteT:0, fight:null,
        msg:'HOLD SPACE / CLICK to charge your cast — release to throw!', msgT:0,
        caught:null, caughtT:0, t:0, staged:false, night:false, buttons:[], splash:[] };
}
const dexCount = ()=>G.dex.filter(Boolean).length;
const rod = ()=>RODS[G.rod];
function say(m){ G.msg=m; G.msgT=4; if(statusEl) statusEl.textContent=m; }
function clockStr(){ const h=Math.floor(G.clock/60), m=Math.floor(G.clock%60);
  return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'); }

// ---------- fishing logic ----------
function rollFish(){
  const bossChance = (G.zone===3?0.34:0.05) + G.anger/400 + (G.bait===2?0.12:0);
  if(G.bosses<8 && rnd()<bossChance){
    const b=BOSSES[G.bosses];
    return {n:b.n, kg:b.kg, c:b.c, a:b.a, rar:3, boss:true, bossIdx:G.bosses};
  }
  const pool=FISH.filter(f=>f.zone===G.zone);
  let best=pool[0], bestScore=-1;
  for(const f of pool){ const s=rnd()*(1+f.rar*0.35)*(1+BAITS[G.bait].luck*0.3*(f.rar>0?1:0.4));
    if(s>bestScore){bestScore=s;best=f;} }
  const sizeMult = 1 + G.anger/100;               // LAKE ANGER: angrier lake, bigger fish
  return {n:best.n, id:best.id, kg:+(best.kg*rf(0.8,1.25)*sizeMult).toFixed(1),
          c:best.c, a:best.a, rar:best.rar, boss:false};
}
function hookFish(){
  const f=rollFish();
  const stam = f.boss? 130+f.kg*4 : 40+f.kg*7;
  G.fight={ fish:f, tension:38, stamina:stam, maxStamina:stam, dist:70,
            pull:0, pullT:rf(0.8,1.6), snapRisk:0, slackT:0, surge:false };
  G.phase='fight';
  say(f.boss? 'BOSS ON THE LINE: '+f.n+' — '+f.kg+'kg! Ride the green zone!'
            : 'Hooked '+f.n+' ('+f.kg+'kg) — HOLD to reel, RELEASE to ease off!');
}
function landFish(){
  const f=G.fight.fish;
  const coins=Math.round(f.kg*(f.boss?60:14)*(1+f.rar*0.6)*(1+G.combo*0.1));
  G.coins+=coins; G.combo++; G.bestCombo=Math.max(G.bestCombo,G.combo);
  G.score+=coins*2+(f.boss?1000:0);
  G.anger=clamp(G.anger+(f.boss?14:4),0,100);
  if(f.id!==undefined) G.dex[f.id]=true;
  if(f.boss){ G.bosses++; }
  G.caught={fish:f,coins}; G.caughtT=2.6; G.fight=null; G.phase='caught'; G.bobber=null;
  say('LANDED '+f.n+'! +'+coins+' coins · combo x'+G.combo+' · LAKE ANGER '+Math.round(G.anger)+'%');
  if(G.bosses>=8){ G.mode='win'; }
}
function loseFish(why){
  G.combo=0; G.fight=null; G.phase='idle'; G.bobber=null;
  say(why+' Combo lost. Cast again — Roko is not waiting.');
}
function castRelease(){
  const dist=180+G.power*5.2;
  G.bobber={x:430+dist, y:560+((G.power*7)%60), t:0};
  G.phase='wait'; G.waitT=rf(1.1,3.2)*BAITS[G.bait].bite;
  say('Bobber down in '+ZONES[G.zone].n+'… watch for the !');
}
function pressDown(){
  if(G.mode!=='fish') return;
  G.held=true;
  if(G.phase==='idle'){ G.phase='charging'; G.power=0; G.powerDir=1; }
  else if(G.phase==='bite'){ hookFish(); }
  else if(G.phase==='caught'){ G.phase='idle'; G.caught=null; }
}
function pressUp(){
  G.held=false;
  if(G.mode==='fish' && G.phase==='charging') castRelease();
}
function update(dt){
  G.t+=dt; if(G.msgT>0)G.msgT-=dt;
  if(G.mode==='win'||G.mode==='lose') return;
  // day clock + rival schedule
  G.clock+=dt*1.6;
  if(G.clock>=1320){ G.clock=360; G.day++; G.anger=clamp(G.anger-18,0,100);
    say('Day '+G.day+' dawns. The lake calms a little — anger '+Math.round(G.anger)+'%.'); }
  G.rokoTimer-=dt;
  if(G.rokoTimer<=0){ G.rokoTimer=rf(70,95); G.intent=(G.intent+1)%ROKO_INTENTS.length;
    if(G.roko<8){ G.roko++; G.rokoScore+=900+ri(0,500);
      say('KAPTEN ROKO landed boss '+G.roko+'/8! "'+ROKO_INTENTS[G.intent]+'"');
      if(G.roko>=8){ G.mode='lose'; return; } } }
  if(G.phase==='charging'){
    G.power+=G.powerDir*dt*95;
    if(G.power>=100){G.power=100;G.powerDir=-1;} if(G.power<=0){G.power=0;G.powerDir=1;}
  } else if(G.phase==='wait'){
    G.waitT-=dt; if(G.bobber)G.bobber.t+=dt;
    if(G.waitT<=0){ G.phase='bite'; G.biteT=1.0; say('! BITE! Press SPACE / CLICK NOW!'); }
  } else if(G.phase==='bite'){
    G.biteT-=dt;
    if(G.biteT<=0){ G.combo=0; G.phase='idle'; G.bobber=null; say('Too slow — it stole the bait. Combo lost.'); }
  } else if(G.phase==='caught'){
    G.caughtT-=dt; if(G.caughtT<=0){ G.phase='idle'; G.caught=null; }
  } else if(G.phase==='fight' && G.fight){
    const f=G.fight, str=f.fish.boss?1.5:0.7+f.fish.kg/14;
    f.pullT-=dt;
    if(f.pullT<=0){ f.pullT=rf(0.9,1.9); f.pull=ri(-1,1); f.surge=rnd()<0.45+G.anger/220; }
    if(G.held) f.tension+=(24-rod().power*2)*dt;
    else f.tension-=52*dt;
    if(f.surge) f.tension+=13*str*dt;              // the fish fights back
    f.tension=clamp(f.tension,0,100);
    const green=f.tension>=45&&f.tension<=85;
    if(green&&G.held){ f.stamina-=(11+rod().power*3.5)*dt; f.dist-=16*dt; }
    else if(G.held&&f.tension>85){ f.stamina-=3*dt; f.dist-=4*dt; }
    else { f.stamina+=2.2*dt; f.dist+=3.5*dt; }
    f.stamina=clamp(f.stamina,0,f.maxStamina); f.dist=clamp(f.dist,0,130);
    if(f.tension>95){ f.snapRisk+=dt; if(f.snapRisk>0.8||f.tension>=100)
      return loseFish('SNAP! The line broke at '+Math.round(f.tension)+'% tension.'); }
    else f.snapRisk=Math.max(0,f.snapRisk-dt*1.5);
    if(f.tension<8){ f.slackT+=dt; if(f.slackT>2.2) return loseFish('Too slack — the hook slipped free.'); }
    else f.slackT=0;
    if(f.dist>=130) return loseFish(f.fish.n+' dragged you to the reeds and escaped.');
    if(f.stamina<=0||f.dist<=0) landFish();
  }
  for(const s of G.splash){ s.t+=dt; }
  G.splash=G.splash.filter(s=>s.t<0.9);
}

// ---------- drawing helpers (pale cream everywhere, dark ink text) ----------
const INK='#22303a', CREAM='#fff7e0', PANEL='#fffdf4', RED='#e63b2e', ORANGE='#ff8a00',
      GREEN='#1faa59', GOLD='#ffb703', BLUE='#1d7fd1', PURPLE='#7b2d8b';
function rr(x,y,w,h,r,fill,stroke,lw){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||3;ctx.stroke();} }
function txt(s,x,y,size,color,align,weight){ ctx.fillStyle=color||INK;
  ctx.font=(weight||900)+' '+size+'px "Arial Black", Arial, sans-serif';
  ctx.textAlign=align||'left'; ctx.textBaseline='middle'; ctx.fillText(s,x,y); }
function txtStroke(s,x,y,size,fill,stroke,align){ ctx.font='900 '+size+'px "Arial Black", Arial, sans-serif';
  ctx.textAlign=align||'center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  ctx.strokeStyle=stroke; ctx.lineWidth=Math.max(4,size/7); ctx.strokeText(s,x,y);
  ctx.fillStyle=fill; ctx.fillText(s,x,y); }
function pill(s,x,y,size,fill,color){ ctx.font='900 '+size+'px "Arial Black", Arial, sans-serif';
  const w=ctx.measureText(s).width+22; rr(x-w/2,y-size*0.85,w,size*1.7,size*0.8,fill||PANEL,INK,3);
  txt(s,x,y+1,size,color||INK,'center'); return w; }
function bar(x,y,w,h,frac,fill,bg){ rr(x,y,w,h,h/2,bg||'#eadfc0',INK,2.5);
  if(frac>0) rr(x+2,y+2,Math.max(h-4,(w-4)*clamp(frac,0,1)),h-4,(h-4)/2,fill,null); }
function pips(x,y,n,total,c,r){ for(let i=0;i<total;i++){ ctx.beginPath();
  ctx.arc(x+i*(r*2+5),y,r,0,7); ctx.fillStyle=i<n?c:'#eadfc0'; ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke(); } }

// a fish, facing left, centred at (x,y), length L, tilt radians
function drawFish(x,y,L,c,a,tilt,angry){
  ctx.save(); ctx.translate(x,y); ctx.rotate(tilt||0);
  const h=L*0.42;
  ctx.fillStyle=a;                                   // tail
  ctx.beginPath(); ctx.moveTo(L*0.32,0); ctx.lineTo(L*0.58,-h*0.62);
  ctx.lineTo(L*0.5,0); ctx.lineTo(L*0.58,h*0.62); ctx.closePath(); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle=c;                                   // body
  ctx.beginPath(); ctx.moveTo(-L/2,0);
  ctx.quadraticCurveTo(-L*0.1,-h*0.72,L*0.38,-h*0.28);
  ctx.quadraticCurveTo(L*0.46,0,L*0.38,h*0.28);
  ctx.quadraticCurveTo(-L*0.1,h*0.72,-L/2,0); ctx.fill(); ctx.stroke();
  ctx.fillStyle=a;                                   // dorsal + side fin
  ctx.beginPath(); ctx.moveTo(-L*0.05,-h*0.5); ctx.quadraticCurveTo(L*0.12,-h*0.95,L*0.3,-h*0.42);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-L*0.02,h*0.22,L*0.13,h*0.2,0.7,0,7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle='rgba(34,48,58,0.55)'; ctx.lineWidth=3;   // stripes
  for(let i=0;i<3;i++){ ctx.beginPath();
    ctx.moveTo(-L*0.22+i*L*0.17,-h*0.42); ctx.quadraticCurveTo(-L*0.14+i*L*0.17,0,-L*0.22+i*L*0.17,h*0.42); ctx.stroke(); }
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-L*0.36,-h*0.14,L*0.055,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=2.5; ctx.stroke();
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(-L*0.375,-h*0.14,L*0.028,0,7); ctx.fill();
  if(angry){ ctx.strokeStyle=INK; ctx.lineWidth=5; ctx.beginPath();   // angry brow
    ctx.moveTo(-L*0.46,-h*0.34); ctx.lineTo(-L*0.27,-h*0.2); ctx.stroke(); }
  ctx.strokeStyle=INK; ctx.lineWidth=3.5; ctx.beginPath();           // open mouth
  ctx.arc(-L*0.47,h*0.08,L*0.07,0.4,2.4); ctx.stroke();
  ctx.restore();
}
function drawEel(x,y,t){
  ctx.save(); ctx.strokeStyle='#2d6a4f'; ctx.lineWidth=17; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x-130,y+26);
  for(let i=0;i<=6;i++) ctx.lineTo(x-130+i*38, y+26+Math.sin(t*2+i*1.3)*15-(i===6?34:0));
  ctx.stroke(); ctx.strokeStyle='#ffe74d'; ctx.lineWidth=4; ctx.setLineDash([10,14]);
  ctx.beginPath(); ctx.moveTo(x-130,y+20);
  for(let i=0;i<=6;i++) ctx.lineTo(x-130+i*38, y+20+Math.sin(t*2+i*1.3)*15-(i===6?34:0));
  ctx.stroke(); ctx.setLineDash([]);
  const hx=x+98, hy=y-8+Math.sin(t*2+7.8)*10;
  ctx.fillStyle='#2d6a4f'; ctx.beginPath(); ctx.ellipse(hx,hy,27,19,-0.3,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(hx+8,hy-7,7,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(hx+10,hy-7,3.5,0,7); ctx.fill();
  ctx.fillStyle='#fff'; for(let i=0;i<4;i++){ ctx.beginPath();      // teeth
    ctx.moveTo(hx+12+i*7,hy+8); ctx.lineTo(hx+15+i*7,hy+17); ctx.lineTo(hx+18+i*7,hy+8); ctx.fill(); }
  ctx.restore();
}
function drawHero(x,y,lean,rodC){
  ctx.save(); ctx.translate(x,y); ctx.rotate(lean||0);
  ctx.strokeStyle=INK; ctx.lineCap='round';
  ctx.lineWidth=15; ctx.beginPath(); ctx.moveTo(-6,58); ctx.lineTo(-34,104); ctx.stroke(); // legs
  ctx.beginPath(); ctx.moveTo(10,58); ctx.lineTo(38,100); ctx.stroke();
  ctx.fillStyle='#0e7c86'; rr(-26,-38,56,102,18,'#0e7c86',INK,3.5);        // jacket
  rr(-26,26,56,16,7,GOLD,INK,3);                                            // belt
  ctx.fillStyle='#f2b183'; ctx.beginPath(); ctx.arc(4,-66,27,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=3.5; ctx.stroke();                     // head
  ctx.fillStyle=GOLD; ctx.beginPath(); ctx.ellipse(4,-88,42,11,0,0,7); ctx.fill(); ctx.stroke();
  rr(-20,-116,48,30,10,GOLD,INK,3.5);                                       // hat
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(16,-68,3.6,0,7); ctx.fill();  // eye
  ctx.strokeStyle=INK; ctx.lineWidth=4; ctx.beginPath();                    // grin / strain
  ctx.arc(12,-52,10,0.15,2.4); ctx.stroke();
  ctx.strokeStyle='#0e7c86'; ctx.lineWidth=16;                              // arms to rod
  ctx.beginPath(); ctx.moveTo(18,-18); ctx.lineTo(74,-44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14,4); ctx.lineTo(58,-26); ctx.stroke();
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(74,-44,9,0,7); ctx.stroke();
  ctx.restore();
  // bent rod from hands (world space, tip returned)
  const hx=x+74,yh=y-44, tipX=x+196, tipY=y-186;
  ctx.strokeStyle=rodC; ctx.lineWidth=8; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x+30,y-8);
  ctx.quadraticCurveTo(x+128,y-156,tipX,tipY); ctx.stroke();
  ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+30,y-8);
  ctx.quadraticCurveTo(x+128,y-156,tipX,tipY); ctx.stroke();
  ctx.fillStyle=RED; ctx.beginPath(); ctx.arc(hx,yh,10,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();                       // reel
  return {tipX,tipY};
}
function drawBoat(x,y,tilt){
  ctx.save(); ctx.translate(x,y); ctx.rotate(tilt);
  ctx.fillStyle='#c1440e'; ctx.beginPath();
  ctx.moveTo(-150,-6); ctx.lineTo(160,-6); ctx.lineTo(112,52); ctx.lineTo(-104,52);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=4; ctx.stroke();
  rr(-150,-24,310,22,9,'#e07a3f',INK,3.5);
  ctx.fillStyle=CREAM; txt('SS LEGEND',0,26,21,CREAM,'center');
  ctx.fillStyle=GOLD; ctx.beginPath(); ctx.arc(128,-34,15,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();                       // lantern
  ctx.restore();
}
function drawRoko(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  rr(-24,6,48,52,14,'#5a189a',INK,3);
  ctx.fillStyle='#c68642'; ctx.beginPath(); ctx.arc(0,-18,23,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
  rr(-30,-52,60,20,8,INK,INK,2); rr(-19,-72,38,24,7,INK,INK,2);            // captain hat
  txt('R',0,-59,17,GOLD,'center');
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(-8,-20,3,0,7); ctx.arc(9,-20,3,0,7); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-11,-2);
  ctx.quadraticCurveTo(0,5,12,-3); ctx.stroke();                            // smirk
  ctx.fillStyle='#3d2b1f'; rr(-16,2,34,12,6,'#3d2b1f',null);                // beard
  ctx.restore();
}
function scene(night){
  const sky=ctx.createLinearGradient(0,0,0,560);
  if(night){ sky.addColorStop(0,'#e9defc'); sky.addColorStop(0.6,'#ffe9c9'); sky.addColorStop(1,'#fff3d6'); }
  else { sky.addColorStop(0,'#fff3cf'); sky.addColorStop(0.6,'#ffedb8'); sky.addColorStop(1,'#ffe3a3'); }
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  if(night){ ctx.fillStyle='#fffdf4'; ctx.beginPath(); ctx.arc(1120,120,52,0,7); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle='#e9defc'; ctx.beginPath(); ctx.arc(1096,104,44,0,7); ctx.fill();
    ctx.fillStyle=PURPLE; for(let i=0;i<46;i++){ const sx=(i*173)%1280, sy=30+(i*97)%300;
      ctx.beginPath(); ctx.arc(sx,sy,i%3?2.4:3.6,0,7); ctx.fill(); } }
  else { ctx.fillStyle=GOLD; ctx.beginPath(); ctx.arc(1146,108,54,0,7); ctx.fill();
    ctx.strokeStyle=ORANGE; ctx.lineWidth=5; ctx.stroke();
    ctx.fillStyle='rgba(255,183,3,0.35)'; ctx.beginPath(); ctx.arc(1146,108,76,0,7); ctx.fill(); }
  ctx.fillStyle='rgba(255,253,244,0.95)';                                    // clouds
  for(const [cx,cy,cs] of [[210,96,1],[560,70,0.8],[900,128,0.9],[380,150,0.65]]){
    for(const [ox,oy,r] of [[0,0,34],[36,6,26],[-38,8,24],[8,-16,26]]){
      ctx.beginPath(); ctx.arc(cx+ox*cs,cy+oy*cs,r*cs,0,7); ctx.fill(); } }
  ctx.strokeStyle=INK; ctx.lineWidth=3.4; ctx.lineCap='round';
  for(const [bx,by] of [[268,286],[330,262],[238,330]]){ ctx.beginPath();
    ctx.arc(bx-13,by,13,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); ctx.beginPath();
    ctx.arc(bx+13,by,13,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); }
  ctx.fillStyle=night?'#cdb4e8':'#b7e4a8';                                   // hills
  ctx.beginPath(); ctx.moveTo(0,470);
  ctx.quadraticCurveTo(240,392,520,452); ctx.quadraticCurveTo(820,392,1280,458);
  ctx.lineTo(1280,560); ctx.lineTo(0,560); ctx.closePath(); ctx.fill();
  ctx.fillStyle=night?'#a8d8c8':'#8fd694';
  for(let i=0;i<26;i++){ const tx=20+i*50, th=34+((i*37)%30);               // pine silhouettes
    ctx.beginPath(); ctx.moveTo(tx,478); ctx.lineTo(tx+13,478-th); ctx.lineTo(tx+26,478);
    ctx.closePath(); ctx.fill(); }
  const water=ctx.createLinearGradient(0,470,0,800);                        // lake
  water.addColorStop(0,ZONES[G.zone].water); water.addColorStop(1,'#6fd3c0');
  ctx.fillStyle=water; ctx.fillRect(0,470,W,330);
  ctx.strokeStyle='rgba(255,253,244,0.85)'; ctx.lineWidth=4; ctx.lineCap='round';
  for(let i=0;i<34;i++){ const wx=(i*211+G.t*14)%1300-10, wy=492+(i*53)%250;
    ctx.beginPath(); ctx.arc(wx,wy,16+(i%4)*7,Math.PI*1.12,Math.PI*1.72); ctx.stroke(); }
  for(let i=0;i<12;i++){ const lx=60+(i*197)%1160, ly=540+(i*71)%190;       // lily pads
    ctx.fillStyle='#43aa8b'; ctx.beginPath(); ctx.ellipse(lx,ly,26,10,0.2,0.4,6.1); ctx.fill();
    if(i%3===0){ ctx.fillStyle='#ff5d8f'; ctx.beginPath(); ctx.arc(lx,ly-6,7,0,7); ctx.fill(); } }
  ctx.strokeStyle='#2d6a4f'; ctx.lineWidth=6;                               // reeds
  for(let i=0;i<16;i++){ const rx=14+i*26+(i%2)*700, rh=70+((i*43)%60);
    ctx.beginPath(); ctx.moveTo(rx,560); ctx.quadraticCurveTo(rx+8,560-rh/2,rx+16,560-rh); ctx.stroke();
    ctx.fillStyle='#c1440e'; ctx.beginPath(); ctx.ellipse(rx+16,556-rh,6,15,0.2,0,7); ctx.fill(); }
}

// ---------- HUD ----------
function btn(x,y,w,h,id,label,fill,color,size){ rr(x,y,w,h,12,fill||PANEL,INK,3);
  txt(label,x+w/2,y+h/2+1,size||19,color||INK,'center'); G.buttons.push({x,y,w,h,id}); }
function topBar(){
  rr(0,0,W,56,0,'#ffedb8',null); ctx.fillStyle=INK; ctx.fillRect(0,56,W,4);
  txt('DAY '+G.day+' · '+clockStr(),18,29,25,INK,'left');
  const target=G.bosses>=7?'BOSS '+G.bosses+'/8 — LAND THE LEGEND BEFORE ROKO!'
             :'BOSS '+G.bosses+'/8 · NEXT: '+BOSSES[G.bosses].n;
  txt(target,640,29,25,RED,'center');
  txt('DEX '+dexCount()+'/36 · SCORE '+G.score.toLocaleString('en-US'),1262,29,23,INK,'right');
}
function leftPanel(){
  rr(10,66,198,318,16,PANEL,INK,3.5);
  txt('ROD '+(G.rod+1)+'/5',109,92,21,PURPLE,'center');
  txt(rod().n,109,122,24,INK,'center');
  txt('POWER',30,152,15,INK,'left'); pips(106,152,rod().power,5,rod().c,8);
  ctx.strokeStyle=rod().c; ctx.lineWidth=7; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(36,196); ctx.quadraticCurveTo(110,150,182,168); ctx.stroke();
  txt('BAIT: '+BAITS[G.bait].n,109,222,20,BLUE,'center');
  txt(BAITS[G.bait].txt+' · Q',109,246,15,INK,'center');
  txt('COINS',109,278,17,INK,'center');
  txt(G.coins.toLocaleString('en-US'),109,308,34,'#b97a00','center');
  txt(ZONES[G.zone].n,109,340,19,ZONES[G.zone].c==='#ffd166'?'#b97a00':ZONES[G.zone].c,'center');
  txt(G.bosses<8?('BOSS '+(G.bosses+1)+'/8: '+BOSSES[G.bosses].kg+'kg'):'LEGEND LANDED',109,366,15.5,RED,'center');
  btn(22,398,86,40,'map','MAP · M','#bfe9ff',INK,17);
  btn(116,398,86,40,'shop','SHOP · S','#ffe0ec',INK,17);
  G.buttons.push({x:10,y:66,w:198,h:318,id:'panel'});
}
function rightPanel(){
  rr(1072,66,198,318,16,'#f3e8ff',INK,3.5);
  txt('RIVAL',1171,88,18,PURPLE,'center');
  drawRoko(1171,178,0.95);
  txt('KAPTEN ROKO',1171,246,23,INK,'center');
  txt(G.roko+'/8 BOSS',1171,273,28,RED,'center');
  pips(1094,297,G.roko,8,RED,8);
  const q=ROKO_INTENTS[G.intent].split(' — ');
  txt('"'+q[0]+(q[1]?' —':'"'),1171,322,16,PURPLE,'center');
  if(q[1]) txt(q[1]+'"',1171,342,16,PURPLE,'center');
  txt('ROKO '+G.rokoScore.toLocaleString('en-US')+' · YOU '+G.score.toLocaleString('en-US'),1171,366,15.5,INK,'center');
  G.buttons.push({x:1072,y:66,w:198,h:318,id:'panel'});
}
function angerBadge(x,y,r){
  ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fillStyle=RED; ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x,y,r-11,0,7); ctx.strokeStyle=CREAM; ctx.lineWidth=3; ctx.stroke();
  txt('LAKE',x,y-r*0.42,r*0.34,CREAM,'center');
  txt('ANGER',x,y-r*0.1,r*0.34,CREAM,'center');
  txt(Math.round(G.anger)+'%',x,y+r*0.42,r*0.52,'#ffe74d','center');
  const mult=(Math.round((1+G.anger/100)*2)/2).toFixed(1).replace('.0','');
  rr(x-r-16,y+r+6,(r+16)*2,34,10,ORANGE,INK,3);
  txt('FISH x'+mult+' SIZE!',x,y+r+24,20,INK,'center');
}
function bottomBar(){
  rr(0,688,W,112,0,'#ffedb8',null); ctx.fillStyle=INK; ctx.fillRect(0,688,W,4);
  txt('DEX '+dexCount()+'/36',104,722,27,BLUE,'center');
  txt('COMBO x'+G.combo,104,762,27,ORANGE,'center');
  const charging=G.phase==='charging';
  const f=G.fight;
  txt(charging?'CAST POWER — RELEASE TO THROW!':'LINE TENSION — HOLD REEL · RELEASE EASES',
      640,712,21,INK,'center');
  const mx=238,mw=804,my=732,mh=34;
  const zones=[[0,45,'#ffe9a8'],[45,85,'#7fe0a8'],[85,95,'#ffb26b'],[95,100,'#ff8a7a']];
  for(const [a,b,c] of zones){ ctx.fillStyle=c;
    ctx.fillRect(mx+mw*a/100,my,mw*(b-a)/100,mh); }
  rr(mx,my,mw,mh,10,null,INK,3.5);
  txt('SAFE 45–85',mx+mw*0.65,my+mh/2+1,19,'#0d6e36','center');
  txt('SNAP!',mx+mw*0.952,my+mh/2+1,14,RED,'center');
  const val=charging?G.power:(f?f.tension:0);
  const nx=mx+mw*clamp(val,0,100)/100;
  ctx.fillStyle=val>95?RED:INK; ctx.beginPath();
  ctx.moveTo(nx,my-12); ctx.lineTo(nx-13,my-32); ctx.lineTo(nx+13,my-32); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx-3,my,6,mh);
  txt(Math.round(val)+'%',640,786,24,val>95?RED:INK,'center');
  if(f){ txt(f.fish.n.length>16?'FISH STAMINA':'STAMINA',1156,712,18,INK,'center');
    bar(1062,728,188,24,f.stamina/f.maxStamina,GREEN);
    txt(Math.ceil(f.stamina/f.maxStamina*100)+'%',1156,772,22,GREEN,'center'); }
  else { txt('LAKE ANGER',1156,712,18,RED,'center');
    bar(1062,728,188,24,G.anger/100,RED);
    txt(Math.round(G.anger)+'%',1156,772,22,RED,'center'); }
}

// ---------- fish screen ----------
function drawFishScreen(){
  scene(G.night);
  const f=G.fight;
  const boatTilt=f&&f.fish.boss?-0.07:Math.sin(G.t*1.4)*0.02;
  drawBoat(362,578,boatTilt);
  const tip=drawHero(356,478,f?-0.1:-0.03,rod().c);
  let lineTo=null;
  if(f){
    const boss=f.fish.boss;
    const fx=boss?838:640+f.dist*4.6, fy=boss?452:596+Math.sin(G.t*3)*10;
    const L=boss?452:150+f.fish.kg*7;
    // splash rings + droplets
    ctx.strokeStyle='rgba(255,253,244,0.95)'; ctx.lineWidth=5;
    for(let i=0;i<3;i++){ ctx.beginPath();
      ctx.ellipse(fx,612,90+i*46,17+i*8,0,0,7); ctx.stroke(); }
    ctx.fillStyle='#dff6ff';
    for(let i=0;i<26;i++){ const dx=fx-190+((i*61)%380), dy=560-((i*47)%130);
      ctx.beginPath(); ctx.arc(dx,dy,4+(i%3)*2.4,0,7); ctx.fill();
      ctx.strokeStyle=BLUE; ctx.lineWidth=1.6; ctx.stroke(); }
    drawFish(fx,fy,L,f.fish.c,f.fish.a,boss?-0.32:Math.sin(G.t*2.4)*0.16,true);
    lineTo={x:fx-L*0.49,y:fy+8};
    pill(f.fish.n+' · '+f.fish.kg+'kg',boss?fx-140:fx,fy-(boss?128:86),boss?23:20,
         boss?'#ffe0d6':PANEL,boss?RED:INK);
    if(f.surge) pill('IT SURGES '+(f.pull<0?'◀◀':f.pull>0?'▶▶':'▲')+' — EASE OFF!',fx-110,626,18,'#ffe0d6',RED);
    if(boss){ drawEel(928,650,G.t);
      pill('EEL SERPENT · intent: bite the line!',928,606,15.5,'#d8f3dc','#14532d'); }
  } else if(G.bobber){
    const bob=G.phase==='bite'?Math.sin(G.t*26)*7:Math.sin(G.t*2.6)*4;
    ctx.strokeStyle='rgba(255,253,244,0.95)'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.ellipse(G.bobber.x,612,44,10,0,0,7); ctx.stroke();
    ctx.fillStyle=RED; ctx.beginPath(); ctx.arc(G.bobber.x,600+bob,13,Math.PI,0); ctx.fill();
    ctx.fillStyle=PANEL; ctx.beginPath(); ctx.arc(G.bobber.x,600+bob,13,0,Math.PI); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(G.bobber.x,600+bob,13,0,7); ctx.stroke();
    lineTo={x:G.bobber.x,y:592+bob};
    if(G.phase==='bite'){ ctx.beginPath(); ctx.arc(G.bobber.x,522,34,0,7);
      ctx.fillStyle=RED; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=4; ctx.stroke();
      txt('!',G.bobber.x,524,48,CREAM,'center');
      pill('BITE! PRESS NOW!',G.bobber.x,576,20,'#ffe0d6',RED); }
  }
  if(lineTo){ ctx.strokeStyle=f&&f.tension>95?RED:INK; ctx.lineWidth=f?4:2.6;
    ctx.beginPath(); ctx.moveTo(tip.tipX,tip.tipY);
    ctx.quadraticCurveTo((tip.tipX+lineTo.x)/2,(tip.tipY+lineTo.y)/2-(f?26:60),lineTo.x,lineTo.y);
    ctx.stroke();
    ctx.fillStyle=GOLD; ctx.beginPath(); ctx.arc(lineTo.x,lineTo.y,8,0,7); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke(); }
  if(G.phase==='charging'){ pill('POWER '+Math.round(G.power)+'%',tip.tipX+40,tip.tipY-44,24,'#ffe9a8',INK); }
  if(G.phase==='caught'&&G.caught){ const c=G.caught;
    rr(390,300,500,250,22,PANEL,INK,4);
    txt(c.fish.boss?'BOSS LANDED!':'CAUGHT!',640,338,36,c.fish.boss?RED:GREEN,'center');
    drawFish(640,425,c.fish.boss?300:230,c.fish.c,c.fish.a,-0.08,false);
    txt(c.fish.n+' · '+c.fish.kg+'kg',640,492,25,INK,'center');
    txt('+'+c.coins+' coins · combo x'+G.combo+' · anger '+Math.round(G.anger)+'%',640,524,20,'#b97a00','center'); }
  // headline + crisis formula (cover / idle / boss fight)
  if(G.staged||G.phase==='idle'||(f&&f.fish.boss)){
    txtStroke(G.night?'THE LEGEND RISES!':'THE LAKE FIGHTS BACK!',640,112,57,RED,CREAM,'center');
    const t=f?Math.round(f.tension):0;
    rr(352,142,576,96,18,CREAM,RED,5);
    txt(f?('LINE AT '+t+'% · '+(f.fish.boss?'BOSS ':'')+f.fish.kg+'kg')
         :('36 FISH · 8 BOSSES · 5 RODS'),640,172,38,INK,'center');
    txt('LAKE ANGER '+Math.round(G.anger)+'% = FISH x'+(Math.round((1+G.anger/100)*2)/2).toFixed(1).replace('.0',''),
        640,212,29,RED,'center');
    angerBadge(988,318,74);
  }
  topBar(); leftPanel(); rightPanel(); bottomBar();
  if(G.msg&&!G.staged) pill(G.msg,640,664,18,PANEL,INK);
  if(G.staged) pill(G.msg,640,664,18,PANEL,INK);
}

// ---------- map + dex screen ----------
function drawMap(){
  ctx.fillStyle=CREAM; ctx.fillRect(0,0,W,H);
  txtStroke('CHOOSE YOUR WATER',640,52,46,BLUE,CREAM,'center');
  txt('36 named fish · 8 boss catches · anger makes them bigger — and meaner',640,92,21,INK,'center');
  ZONES.forEach((z,i)=>{ const x=24+i*312;
    rr(x,116,292,238,18,i===G.zone?'#fff3cf':PANEL,i===G.zone?RED:INK,i===G.zone?5:3.5);
    ctx.fillStyle=z.water; rr(x+12,164,268,96,12,z.water,INK,2.5);
    const zf=FISH.filter(q=>q.zone===i);
    drawFish(x+82,212,120,zf[4].c,zf[4].a,-0.1,false);
    drawFish(x+205,222,92,zf[7].c,zf[7].a,0.12,false);
    txt((i+1)+' · '+z.n,x+146,142,23,i===3?PURPLE:INK,'center');
    txt(z.sub,x+146,282,16.5,INK,'center');
    txt('dex '+zf.filter(q=>G.dex[q.id]).length+'/9 · boss '+(i===3?'HOME':'visits'),x+146,310,18,BLUE,'center');
    txt(i===G.zone?'FISHING HERE ▶':'CLICK TO FISH',x+146,336,17,i===G.zone?RED:GREEN,'center');
    G.buttons.push({x,y:116,w:292,h:238,id:'zone'+i}); });
  txt('FISH DEX '+dexCount()+'/36',24,384,26,INK,'left');
  txt('BOSS '+G.bosses+'/8 · ROKO '+G.roko+'/8 · LAKE ANGER '+Math.round(G.anger)+'%',1256,384,23,RED,'right');
  FISH.forEach((q,i)=>{ const col=i%12,row=Math.floor(i/12);
    const x=24+col*103,y=404+row*104,got=G.dex[q.id];
    rr(x,y,95,94,12,got?PANEL:'#eadfc0',RARITY_C[q.rar],got?3:2);
    drawFish(x+47,y+34,64,got?q.c:'#cbbfa0',got?q.a:'#a89a7c',0,false);
    const words=(got?q.n:'???').split(' ');
    txt(words.slice(0,2).join(' '),x+47,y+66,words.join(' ').length>15?10:11.5,got?INK:'#8a7c5c','center');
    txt(got?(q.kg+'kg '+RARITY[q.rar]):ZONES[q.zone].n,x+47,y+82,10.5,RARITY_C[q.rar],'center'); });
  btn(24,728,180,48,'fish','◀ FISH · F','#bfe9ff',INK,19);
  btn(1076,728,180,48,'shop','SHOP · S','#ffe0ec',INK,19);
  txt('Race to the legend: you '+G.bosses+'/8 boss — KAPTEN ROKO '+G.roko+'/8. First to OLD MOTHER wins.',
      640,752,20,PURPLE,'center');
}

// ---------- shop screen ----------
function drawShop(){
  ctx.fillStyle=CREAM; ctx.fillRect(0,0,W,H);
  txtStroke('ROD SHOP — 5 RODS',640,54,48,PURPLE,CREAM,'center');
  txt('Coins '+G.coins.toLocaleString('en-US')+' · stronger rods drain fish faster and strain less',
      640,96,22,'#b97a00','center');
  RODS.forEach((r,i)=>{ const x=24+i*250,owned=G.owned[i],eq=G.rod===i;
    rr(x,126,234,392,18,eq?'#fff3cf':PANEL,eq?RED:INK,eq?5:3.5);
    txt('ROD '+(i+1)+'/5',x+117,156,18,PURPLE,'center');
    txt(r.n,x+117,190,25,INK,'center');
    ctx.strokeStyle=r.c; ctx.lineWidth=9; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(x+30,330); ctx.quadraticCurveTo(x+110,210,x+205,238); ctx.stroke();
    ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.beginPath();
    ctx.moveTo(x+205,238); ctx.lineTo(x+205,292); ctx.stroke();
    ctx.fillStyle=RED; ctx.beginPath(); ctx.arc(x+205,300,9,0,7); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=2.5; ctx.stroke();
    txt('POWER',x+117,356,16,INK,'center'); pips(x+63,384,r.power,5,r.c,11);
    txt(r.txt,x+117,420,14.5,INK,'center');
    const label=eq?'EQUIPPED ✓':owned?'EQUIP':r.price.toLocaleString('en-US')+' coins';
    btn(x+27,452,180,46,'rod'+i,label,eq?'#d8f3dc':owned?'#bfe9ff':(G.coins>=r.price?'#ffe9a8':'#eadfc0'),INK,19); });
  txt('BAIT (Q to switch):',24,566,22,INK,'left');
  BAITS.forEach((b,i)=>{ btn(24+i*300,592,280,54,'bait'+i,
    b.n+' — '+b.txt, G.bait===i?'#fff3cf':PANEL, G.bait===i?RED:INK,17); });
  drawRoko(1150,612,1.15);
  pill('"'+ROKO_INTENTS[G.intent]+'"',1132,700,15,'#f3e8ff',PURPLE);
  btn(24,700,180,52,'fish','◀ FISH · F','#bfe9ff',INK,19);
  btn(224,700,180,52,'map','MAP · M','#d8f3dc',INK,19);
  txt('Boss fish pay ~60 coins/kg — angry lake, bigger paydays.',712,726,19,RED,'center');
}
function drawEnd(){
  drawFishScreen();
  ctx.fillStyle='rgba(255,247,224,0.82)'; ctx.fillRect(0,0,W,H);
  const win=G.mode==='win';
  rr(290,190,700,420,26,PANEL,win?GREEN:RED,6);
  txtStroke(win?'LEGEND LANDED!':'ROKO WINS THE LAKE',640,268,52,win?GREEN:RED,CREAM,'center');
  drawFish(640,392,380,BOSSES[7].c,BOSSES[7].a,-0.14,false);
  txt(win?'OLD MOTHER OF THE DEEP · 42kg — the lake bows to you.'
         :'KAPTEN ROKO landed all 8 bosses first.',640,492,23,INK,'center');
  txt('Day '+G.day+' · dex '+dexCount()+'/36 · best combo x'+G.bestCombo+
      ' · score '+G.score.toLocaleString('en-US'),640,532,21,BLUE,'center');
  pill('Press R to fish again',640,576,24,'#ffe9a8',INK);
}
function draw(){
  G.buttons=[];
  if(G.mode==='map') drawMap();
  else if(G.mode==='shop') drawShop();
  else if(G.mode==='win'||G.mode==='lose') drawEnd();
  else drawFishScreen();
}

// ---------- input ----------
function canvasPos(e){ const r=cv.getBoundingClientRect();
  return {x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height}; }
function activate(id){
  if(id==='map') G.mode='map';
  else if(id==='shop') G.mode='shop';
  else if(id==='fish') G.mode='fish';
  else if(id.startsWith('zone')){ G.zone=+id.slice(4); G.mode='fish'; G.phase='idle'; G.bobber=null;
    say('Now fishing '+ZONES[G.zone].n+'. Hold to charge your cast!'); }
  else if(id.startsWith('rod')){ const i=+id.slice(3);
    if(G.owned[i]){ G.rod=i; say(RODS[i].n+' equipped.'); }
    else if(G.coins>=RODS[i].price){ G.coins-=RODS[i].price; G.owned[i]=true; G.rod=i;
      say('Bought '+RODS[i].n+'! Power '+RODS[i].power+'/5.'); }
    else say('Not enough coins for '+RODS[i].n+' — land a boss!'); }
  else if(id.startsWith('bait')){ G.bait=+id.slice(4); say('Bait: '+BAITS[G.bait].n+' — '+BAITS[G.bait].txt); }
}
cv.addEventListener('pointerdown',e=>{ const p=canvasPos(e);
  const b=[...G.buttons].reverse().find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
  if(b&&b.id!=='panel'){ activate(b.id); return; }
  if(b) return;
  pressDown(); });
addEventListener('pointerup',()=>pressUp());
addEventListener('keydown',e=>{ const k=e.key.toLowerCase();
  if(k===' '){ e.preventDefault(); if(!e.repeat) pressDown(); }
  else if(k==='r'&&!G.staged){ const keep=G.staged; newRun(); G.staged=keep; say('New race! Beat KAPTEN ROKO to the legend.'); }
  else if(k==='m') G.mode='map';
  else if(k==='s') G.mode='shop';
  else if(k==='f') G.mode='fish';
  else if(k==='q'){ G.bait=(G.bait+1)%3; say('Bait: '+BAITS[G.bait].n+' — '+BAITS[G.bait].txt); }
  else if(k>='1'&&k<='4'){ G.zone=+k-1; G.mode='fish'; }
});
addEventListener('keyup',e=>{ if(e.key===' ') pressUp(); });

// ---------- shot staging (deterministic frozen frames) ----------
newRun();
const shot=qs.get('shot');
function stageFight(bossIdx,tension,staminaFrac){
  const b=BOSSES[bossIdx];
  G.phase='fight';
  G.fight={ fish:{n:b.n,kg:b.kg,c:b.c,a:b.a,rar:3,boss:true,bossIdx},
            tension, stamina:staminaFrac*(130+b.kg*4), maxStamina:130+b.kg*4,
            dist:34, pull:1, pullT:9, snapRisk:0, slackT:0, surge:true };
}
if(shot==='1'){ // cover: legend fight crisis
  G.staged=true; G.day=3; G.clock=400; G.coins=1240; G.combo=6; G.bestCombo=6;
  G.score=9120; G.rokoScore=8450; G.bosses=7; G.roko=5; G.intent=0; G.anger=87;
  G.zone=3; G.rod=3; G.owned=[true,true,true,true,false]; G.bait=2;
  for(let i=0;i<12;i++) G.dex[i]=true;
  stageFight(7,98,0.18);
  G.msg='HOLD = reel in green · RELEASE before it snaps!';
} else if(shot==='2'){ // map + dex
  G.staged=true; G.mode='map'; G.day=2; G.clock=640; G.coins=860; G.combo=3;
  G.score=5230; G.rokoScore=4710; G.bosses=5; G.roko=4; G.anger=54; G.zone=3;
  G.rod=2; G.owned=[true,true,true,false,false];
  [0,1,2,3,4,5,6,9,10,13,18,27].forEach(i=>G.dex[i]=true);
} else if(shot==='3'){ // rod shop
  G.staged=true; G.mode='shop'; G.day=2; G.clock=900; G.coins=2650;
  G.score=6230; G.rokoScore=5610; G.bosses=5; G.roko=4; G.intent=1; G.anger=61;
  G.rod=2; G.owned=[true,true,true,false,false]; G.bait=1;
} else if(shot==='4'){ // night legend fight, race tied
  G.staged=true; G.night=true; G.day=4; G.clock=1260; G.coins=1980; G.combo=9;
  G.score=11040; G.rokoScore=10870; G.bosses=7; G.roko=7; G.intent=3; G.anger=96;
  G.zone=3; G.rod=4; G.owned=[true,true,true,true,true]; G.bait=2;
  for(let i=0;i<21;i++) G.dex[i]=true;
  stageFight(7,91,0.09);
  G.msg='Night of the legend — ROKO is 7/8 too. Land her NOW!';
}
if(shot){ draw(); }
else { let last=performance.now();
  const loop=now=>{ const dt=Math.min(0.05,(now-last)/1000); last=now;
    update(dt); draw(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop); }
