/* Módulo v2.0: plataformas móveis, caixas, placas e instabilidade */
/* ---------------- Sistemas v2.0: mundo ---------------- */
function updateWorldV2(dt){
  // plataformas móveis carregam o jogador
  for(const p of G.platforms){
    if(!p.moving)continue;
    const oldX=p.x,oldY=p.y;
    const off=Math.sin(G.time*p.speed+p.phase)*p.range;
    if(p.axis==='x')p.x=p.baseX+off;else p.y=p.baseY+off;
    p.dx=p.x-oldX;p.dy=p.y-oldY;
    if(P&&P.onGround&&Math.abs(P.y+P.h-oldY)<8&&P.x+P.w>p.x&&P.x<p.x+p.w){
      P.x+=p.dx;P.y+=p.dy;
    }
  }
  // caixas transportáveis: empurrar, gravidade e portais
  for(const crate of G.crates){
    crate.portalCd-=dt;
    if(P&&!P.dead&&P.x<crate.x+crate.w&&P.x+P.w>crate.x&&P.y<crate.y+crate.h&&P.y+P.h>crate.y){
      const dir=P.x+P.w/2<crate.x+crate.w/2?1:-1;
      crate.vx=dir*150;
    }else crate.vx=lerp(crate.vx,0,.18);
    moveAndCollide(crate,dt,1750*LEVELS[G.level].grav);
    portalTeleport(crate,false);
  }
  // placa de pressão -> cofre secreto
  if(G.plate&&!G.plate.rewarded){
    const pl=G.plate;
    pl.pressed=G.crates.some(c=>c.x+c.w>pl.x&&c.x<pl.x+pl.w&&Math.abs(c.y+c.h-GROUND_Y)<26);
    if(pl.pressed){
      pl.rewarded=true;AudioSys.sfx('switch');banner('🔓 COFRE SECRETO ABERTO!',1900);
      say('Rick','Placa de pressão, Morty. Engenharia clássica.');
      for(let i=0;i<6;i++)G.pickups.push(mkPickup(pl.x+rand(-30,110),GROUND_Y-90-i*8,'flurbo'));
      G.pickups.push(mkPickup(pl.x+38,GROUND_Y-150,'heart'));
      burst(pl.x+38,GROUND_Y-40,'#ffd94d',36,300);
    }
  }
  // eventos de instabilidade dimensional durante a fase
  if(!G.arcade){
    G.instabilityTimer-=dt;
    if(G.instability&&G.instability.until<G.time){G.instability=null;}
    if(G.instabilityTimer<=0){
      G.instabilityTimer=rand(38,55);
      const ev=choice([
        {id:'grav',name:'🌀 INSTABILIDADE: GRAVIDADE MALUCA',desc:'A gravidade oscilou, Morty!'},
        {id:'haste',name:'🌀 INSTABILIDADE: INIMIGOS ACELERADOS',desc:'Eles estão rápidos demais!'},
        {id:'rich2',name:'🌀 INSTABILIDADE: FLURBOS EM DOBRO',desc:'A economia dimensional enlouqueceu!'},
      ]);
      G.instability={id:ev.id,until:G.time+12};
      banner(ev.name,2100);say('Rick',ev.desc,2.6);AudioSys.sfx('portal');
      if(ev.id==='haste')for(const e of G.enemies)e.speed*=1.35;
    }
  }
}
