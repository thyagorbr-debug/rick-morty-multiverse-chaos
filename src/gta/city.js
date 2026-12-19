/* Módulo GTA: cidade aberta estilo GTA (top-down) — Rick and Morty: Multiverse Chaos
   Mundo aberto: dirigir, missões, procurado/polícia, pedestres, tráfego,
   minimapa, lojas, dia/noite. Fan game particular, sem fins comerciais. */
'use strict';
const CITY={w:3600,h:2700,block:360,road:110};
const GTA={on:false,camX:0,camY:0,buildings:[],props:[],cars:[],peds:[],cops:[],bullets:[],pickups:[],
 wanted:0,wantedHeat:0,bust:0,money:0,armor:0,weapon:1,ammo:{2:60,3:6},inCar:null,mission:null,missionIdx:0,
 dayT:.32,rain:0,radio:0,msg:'',msgT:0,shake:0,speed:0,nearPoi:null,crystals:[],spawnT:0,policeT:0,
 weapons:{1:{name:'Portal Gun',icon:'🌀'},2:{name:'Arma de Raios',icon:'🔫'},3:{name:'Granada Plumbus',icon:'💣'}}};
const POIS=[
 {id:'garage',name:'Garagem do Rick',emoji:'🏠',x:420,y:420,color:'#7CFC00'},
 {id:'shop',name:'Loja do Rick (armas/colete)',emoji:'🛒',x:1500,y:420,color:'#ffd94d'},
 {id:'hospital',name:'Hospital St. Gloopy',emoji:'🏥',x:2580,y:420,color:'#ff5c8a'},
 {id:'police',name:'Delegacia Galáctica',emoji:'🚔',x:420,y:1500,color:'#37e6ff'},
 {id:'school',name:'Escola Harry Herpson',emoji:'🏫',x:1500,y:1500,color:'#ff8c42'},
 {id:'park',name:'Parque Cronenberg',emoji:'🌳',x:2580,y:1500,color:'#37b6ff'},
 {id:'citadel',name:'Torre da Cidadela',emoji:'🏙',x:1500,y:2340,color:'#ff5cd0'},
 {id:'repair',name:'Oficina do Squanchy',emoji:'🔧',x:2580,y:2340,color:'#b6ff5e'},
];
const MISSIONS=[
 {name:'Entrega na Garagem',desc:'Pegue o pacote na Escola e leve à Garagem do Rick.',reward:150,type:'deliver',from:'school',to:'garage'},
 {name:'Táxi Interdimensional',desc:'Busque o passageiro no Parque e leve ao Hospital.',reward:200,type:'deliver',from:'park',to:'hospital'},
 {name:'Corrida da Cidadela',desc:'Passe pelos 5 checkpoints pela cidade.',reward:300,type:'race'},
 {name:'Coleta de Cristais',desc:'Colete 5 cristais dimensionais espalhados.',reward:350,type:'crystals',n:5},
 {name:'Fuga da Federação',desc:'A polícia está no seu encalço: perca o nível de procurado.',reward:400,type:'escape'},
 {name:'Entrega Expressa',desc:'Pegue a encomenda na Loja e entregue na Torre da Cidadela.',reward:450,type:'deliver',from:'shop',to:'citadel'},
 {name:'Caos Controlado',desc:'Destrua 3 carros da Federação (marcados no mapa).',reward:600,type:'destroy',n:3},
 {name:'O Grande Golpe Portal',desc:'Colete 8 cristais e volte à Garagem.',reward:1000,type:'crystalsHome',n:8},
];
function poi(id){return POIS.find(p=>p.id===id);}
function buildCity(){
  const rnd=rngSeed(4242);GTA.buildings=[];GTA.props=[];
  const palette=['#3a4a6b','#54408a','#6e3a4a','#2e5d4a','#7a5a2a','#41543a','#5b2a86','#31456e'];
  for(let bx=0;bx<CITY.w;bx+=CITY.block)for(let by=0;by<CITY.h;by+=CITY.block){
    const ix=bx+CITY.road,iy=by+CITY.road,iw=CITY.block-CITY.road,ih=CITY.block-CITY.road;
    if(rnd()<.16){ // praça/estacionamento
      for(let i=0;i<5;i++)GTA.props.push({x:ix+30+rnd()*(iw-60),y:iy+30+rnd()*(ih-60),type:'tree',r:16+rnd()*10});
      continue;
    }
    const n=1+Math.floor(rnd()*2);
    for(let i=0;i<n;i++){
      const bw=iw*(n===1?.86:.42),bh=ih*.8;
      GTA.buildings.push({x:ix+iw*.07+i*iw*.5,y:iy+ih*.1,w:bw,h:bh,
        color:palette[Math.floor(rnd()*palette.length)],roof:palette[Math.floor(rnd()*palette.length)],
        floors:2+Math.floor(rnd()*8),seed:rnd()*100});
    }
    for(let i=0;i<3;i++)GTA.props.push({x:ix+rnd()*iw,y:iy+rnd()*ih,type:rnd()<.6?'tree':'lamp',r:12+rnd()*8});
  }
  for(const p of POIS){ // limpa prédios sobre POIs
    GTA.buildings=GTA.buildings.filter(b=>!(p.x>b.x-70&&p.x<b.x+b.w+70&&p.y>b.y-70&&p.y<b.y+b.h+70));
  }
}
function roadX(i){return i*CITY.block+CITY.road/2;}
function onRoad(x,y){
  const mx=((x%CITY.block)+CITY.block)%CITY.block,my=((y%CITY.block)+CITY.block)%CITY.block;
  return mx<CITY.road||my<CITY.road;
}
function collideBuildings(e,r){
  for(const b of GTA.buildings){
    if(e.x>b.x-r&&e.x<b.x+b.w+r&&e.y>b.y-r&&e.y<b.y+b.h+r){
      const dl=e.x-(b.x-r),dr=(b.x+b.w+r)-e.x,dt2=e.y-(b.y-r),db=(b.y+b.h+r)-e.y;
      const m=Math.min(dl,dr,dt2,db);
      if(m===dl)e.x=b.x-r;else if(m===dr)e.x=b.x+b.w+r;else if(m===dt2)e.y=b.y-r;else e.y=b.y+b.h+r;
      return true;
    }
  }
  e.x=clamp(e.x,24,CITY.w-24);e.y=clamp(e.y,24,CITY.h-24);
  return false;
}
function mkCar(x,y,ang,color,opts){
  return Object.assign({x,y,ang:ang||0,speed:0,color:color||choice(['#c0392b','#2471a3','#f39c12','#7d3c98','#229954','#ecf0f1','#2e4053']),
    hp:100,driver:false,police:false,traffic:false,target:false,smoke:0},opts||{});
}
function spawnTraffic(n){
  for(let i=0;i<n;i++){
    const vert=Math.random()<.5;
    const lane=irand(0,Math.floor(CITY.w/CITY.block)-1);
    const x=vert?roadX(lane)+(Math.random()<.5?-24:24):rand(100,CITY.w-100);
    const y=vert?rand(100,CITY.h-100):roadX(irand(0,Math.floor(CITY.h/CITY.block)-1))+(Math.random()<.5?-24:24);
    const ang=vert?(x% (CITY.block)<CITY.road/2?Math.PI/2:-Math.PI/2):(Math.random()<.5?0:Math.PI);
    GTA.cars.push(mkCar(x,y,ang,null,{traffic:true,speed:120}));
  }
}
function spawnPeds(n){
  const shirts=['#ffd94d','#ff8fab','#37e6ff','#7CFC00','#ff8c42','#ecf0f1','#ff5cd0'];
  for(let i=0;i<n;i++){
    let x=rand(80,CITY.w-80),y=rand(80,CITY.h-80);
    GTA.peds.push({x,y,ang:rand(0,6.28),speed:rand(28,55),color:choice(shirts),hp:2,state:'walk',t:rand(0,4),dead:false,panic:0});
  }
}
function startGTA(chaos,god){
  AudioSys.resume();
  buildCity();
  GTA.on=true;G.gta=true;GTA.god=!!god;G.mode='playing';G.arcade=!!chaos;G.time=0;G.score=0;
  GTA.cars=[];GTA.peds=[];GTA.cops=[];GTA.bullets=[];GTA.pickups=[];GTA.inCar=null;
  GTA.wanted=chaos?3:0;GTA.wantedHeat=chaos?3:0;GTA.bust=0;GTA.armor=0;GTA.weapon=1;
  GTA.ammo={2:60+upg('energy')*10,3:6};GTA.money=god?999999:S.flurbos;if(god){S.unlocked=5;S.flurbos=GTA.money;GTA.armor=100;save();}GTA.mission=null;
  GTA.missionIdx=S.gtaMission||0;GTA.dayT=.32;GTA.rain=0;
  P=newPlayer();P.x=poi('garage').x;P.y=poi('garage').y+70;P.hp=P.maxHp*4;P.maxHp*=4; // vida estilo GTA (100+)
  // carros estacionados perto dos POIs + tráfego
  for(const p of POIS)GTA.cars.push(mkCar(p.x+90,p.y+40,0,null,{}));
  spawnTraffic(16);spawnPeds(36);
  GTA.crystals=[];for(let i=0;i<10;i++)GTA.crystals.push({x:rand(150,CITY.w-150),y:rand(150,CITY.h-150),got:false});
  showScreen(null);
  banner(god?'👑 MODO DEUS<br>TUDO DESBLOQUEADO':'🌆 RICK AND MORTY<br>MULTIVERSE CITY',2600);
  say('Rick','Cidade aberta, Morty. Dirige, faz missão, não seja preso. E = entrar no carro.');
  $('objective').textContent='🌆 Mundo aberto — vá ao marcador amarelo para a missão, ou cause caos.';
  updateGTAHud();
}
function gtaMsg(t,secs){GTA.msg=t;GTA.msgT=secs||3;}
function addWanted(n,why){
  const before=GTA.wanted;
  GTA.wantedHeat=clamp(GTA.wantedHeat+n,0,5.99);GTA.wanted=Math.floor(GTA.wantedHeat);
  if(GTA.wanted>before){gtaMsg('⭐ Nível de procurado: '+GTA.wanted+(why?' ('+why+')':''));AudioSys.sfx('boss');}
}
function damageGTA(dmg){
  if(GTA.god||P.invuln>0)return;
  if(GTA.armor>0){const ab=Math.min(GTA.armor,dmg*.7);GTA.armor-=ab;dmg-=ab;}
  P.hp-=dmg;P.hurtT=.4;GTA.shake=Math.min(8,GTA.shake+3);AudioSys.sfx('hurt');
  if(P.hp<=0)wasted();
}
function wasted(){
  if(GTA.god){P.hp=P.maxHp;return;}
  S.deaths++;const fee=Math.min(200,Math.floor(GTA.money*.1));GTA.money-=fee;S.flurbos=GTA.money;save();
  banner('💀 SE FERROU!<br><small>Hospital: -⬢ '+fee+'</small>',3000);AudioSys.sfx('lose');
  GTA.wanted=0;GTA.wantedHeat=0;GTA.cops=[];GTA.inCar=null;
  P.x=poi('hospital').x;P.y=poi('hospital').y+70;P.hp=P.maxHp;GTA.mission=null;
}
function busted(){
  if(GTA.god){GTA.bust=0;return;}
  const fee=Math.min(300,Math.floor(GTA.money*.15));GTA.money-=fee;S.flurbos=GTA.money;save();
  banner('🚔 PRESO!<br><small>Fiança: -⬢ '+fee+'</small>',3000);AudioSys.sfx('lose');
  GTA.wanted=0;GTA.wantedHeat=0;GTA.bust=0;GTA.cops=[];GTA.inCar=null;GTA.weapon=1;
  P.x=poi('police').x;P.y=poi('police').y+70;GTA.mission=null;
}
/* ---------------- Missões ---------------- */
function missionMarker(){
  const m=GTA.mission;if(!m)return null;
  if(m.type==='deliver')return m.stage===0?poi(m.def.from):poi(m.def.to);
  if(m.type==='race')return m.points[m.stage]||null;
  if(m.type==='crystals'||m.type==='crystalsHome'){
    const c=GTA.crystals.find(c=>!c.got);return c||poi('garage');
  }
  if(m.type==='destroy'){const t=GTA.cars.find(c=>c.target&&c.hp>0);return t||null;}
  return null;
}
function startMission(){
  const def=MISSIONS[GTA.missionIdx%MISSIONS.length];
  GTA.mission={def,type:def.type,stage:0,count:0,points:[]};
  if(def.type==='race')for(let i=0;i<5;i++)GTA.mission.points.push({x:roadX(irand(0,9)),y:roadX(irand(0,7))});
  if(def.type==='destroy')for(let i=0;i<def.n;i++)
    GTA.cars.push(mkCar(roadX(irand(1,8)),roadX(irand(1,6)),rand(0,6.28),'#2e4053',{target:true,traffic:true,speed:150,hp:160}));
  if(def.type==='escape')addWanted(2.2,'a Federação te achou');
  banner('🎯 MISSÃO<br>'+def.name,2400);say('Rick',def.desc);
  $('objective').textContent='🎯 '+def.name+': '+def.desc;
  AudioSys.sfx('win');
}
function completeMission(){
  const m=GTA.mission;if(!m)return;
  GTA.money+=m.def.reward;S.flurbos=GTA.money;gainXP(80);GTA.missionIdx++;
  S.gtaMission=GTA.missionIdx;save();
  banner('✅ MISSÃO CUMPRIDA<br>+⬢ '+m.def.reward,2600);AudioSys.sfx('win');
  const unlockAt={1:'morty',2:'beth',3:'summer',5:'poopy'};
  if(unlockAt[GTA.missionIdx])toast('🧬 Personagem liberado no menu Personagens!',4000);
  S.unlocked=Math.max(S.unlocked,Math.min(5,GTA.missionIdx));save();
  GTA.mission=null;
  $('objective').textContent='🌆 Mundo aberto — marcador amarelo = próxima missão.';
}
function updateMission(dt){
  const m=GTA.mission;
  if(!m){
    const g=poi('garage');
    if(Math.hypot(P.x-g.x,P.y-g.y)<80&&!GTA.inCar)startMission();
    return;
  }
  const mk=missionMarker();
  if(m.type==='deliver'&&mk&&Math.hypot(P.x-mk.x,P.y-mk.y)<75){
    if(m.stage===0){m.stage=1;gtaMsg('📦 Pegou! Leve até '+poi(m.def.to).name);AudioSys.sfx('pickup');}
    else completeMission();
  }else if(m.type==='race'&&mk&&Math.hypot(P.x-mk.x,P.y-mk.y)<90){
    m.stage++;AudioSys.sfx('pickup');gtaMsg('🏁 Checkpoint '+m.stage+'/5');
    if(m.stage>=5)completeMission();
  }else if(m.type==='crystals'||m.type==='crystalsHome'){
    for(const c of GTA.crystals)if(!c.got&&Math.hypot(P.x-c.x,P.y-c.y)<55){
      c.got=true;m.count++;AudioSys.sfx('pickup');gtaMsg('💎 Cristal '+m.count+'/'+m.def.n);
    }
    if(m.count>=m.def.n){
      if(m.type==='crystals')completeMission();
      else if(Math.hypot(P.x-poi('garage').x,P.y-poi('garage').y)<85)completeMission();
    }
  }else if(m.type==='escape'){
    if(GTA.wanted===0)completeMission();
  }else if(m.type==='destroy'){
    const left=GTA.cars.filter(c=>c.target&&c.hp>0).length;
    if(left===0)completeMission();
  }
}
/* ---------------- Atualização ---------------- */
function updateGTA(dt){
  G.time+=dt;GTA.dayT=(GTA.dayT+dt/240)%1;
  if(Math.random()<dt*.01)GTA.rain=GTA.rain>0?0:1;
  P.shootCd-=dt;P.hurtT-=dt;P.portalT-=dt;P.specialT-=dt;P.invuln-=dt;P.specialCd-=dt;
  const car=GTA.inCar;
  if(car)updateDriving(car,dt);else updateOnFoot(dt);
  // entrar/sair do carro
  if(pressed.KeyE||pressed.Enter){
    if(car){GTA.inCar=null;P.x=car.x+Math.cos(car.ang+1.57)*44;P.y=car.y+Math.sin(car.ang+1.57)*44;car.speed*=.4;gtaMsg('🚶 Saiu do carro');}
    else{
      let best=null,bd=85;
      for(const c of GTA.cars){if(c.hp<=0)continue;const d=Math.hypot(P.x-c.x,P.y-c.y);if(d<bd){bd=d;best=c;}}
      if(best){GTA.inCar=best;best.traffic=false;
        if(best.police)addWanted(1.2,'roubou viatura');else if(!best.owned)addWanted(.45,'roubou um carro');
        best.owned=true;gtaMsg('🚗 Dirigindo! W/S acelera, A/D vira, Espaço freio de mão, E sai');AudioSys.sfx('switch');}
      else interactPoi();
    }
  }
  if(pressed.Digit1)GTA.weapon=1;
  if(pressed.Digit2)GTA.weapon=2;
  if(pressed.Digit3)GTA.weapon=3;
  if(pressed.KeyR){GTA.radio=(GTA.radio+1)%4;gtaMsg('📻 Rádio: '+['Desligado','Portal FM','Cronenberg Rock','Meeseeks Pop'][GTA.radio]);}
  if(pressed.KeyF&&P.specialCd<=0)gtaSpecial();
  if(pressed.KeyG){GTA.god=!GTA.god;if(GTA.god){S.unlocked=5;GTA.money=Math.max(GTA.money,999999);S.flurbos=GTA.money;GTA.armor=100;P.hp=P.maxHp;save();}gtaMsg(GTA.god?'👑 MODO DEUS ATIVADO: imortal, munição infinita, tudo desbloqueado':'Modo Deus desligado');}
  if(mouse.down&&!car)gtaShoot(dt);
  updateCars(dt);updatePeds(dt);updateCops(dt);updateBulletsGTA(dt);updateMission(dt);
  // procurado esfria longe da polícia
  const copNear=GTA.cops.some(c=>Math.hypot(P.x-c.x,P.y-c.y)<420);
  if(GTA.wanted>0&&!copNear){GTA.wantedHeat=Math.max(0,GTA.wantedHeat-dt*.045);GTA.wanted=Math.floor(GTA.wantedHeat);}
  GTA.spawnT-=dt;
  if(GTA.spawnT<=0){GTA.spawnT=2.5;
    if(GTA.cars.filter(c=>c.traffic).length<14)spawnTraffic(3);
    if(GTA.peds.filter(p=>!p.dead).length<30)spawnPeds(5);
  }
  // câmera
  const look=car?car.speed*.45:0;
  const tx=clamp(P.x-W/2+Math.cos(car?car.ang:P.faceAng||0)*look,0,CITY.w-W);
  const ty=clamp(P.y-H/2+Math.sin(car?car.ang:P.faceAng||0)*look,0,CITY.h-H);
  GTA.camX=lerp(GTA.camX,tx,.08);GTA.camY=lerp(GTA.camY,ty,.08);
  GTA.shake=Math.max(0,GTA.shake-dt*22);
  if(GTA.msgT>0)GTA.msgT-=dt;
  updateDialog(dt);
  hudTimer-=dt;if(hudTimer<=0){hudTimer=.12;updateGTAHud();}
  if(GTA.radio>0)AudioSys.musicTick([0,110,87.3,130.8][GTA.radio],GTA.wanted>=3);
}
function updateOnFoot(dt){
  let dx=0,dy=0;
  if(keysDown.KeyA||keysDown.ArrowLeft||touchState.left)dx-=1;
  if(keysDown.KeyD||keysDown.ArrowRight||touchState.right)dx+=1;
  if(keysDown.KeyW||keysDown.ArrowUp||touchState.jump)dy-=1;
  if(keysDown.KeyS||keysDown.ArrowDown)dy+=1;
  const run=keysDown.ShiftLeft||keysDown.ShiftRight;
  const sp=(run?300:185)*charDef().speed;
  if(dx||dy){const m=Math.hypot(dx,dy);P.x+=dx/m*sp*dt;P.y+=dy/m*sp*dt;P.face=dx<0?-1:dx>0?1:P.face;P.faceAng=Math.atan2(dy,dx);P.anim+=dt*(run?13:9);}
  collideBuildings(P,16);
  P.vx=dx*sp;P.vy=dy*sp;
}
function updateDriving(car,dt){
  const up=keysDown.KeyW||keysDown.ArrowUp||touchState.jump;
  const down=keysDown.KeyS||keysDown.ArrowDown;
  const left=keysDown.KeyA||keysDown.ArrowLeft||touchState.left;
  const right=keysDown.KeyD||keysDown.ArrowRight||touchState.right;
  const hand=keysDown.Space;
  if(up)car.speed+=340*dt;
  if(down)car.speed-=car.speed>10?520*dt:220*dt;
  car.speed-=car.speed*(hand?2.4:.55)*dt;
  car.speed=clamp(car.speed,-170,560);
  const steer=(left?-1:0)+(right?1:0);
  car.ang+=steer*dt*2.1*clamp(car.speed/220,-1,1)*(hand?1.5:1);
  car.x+=Math.cos(car.ang)*car.speed*dt;
  car.y+=Math.sin(car.ang)*car.speed*dt;
  GTA.speed=Math.abs(car.speed);
  if(collideBuildings(car,30)&&Math.abs(car.speed)>180){
    car.hp-=Math.abs(car.speed)*.05;GTA.shake=6;AudioSys.sfx('hit');car.speed*=-.25;
    if(car.hp<=0)explodeCar(car);
  }
  P.x=car.x;P.y=car.y;P.face=Math.cos(car.ang)>=0?1:-1;
  // atropelar / bater em outros carros
  for(const c of GTA.cars){
    if(c===car||c.hp<=0)continue;
    if(Math.hypot(car.x-c.x,car.y-c.y)<58&&Math.abs(car.speed)>120){
      c.hp-=22;car.hp-=12;car.speed*=.55;GTA.shake=6;AudioSys.sfx('hit');addWanted(.5,'batida');
      if(c.hp<=0)explodeCar(c);
    }
  }
  for(const p of GTA.peds){
    if(p.dead)continue;
    if(Math.hypot(car.x-p.x,car.y-p.y)<40&&Math.abs(car.speed)>90){
      p.dead=true;p.state='down';addWanted(.8,'atropelamento');GTA.shake=4;AudioSys.sfx('hit');
      GTA.pickups.push({x:p.x,y:p.y,type:'money',amount:irand(10,45)});
    }
  }
  if(car.hp<35&&Math.random()<dt*8)G.particles.push({x:car.x,y:car.y,vx:rand(-20,20),vy:rand(-60,-25),life:.7,maxLife:.7,color:'#555',r:5});
}
function explodeCar(c){
  c.hp=0;c.speed=0;AudioSys.sfx('boom');GTA.shake=9;
  for(let i=0;i<26;i++)G.particles.push({x:c.x,y:c.y,vx:rand(-190,190),vy:rand(-190,60),life:rand(.4,1),maxLife:1,color:choice(['#ff8c42','#ffd94d','#ff5c5c','#555']),r:rand(3,7)});
  if(Math.hypot(P.x-c.x,P.y-c.y)<110)damageGTA(26);
  if(GTA.inCar===c){GTA.inCar=null;P.x=c.x+60;P.y=c.y;}
  addWanted(.7,'explosão');
}
function gtaShoot(dt){
  if(P.shootCd>0)return;
  const aim=Math.atan2((mouse.y+GTA.camY)-P.y,(mouse.x+GTA.camX)-P.x);
  P.face=Math.cos(aim)>=0?1:-1;
  if(GTA.weapon===1){ // portal: teletransporta para o ponto clicado (alcance limitado)
    P.shootCd=.55;AudioSys.sfx('portal');
    const tx=clamp(mouse.x+GTA.camX,P.x-420,P.x+420),ty=clamp(mouse.y+GTA.camY,P.y-420,P.y+420);
    for(let i=0;i<16;i++)G.particles.push({x:P.x,y:P.y,vx:rand(-90,90),vy:rand(-90,90),life:.5,maxLife:.5,color:'#7CFC00',r:3.4});
    P.x=tx;P.y=ty;collideBuildings(P,16);P.portalT=.45;
    return;
  }
  if(GTA.weapon===2){
    if(!GTA.god&&GTA.ammo[2]<=0){gtaMsg('🔫 Sem munição! Compre na Loja do Rick.');P.shootCd=.4;return;}
    if(!GTA.god)GTA.ammo[2]--;P.shootCd=.16;AudioSys.sfx('shoot');
    GTA.bullets.push({x:P.x+Math.cos(aim)*24,y:P.y+Math.sin(aim)*24,vx:Math.cos(aim)*760,vy:Math.sin(aim)*760,life:.8,dmg:1,from:'player'});
    addWanted(.12,'tiros');
  }else{
    if(!GTA.god&&GTA.ammo[3]<=0){gtaMsg('💣 Sem granadas!');P.shootCd=.4;return;}
    if(!GTA.god)GTA.ammo[3]--;P.shootCd=.7;AudioSys.sfx('shoot');
    GTA.bullets.push({x:P.x,y:P.y,vx:Math.cos(aim)*430,vy:Math.sin(aim)*430,life:.75,dmg:4,from:'player',grenade:true});
    addWanted(.3,'granada');
  }
}
function gtaSpecial(){
  P.specialCd=14;P.specialT=.8;AudioSys.sfx('special');
  const id=S.character;
  if(id==='beth'||id==='poopy'){P.hp=Math.min(P.maxHp,P.hp+45);gtaMsg('💚 Especial: vida restaurada');}
  else if(id==='morty'){P.invuln=3;gtaMsg('😰 Pânico Controlado: invencível por 3s');}
  else{ // Rick/Summer: explosão ao redor
    gtaMsg('🌀 Sobrecarga Portal!');
    for(const c of GTA.cops)if(Math.hypot(P.x-c.x,P.y-c.y)<190)c.hp-=3;
    for(const c of GTA.cars)if(Math.hypot(P.x-c.x,P.y-c.y)<190){c.hp-=45;if(c.hp<=0)explodeCar(c);}
    GTA.shake=8;
  }
  for(let i=0;i<24;i++)G.particles.push({x:P.x,y:P.y,vx:rand(-220,220),vy:rand(-220,220),life:.6,maxLife:.6,color:'#7CFC00',r:3.6});
}
function interactPoi(){
  const p=POIS.find(p=>Math.hypot(P.x-p.x,P.y-p.y)<85);
  if(!p)return;
  if(p.id==='shop'){
    if(GTA.money>=80){GTA.money-=80;GTA.armor=100;GTA.ammo[2]+=60;GTA.ammo[3]+=4;gtaMsg('🛒 Colete cheio + munição (-⬢80)');}
    else gtaMsg('🛒 Precisa de ⬢80 para colete + munição.');
  }else if(p.id==='hospital'){
    if(GTA.money>=50){GTA.money-=50;P.hp=P.maxHp;gtaMsg('🏥 Vida cheia (-⬢50)');}
    else{P.hp=Math.min(P.maxHp,P.hp+30);gtaMsg('🏥 Curativo grátis: +30 de vida');}
  }else if(p.id==='repair'){
    const c=GTA.cars.find(c=>c.owned&&Math.hypot(P.x-c.x,P.y-c.y)<160);
    if(c&&GTA.money>=60){GTA.money-=60;c.hp=100;gtaMsg('🔧 Carro consertado (-⬢60)');}
    else gtaMsg('🔧 Traga seu carro e ⬢60.');
  }else if(p.id==='garage'){gtaMsg('🏠 Garagem do Rick — marcador de missão aqui.');}
  else gtaMsg(p.emoji+' '+p.name);
  S.flurbos=GTA.money;save();AudioSys.sfx('pickup');
}
function updateCars(dt){
  for(const c of GTA.cars){
    if(c.hp<=0||c===GTA.inCar)continue;
    if(c.traffic){
      const ahead={x:c.x+Math.cos(c.ang)*70,y:c.y+Math.sin(c.ang)*70};
      const blocked=GTA.cars.some(o=>o!==c&&o.hp>0&&Math.hypot(ahead.x-o.x,ahead.y-o.y)<55)
        ||(!GTA.inCar&&Math.hypot(ahead.x-P.x,ahead.y-P.y)<45);
      c.speed=lerp(c.speed,blocked?0:135,dt*2);
      c.x+=Math.cos(c.ang)*c.speed*dt;c.y+=Math.sin(c.ang)*c.speed*dt;
      // vira nas esquinas
      const mx=((c.x%CITY.block)+CITY.block)%CITY.block,my=((c.y%CITY.block)+CITY.block)%CITY.block;
      if(mx<CITY.road&&my<CITY.road&&Math.random()<dt*.5)c.ang+=choice([Math.PI/2,-Math.PI/2]);
      if(c.x<60||c.x>CITY.w-60||c.y<60||c.y>CITY.h-60)c.ang+=Math.PI;
      collideBuildings(c,28);
    }
  }
  GTA.cars=GTA.cars.filter(c=>c.hp>0||Math.hypot(P.x-c.x,P.y-c.y)<900);
}
function updatePeds(dt){
  for(const p of GTA.peds){
    if(p.dead)continue;
    p.t-=dt;
    const danger=GTA.wanted>0||(GTA.inCar&&Math.abs(GTA.inCar.speed)>240&&Math.hypot(P.x-p.x,P.y-p.y)<170);
    if(danger&&Math.hypot(P.x-p.x,P.y-p.y)<200){p.panic=1.6;p.ang=Math.atan2(p.y-P.y,p.x-P.x);}
    else if(p.t<=0){p.t=rand(1.5,4);p.ang=rand(0,6.28);}
    const sp=p.panic>0?150:p.speed;p.panic-=dt;
    p.x+=Math.cos(p.ang)*sp*dt;p.y+=Math.sin(p.ang)*sp*dt;
    if(collideBuildings(p,13))p.ang+=Math.PI*.7;
  }
  GTA.peds=GTA.peds.filter(p=>!p.dead||Math.hypot(P.x-p.x,P.y-p.y)<800);
  for(const pk of GTA.pickups){
    if(Math.hypot(P.x-pk.x,P.y-pk.y)<42&&!GTA.inCar){
      pk.taken=true;GTA.money+=pk.amount;S.flurbos=GTA.money;save();gtaMsg('+⬢ '+pk.amount);AudioSys.sfx('pickup');
    }
  }
  GTA.pickups=GTA.pickups.filter(p=>!p.taken);
}
function updateCops(dt){
  GTA.policeT-=dt;
  const want=GTA.wanted;
  const targetCops=want===0?0:1+want*2;
  if(GTA.policeT<=0&&GTA.cops.length<targetCops){
    GTA.policeT=2.2;
    const a=rand(0,6.28),d=620;
    const x=clamp(P.x+Math.cos(a)*d,60,CITY.w-60),y=clamp(P.y+Math.sin(a)*d,60,CITY.h-60);
    if(want>=2&&Math.random()<.55)GTA.cars.push(mkCar(x,y,Math.atan2(P.y-y,P.x-x),'#1b2a4a',{police:true,hp:150}));
    else GTA.cops.push({x,y,hp:3+want,speed:150+want*16,shootCd:rand(.8,1.6),ang:0});
  }
  // viaturas perseguem
  for(const c of GTA.cars){
    if(!c.police||c.hp<=0||c===GTA.inCar)continue;
    if(want===0){c.speed=lerp(c.speed,0,dt);continue;}
    const wantAng=Math.atan2(P.y-c.y,P.x-c.x);
    let diff=((wantAng-c.ang+Math.PI*3)%(Math.PI*2))-Math.PI;
    c.ang+=clamp(diff,-2.2*dt,2.2*dt);
    c.speed=lerp(c.speed,430+want*35,dt*1.4);
    c.x+=Math.cos(c.ang)*c.speed*dt;c.y+=Math.sin(c.ang)*c.speed*dt;
    collideBuildings(c,30);
    if(Math.hypot(P.x-c.x,P.y-c.y)<62){
      if(GTA.inCar){GTA.inCar.speed*=.86;GTA.shake=4;}
      else damageGTA(8*dt*4);
    }
  }
  for(const c of GTA.cops){
    const d=Math.hypot(P.x-c.x,P.y-c.y);
    c.ang=Math.atan2(P.y-c.y,P.x-c.x);
    if(d>95){c.x+=Math.cos(c.ang)*c.speed*dt;c.y+=Math.sin(c.ang)*c.speed*dt;collideBuildings(c,14);}
    c.shootCd-=dt;
    if(want>=2&&d<380&&c.shootCd<=0){
      c.shootCd=rand(.9,1.7);
      GTA.bullets.push({x:c.x,y:c.y,vx:Math.cos(c.ang)*560,vy:Math.sin(c.ang)*560,life:.9,dmg:7,from:'cop'});
    }
  }
  GTA.cops=GTA.cops.filter(c=>c.hp>0);
  // prisão: polícia perto e jogador lento
  const speedNow=GTA.inCar?Math.abs(GTA.inCar.speed):Math.hypot(P.vx||0,P.vy||0);
  const copClose=GTA.cops.some(c=>Math.hypot(P.x-c.x,P.y-c.y)<85)
    ||GTA.cars.some(c=>c.police&&c.hp>0&&Math.hypot(P.x-c.x,P.y-c.y)<95);
  if(want>0&&copClose&&speedNow<70){GTA.bust+=dt;if(GTA.bust>2.4)busted();}
  else GTA.bust=Math.max(0,GTA.bust-dt*1.5);
}
function updateBulletsGTA(dt){
  for(const b of GTA.bullets){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    if(b.grenade&&b.life<=0){
      AudioSys.sfx('boom');GTA.shake=7;
      for(const c of GTA.cars)if(Math.hypot(b.x-c.x,b.y-c.y)<120){c.hp-=70;if(c.hp<=0)explodeCar(c);}
      for(const c of GTA.cops)if(Math.hypot(b.x-c.x,b.y-c.y)<120)c.hp-=4;
      for(let i=0;i<18;i++)G.particles.push({x:b.x,y:b.y,vx:rand(-170,170),vy:rand(-170,40),life:.6,maxLife:.6,color:'#ff8c42',r:4});
      continue;
    }
    if(b.from==='player'){
      for(const c of GTA.cops)if(Math.hypot(b.x-c.x,b.y-c.y)<20){c.hp-=b.dmg;b.life=0;addWanted(.5,'atacou a polícia');
        if(c.hp<=0){GTA.money+=irand(20,60);gtaMsg('🚔 Policial fora de combate');}}
      for(const p of GTA.peds)if(!p.dead&&Math.hypot(b.x-p.x,b.y-p.y)<17){p.hp-=b.dmg;b.life=0;
        if(p.hp<=0){p.dead=true;addWanted(.9,'homicídio');GTA.pickups.push({x:p.x,y:p.y,type:'money',amount:irand(15,60)});}}
      for(const c of GTA.cars)if(c.hp>0&&Math.hypot(b.x-c.x,b.y-c.y)<42){c.hp-=16;b.life=0;if(c.hp<=0)explodeCar(c);}
    }else if(Math.hypot(b.x-P.x,b.y-P.y)<20){b.life=0;damageGTA(b.dmg);}
    for(const bd of GTA.buildings)if(b.x>bd.x&&b.x<bd.x+bd.w&&b.y>bd.y&&b.y<bd.y+bd.h)b.life=0;
  }
  GTA.bullets=GTA.bullets.filter(b=>b.life>0);
  for(const p of G.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  G.particles=G.particles.filter(p=>p.life>0);
}
/* ---------------- HUD ---------------- */
function updateGTAHud(){
  const el=$('hud');if(el)el.classList.remove('hidden');
  const hearts=$('hearts');
  if(hearts)hearts.textContent='❤ '+Math.ceil(P.hp)+'/'+P.maxHp+(GTA.armor>0?'  🛡 '+Math.ceil(GTA.armor):'');
  const en=$('energy-bar');if(en)en.style.width=clamp(GTA.bust/2.4*100,0,100)+'%';
  const xp=$('xp-bar');if(xp)xp.style.width=clamp(P.hp/P.maxHp*100,0,100)+'%';
  const xl=$('xp-label');if(xl)xl.textContent='VIDA';
  const fl=$('flurbos');if(fl)fl.textContent='⬢ '+GTA.money;
  const wp=$('weapon-label');
  if(wp)wp.textContent=GTA.weapons[GTA.weapon].icon+' '+GTA.weapons[GTA.weapon].name+(GTA.weapon>1?' ('+(GTA.god?'∞':GTA.ammo[GTA.weapon])+')':'')+(GTA.god?'  👑 DEUS':'');
  const gd=$('gadget-label');
  if(gd)gd.textContent='⭐'.repeat(GTA.wanted)+'☆'.repeat(5-GTA.wanted)+(GTA.inCar?'  🚗 '+Math.round(Math.abs(GTA.inCar.speed)*.36)+' km/h':'');
  const sp=$('special-label');
  if(sp)sp.textContent='🎯 Missão '+(Math.min(GTA.missionIdx+1,MISSIONS.length))+'/'+MISSIONS.length+(GTA.mission?' — '+GTA.mission.def.name:'');
}
/* ---------------- Desenho ---------------- */
function roundRect(x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function drawCarTop(c,sx,sy){
  ctx.save();ctx.translate(sx,sy);ctx.rotate(c.ang);
  ctx.fillStyle='rgba(0,0,0,.35)';roundRect(-30,-14,64,32,9);ctx.fill();
  ctx.fillStyle=c.hp<=0?'#222':c.color;roundRect(-32,-16,64,32,9);ctx.fill();
  ctx.fillStyle='rgba(180,230,255,.9)';roundRect(-8,-13,24,26,6);ctx.fill();
  ctx.fillStyle='rgba(20,30,50,.85)';roundRect(12,-13,9,26,4);ctx.fill();
  ctx.fillStyle='#111';
  for(const [wx,wy] of [[-20,-18],[16,-18],[-20,13],[16,13]])ctx.fillRect(wx,wy,13,6);
  ctx.fillStyle='#fff8b0';ctx.fillRect(29,-13,4,7);ctx.fillRect(29,6,4,7);
  ctx.fillStyle='#ff4040';ctx.fillRect(-33,-13,3,7);ctx.fillRect(-33,6,3,7);
  if(c.police){
    ctx.fillStyle='#fff';ctx.fillRect(-14,-16,28,32);
    ctx.fillStyle='#1b2a4a';ctx.font='800 10px Rubik';ctx.textAlign='center';ctx.fillText('POLÍCIA',0,3);
    const flash=Math.floor(G.time*6)%2===0;
    ctx.fillStyle=flash?'#ff3030':'#7a1010';ctx.beginPath();ctx.arc(-4,0,5,0,7);ctx.fill();
    ctx.fillStyle=flash?'#10407a':'#37a6ff';ctx.beginPath();ctx.arc(5,0,5,0,7);ctx.fill();
  }
  if(c.target){ctx.strokeStyle='#ff4040';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,44+Math.sin(G.time*6)*4,0,7);ctx.stroke();}
  ctx.restore();
}
function drawPersonTop(x,y,color,ang,emoji){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,12,13,5,0,0,7);ctx.fill();
  ctx.rotate(ang||0);
  ctx.fillStyle=color;roundRect(-9,-8,18,20,7);ctx.fill();
  ctx.fillStyle='#f2c79b';ctx.beginPath();ctx.arc(0,-8,8,0,7);ctx.fill();
  ctx.restore();
  if(emoji){ctx.font='15px Rubik';ctx.textAlign='center';ctx.fillText(emoji,x,y-20);}
}
function drawGTA(){
  const camX=GTA.camX+rand(-GTA.shake,GTA.shake),camY=GTA.camY+rand(-GTA.shake,GTA.shake);
  const night=Math.max(0,Math.sin((GTA.dayT-.25)*Math.PI*2))*.55;
  ctx.fillStyle='#2c3a2e';ctx.fillRect(0,0,W,H);
  for(let bx=Math.floor(camX/CITY.block)*CITY.block;bx<camX+W+CITY.block;bx+=CITY.block)
    for(let by=Math.floor(camY/CITY.block)*CITY.block;by<camY+H+CITY.block;by+=CITY.block){
      ctx.fillStyle='#8a8f96';ctx.fillRect(bx-camX+CITY.road-12,by-camY+CITY.road-12,CITY.block-CITY.road+24,CITY.block-CITY.road+24);
      ctx.fillStyle='#5d7a52';ctx.fillRect(bx-camX+CITY.road,by-camY+CITY.road,CITY.block-CITY.road,CITY.block-CITY.road);
    }
  ctx.fillStyle='#33373d';
  for(let x=Math.floor(camX/CITY.block)*CITY.block;x<camX+W+CITY.block;x+=CITY.block)ctx.fillRect(x-camX,0,CITY.road,H);
  for(let y=Math.floor(camY/CITY.block)*CITY.block;y<camY+H+CITY.block;y+=CITY.block)ctx.fillRect(0,y-camY,W,CITY.road);
  ctx.strokeStyle='rgba(255,220,90,.75)';ctx.lineWidth=3;ctx.setLineDash([22,20]);
  for(let x=Math.floor(camX/CITY.block)*CITY.block;x<camX+W+CITY.block;x+=CITY.block){
    ctx.beginPath();ctx.moveTo(x-camX+CITY.road/2,0);ctx.lineTo(x-camX+CITY.road/2,H);ctx.stroke();}
  for(let y=Math.floor(camY/CITY.block)*CITY.block;y<camY+H+CITY.block;y+=CITY.block){
    ctx.beginPath();ctx.moveTo(0,y-camY+CITY.road/2);ctx.lineTo(W,y-camY+CITY.road/2);ctx.stroke();}
  ctx.setLineDash([]);
  for(const b of GTA.buildings){
    const sx=b.x-camX,sy=b.y-camY;
    if(sx+b.w<0||sy+b.h<0||sx>W||sy>H)continue;
    ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(sx+10,sy+14,b.w,b.h);
    ctx.fillStyle=b.roof;ctx.fillRect(sx,sy,b.w,b.h);
    ctx.fillStyle=b.color;ctx.fillRect(sx+7,sy+7,b.w-14,b.h-14);
    ctx.fillStyle=night>.15?'rgba(255,220,120,.95)':'rgba(190,225,255,.8)';
    const rnd=rngSeed(Math.floor(b.seed*97));
    for(let wx=sx+16;wx<sx+b.w-18;wx+=26)for(let wy=sy+16;wy<sy+b.h-18;wy+=26)
      if(rnd()<.55)ctx.fillRect(wx,wy,13,10);
    ctx.strokeStyle='rgba(0,0,0,.35)';ctx.strokeRect(sx,sy,b.w,b.h);
  }
  for(const pr of GTA.props){
    const sx=pr.x-camX,sy=pr.y-camY;if(sx<-40||sy<-40||sx>W+40||sy>H+40)continue;
    if(pr.type==='tree'){ctx.fillStyle='#1e5d2e';ctx.beginPath();ctx.arc(sx,sy,pr.r,0,7);ctx.fill();
      ctx.fillStyle='#2e8b47';ctx.beginPath();ctx.arc(sx-4,sy-4,pr.r*.65,0,7);ctx.fill();}
    else{ctx.fillStyle='#444';ctx.fillRect(sx-2,sy-2,4,4);
      if(night>.1){const g=ctx.createRadialGradient(sx,sy,2,sx,sy,55);g.addColorStop(0,'rgba(255,230,150,.5)');g.addColorStop(1,'rgba(255,230,150,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,55,0,7);ctx.fill();}}
  }
  ctx.textAlign='center';
  for(const p of POIS){
    const sx=p.x-camX,sy=p.y-camY;if(sx<-120||sy<-120||sx>W+120||sy>H+120)continue;
    ctx.fillStyle=p.color;ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(sx,sy,52+Math.sin(G.time*3)*5,0,7);ctx.fill();ctx.globalAlpha=1;
    ctx.font='30px Rubik';ctx.fillText(p.emoji,sx,sy+6);
    ctx.font='800 13px Rubik';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    ctx.strokeText(p.name,sx,sy+34);ctx.fillText(p.name,sx,sy+34);
  }
  for(const c of GTA.crystals){if(c.got)continue;const sx=c.x-camX,sy=c.y-camY;
    if(sx<0||sy<0||sx>W||sy>H)continue;
    ctx.font='24px Rubik';ctx.fillText('💎',sx,sy+Math.sin(G.time*4+c.x)*4);}
  for(const pk of GTA.pickups){ctx.font='18px Rubik';ctx.fillText('💵',pk.x-camX,pk.y-camY);}
  const mk=GTA.mission?missionMarker():poi('garage');
  if(mk){
    const sx=mk.x-camX,sy=mk.y-camY;
    if(sx>-80&&sy>-80&&sx<W+80&&sy<H+80){
      const g=ctx.createLinearGradient(sx,sy-190,sx,sy);
      g.addColorStop(0,'rgba(255,217,77,0)');g.addColorStop(1,'rgba(255,217,77,.55)');
      ctx.fillStyle=g;ctx.fillRect(sx-26,sy-190,52,190);
      ctx.strokeStyle='#ffd94d';ctx.lineWidth=4;ctx.beginPath();ctx.arc(sx,sy,44+Math.sin(G.time*5)*5,0,7);ctx.stroke();
    }else{
      const ang=Math.atan2(mk.y-P.y,mk.x-P.x);
      const ax=clamp(W/2+Math.cos(ang)*(W/2-56),44,W-44),ay=clamp(H/2+Math.sin(ang)*(H/2-56),44,H-44);
      ctx.save();ctx.translate(ax,ay);ctx.rotate(ang);ctx.fillStyle='#ffd94d';
      ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-10,-12);ctx.lineTo(-10,12);ctx.closePath();ctx.fill();ctx.restore();
      ctx.font='800 12px Rubik';ctx.fillStyle='#ffd94d';
      ctx.fillText(Math.round(Math.hypot(mk.x-P.x,mk.y-P.y)/10)+'m',ax,ay+28);
    }
  }
  for(const c of GTA.cars){const sx=c.x-camX,sy=c.y-camY;
    if(sx>-90&&sy>-90&&sx<W+90&&sy<H+90)drawCarTop(c,sx,sy);}
  for(const p of GTA.peds){const sx=p.x-camX,sy=p.y-camY;
    if(sx<0||sy<0||sx>W||sy>H)continue;
    if(p.dead){ctx.font='18px Rubik';ctx.fillText('💫',sx,sy);}
    else drawPersonTop(sx,sy,p.color,p.ang,p.panic>0?'😱':null);}
  for(const c of GTA.cops)drawPersonTop(c.x-camX,c.y-camY,'#1b2a4a',c.ang,'🚔');
  if(!GTA.inCar){
    const sx=P.x-camX,sy=P.y-camY;
    const spd=Math.hypot(P.vx||0,P.vy||0);
    const state=P.hurtT>0?'hurt':P.specialT>0?'special':P.portalT>0?'portal':(spd>20?'run':'idle');
    if(!drawCharSprite(S.character,sx,sy+26,P.face,state,62,P.invuln>0))
      drawPersonTop(sx,sy,'#7CFC00',P.faceAng||0,null);
    ctx.strokeStyle='rgba(124,252,0,.9)';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(mouse.x,mouse.y,11,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(mouse.x-16,mouse.y);ctx.lineTo(mouse.x-5,mouse.y);
    ctx.moveTo(mouse.x+5,mouse.y);ctx.lineTo(mouse.x+16,mouse.y);
    ctx.moveTo(mouse.x,mouse.y-16);ctx.lineTo(mouse.x,mouse.y-5);
    ctx.moveTo(mouse.x,mouse.y+5);ctx.lineTo(mouse.x,mouse.y+16);ctx.stroke();
  }
  for(const b of GTA.bullets){
    ctx.fillStyle=b.grenade?'#ff8c42':b.from==='cop'?'#ffd94d':'#7CFC00';
    ctx.beginPath();ctx.arc(b.x-camX,b.y-camY,b.grenade?6:3.4,0,7);ctx.fill();
  }
  for(const p of G.particles){ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x-camX,p.y-camY,p.r,0,7);ctx.fill();}
  ctx.globalAlpha=1;
  if(night>0){ctx.fillStyle='rgba(8,10,40,'+night+')';ctx.fillRect(0,0,W,H);}
  if(GTA.rain){ctx.strokeStyle='rgba(160,200,255,.5)';ctx.lineWidth=1.4;
    for(let i=0;i<70;i++){const rx=(i*137+G.time*420)%W,ry=(i*89+G.time*640)%H;
      ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-5,ry+14);ctx.stroke();}}
  drawMinimap(mk);
  if(GTA.msgT>0){ctx.font='800 19px Rubik';ctx.textAlign='center';
    ctx.strokeStyle='rgba(0,0,0,.75)';ctx.lineWidth=4;ctx.strokeText(GTA.msg,W/2,86);
    ctx.fillStyle='#fff';ctx.fillText(GTA.msg,W/2,86);}
  if(GTA.bust>0){ctx.fillStyle='rgba(255,40,40,.85)';ctx.fillRect(W/2-110,104,220,12);
    ctx.fillStyle='#fff';ctx.fillRect(W/2-110,104,220*clamp(GTA.bust/2.4,0,1),12);
    ctx.font='800 13px Rubik';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('🚔 SENDO PRESO — FUJA!',W/2,100);}
  ctx.font='700 13px Rubik';ctx.textAlign='left';ctx.fillStyle='rgba(255,255,255,.85)';
  ctx.fillText(GTA.inCar?'W/S dirigir · A/D virar · Espaço freio de mão · E sair · R rádio':
    'WASD andar · Shift correr · Mouse mirar/atirar · E carro/loja · 1/2/3 armas · F especial',14,H-14);
}
function drawMinimap(mk){
  const mw=176,mh=132,x0=14,y0=H-mh-34,sx=mw/CITY.w,sy=mh/CITY.h;
  ctx.save();
  ctx.fillStyle='rgba(10,16,28,.82)';roundRect(x0-4,y0-4,mw+8,mh+8,10);ctx.fill();
  ctx.strokeStyle='rgba(124,252,0,.6)';ctx.lineWidth=2;roundRect(x0-4,y0-4,mw+8,mh+8,10);ctx.stroke();
  ctx.fillStyle='#3a4658';
  for(let x=0;x<CITY.w;x+=CITY.block)ctx.fillRect(x0+x*sx,y0,CITY.road*sx,mh);
  for(let y=0;y<CITY.h;y+=CITY.block)ctx.fillRect(x0,y0+y*sy,mw,CITY.road*sy);
  for(const p of POIS){ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x0+p.x*sx,y0+p.y*sy,3.4,0,7);ctx.fill();}
  for(const c of GTA.cars)if(c.police&&c.hp>0){ctx.fillStyle=Math.floor(G.time*5)%2?'#ff4040':'#37a6ff';
    ctx.beginPath();ctx.arc(x0+c.x*sx,y0+c.y*sy,3,0,7);ctx.fill();}
  if(mk){ctx.fillStyle='#ffd94d';ctx.beginPath();ctx.arc(x0+mk.x*sx,y0+mk.y*sy,5+Math.sin(G.time*6)*1.6,0,7);ctx.fill();}
  ctx.save();ctx.translate(x0+P.x*sx,y0+P.y*sy);ctx.rotate(GTA.inCar?GTA.inCar.ang:(P.faceAng||0));
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-5,-4.5);ctx.lineTo(-5,4.5);ctx.closePath();ctx.fill();ctx.restore();
  ctx.font='800 11px Rubik';ctx.fillStyle='#bdf3ff';ctx.textAlign='left';
  ctx.fillText('🗺 MULTIVERSE CITY',x0,y0-10);
  ctx.restore();
}
