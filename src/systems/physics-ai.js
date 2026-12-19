/* Módulo: física, IA de inimigos e chefões */
/* ---------------- Física e IA ---------------- */
function moveAndCollide(e,dt,grav){
  e.vy+=grav*dt;e.vy=Math.min(e.vy,980);
  e.x+=e.vx*dt;
  for(const p of G.platforms){
    if(e.x< p.x+p.w&&e.x+e.w>p.x&&e.y< p.y+p.h&&e.y+e.h>p.y){
      if(e.vx>0)e.x=p.x-e.w;else if(e.vx<0)e.x=p.x+p.w;
      if(e===P&&P.dashTime>0)P.dashTime=0;
      e.vx=0;
    }
  }
  e.y+=e.vy*dt;e.onGround=false;
  for(const p of G.platforms){
    if(e.x< p.x+p.w&&e.x+e.w>p.x&&e.y< p.y+p.h&&e.y+e.h>p.y){
      if(e.vy>0){e.y=p.y-e.h;e.vy=0;e.onGround=true;}
      else if(e.vy<0){e.y=p.y+p.h;e.vy=0;}
    }
  }
  e.x=clamp(e.x,4,G.levelWidth-e.w-4);
}
function portalTeleport(entity,isPlayer){
  const A=G.portals.A,B=G.portals.B;
  if(!A||!B||entity.portalCd>0)return false;
  const cx=entity.x+entity.w/2,cy=entity.y+entity.h/2;
  let from=null,to=null;
  if(dist2(cx,cy,A.x,A.y)<42*42){from=A;to=B;}
  else if(dist2(cx,cy,B.x,B.y)<42*42){from=B;to=A;}
  if(!from)return false;
  entity.x=to.x-entity.w/2;entity.y=to.y-entity.h/2;
  entity.vx=entity.vx*1.05+(entity.face||1)*60;
  entity.portalCd=.7;
  burst(to.x,to.y,to.which==='A'?'#37e6ff':'#7CFC00',18,220);
  AudioSys.sfx('teleport');
  if(isPlayer){
    S.portalUses++;save();entity.portalT=.45;
    if(S.portalUses>=20)unlockAch('portal20');
    if(G.event&&G.event.id==='portal')P.energy=Math.min(P.maxEnergy,P.energy+18);
    if(hasSkill('portal2')){P.energy=Math.min(P.maxEnergy,P.energy+14);entity.vx+=(entity.face||1)*160;}
  }
  return true;
}
function updatePlayer(dt){
  const L=LEVELS[G.level],c=charDef();
  let grav=1750*L.grav;
  if(G.event&&G.event.id==='lowgrav')grav*=.55;
  if(G.instability&&G.instability.id==='grav')grav*=1+Math.sin(G.time*2.2)*.55;
  const speed=305*c.speed*((G.event&&G.event.id==='speed')?1.2:1)*(hasSkill('speed1')?1.1:1)*(P.panic>0?1.45:1);
  const left=actionDown('left'),right=actionDown('right');
  if(P.dashTime>0){P.dashTime-=dt;P.vx=P.face*760;P.vy*=.25;
    burst(P.x+P.w/2,P.y+P.h/2,'#37e6ff',2,60);}
  else{
    const target=(right?speed:0)-(left?speed:0);
    P.vx=lerp(P.vx,target,P.onGround?.32:.16);
    if(left)P.face=-1;if(right)P.face=1;
  }
  // pulo com coyote time + input buffering + pulo duplo/triplo
  if(P.onGround){P.coyote=.12;P.jumps=0;}else P.coyote-=dt;
  if(actionPressed('jump')||(touchState.jump&&!P._touchJump))P.jumpBuffer=.14;else P.jumpBuffer-=dt;
  P._touchJump=!!touchState.jump;
  if(P.jumpBuffer>0&&(P.coyote>0||P.jumps<c.jumps)){
    P.vy=P.jumps===0?-760:-680;P.jumps++;P.jumpBuffer=0;P.coyote=0;
    AudioSys.sfx('jump');burst(P.x+P.w/2,P.y+P.h,'#ffffff',7,110);
  }
  if(!actionDown('jump')&&P.vy<-300)P.vy+=2600*dt; // altura variável
  // dash / esquiva
  P.dashCd-=dt;
  if((actionPressed('dash')||(touchState.dash&&!P._touchDash))&&P.dashCd<=0){
    P.dashTime=.17;P.dashCd=1.15*Math.pow(.82,upg('dash'))*(hasSkill('speed1')?.75:1);P.invuln=Math.max(P.invuln,.22);
    AudioSys.sfx('dash');
  }
  P._touchDash=!!touchState.dash;
  // escudo e lentidão temporal
  P.shield=actionDown('shield')&&P.energy>1;
  if(P.shield)P.energy=Math.max(0,P.energy-16*Math.pow(.78,upg('shield'))*dt);
  const wantSlow=actionDown('slow')&&P.energy>1;
  if(wantSlow&&!G.slowmo)say('Rick','Tempo lento, Morty. Aproveita que eu não cobro por isso.',2);
  G.slowmo=wantSlow;
  if(G.slowmo)P.energy=Math.max(0,P.energy-20*dt);
  // tiro
  P.shootCd-=dt;
  if(actionDown('shoot')&&P.shootCd<=0)playerShoot();
  // timers
  P.invuln-=dt;P.portalCd-=dt;P.meeseeksCd-=dt;P.rapid-=dt;P.triple-=dt;P.specialCd-=dt;P.rage-=dt;P.panic-=dt;P.hurtT=(P.hurtT||0)-dt;P.portalT=(P.portalT||0)-dt;P.specialT=(P.specialT||0)-dt;
  P.energy=Math.min(P.maxEnergy,P.energy+(7+upg('energy')*2.2)*c.regen*(hasSkill('energy1')?1.4:1)*dt);
  if(S.character==='poopy'){P.regenT+=dt;if(P.regenT>14){P.regenT=0;if(P.hp<P.maxHp){P.hp++;floatText(P.x,P.y-20,'+❤ Ooh wee!','#ff8fab');updateHUD();}}}
  const wasGround=P.onGround,fallV=P.vy;
  moveAndCollide(P,dt,grav);
  if(!wasGround&&P.onGround&&fallV>520)burst(P.x+P.w/2,P.y+P.h,'#cccccc',9,130);
  P.anim+=Math.abs(P.vx)*dt*.045+(P.onGround?0:dt*4);
  portalTeleport(P,true);
  // checkpoint e queda
  if(P.onGround&&P.x>G.checkpoint+500){G.checkpoint=P.x;floatText(P.x,P.y-26,'✔ Checkpoint','#7CFC00');}
  if(P.y>H+160){
    P.hp-=1;AudioSys.sfx('hurt');updateHUD();
    if(P.hp<=0){P.dead=true;setTimeout(()=>{if(G.mode==='playing')gameOver();},500);}
    else{P.x=G.checkpoint;P.y=GROUND_Y-120;P.vx=0;P.vy=0;P.invuln=1.4;
      say('Morty','A-ai! Eu caí, Rick!');}
  }
  // perigos
  for(const hz of G.hazards){
    if(P.x+P.w>hz.x&&P.x<hz.x+hz.w&&P.y+P.h>hz.y&&P.y<hz.y+hz.h){
      damagePlayer(1,hz.x+hz.w/2);P.vy=-620;
    }
  }
  // drone orbital
  if(upg('drone')>0){
    P.droneAngle+=dt*2.6;P.droneCd-=dt;
    if(P.droneCd<=0){
      let best=null,bd=430*430;
      for(const e of G.enemies){if(e.dead)continue;const d=dist2(P.x,P.y,e.x,e.y);if(d<bd){bd=d;best=e;}}
      if(best){const dx=P.x+P.w/2+Math.cos(P.droneAngle)*52,dy=P.y-16+Math.sin(P.droneAngle)*20;
        const ang=Math.atan2(best.y+best.h/2-dy,best.x+best.w/2-dx);
        G.bullets.push({x:dx,y:dy,vx:Math.cos(ang)*640,vy:Math.sin(ang)*640,
          dmg:.8+upg('drone')*.45,r:5,life:1,portalCd:0,color:'#37e6ff'});
        P.droneCd=.85-upg('drone')*.13;AudioSys.sfx('shoot');}
    }
  }
  // gatilho do chefão / saída
  if(!G.arcade){
    if(!G.bossTriggered&&P.x>G.levelWidth-980){
      G.bossTriggered=true;const b=mkBoss(G.level);G.boss=b;G.enemies.push(b);
      const gate={x:G.levelWidth-1010,y:GROUND_Y-300,w:24,h:300,barrier:true};
      G.platforms.push(gate);G.arenaGate=gate;
      banner(LEVELS[G.level].bossEmoji+' '+b.name.toUpperCase(),2400);
      say(LEVELS[G.level].bossLine[0],LEVELS[G.level].bossLine[1],3.8);
      AudioSys.sfx('boss');updateHUD();
    }
    if(G.exitOpen&&Math.abs(P.x+P.w/2-G.exitX)<52&&P.y>GROUND_Y-190){
      burst(G.exitX,GROUND_Y-90,'#7CFC00',50,340);AudioSys.sfx('teleport');
      levelComplete();
    }
  }
}
function enemyShoot(e,speed,dmg,spread){
  const cx=e.x+e.w/2,cy=e.y+e.h/2;
  const base=Math.atan2(P.y+P.h/2-cy,P.x+P.w/2-cx);
  const n=spread||1;
  for(let i=0;i<n;i++){const ang=base+(n>1?(i-(n-1)/2)*.22:rand(-.05,.05));
    G.eBullets.push({x:cx,y:cy,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,dmg:dmg||1,r:7,life:3.2,portalCd:0});}
}
function updateEnemy(e,dt){
  if(e.dead)return;
  e.t+=dt;e.flash-=dt;e.portalCd-=dt;
  if(e.burnT>0){e.burnT-=dt;e.hp-=1.6*dt;if(Math.random()<.35)burst(e.x+e.w/2,e.y+8,'#ff8c42',2,80);
    if(e.hp<=0){killEnemy(e);return;}}
  const slowFactor=e.slowT>0?.45:1;e.slowT-=dt;dt*=slowFactor;
  const cx=e.x+e.w/2,pcx=P.x+P.w/2,dx=pcx-cx,adx=Math.abs(dx);
  e.face=dx>0?1:-1;
  const L=LEVELS[G.level];
  if(e.isBoss)return updateBoss(e,dt);
  switch(e.type){
    case 'walker':
      e.vx=(adx<520?e.face*e.speed:Math.sin(e.t*.8)*e.speed*.6);
      moveAndCollide(e,dt,1750*L.grav);break;
    case 'flyer':{
      const ty=P.y-40+Math.sin(e.t*3.2)*36;
      e.vx=lerp(e.vx,(adx>70?e.face*e.speed:0),.05);
      e.vy=lerp(e.vy,clamp((ty-e.y)*2.4,-190,190),.06);
      e.x+=e.vx*dt;e.y+=e.vy*dt;break;}
    case 'shooter':case 'spitter':
      e.vx=adx>330?e.face*e.speed:(adx<190?-e.face*e.speed:0);
      moveAndCollide(e,dt,1750*L.grav);
      e.shootCd-=dt;
      if(e.shootCd<=0&&adx<560){enemyShoot(e,e.type==='spitter'?330:430,1,e.type==='spitter'?3:1);
        e.shootCd=rand(1.7,2.6);AudioSys.sfx('shoot');}
      break;
    case 'charger':{
      e.stateT-=dt;
      if(e.state==='patrol'){e.vx=e.face*e.speed*.7;
        if(adx<430&&Math.abs(P.y-e.y)<90){e.state='telegraph';e.stateT=.62;}}
      else if(e.state==='telegraph'){e.vx=0;
        if(e.stateT<=0){e.state='charge';e.stateT=.72;e.vx=e.face*520;AudioSys.sfx('dash');}}
      else if(e.state==='charge'){if(e.stateT<=0){e.state='recover';e.stateT=.9;}}
      else{e.vx=0;if(e.stateT<=0)e.state='patrol';}
      moveAndCollide(e,dt,1750*L.grav);break;}
    case 'exploder':
      e.vx=e.face*e.speed*(adx<420?1.5:.6);
      moveAndCollide(e,dt,1750*L.grav);
      if(adx<64&&Math.abs(P.y-e.y)<70){e.stateT-=dt;
        if(e.stateT<=0){killEnemy(e);return;}}
      else e.stateT=.45;
      break;
    case 'shielded':
      e.vx=e.face*e.speed*(adx<520?1:.4);
      moveAndCollide(e,dt,1750*L.grav);
      e.shootCd-=dt;
      if(e.shootCd<=0&&adx<430){enemyShoot(e,400,1,1);e.shootCd=rand(2.2,3);}
      break;
    case 'portalist':
      e.vx=e.face*e.speed*.7;moveAndCollide(e,dt,1750*L.grav);
      e.teleportCd-=dt;
      if(e.teleportCd<=0&&adx>240&&adx<720){
        burst(e.x+e.w/2,e.y+e.h/2,'#ff5cd0',20,220);
        e.x=clamp(P.x+(Math.random()<.5?-190:190),30,G.levelWidth-70);e.y=P.y-30;e.vy=0;
        burst(e.x+e.w/2,e.y+e.h/2,'#ff5cd0',20,220);AudioSys.sfx('teleport');
        say('Rick','Ele usa portais, Morty! Que desaforo.',2);
        e.teleportCd=rand(3.2,4.6);
      }
      e.shootCd-=dt;
      if(e.shootCd<=0&&adx<500){enemyShoot(e,460,1,2);e.shootCd=rand(1.9,2.7);}
      break;
    case 'healer':{
      e.vx=(adx<300?-e.face:e.face)*e.speed*.8;
      moveAndCollide(e,dt,1750*L.grav);
      e.healCd-=dt;
      if(e.healCd<=0){e.healCd=2.4;let healed=false;
        for(const ally of G.enemies){if(ally!==e&&!ally.dead&&ally.hp<ally.maxHp&&
          dist2(e.x,e.y,ally.x,ally.y)<300*300){ally.hp=Math.min(ally.maxHp,ally.hp+2);
          floatText(ally.x+ally.w/2,ally.y-14,'💚 +2','#7CFC00');healed=true;}}
        if(healed)burst(e.x+e.w/2,e.y,'#7CFC00',14,170);}
      break;}
    case 'tank':
      e.vx=e.face*e.speed;moveAndCollide(e,dt,1750*L.grav);
      e.shootCd-=dt;
      if(e.shootCd<=0&&adx<520){enemyShoot(e,380,1,3);e.shootCd=rand(2.4,3.2);}
      break;
  }
  portalTeleport(e,false);
  // contato com o jogador
  if(!P.dead&&P.x<e.x+e.w&&P.x+P.w>e.x&&P.y<e.y+e.h&&P.y+P.h>e.y)
    damagePlayer(e.dmg,cx);
}
function updateBoss(e,dt){
  const cx=e.x+e.w/2,pcx=P.x+P.w/2,dx=pcx-cx,adx=Math.abs(dx);
  e.face=dx>0?1:-1;
  if(e.phase===2&&e.hp<e.maxHp*.25){e.phase=3;e.speed*=1.3;
    banner('☠ '+e.name.toUpperCase()+' — FASE FINAL!',2000);
    say(e.name,'SEM MAIS BRINCADEIRA, SANCHEZ!');AudioSys.sfx('boss');
    enemyShoot(e,380,1,12);burst(cx,e.y+e.h/2,'#ff3b3b',56,380);}
  if(e.phase===1&&e.hp<e.maxHp*.5){e.phase=2;e.speed*=1.45;
    banner('🔥 '+e.name.toUpperCase()+' FURIOSO!',1800);
    say(e.name,'AGORA VOCÊ ME IRRITOU, SANCHEZ!');AudioSys.sfx('boss');
    burst(cx,e.y+e.h/2,'#ff5c5c',40,320);}
  e.stateT-=dt;
  const grav=1750*LEVELS[G.level].grav;
  switch(e.state){
    case 'intro':e.vx=0;if(e.stateT<=0){e.state='chase';e.stateT=rand(1.4,2.2);}break;
    case 'chase':
      e.vx=e.face*e.speed;
      if(e.stateT<=0){
        const moves=['telegraphCharge','spread','summon','slam'];
        e.state=choice(moves);
        e.stateT=e.state==='telegraphCharge'?.7:e.state==='slam'?.65:.45;
        if(e.state==='slam')e.vy=-820;
      }break;
    case 'telegraphCharge':e.vx=0;
      if(e.stateT<=0){e.state='charge';e.stateT=.68;e.vx=e.face*(e.phase===2?640:520);AudioSys.sfx('dash');}break;
    case 'charge':if(e.stateT<=0){e.state='recover';e.stateT=e.phase===2?.55:.9;}break;
    case 'spread':e.vx=0;
      if(e.stateT<=0){enemyShoot(e,440,1,e.phase===3?9:e.phase===2?7:5);AudioSys.sfx('shoot');
        e.state='recover';e.stateT=.8;}break;
    case 'summon':e.vx=0;
      if(e.stateT<=0){
        const L=LEVELS[G.level];
        for(let i=0;i<(e.phase>=2?3:2);i++){
          const m=mkEnemy(choice(L.foes),cx+rand(-220,220),GROUND_Y-160,G.level);
          G.enemies.push(m);burst(m.x+m.w/2,m.y+m.h/2,'#ff5cd0',16,200);}
        say(e.name,'Capangas! Façam o trabalho sujo!');
        e.state='recover';e.stateT=1;}break;
    case 'slam':
      e.vx=clamp(dx*1.6,-330,330);
      if(e.onGround&&e.vy===0&&e.stateT<.2){
        AudioSys.sfx('explosion');if(S.settings.shake)G.shake=12;
        burst(cx,GROUND_Y,'#ff8c42',34,340);
        for(const dir of[-1,1])G.eBullets.push({x:cx,y:GROUND_Y-16,vx:dir*330,vy:0,dmg:1,r:13,life:1.6,portalCd:0,shock:true});
        e.state='recover';e.stateT=1;
      }break;
    case 'recover':e.vx=0;if(e.stateT<=0){e.state='chase';e.stateT=rand(1.1,1.9)/(e.phase===2?1.5:1);}break;
    default:e.state='chase';e.stateT=1;
  }
  const wasGround=e.onGround;
  moveAndCollide(e,dt,grav);
  if(e.state==='slam'&&!wasGround&&e.onGround)e.stateT=Math.min(e.stateT,.1);
  portalTeleport(e,false);
  if(!P.dead&&P.x<e.x+e.w&&P.x+P.w>e.x&&P.y<e.y+e.h&&P.y+P.h>e.y)
    damagePlayer(e.dmg,cx);
}
function bulletPortal(b){
  const A=G.portals.A,B=G.portals.B;
  if(!A||!B||b.portalCd>0)return;
  let to=null;
  if(dist2(b.x,b.y,A.x,A.y)<40*40)to=B;
  else if(dist2(b.x,b.y,B.x,B.y)<40*40)to=A;
  if(to){b.x=to.x;b.y=to.y;b.portalCd=.5;burst(to.x,to.y,'#b6ff5e',8,150);AudioSys.sfx('teleport');}
}
function updateBullets(dt){
  for(const b of G.bullets){
    b.life-=dt;b.portalCd-=dt;
    if(b.grenade)b.vy+=b.grav*dt;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    bulletPortal(b);
    let hit=false;
    for(const sw of G.switches){
      if(!sw.on&&dist2(b.x,b.y,sw.x,sw.y)<(sw.r+b.r)*(sw.r+b.r)){
        sw.on=true;hit=true;AudioSys.sfx('switch');
        G.platforms=G.platforms.filter(p=>p!==sw.wall);
        banner('🔓 BARREIRA ABERTA!',1600);say('Rick','Interruptor acionado. Engenharia reversa, Morty.');
        burst(sw.x,sw.y,'#ffd94d',26,260);
      }
    }
    for(const e of G.enemies){
      if(e.dead)continue;
      if(b.x>e.x-b.r&&b.x<e.x+e.w+b.r&&b.y>e.y-b.r&&b.y<e.y+e.h+b.r){
        if(b.grenade)explode(b.x,b.y,b.dmg,true);
        else damageEnemy(e,b.dmg,b.x,'ray');
        hit=true;break;
      }
    }
    if(!hit)for(const p of G.platforms){
      if(b.x>p.x&&b.x<p.x+p.w&&b.y>p.y&&b.y<p.y+p.h){
        if(b.grenade)explode(b.x,b.y,b.dmg,true);
        else burst(b.x,b.y,b.color,4,110);
        hit=true;break;
      }
    }
    if(hit)b.life=0;
  }
  G.bullets=G.bullets.filter(b=>b.life>0&&b.x>-80&&b.x<G.levelWidth+80&&b.y<H+120);
  for(const b of G.eBullets){
    b.life-=dt;b.portalCd-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    bulletPortal(b);
    if(!P.dead&&b.x>P.x-b.r&&b.x<P.x+P.w+b.r&&b.y>P.y-b.r&&b.y<P.y+P.h+b.r){
      damagePlayer(b.dmg,b.x);b.life=0;
    }
    for(const p of G.platforms){
      if(b.x>p.x&&b.x<p.x+p.w&&b.y>p.y&&b.y<p.y+p.h){b.life=0;break;}
    }
  }
  G.eBullets=G.eBullets.filter(b=>b.life>0);
}
function updatePickups(dt){
  const magnetR=90+upg('magnet')*70;
  for(const pk of G.pickups){
    if(pk.taken)continue;
    pk.t+=dt*4;
    const dx=P.x+P.w/2-pk.x,dy=P.y+P.h/2-pk.y,d=Math.hypot(dx,dy);
    if(d<magnetR&&d>1){pk.x+=dx/d*340*dt;pk.y+=dy/d*340*dt;}
    else pk.y+=Math.sin(pk.t)*14*dt;
    if(d<38){
      pk.taken=true;
      switch(pk.type){
        case 'flurbo':gainFlurbos(5);AudioSys.sfx('coin');floatText(pk.x,pk.y-14,'+⬢5','#ffd94d');break;
        case 'seed':gainXP(35);AudioSys.sfx('pickup');floatText(pk.x,pk.y-14,'🌱 Semente megagenética +XP','#7CFC00');
          say('Rick','Semente megagenética, Morty. Não coloca em lugar nenhum estranho.',2.4);break;
        case 'heart':P.hp=Math.min(P.maxHp,P.hp+1);AudioSys.sfx('pickup');floatText(pk.x,pk.y-14,'+❤','#ff8fab');break;
        case 'energy':P.energy=P.maxEnergy;AudioSys.sfx('pickup');floatText(pk.x,pk.y-14,'🔋 Energia cheia','#37e6ff');break;
        case 'rapid':P.rapid=10;AudioSys.sfx('pickup');floatText(pk.x,pk.y-14,'⚡ Tiro rápido!','#ffd94d');break;
        case 'triple':P.triple=12;AudioSys.sfx('pickup');floatText(pk.x,pk.y-14,'🔱 Tiro triplo!','#ff5cd0');break;
        case 'crystal':{
          const got=S.crystals[G.level]||[];if(!got.includes(pk.crystalIdx))got.push(pk.crystalIdx);
          S.crystals[G.level]=got;G.crystalsGot++;
          const total=Object.values(S.crystals).reduce((a,v)=>a+v.length,0);
          if(total>=9)unlockAch('crystals');
          gainFlurbos(60);gainXP(50);AudioSys.sfx('levelup');
          banner('💎 CRISTAL DIMENSIONAL '+got.length+'/3',1700);
          say('Rick','Cristal dimensional, Morty. Vale uma fortuna no mercado negro.',2.6);
          break;}
        case 'item':{
          const it=ITEMS.find(x=>x.id===pk.itemId)||ITEMS[0];
          S.inventory[it.id]=(S.inventory[it.id]||0)+1;
          AudioSys.sfx('pickup');floatText(pk.x,pk.y-14,it.emoji+' '+it.name,'#ffd94d');break;}
      }
      updateHUD();
    }
  }
  G.pickups=G.pickups.filter(p=>!p.taken);
}
function updateAllies(dt){
  for(const a of G.allies){
    a.t+=dt;a.life-=dt;a.shootCd-=dt;
    const tx=P.x-P.face*56;
    a.vx=lerp(a.vx,clamp((tx-a.x)*4,-320,320),.12);
    a.face=P.face;
    moveAndCollide(a,dt,1750*LEVELS[G.level].grav);
    if(a.life<2&&Math.random()<.3)burst(a.x+a.w/2,a.y+a.h/2,'#37e6ff',3,90);
    if(a.shootCd<=0){
      let best=null,bd=480*480;
      for(const e of G.enemies){if(e.dead)continue;const d=dist2(a.x,a.y,e.x,e.y);if(d<bd){bd=d;best=e;}}
      if(best){const ang=Math.atan2(best.y+best.h/2-(a.y+20),best.x+best.w/2-(a.x+a.w/2));
        G.bullets.push({x:a.x+a.w/2,y:a.y+20,vx:Math.cos(ang)*700,vy:Math.sin(ang)*700,
          dmg:1.1+upg('meeseeks')*.25,r:6,life:1,portalCd:0,color:'#37e6ff'});
        a.shootCd=.62-upg('meeseeks')*.07;AudioSys.sfx('shoot');}
    }
    if(a.life<=0){burst(a.x+a.w/2,a.y+a.h/2,'#37e6ff',24,220);
      say('Meeseeks','Trabalho feito! Existência encerrada. Ufa!',2);}
  }
  G.allies=G.allies.filter(a=>a.life>0);
}
function updateHUD(){
  if(!P)return;
  $('hearts').textContent='❤'.repeat(Math.max(0,P.hp))+'🖤'.repeat(Math.max(0,P.maxHp-P.hp));
  $('energy-bar').style.width=clamp(P.energy/P.maxEnergy*100,0,100)+'%';
  const need=100+(S.xpLevel-1)*70;
  $('xp-bar').style.width=clamp(S.xp/need*100,0,100)+'%';
  $('xp-label').textContent='NV '+S.xpLevel+' · '+S.xp+'/'+need+' XP';
  $('flurbos').textContent='⬢ '+S.flurbos;
  $('weapon-label').textContent=G.weapon===1?'🔫 Arma de Raios [1/2]':'🥒 Granada de Plumbus [1/2]';
  $('gadget-label').textContent='🌀 Q/E portais · 🛡 C · ⏳ V · 📦 R '+(P.meeseeksCd>0?'('+Math.ceil(P.meeseeksCd)+'s)':'pronto');
  $('special-label').textContent='⭐ F: '+charDef().special.split(':')[0]+(P.specialCd>0?' ('+Math.ceil(P.specialCd)+'s)':' · PRONTO');
  $('items-label').textContent=ITEMS.map(it=>it.emoji+'['+it.key+']x'+(S.inventory[it.id]||0)).join(' ')+
    (G.arcade?'':' · 💎 '+((S.crystals[G.level]||[]).length)+'/3');
  const combo=$('combo');
  if(G.combo>=3){combo.textContent='🔥 COMBO x'+G.combo;combo.classList.remove('hidden');
    combo.style.animation='none';void combo.offsetWidth;combo.style.animation='';}
  else combo.classList.add('hidden');
  const bw=$('boss-wrap');
  if(G.boss&&!G.boss.dead){bw.classList.remove('hidden');
    $('boss-name').textContent=LEVELS[G.level].bossEmoji+' '+G.boss.name+(G.boss.phase===2?' 🔥':'');
    $('boss-bar').style.width=clamp(G.boss.hp/G.boss.maxHp*100,0,100)+'%';}
  else bw.classList.add('hidden');
  $('progress-bar').style.width=(G.arcade?100:clamp(P.x/G.levelWidth*100,0,100))+'%';
  if(G.arcade)$('objective').textContent='♾ Modo Infinito — Onda '+G.wave+' · Pontos: '+G.score;
}
