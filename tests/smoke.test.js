/* Teste de fumaça automatizado (Node, sem dependências).
   Uso: node tests/smoke.test.js
   Carrega os módulos do jogo com stubs de DOM/Canvas e simula:
   campanha completa (6 dimensões), portais, combate, chefões em
   3 fases, especiais, inventário, habilidades, cristais, caixa/
   placa, plataformas móveis, arcade, morte, placar e salvamento. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
function mkEl(){return{style:{},dataset:{},value:'',textContent:'',innerHTML:'',checked:false,
 classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},
  toggle(c,f){f?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},
 addEventListener(){},remove(){},getBoundingClientRect:()=>({left:0,top:0,width:960,height:540}),
 querySelectorAll:()=>[],offsetWidth:100};}
const els={};
const ctxStub=new Proxy({},{get:(t,p)=>{
 if(p==='createLinearGradient'||p==='createRadialGradient')return()=>({addColorStop(){}});
 return t[p]!==undefined?t[p]:(()=>{});},set:(t,p,v)=>{t[p]=v;return true;}});
els.game=Object.assign(mkEl(),{getContext:()=>ctxStub,width:960,height:540});
global.document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],
 addEventListener(){},body:mkEl()};
global.window=global;global.devicePixelRatio=1;
global.navigator={getGamepads:()=>[]};
global.localStorage={_d:{},getItem(k){return this._d[k]||null},
 setItem(k,v){this._d[k]=v},removeItem(k){delete this._d[k]}};
global.requestAnimationFrame=()=>{};global.confirm=()=>true;
global.addEventListener=()=>{};global.location={protocol:'file:'};
const MODULES=['src/data/levels.js','src/core/save.js','src/audio/audio.js','src/core/input.js',
 'src/core/state.js','src/gta/city.js','src/ui/screens.js','src/core/flow.js','src/systems/combat.js',
 'src/systems/physics-ai.js','src/ui/render.js','src/systems/world-v2.js','src/core/main.js'];
let code=MODULES.map(m=>fs.readFileSync(path.join(ROOT,m),'utf8')).join('\n');
code+=`
;(function(){
 const assert=(c,m)=>{if(!c)throw new Error('FALHOU: '+m);console.log('✔',m);};
 G._skipLoading=true;
 const step=(n,dt)=>{for(let i=0;i<n;i++){G.time+=dt;updateWorldV2(dt);
   if(!P.dead)updatePlayer(dt);
   for(const e of G.enemies)updateEnemy(e,dt);
   G.enemies=G.enemies.filter(e=>!e.dead);
   updateBullets(dt);updatePickups(dt);updateAllies(dt);
   for(const p of G.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;}
   G.particles=G.particles.filter(p=>p.life>0);
   updateDialog(dt);drawGame();}};
 for(let lvl=0;lvl<6;lvl++){
   startLevel(lvl,false);
   assert(G.mode==='playing','dimensão '+(lvl+1)+' inicia: '+LEVELS[lvl].name);
   assert(G.crates.length===1&&G.plate,'caixa + placa de pressão presentes');
   assert(G.platforms.some(p=>p.moving),'plataforma móvel presente');
   assert(G.pickups.some(p=>p.type==='crystal'),'cristais secretos presentes');
   step(60,1/60);
   mouse.seen=true;mouse.x=P.x+200-G.camera;mouse.y=P.y-40;placePortal('A');
   mouse.x=P.x+420-G.camera;mouse.y=P.y-40;placePortal('B');
   P.x=G.portals.A.x-P.w/2;P.y=G.portals.A.y-P.h/2;P.portalCd=0;
   const before=S.portalUses;portalTeleport(P,true);
   assert(S.portalUses===before+1,'teleporte por portal');
   // cristal
   const cry=G.pickups.find(p=>p.type==='crystal');
   P.x=cry.x-17;P.y=cry.y-27;updatePickups(1/60);
   assert((S.crystals[lvl]||[]).length>=1,'cristal coletado e salvo');
   // caixa na placa
   const crate=G.crates[0];crate.x=G.plate.x+10;crate.y=GROUND_Y-46;crate.vy=0;
   step(10,1/60);
   assert(G.plate.rewarded,'placa abre o cofre secreto');
   // especial + item
   P.specialCd=0;useSpecial();
   assert(P.specialCd>0,'habilidade especial usada (F)');
   S.inventory.potion=2;P.hp=1;assert(useItem('potion')&&P.hp>1,'item do inventário funciona');
   // chefão 3 fases
   P.x=G.levelWidth-900;P.y=GROUND_Y-80;P.invuln=99;step(5,1/60);
   assert(G.boss,'chefão surge: '+LEVELS[lvl].boss);
   G.boss.hp=G.boss.maxHp*.4;step(20,1/60);
   assert(G.boss.phase===2,'chefão fase 2 (furioso)');
   G.boss.hp=G.boss.maxHp*.2;step(20,1/60);
   assert(G.boss.phase===3,'chefão fase 3 (final)');
   killEnemy(G.boss);step(5,1/60);
   assert(G.exitOpen,'portal de saída abre');
   P.x=G.exitX-P.w/2;P.y=GROUND_Y-80;updatePlayer(1/60);
   if(lvl<5)assert(G.mode==='shop','loja entre dimensões');
   else assert(G.mode==='victory','vitória final');
 }
 assert(S.completed.length===6,'campanha completa registrada');
 // habilidades
 S.skillPoints=3;renderSkills();
 S.skills.dmg1=true;S.skills.crit1=true;S.skills.portal1=true;S.skillPoints=0;save();
 assert(hasSkill('dmg1')&&hasSkill('portal1'),'árvore de habilidades salva');
 // personagens (5)
 renderCharacters();
 assert(CHARACTERS.length===5,'5 personagens jogáveis');
 S.character='beth';startLevel(0,false);
 assert(charDef().name==='Beth Smith','Beth selecionável');
 // inimigos novos
 const sh=mkEnemy('shielded',P.x+200,GROUND_Y-60,5);sh.face=-1;G.enemies.push(sh);
 const hp0=sh.hp;damageEnemy(sh,2,sh.x-50,'ray');
 assert(sh.hp===hp0,'escudo frontal bloqueia tiro de frente');
 damageEnemy(sh,2,sh.x+200,'ray');
 assert(sh.hp<hp0,'tiro por trás acerta o blindado');
 const healer=mkEnemy('healer',P.x+300,GROUND_Y-60,5);G.enemies.push(healer);step(30,1/60);
 const port=mkEnemy('portalist',P.x+500,GROUND_Y-60,5);port.teleportCd=0;G.enemies.push(port);step(5,1/60);
 assert(Math.abs(port.x-P.x)<320,'inimigo portalista teleporta para perto');
 // arcade + morte + placar
 startLevel(0,true);
 assert(G.arcade&&G.wave===1,'modo infinito onda 1');
 P.invuln=0;P.dashTime=0;P.shield=false;P.hp=1;damagePlayer(5,P.x-50);
 assert(P.dead,'morte ao zerar a vida');
 gameOver();assert(S.leaderboard.length>=1,'placar arcade registrado');
 // save íntegro + backup
 const raw=JSON.parse(localStorage.getItem(SAVE_KEY));
 assert(raw._sum!==undefined,'save com checksum');
 localStorage.setItem(SAVE_KEY,'{corrompido');
 const recovered=loadSave();
 assert(recovered&&typeof recovered==='object','recuperação de save corrompido via backup');
 quitToMenu();drawMenuScene(2.2);renderInventory();renderLevels();renderAchievements();

 // ---- Cidade aberta estilo GTA ----
 startGTA(false);
 assert(G.gta&&G.mode==='playing','GTA: cidade aberta inicia');
 assert(GTA.buildings.length>40&&GTA.cars.length>15&&GTA.peds.length>20,'GTA: prédios, carros e pedestres');
 for(let i=0;i<120;i++){keysDown.KeyD=true;updateGTA(1/60);drawGTA();}
 keysDown.KeyD=false;
 assert(P.x>poi('garage').x,'GTA: andar pela cidade');
 const car0=GTA.cars[0];P.x=car0.x+30;P.y=car0.y;pressed.KeyE=true;updateGTA(1/60);delete pressed.KeyE;
 assert(GTA.inCar===car0,'GTA: entrar no carro (E)');
 for(let i=0;i<180;i++){keysDown.KeyW=true;updateGTA(1/60);}
 keysDown.KeyW=false;
 assert(Math.abs(car0.speed)>50||Math.hypot(car0.x-poi('garage').x,car0.y-poi('garage').y)>80,'GTA: dirigir');
 pressed.KeyE=true;updateGTA(1/60);delete pressed.KeyE;
 assert(!GTA.inCar,'GTA: sair do carro');
 addWanted(2.5,'teste');assert(GTA.wanted>=2,'GTA: nível de procurado sobe');
 for(let i=0;i<300;i++)updateGTA(1/60);
 assert(GTA.cops.length+GTA.cars.filter(c=>c.police).length>0,'GTA: polícia persegue');
 GTA.wanted=0;GTA.wantedHeat=0;GTA.cops=[];GTA.missionIdx=0;GTA.mission=null;
 P.x=poi('garage').x;P.y=poi('garage').y;updateMission(1/60);
 assert(GTA.mission&&GTA.mission.def.name==='Entrega na Garagem','GTA: missão inicia no marcador');
 P.x=poi('school').x;P.y=poi('school').y;updateMission(1/60);
 assert(GTA.mission.stage===1,'GTA: pegou o pacote');
 const moneyBefore=GTA.money;
 P.x=poi('garage').x;P.y=poi('garage').y;updateMission(1/60);
 assert(!GTA.mission&&GTA.money>moneyBefore&&GTA.missionIdx===1,'GTA: missão cumprida com recompensa');
 GTA.weapon=1;P.shootCd=0;mouse.x=700;mouse.y=200;const px0=P.x;gtaShoot(1/60);
 assert(P.x!==px0,'GTA: portal gun teletransporta');
 drawGTA();
 assert(true,'GTA: desenho da cidade + minimapa sem erros');

 // ---- Modo Deus ----
 startGTA(false,true);
 assert(GTA.god&&S.unlocked===5,'DEUS: tudo desbloqueado');
 const hpGod=P.hp;damageGTA(9999);assert(P.hp===hpGod,'DEUS: imortal');
 GTA.weapon=2;GTA.ammo[2]=0;P.shootCd=0;mouse.x=800;mouse.y=200;gtaShoot(1/60);
 assert(GTA.bullets.length>0,'DEUS: munição infinita');
 busted();wasted();assert(GTA.wanted>=0&&P.hp===hpGod,'DEUS: não é preso nem morre');
 console.log('\\n🎉 TODOS OS TESTES DA v2.0 PASSARAM');
})();`;
eval(code);
