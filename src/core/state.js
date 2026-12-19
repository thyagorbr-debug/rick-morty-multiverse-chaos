/* Módulo: estado global e construção procedural das dimensões */
/* ---------------- Estado do jogo ---------------- */
const G={mode:'menu',level:0,arcade:false,time:0,camera:0,shake:0,hitstop:0,slowmo:false,
 platforms:[],enemies:[],bullets:[],eBullets:[],particles:[],pickups:[],allies:[],texts:[],
 portals:{A:null,B:null},boss:null,bossTriggered:false,exitOpen:false,switches:[],hazards:[],
 combo:0,comboTimer:0,score:0,wave:0,event:null,eventTimer:0,weapon:1,levelDeaths:0,
 dialogQueue:[],dialogTimer:0,menuT:0,spawnTimer:0,checkpoint:80,arenaGate:null,crates:[],plate:null,instability:null,instabilityTimer:40,crystalsGot:0};
let P=null; // jogador
function newPlayer(){
  const c=charDef();
  const maxHp=5+upg('hp')+c.hp;
  return{x:80,y:GROUND_Y-60,w:34,h:54,vx:0,vy:0,face:1,onGround:false,coyote:0,jumpBuffer:0,jumps:0,
   hp:maxHp,maxHp,energy:60+upg('energy')*25,maxEnergy:60+upg('energy')*25,
   dashCd:0,dashTime:0,invuln:0,shootCd:0,portalCd:0,meeseeksCd:0,shield:false,rapid:0,triple:0,specialCd:0,rage:0,panic:0,hurtT:0,portalT:0,specialT:0,
   anim:0,dead:false,regenT:0,droneAngle:0,droneCd:0};
}
function rngSeed(seed){let s=seed;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};}

/* Construção procedural determinística de cada dimensão */
function buildLevel(idx,arcade){
  const L=LEVELS[idx],rnd=rngSeed(1234+idx*777+(arcade?99:0));
  const width=arcade?1500:L.width;
  G.platforms=[];G.enemies=[];G.bullets=[];G.eBullets=[];G.pickups=[];G.allies=[];G.particles=[];G.texts=[];
  G.portals={A:null,B:null};G.boss=null;G.bossTriggered=false;G.exitOpen=false;G.switches=[];G.hazards=[];
  G.combo=0;G.comboTimer=0;G.checkpoint=80;G.arenaGate=null;G.levelDeaths=0;G.slowmo=false;
  // chão com buracos
  let x=0;
  while(x<width){
    const seg=arcade?width:280+rnd()*420;
    const inArena=x>width-950;
    G.platforms.push({x,y:GROUND_Y,w:Math.min(seg,width-x),h:90,ground:true});
    x+=seg;
    if(!arcade&&x<width-1000&&rnd()<.75){const gap=90+rnd()*110;
      G.platforms.push({x:x+gap*.25,y:GROUND_Y-95,w:gap*.5,h:16});x+=gap;}
  }
  // plataformas flutuantes + coletáveis
  if(!arcade)for(let px=380;px<width-1050;px+=240+rnd()*260){
    const py=GROUND_Y-110-rnd()*190,pw=110+rnd()*130;
    G.platforms.push({x:px,y:py,w:pw,h:16});
    if(rnd()<.8)for(let i=0;i<3;i++)G.pickups.push(mkPickup(px+24+i*(pw-48)/2,py-34,'flurbo'));
    if(rnd()<.3)G.pickups.push(mkPickup(px+pw/2,py-70,rnd()<.5?'seed':'energy'));
    if(rnd()<.35)G.platforms.push({x:px+pw+70,y:py-85,w:100,h:16});
  }
  // poças de ácido (Dimensão Pickle) / espinhos orgânicos (Anatomy)
  if(idx===3||idx===4)for(let hx=700;hx<width-1100;hx+=620+rnd()*300)
    G.hazards.push({x:hx,y:GROUND_Y-8,w:120,h:14,type:idx===3?'acid':'spike'});
  // barreira + interruptor (puzzle) nas dimensões 2, 4 e 6
  if(!arcade&&(idx===1||idx===3||idx===5)){
    const bx=width*.52;
    const wall={x:bx,y:GROUND_Y-230,w:26,h:230,barrier:true};
    G.platforms.push(wall);
    G.switches.push({x:bx-260,y:GROUND_Y-170,r:17,on:false,wall});
    G.platforms.push({x:bx-330,y:GROUND_Y-120,w:140,h:16});
  }
  // plataformas móveis (v2.0)
  G.crates=[];G.plate=null;G.instability=null;G.instabilityTimer=42;G.crystalsGot=0;
  if(!arcade)for(let mx=900;mx<width-1300;mx+=1150){
    G.platforms.push({x:mx,y:GROUND_Y-215,w:118,h:16,moving:true,axis:(mx/1150)%2?'y':'x',
      baseX:mx,baseY:GROUND_Y-215,range:105,speed:.85,phase:mx*.01,dx:0,dy:0});
  }
  // cristais dimensionais secretos (3 por dimensão)
  if(!arcade){
    const got=S.crystals[idx]||[];
    [0.22,0.55,0.82].forEach((f,i)=>{
      if(!got.includes(i))G.pickups.push(Object.assign(mkPickup(width*f,GROUND_Y-330,'crystal'),{crystalIdx:i}));
      G.platforms.push({x:width*f-55,y:GROUND_Y-285,w:110,h:14});
    });
    // caixa transportável + placa de pressão -> cofre secreto
    const cx0=width*.38;
    G.crates.push({x:cx0,y:GROUND_Y-46,w:44,h:44,vx:0,vy:0,portalCd:0,onGround:false});
    G.plate={x:cx0+330,y:GROUND_Y-10,w:76,h:12,pressed:false,rewarded:false};
  }
  // inimigos distribuídos
  const diff=DIFF[S.difficulty];
  if(!arcade){
    const count=13+idx*3;
    for(let i=0;i<count;i++){
      const ex=620+(width-1750)*(i/(count-1))+rnd()*120;
      const type=L.foes[Math.floor(rnd()*L.foes.length)];
      G.enemies.push(mkEnemy(type,ex,type==='flyer'?GROUND_Y-190-rnd()*90:GROUND_Y-60,idx));
    }
  }
  G.levelWidth=width;G.exitX=width-150;
  // evento aleatório de dimensão alternativa
  const events=[
    {id:'lowgrav',name:'🌙 GRAVIDADE BAIXA',desc:'A física tirou folga nesta dimensão!'},
    {id:'rich',name:'⬢ CHUVA DE FLURBOS',desc:'Flurbos em dobro nesta dimensão!'},
    {id:'speed',name:'⚡ SOBRECARGA',desc:'Você está 20% mais rápido!'},
    {id:'portal',name:'🌀 INSTABILIDADE PORTAL',desc:'Portais recarregam energia ao atravessar!'},
  ];
  G.event=(!arcade&&Math.random()<.45)?choice(events):null;
  return L;
}
function mkPickup(x,y,type){return{x,y,vx:0,vy:0,type,r:type==='heart'?13:10,t:rand(0,6),taken:false};}
const ENEMY_STATS={
 walker:{hp:3,speed:55,dmg:1,xp:12,flurbos:6,w:40,h:44},
 flyer:{hp:2,speed:85,dmg:1,xp:14,flurbos:7,w:38,h:32},
 shooter:{hp:3,speed:35,dmg:1,xp:18,flurbos:10,w:40,h:48},
 charger:{hp:4,speed:60,dmg:1,xp:20,flurbos:11,w:46,h:42},
 spitter:{hp:3,speed:30,dmg:1,xp:18,flurbos:10,w:42,h:46},
 exploder:{hp:2,speed:95,dmg:2,xp:16,flurbos:9,w:36,h:38},
 tank:{hp:10,speed:28,dmg:2,xp:34,flurbos:20,w:58,h:64},
 shielded:{hp:6,speed:42,dmg:1,xp:26,flurbos:15,w:46,h:52},
 portalist:{hp:4,speed:70,dmg:1,xp:28,flurbos:16,w:40,h:50},
 healer:{hp:3,speed:55,dmg:1,xp:30,flurbos:18,w:40,h:48},
};
function mkEnemy(type,x,y,idx){
  const st=ENEMY_STATS[type],diff=DIFF[S.difficulty],scale=1+idx*.16;
  return{type,x,y,w:st.w,h:st.h,vx:0,vy:0,hp:Math.round(st.hp*diff.hp*scale),maxHp:Math.round(st.hp*diff.hp*scale),
   speed:st.speed*rand(.85,1.15),dmg:st.dmg,xp:st.xp,flurbos:st.flurbos,t:rand(0,6),state:'patrol',burnT:0,slowT:0,weak:choice(['ray','grenade','portal']),teleportCd:rand(2.5,4),healCd:2,
   stateT:rand(.5,2),shootCd:rand(1,2.4),flash:0,face:-1,homeX:x,dead:false,portalCd:0};
}
function mkBoss(idx){
  const L=LEVELS[idx],diff=DIFF[S.difficulty];
  const hp=Math.round((46+idx*16)*diff.hp);
  return{isBoss:true,type:'boss',style:L.bossStyle,name:L.boss,x:G.levelWidth-420,y:GROUND_Y-120,w:86,h:118,
   vx:0,vy:0,hp,maxHp:hp,dmg:idx>=4?2:1,xp:160+idx*60,flurbos:120+idx*40,t:0,state:'intro',stateT:1.4,
   shootCd:2,flash:0,face:-1,dead:false,phase:1,portalCd:0,speed:70+idx*7};
}
