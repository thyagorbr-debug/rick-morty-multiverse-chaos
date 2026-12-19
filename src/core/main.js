/* Módulo: loop principal, ligação da interface e inicialização */
/* ---------------- Loop principal ---------------- */
let lastTs=0,hudTimer=0;
function frame(ts){
  requestAnimationFrame(frame);
  const rawDt=Math.min(.033,(ts-lastTs)/1000||.016);lastTs=ts;
  pollGamepad();
  if(G.mode==='playing'&&P&&G.gta){
    updateGTA(rawDt);drawGTA();
  }else if(G.mode==='playing'&&P){
    let dt=rawDt;
    if(G.hitstop>0){G.hitstop-=rawDt;dt*=.12;}
    G.time+=dt;
    const enemyDt=G.slowmo?dt*.34:dt;
    updateWorldV2(dt);
    if(!P.dead)updatePlayer(dt);
    for(const e of G.enemies)updateEnemy(e,enemyDt);
    G.enemies=G.enemies.filter(e=>!e.dead);
    updateBullets(dt);
    // projéteis inimigos também desaceleram: compensação simples
    updatePickups(dt);updateAllies(dt);
    for(const p of G.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;}
    G.particles=G.particles.filter(p=>p.life>0);
    for(const t of G.texts){t.life-=dt;t.y-=44*dt;}
    G.texts=G.texts.filter(t=>t.life>0);
    if(G.comboTimer>0){G.comboTimer-=dt;if(G.comboTimer<=0)G.combo=0;}
    if(G.portals.A)G.portals.A.t+=dt;
    if(G.portals.B)G.portals.B.t+=dt;
    // câmera suave com lookahead
    const target=clamp(P.x+P.w/2-W/2+P.face*70,0,Math.max(0,G.levelWidth-W));
    G.camera=lerp(G.camera,target,.09);
    G.shake=Math.max(0,G.shake-rawDt*26);
    updateDialog(rawDt);
    hudTimer-=rawDt;if(hudTimer<=0){hudTimer=.12;updateHUD();}
    AudioSys.musicTick(LEVELS[G.level].root,!!G.boss||G.arcade);
    if(G.arcade&&G.enemies.length===0&&!P.dead){gainFlurbos(20+G.wave*6);nextWave();}
    drawGame();
  }else if(G.mode==='paused'||G.mode==='shop'||G.mode==='gameover'||G.mode==='victory'){
    if(P&&G.gta)drawGTA();else if(P)drawGame();else{G.menuT+=rawDt;drawMenuScene(G.menuT);}
    updateDialog(rawDt);
  }else{
    G.menuT+=rawDt;
    for(const p of G.particles){p.life-=rawDt;p.x+=p.vx*rawDt;p.y+=p.vy*rawDt;}
    G.particles=G.particles.filter(p=>p.life>0);
    drawMenuScene(G.menuT);
    if(AudioSys.ctx)AudioSys.musicTick(110,false);
  }
  for(const k in pressed)delete pressed[k];
}

/* ---------------- Ligação da interface ---------------- */
function openPanel(name,render){
  if(render)render();
  if(G.mode==='playing')G.mode='paused';
  showScreen(name);
  $('hud').classList.toggle('hidden',!(G.mode==='paused'&&P));
  $('touch').classList.add('hidden');
}
$('btn-play').onclick=()=>startGTA(false);
$('btn-continue').onclick=()=>startGTA(false);
$('btn-levels').onclick=()=>openPanel('levels',renderLevels);
$('btn-characters').onclick=()=>openPanel('characters',renderCharacters);
$('btn-shop').onclick=()=>{shopReturn='menu';shopNextLevel=null;openPanel('shop',renderShop);};
$('btn-inventory').onclick=()=>{shopReturn='menu';openPanel('inventory',renderInventory);};
$('btn-skills').onclick=()=>{shopReturn='menu';openPanel('skills',renderSkills);};
$('btn-pause-inventory').onclick=()=>{shopReturn='pause';renderInventory();showScreen('inventory');};
$('btn-pause-skills').onclick=()=>{shopReturn='pause';renderSkills();showScreen('skills');};
$('btn-arcade').onclick=()=>startGTA(true);
$('btn-god').onclick=()=>startGTA(false,true);
$('btn-achievements').onclick=()=>openPanel('achievements',renderAchievements);
$('btn-settings').onclick=()=>openPanel('settings',()=>{syncSettingsUI();renderControls();});
$('btn-credits').onclick=()=>openPanel('credits');
$('difficulty').onchange=e=>{S.difficulty=+e.target.value;save();refreshMenu();
  toast('🎚 Dificuldade: <b>'+e.target.options[e.target.selectedIndex].text+'</b>');};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{
  if(G.mode==='paused'&&P&&shopReturn==='pause'){showScreen('pause');return;}
  quitToMenu();
});
$('btn-pause').onclick=()=>{AudioSys.resume();pauseGame();};
$('btn-resume').onclick=resumeGame;
$('btn-restart').onclick=()=>startGTA(G.arcade);
$('btn-quit').onclick=quitToMenu;
$('btn-pause-shop').onclick=()=>{shopReturn='pause';shopNextLevel=null;renderShop();showScreen('shop');};
$('btn-pause-settings').onclick=()=>{shopReturn='pause';syncSettingsUI();renderControls();showScreen('settings');};
$('btn-shop-next').onclick=()=>{if(shopNextLevel!==null)startLevel(shopNextLevel,false);};
$('btn-retry').onclick=()=>startGTA(G.arcade);
$('btn-victory-arcade').onclick=()=>startGTA(true);
$('set-master').oninput=e=>{S.settings.master=+e.target.value;save();AudioSys.resume();AudioSys.applyVol();};
$('set-sens').oninput=e=>{S.settings.sens=+e.target.value;save();};
$('set-flash').onchange=e=>{S.settings.reduceFlash=e.target.checked;save();};
$('set-colorblind').onchange=e=>{S.settings.colorblind=e.target.checked;save();};
$('set-bigtext').onchange=e=>{S.settings.bigText=e.target.checked;save();document.body.classList.toggle('bigtext',S.settings.bigText);};
$('set-music').oninput=e=>{S.settings.music=+e.target.value;save();AudioSys.resume();AudioSys.applyVol();};
$('set-sfx').oninput=e=>{S.settings.sfx=+e.target.value;save();AudioSys.resume();AudioSys.applyVol();AudioSys.sfx('pickup');};
$('set-quality').onchange=e=>{S.settings.quality=+e.target.value;save();applyQuality();};
$('set-shake').onchange=e=>{S.settings.shake=e.target.checked;save();};
$('set-touch').onchange=e=>{S.settings.touch=e.target.checked;save();
  $('touch').classList.toggle('hidden',!(G.mode==='playing'&&S.settings.touch));};
$('btn-reset-save').onclick=()=>{
  if(confirm('Apagar todo o salvamento? Dimensões, upgrades e conquistas serão perdidos. O Rick aprovaria o caos.')){
    localStorage.removeItem(SAVE_KEY);S=defaultSave();save();refreshMenu();syncSettingsUI();renderControls();
    toast('🗑 Salvamento apagado. Multiverso reiniciado.');}
};
function applyQuality(){
  const dpr=S.settings.quality===2?Math.min(window.devicePixelRatio||1,2):
            S.settings.quality===1?Math.min(window.devicePixelRatio||1,1.5):1;
  canvas.width=W*dpr;canvas.height=H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
window.addEventListener('resize',applyQuality);
document.addEventListener('pointerdown',()=>AudioSys.resume(),{once:true});

/* ---------------- Inicialização ---------------- */
applyQuality();refreshMenu();syncSettingsUI();renderControls();
(function(){const sp=$('splash');if(!sp)return;
  const dismiss=()=>{sp.classList.add('gone');AudioSys.resume();setTimeout(()=>sp.remove(),600);};
  sp.addEventListener('click',dismiss);setTimeout(dismiss,2400);})();
G.level=Math.min(S.unlocked,5);G.levelWidth=LEVELS[G.level].width;
showScreen('menu');
requestAnimationFrame(frame);

