/* Módulo: combate, portal gun, especiais e itens */
/* ---------------- Ações e combate ---------------- */
function aimPoint(){
  if(mouse.seen&&!S.settings.touch)return{x:mouse.x+G.camera,y:mouse.y};
  // mira assistida (touch/gamepad): inimigo mais próximo
  let best=null,bd=520*520;
  for(const e of G.enemies){if(e.dead)continue;const d=dist2(P.x,P.y,e.x+e.w/2,e.y+e.h/2);if(d<bd){bd=d;best=e;}}
  if(best)return{x:best.x+best.w/2,y:best.y+best.h/2};
  return{x:P.x+P.w/2+P.face*260,y:P.y+10};
}
function placePortal(which){
  if(G.mode!=='playing'||!P||P.dead)return;
  const aim=aimPoint(),cx=P.x+P.w/2,cy=P.y+P.h/2;
  let dx=aim.x-cx,dy=aim.y-cy;const d=Math.hypot(dx,dy),maxD=430*(hasSkill('portal1')?1.35:1);
  if(d>maxD){dx*=maxD/d;dy*=maxD/d;}
  const px=clamp(cx+dx,40,G.levelWidth-40),py=clamp(cy+dy,60,GROUND_Y-30);
  G.portals[which]={x:px,y:py,t:0,which};P.portalT=.4;
  AudioSys.sfx('portal');
  burst(px,py,portalColor(which),16,180);
  if(G.portals.A&&G.portals.B&&S.portalUses===0)
    say('Rick','Dois portais abertos, Morty. Entra num, sai no outro. Física básica.');
}
function burst(x,y,color,n,speed){
  if(S.settings.reduceFlash)n=Math.ceil(n/3);else if(S.settings.quality===0)n=Math.ceil(n/3);else if(S.settings.quality===1)n=Math.ceil(n*.65);
  for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),s=rand(speed*.25,speed);
    G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:rand(.3,.8),maxLife:.8,color,r:rand(2,5)});}
}
function floatText(x,y,text,color){G.texts.push({x,y,text,color:color||'#fff',life:1.1});}
function playerShoot(){
  const aim=aimPoint(),cx=P.x+P.w/2+P.face*14,cy=P.y+22;
  let ang=Math.atan2(aim.y-cy,aim.x-cx);
  P.face=aim.x>=cx?1:-1;
  if(G.weapon===1){
    const dmg=(1+upg('dmg')*.18)*(hasSkill('dmg1')?1.12:1)*(hasSkill('dmg2')?1.18:1)*(P.rage>0?2:1)*charDef().dmg;
    const shots=P.triple>0?[-.14,0,.14]:[0];
    for(const off of shots)G.bullets.push({x:cx,y:cy,vx:Math.cos(ang+off)*780,vy:Math.sin(ang+off)*780,
      dmg,r:6,life:1.1,portalCd:0,color:'#7CFC00'});
    AudioSys.sfx('shoot');P.shootCd=P.rapid>0?.13:.24;
    burst(cx+Math.cos(ang)*22,cy+Math.sin(ang)*22,'#b6ff5e',3,90);
  }else{
    if(P.energy<8){floatText(cx,cy-30,'Sem energia!','#37e6ff');P.shootCd=.3;return;}
    P.energy-=8;
    G.bullets.push({x:cx,y:cy,vx:Math.cos(ang)*520,vy:Math.sin(ang)*520-160,dmg:3.2*(1+upg('dmg')*.18)*(hasSkill('dmg1')?1.12:1)*(P.rage>0?2:1)*charDef().dmg,
      r:11,life:2.2,portalCd:0,grenade:true,grav:900,color:'#ff8c42'});
    AudioSys.sfx('grenade');P.shootCd=.55;
  }
}
function explode(x,y,dmg,fromPlayer){
  AudioSys.sfx('explosion');burst(x,y,'#ff8c42',30,320);burst(x,y,'#ffd94d',18,220);
  if(S.settings.shake)G.shake=Math.max(G.shake,7);
  const R=105;
  if(fromPlayer){for(const e of G.enemies){if(!e.dead&&dist2(x,y,e.x+e.w/2,e.y+e.h/2)<R*R)damageEnemy(e,dmg,x,'grenade');}}
  else if(P&&dist2(x,y,P.x+P.w/2,P.y+P.h/2)<R*R)damagePlayer(1,x);
}
function summonMeeseeks(){
  if(G.mode!=='playing'||!P||P.dead)return;
  if(P.meeseeksCd>0){floatText(P.x,P.y-24,'Meeseeks recarregando…','#37e6ff');return;}
  if(P.energy<25){floatText(P.x,P.y-24,'Precisa de 25 de energia!','#37e6ff');return;}
  P.energy-=25;P.meeseeksCd=14;
  const dur=11+upg('meeseeks')*3;
  G.allies.push({x:P.x+P.face*50,y:P.y-10,w:32,h:50,vx:0,vy:0,t:0,life:dur,shootCd:.4,face:P.face});
  AudioSys.sfx('meeseeks');unlockAch('meeseeks');
  say('Meeseeks','Olha pra mim! Eu sou o Mr. Meeseeks! Existir dói, então vou atirar rápido!');
  burst(P.x+P.face*50,P.y+20,'#37e6ff',22,200);
}
function portalColor(which){
  if(S.settings.colorblind)return which==='A'?'#ff8c42':'#37e6ff';
  return which==='A'?'#37e6ff':'#7CFC00';
}
function useSpecial(){
  if(G.mode!=='playing'||!P||P.dead)return;
  if(P.specialCd>0){floatText(P.x,P.y-26,'Especial em '+Math.ceil(P.specialCd)+'s','#ffd94d');return;}
  P.specialCd=(hasSkill('special')?11:18);P.specialT=.8;
  unlockAch('special');AudioSys.sfx('levelup');
  const cx=P.x+P.w/2,cy=P.y+P.h/2;
  switch(S.character){
    case 'rick':
      banner('🌀 SOBRECARGA PORTAL!',1400);
      say('Rick','Segura essa, multiverso! *arroto*',2.4);
      explode(cx,cy,6*(1+upg('dmg')*.18),true);
      for(const e of G.enemies)if(!e.dead&&dist2(cx,cy,e.x+e.w/2,e.y+e.h/2)<260*260)damageEnemy(e,3,cx,'portal');
      burst(cx,cy,'#7CFC00',60,460);if(S.settings.shake&&!S.settings.reduceFlash)G.shake=13;
      break;
    case 'morty':
      P.panic=3;P.invuln=Math.max(P.invuln,3);
      banner('😱 PÂNICO CONTROLADO!',1400);
      say('Morty','AAAAAH! EU TÔ CORRENDO, RICK, EU TÔ CORRENDO!',2.4);
      break;
    case 'summer':
      P.rage=6;banner('🔥 FÚRIA ADOLESCENTE!',1400);
      say('Summer','Vocês mexeram com a Smith errada.',2.4);
      burst(cx,cy,'#ff5c8a',40,340);
      break;
    case 'beth':
      P.hp=P.maxHp;P.energy=P.maxEnergy;
      banner('🐴 CIRURGIA DE CAMPO!',1400);
      say('Beth','Pronto. Remendei você como um cavalo premiado.',2.4);
      burst(cx,cy,'#ff8fab',36,260);updateHUD();
      break;
    default: // poopy
      P.hp=Math.min(P.maxHp,P.hp+3);gainFlurbos(40);
      banner('🎩 OOH WEE!',1400);
      say('Mr. Poopybutthole','Ooh wee! Todo mundo ganha!',2.4);
      burst(cx,cy,'#ffd94d',40,300);updateHUD();
  }
}
function useItem(id){
  if(G.mode!=='playing'||!P||P.dead)return false;
  if((S.inventory[id]||0)<=0){floatText(P.x,P.y-26,'Sem esse item! Compre no inventário.','#ff8fab');return false;}
  S.inventory[id]--;save();unlockAch('item');
  const cx=P.x+P.w/2,cy=P.y+P.h/2;
  if(id==='potion'){P.hp=Math.min(P.maxHp,P.hp+3);floatText(cx,P.y-24,'🧪 +3 ❤','#ff8fab');AudioSys.sfx('pickup');}
  if(id==='battery'){P.energy=P.maxEnergy;floatText(cx,P.y-24,'🔋 Energia cheia','#37e6ff');AudioSys.sfx('pickup');}
  if(id==='bomb'){explode(cx,cy,7,true);banner('💣 BOMBA DE PORTAL!',1200);}
  if(id==='aegis'){P.invuln=Math.max(P.invuln,6);floatText(cx,P.y-24,'🛡 Invencível 6s','#37e6ff');AudioSys.sfx('switch');}
  burst(cx,cy,'#ffd94d',22,240);updateHUD();
  return true;
}
function damagePlayer(amount,fromX){
  if(!P||P.dead||P.invuln>0||P.dashTime>0)return;
  if(P.shield&&P.energy>4){P.energy=Math.max(0,P.energy-14);AudioSys.sfx('switch');
    burst(P.x+P.w/2,P.y+P.h/2,'#37e6ff',12,180);P.invuln=.35;return;}
  const dmg=Math.max(1,Math.round(amount*DIFF[S.difficulty].dmg));
  P.hp-=dmg;P.invuln=1.1;P.hurtT=.55;G.combo=0;
  AudioSys.sfx('hurt');if(S.settings.shake)G.shake=Math.max(G.shake,8);
  burst(P.x+P.w/2,P.y+P.h/2,'#ff5c5c',16,240);
  if(fromX!==undefined)P.vx=(P.x+P.w/2<fromX?-1:1)*260;
  P.vy=-260;
  if(P.hp<=0){P.dead=true;G.levelDeaths++;burst(P.x+P.w/2,P.y+P.h/2,'#7CFC00',46,360);
    setTimeout(()=>{if(G.mode==='playing')gameOver();},900);}
  updateHUD();
}
function damageEnemy(e,dmg,fromX,weapon){
  if(e.dead)return;
  // inimigo com escudo frontal: bloqueia tiros de frente
  if(e.type==='shielded'&&fromX!==undefined){
    const fromFront=(fromX<e.x+e.w/2&&e.face<0)||(fromX>e.x+e.w/2&&e.face>0);
    if(fromFront&&weapon!=='portal'){
      floatText(e.x+e.w/2,e.y-12,'🛡 BLOQUEADO','#37e6ff');
      burst(e.x+e.w/2+e.face*26,e.y+e.h/2,'#37e6ff',8,160);AudioSys.sfx('switch');return;
    }
  }
  let mult=1;
  if(weapon&&e.weak===weapon){mult*=1.6;floatText(e.x+e.w/2,e.y-30,'FRAQUEZA!','#ff5cd0');}
  if(e.isBoss&&e.state==='recover'){mult*=2;floatText(e.x+e.w/2,e.y-34,'EXPOSTO! x2','#ffd94d');}
  const critChance=.05+(charDef().crit||0)+(hasSkill('crit1')?.10:0);
  const crit=Math.random()<critChance;
  if(crit){mult*=(hasSkill('crit2')?2.6:2);unlockAch('crit');
    floatText(e.x+e.w/2,e.y-46,'💥 CRÍTICO!','#ff3b3b');}
  dmg*=mult;
  if(weapon==='grenade'&&hasSkill('burn')){e.burnT=3.5;}
  if(weapon==='ray'&&hasSkill('dmg2')&&Math.random()<.3){e.slowT=1.6;}
  e.hp-=dmg;e.flash=.12;
  floatText(e.x+e.w/2,e.y-8,Math.round(dmg*10)/10,crit?'#ff3b3b':'#ffd94d');
  burst(e.x+e.w/2,e.y+e.h/2,'#b6ff5e',6,170);
  if(e.hp<=0)killEnemy(e);
  else AudioSys.sfx('hit');
}
function killEnemy(e){
  e.dead=true;S.kills++;
  if(S.kills===1)unlockAch('first');
  if(S.kills>=50)unlockAch('k50');
  if(S.kills>=250)unlockAch('k250');
  G.combo++;G.comboTimer=hasSkill('combo')?6:3;
  if(G.combo>=10)unlockAch('combo10');
  if(G.combo>0&&G.combo%8===0)say(charDef().name.split(' ')[0],choice(QUIPS),2);
  const mult=1+Math.min(G.combo,20)*.08;
  gainXP(Math.round(e.xp*mult*(hasSkill('combo')?1.5:1)));gainFlurbos(e.flurbos*mult);
  G.score+=Math.round((e.isBoss?1000:e.xp*6)*mult*DIFF[S.difficulty].score);
  burst(e.x+e.w/2,e.y+e.h/2,e.isBoss?'#ffd94d':'#7CFC00',e.isBoss?70:22,e.isBoss?420:260);
  floatText(e.x+e.w/2,e.y-22,'+⬢'+Math.round(e.flurbos*mult),'#ffd94d');
  // drops
  const roll=Math.random();
  if(e.isBoss){for(let i=0;i<5;i++)G.pickups.push(mkPickup(e.x+rand(0,e.w),e.y,'flurbo'));
    G.pickups.push(mkPickup(e.x+e.w/2,e.y,'heart'));}
  else if(roll<.10)G.pickups.push(mkPickup(e.x+e.w/2,e.y,'heart'));
  else if(roll<.22)G.pickups.push(mkPickup(e.x+e.w/2,e.y,'energy'));
  else if(roll<.30)G.pickups.push(mkPickup(e.x+e.w/2,e.y,choice(['rapid','triple','seed'])));
  else if(roll<.55)G.pickups.push(mkPickup(e.x+e.w/2,e.y,'flurbo'));
  else if(roll<.60)G.pickups.push(Object.assign(mkPickup(e.x+e.w/2,e.y,'item'),{itemId:choice(ITEMS).id}));
  if(e.type==='exploder')explode(e.x+e.w/2,e.y+e.h/2,0,false);
  if(e.isBoss&&!G.arcade){
    G.boss=null;G.exitOpen=true;G.hitstop=.25;
    banner('👑 CHEFÃO DERROTADO!',2400);
    say('Rick','Chefão no chão! Entra no portal de saída, Morty, antes que eu mude de ideia.');
    $('objective').textContent='🌀 Entre no portal de saída!';
    AudioSys.sfx('win');
  }
  if(e.isBoss&&G.arcade){G.boss=null;banner('👑 CHEFÃO DA ONDA DERROTADO!',2000);}
  if(hasSkill('vamp')&&P&&P.hp<P.maxHp&&Math.random()<.12){P.hp++;floatText(P.x,P.y-24,'🧛 +1 ❤','#ff8fab');}
  save();updateHUD();
}
