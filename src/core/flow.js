/* Módulo: fluxo (campanha, arcade, pausa, vitória/derrota) */
/* ---------------- Fluxo do jogo ---------------- */
const LOADING_TIPS=['Dica: atire através dos portais para acertar inimigos protegidos.','Dica: chefões ficam EXPOSTOS após investir ou cair — dano dobrado!','Dica: empurre caixas (ou teleporte-as) até placas de pressão.','Dica: cada dimensão esconde 3 cristais dimensionais 💎.','Dica: a habilidade especial (F) muda conforme o personagem.','Dica: inimigos com escudo só caem por trás — ou por portal.'];
function startLevel(idx,arcade){
  AudioSys.resume();
  const load=$('loading');
  if(load&&!G._skipLoading){
    load.classList.remove('hidden');
    $('loading-title').textContent=arcade?'Abrindo portal do caos…':'Abrindo portal: '+LEVELS[idx].name;
    $('loading-tip').textContent=choice(LOADING_TIPS);
    $('loading-bar').style.width='15%';
    setTimeout(()=>$('loading-bar').style.width='72%',140);
    setTimeout(()=>{$('loading-bar').style.width='100%';},330);
    setTimeout(()=>{load.classList.add('hidden');G._skipLoading=true;startLevel(idx,arcade);G._skipLoading=false;},520);
    return;
  }
  G.level=idx;G.arcade=!!arcade;G.mode='playing';G.score=0;G.wave=0;G.time=0;G.camera=0;
  G.dialogQueue=[];G.dialogTimer=0;$('dialog').classList.add('hidden');
  const L=buildLevel(idx,arcade);
  P=newPlayer();G.weapon=1;
  showScreen(null);
  if(arcade){
    banner('♾ MODO INFINITO',2200);
    say('Rick','Ondas infinitas de inimigos, Morty. Sobreviva e encha o placar.');
    nextWave();
  }else{
    banner(L.emoji+' DIMENSÃO '+(idx+1)+'<br>'+L.name,2600);
    L.intro.forEach(l=>say(l[0],l[1],3.6));
    if(G.event)setTimeout(()=>{if(G.mode==='playing'){banner(G.event.name,2200);say('Rick',G.event.desc);}},2800);
    $('objective').textContent='🎯 Atravesse a dimensão e derrote '+L.boss;
  }
  updateHUD();
}
function nextWave(){
  G.wave++;
  if(G.wave>=5)unlockAch('arcade5');
  banner('🌊 ONDA '+G.wave,1800);
  $('objective').textContent='♾ Modo Infinito — Onda '+G.wave+' · Pontos: '+G.score;
  const types=['walker','flyer','shooter','charger','spitter','exploder','tank'];
  const n=4+G.wave*2;
  for(let i=0;i<n;i++){
    const type=choice(types.slice(0,Math.min(types.length,2+G.wave)));
    const side=i%2?G.levelWidth-160:160;
    const e=mkEnemy(type,side+rand(-60,60),type==='flyer'?GROUND_Y-200:GROUND_Y-60,Math.min(5,G.wave-1));
    e.hp=Math.round(e.hp*(1+G.wave*.12));e.maxHp=e.hp;
    G.enemies.push(e);
  }
  if(G.wave%5===0){const b=mkBoss((G.wave/5-1)%6);b.x=G.levelWidth/2;G.boss=b;G.enemies.push(b);
    say(b.name,'A onda '+G.wave+' é minha, Sanchez!');AudioSys.sfx('boss');}
}
function pauseGame(){if(G.mode!=='playing')return;G.mode='paused';showScreen('pause');}
function resumeGame(){G.mode='playing';showScreen(null);}
function quitToMenu(){G.mode='menu';G.boss=null;refreshMenu();showScreen('menu');}
function gameOver(){
  G.mode='gameover';S.deaths++;save();AudioSys.sfx('lose');
  if(G.arcade){
    const entry={name:charDef().name.split(' ')[0],score:G.score,wave:G.wave,date:Date.now()};
    S.leaderboard.push(entry);S.leaderboard.sort((a,b)=>b.score-a.score);S.leaderboard=S.leaderboard.slice(0,10);save();
    $('gameover-text').textContent='Você caiu na onda '+G.wave+'. O placar local já registrou sua glória (ou vergonha).';
    $('gameover-stats').innerHTML='♾ Pontos: <b>'+G.score+'</b><br>🌊 Onda: '+G.wave+'<br>💀 Inimigos derrotados (total): '+S.kills;
  }else{
    $('gameover-text').textContent=choice([
      '“Morty, você morreu. De novo. Vou buscar outro Morty no depósito.” — Rick',
      '“Isso foi… embaraçoso até pros padrões da família.” — Summer',
      '“Ooh wee, isso deve ter doído!” — Mr. Poopybutthole']);
    $('gameover-stats').innerHTML='🌌 Dimensão: '+LEVELS[G.level].name+'<br>⬢ Flurbos: '+S.flurbos+'<br>⭐ Nível: '+S.xpLevel+'<br>💀 Mortes: '+S.deaths;
  }
  showScreen('gameover');
}
function levelComplete(){
  const L=LEVELS[G.level];
  if(!S.completed.includes(G.level))S.completed.push(G.level);
  S.unlocked=Math.max(S.unlocked,Math.min(5,G.level+1));
  gainFlurbos(80+G.level*30);gainXP(120+G.level*40);
  if(G.levelDeaths===0)unlockAch('flawless');
  save();AudioSys.sfx('win');
  const newChar=CHARACTERS.find(c=>c.unlock===G.level+1);
  if(G.level>=5){
    unlockAch('boss6');G.mode='victory';
    $('victory-stats').innerHTML='🌌 6/6 dimensões salvas<br>⬢ Flurbos: '+S.flurbos+'<br>⭐ Nível: '+S.xpLevel+
      '<br>💀 Inimigos derrotados: '+S.kills+'<br>🌀 Portais atravessados: '+S.portalUses+'<br>💀 Mortes: '+S.deaths;
    showScreen('victory');refreshMenu();return;
  }
  G.mode='shop';shopReturn='menu';shopNextLevel=G.level+1;
  banner('✅ '+L.name+' SALVA!',2400);
  if(newChar)setTimeout(()=>toast('🧬 Novo personagem desbloqueado: '+newChar.emoji+' <b>'+newChar.name+'</b>!',5200),600);
  renderShop();showScreen('shop');refreshMenu();
}
function setWeapon(n){G.weapon=n;AudioSys.sfx('switch');updateHUD();}
