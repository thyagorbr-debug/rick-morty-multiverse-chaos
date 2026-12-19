/* Módulo: telas, HUD, loja, inventário e árvore de habilidades */
/* ---------------- UI / telas ---------------- */
const SCREENS=['menu','levels','characters','shop','inventory','skills','achievements','settings','pause','gameover','victory','credits'];
function showScreen(name){
  SCREENS.forEach(s=>$('screen-'+s).classList.toggle('hidden',s!==name));
  const inGame=(G.mode==='playing'||G.mode==='paused');
  $('hud').classList.toggle('hidden',!inGame);
  $('touch').classList.toggle('hidden',!(G.mode==='playing'&&S.settings.touch));
  if(!name){$('hud').classList.toggle('hidden',G.mode!=='playing');}
}
function toast(msg,ms){const t=$('toast');t.innerHTML=msg;t.classList.remove('hidden');
  clearTimeout(t._h);t._h=setTimeout(()=>t.classList.add('hidden'),ms||3400);}
function banner(msg,ms){const b=$('banner');b.innerHTML=msg;b.classList.remove('hidden');
  b.style.animation='none';void b.offsetWidth;b.style.animation='';
  clearTimeout(b._h);b._h=setTimeout(()=>b.classList.add('hidden'),ms||2400);}
function say(who,text,secs){G.dialogQueue.push({who,text,secs:secs||3.4});}
function updateDialog(dt){
  const d=$('dialog');
  if(G.dialogTimer>0){G.dialogTimer-=dt;if(G.dialogTimer<=0)d.classList.add('hidden');return;}
  if(G.dialogQueue.length){const q=G.dialogQueue.shift();
    $('dialog-who').textContent=q.who+':';$('dialog-text').textContent=q.text;
    d.classList.remove('hidden');G.dialogTimer=q.secs;}
}
function unlockAch(id){
  if(S.achievements[id])return;S.achievements[id]=true;save();
  const a=ACHIEVEMENTS.find(x=>x.id===id);
  if(a){toast('🏆 Conquista desbloqueada!<br>'+a.emoji+' '+a.name);AudioSys.sfx('levelup');}
}
function gainXP(amount){
  S.xp+=amount;
  let need=100+(S.xpLevel-1)*70;
  while(S.xp>=need){S.xp-=need;S.xpLevel++;S.skillPoints++;need=100+(S.xpLevel-1)*70;
    if(P)P.hp=Math.min(P.maxHp,P.hp+2);
    banner('⭐ NÍVEL '+S.xpLevel+'!',1600);AudioSys.sfx('levelup');
    say('Rick','Subiu de nível, Morty. +1 ponto de habilidade. Não deixa subir à cabeça.');}
  save();
}
function gainFlurbos(n){
  if(G.event&&G.event.id==='rich')n*=2;
  if(G.instability&&G.instability.id==='rich2')n*=2;
  S.flurbos+=Math.round(n);
  if(S.flurbos>=500)unlockAch('rich');
  save();
}
function refreshMenu(){
  $('btn-continue').classList.toggle('hidden',!(S.unlocked>0||S.completed.length));
  $('btn-continue').textContent='▶ Continuar: Dimensão '+(Math.min(S.unlocked,5)+1)+' — '+LEVELS[Math.min(S.unlocked,5)].name;
  $('difficulty').value=String(S.difficulty);
  $('save-info').textContent='⬢ '+S.flurbos+' flurbos · NV '+S.xpLevel+' · '+S.completed.length+'/6 dimensões · '+charDef().emoji+' '+charDef().name;
}
function renderLevels(){
  $('level-grid').innerHTML=LEVELS.map((L,i)=>{
    const locked=i>S.unlocked,done=S.completed.includes(i);
    return '<div class="card'+(locked?' locked':'')+'"><span class="emoji">'+(locked?'🔒':L.emoji)+'</span>'+
    '<h4>Dimensão '+(i+1)+' — '+L.name+(done?' ✅':'')+'</h4><p>'+L.sub+'</p><p>👹 Chefão: '+L.boss+'</p><p>'+L.mech+'</p>'+
    '<button class="btn" data-level="'+i+'" '+(locked?'disabled':'')+'>'+(locked?'Bloqueada':'🌀 Entrar')+'</button></div>';
  }).join('');
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>startLevel(+b.dataset.level,false));
}
function renderCharacters(){
  $('char-grid').innerHTML=CHARACTERS.map(c=>{
    const locked=S.unlocked<c.unlock&&!S.completed.includes(c.unlock-1)&&c.unlock>0;
    const sel=S.character===c.id;
    const avatar=((c.id==='rick'||c.id==='morty')&&!locked)?"<img src='assets/"+c.id+"/front.png' alt='"+c.name+"' style='height:110px;display:block;margin:0 auto 6px'>":"<span class='emoji'>"+(locked?'🔒':c.emoji)+"</span>";
    return '<div class="card'+(sel?' selected':'')+(locked?' locked':'')+'">'+avatar+
    '<h4>'+c.name+'</h4><p>'+c.desc+'</p><p>⭐ <b>'+c.special+'</b> (F)</p>'+
    '<button class="btn" data-char="'+c.id+'" '+(locked?'disabled':'')+'>'+(sel?'✔ Selecionado':locked?'Bloqueado':'Escolher')+'</button></div>';
  }).join('');
  document.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{
    S.character=b.dataset.char;save();renderCharacters();refreshMenu();
    toast(charDef().emoji+' Agora você joga como <b>'+charDef().name+'</b>');});
  if(CHARACTERS.every(c=>c.unlock===0||S.completed.includes(c.unlock-1)))unlockAch('chars');
}
let shopReturn='menu',shopNextLevel=null;
function renderShop(){
  $('shop-flurbos').textContent='⬢ '+S.flurbos;
  $('shop-grid').innerHTML=UPGRADES.map(u=>{
    const lvl=upg(u.id),maxed=lvl>=u.max,cost=Math.round(u.base*Math.pow(1.65,lvl));
    const pips='●'.repeat(lvl)+'○'.repeat(u.max-lvl);
    return '<div class="card"><span class="emoji">'+u.emoji+'</span><h4>'+u.name+'</h4>'+
    '<p>'+u.desc+'</p><p class="pips">'+pips+'</p>'+
    '<button class="btn" data-upg="'+u.id+'" '+((maxed||S.flurbos<cost)?'disabled':'')+'>'+
    (maxed?'✔ Máximo':'Comprar · ⬢ '+cost)+'</button></div>';
  }).join('');
  document.querySelectorAll('[data-upg]').forEach(b=>b.onclick=()=>{
    const u=UPGRADES.find(x=>x.id===b.dataset.upg),lvl=upg(u.id);
    const cost=Math.round(u.base*Math.pow(1.65,lvl));
    if(S.flurbos<cost||lvl>=u.max)return;
    S.flurbos-=cost;S.upgrades[u.id]=lvl+1;save();AudioSys.sfx('coin');
    if(P){const fresh=newPlayer();P.maxHp=fresh.maxHp;P.maxEnergy=fresh.maxEnergy;
      P.hp=Math.min(P.maxHp,P.hp+1);P.energy=P.maxEnergy;}
    renderShop();refreshMenu();toast(u.emoji+' <b>'+u.name+'</b> nível '+(lvl+1)+'!');
  });
  $('btn-shop-next').classList.toggle('hidden',shopNextLevel===null);
}
function renderInventory(){
  $('inv-flurbos').textContent='⬢ '+S.flurbos;
  $('inv-grid').innerHTML=ITEMS.map(it=>{
    const n=S.inventory[it.id]||0;
    return '<div class="card"><span class="emoji">'+it.emoji+'</span><h4>'+it.name+' <span class="count">x'+n+'</span></h4>'+
    '<p>'+it.desc+'</p><p>Tecla rápida: <b>'+it.key+'</b></p>'+
    '<button class="btn" data-buy-item="'+it.id+'" '+(S.flurbos<it.price?'disabled':'')+'>Comprar · ⬢ '+it.price+'</button>'+
    '<button class="btn" data-use-item="'+it.id+'" '+((n<=0||!P||G.mode==='menu')?'disabled':'')+'>Usar agora</button></div>';
  }).join('');
  document.querySelectorAll('[data-buy-item]').forEach(b=>b.onclick=()=>{
    const it=ITEMS.find(x=>x.id===b.dataset.buyItem);
    if(S.flurbos<it.price)return;
    S.flurbos-=it.price;S.inventory[it.id]=(S.inventory[it.id]||0)+1;save();
    AudioSys.sfx('coin');renderInventory();refreshMenu();updateHUD();});
  document.querySelectorAll('[data-use-item]').forEach(b=>b.onclick=()=>{useItem(b.dataset.useItem);renderInventory();});
}
function renderSkills(){
  $('skill-points').textContent=S.skillPoints;
  $('skill-grid').innerHTML=SKILLS.map(sk=>{
    const owned=hasSkill(sk.id),reqOk=!sk.req||hasSkill(sk.req);
    const reqName=sk.req?SKILLS.find(x=>x.id===sk.req).name:null;
    return '<div class="card tier'+sk.tier+(owned?' selected':'')+(!reqOk?' locked':'')+'"><span class="emoji">'+sk.emoji+'</span>'+
    '<h4>'+sk.name+'</h4><p>'+sk.desc+'</p><p>Camada '+sk.tier+(reqName?' · requer: '+reqName:'')+'</p>'+
    '<button class="btn" data-skill="'+sk.id+'" '+((owned||!reqOk||S.skillPoints<1)?'disabled':'')+'>'+
    (owned?'✔ Desbloqueada':!reqOk?'🔒 Bloqueada':'Desbloquear · 1 ponto')+'</button></div>';
  }).join('');
  document.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{
    if(S.skillPoints<1||hasSkill(b.dataset.skill))return;
    S.skillPoints--;S.skills[b.dataset.skill]=true;save();AudioSys.sfx('levelup');
    if(Object.keys(S.skills).length>=4)unlockAch('skilltree');
    renderSkills();toast('🌳 Habilidade desbloqueada!');});
}
function renderAchievements(){
  $('ach-grid').innerHTML=ACHIEVEMENTS.map(a=>{
    const got=!!S.achievements[a.id];
    return '<div class="card'+(got?' selected':' locked')+'"><h4>'+a.emoji+' '+a.name+'</h4><p>'+a.desc+(got?' ✔':'')+'</p></div>';
  }).join('');
  const lb=S.leaderboard.slice(0,5);
  $('leaderboard').innerHTML=lb.length?lb.map(e=>'<li>'+e.name+' — <b>'+e.score+'</b> pts · onda '+e.wave+'</li>').join(''):'<li>Nenhum recorde ainda. Seja o primeiro, Morty.</li>';
}
const CONTROL_LABELS={left:'Mover ◀',right:'Mover ▶',jump:'Pular (x2/x3)',dash:'Dash',portalA:'Portal azul',portalB:'Portal verde',shoot:'Atirar (tecla)',shield:'Escudo',slow:'Lentidão temporal',meeseeks:'Invocar Meeseeks'};
function keyName(code){return code.replace('Key','').replace('Digit','').replace('ShiftLeft','Shift').replace('Space','Espaço');}
function renderControls(){
  $('controls-list').innerHTML=Object.keys(CONTROL_LABELS).map(a=>
    '<div class="ctrl"><span>'+CONTROL_LABELS[a]+'</span><button data-ctrl="'+a+'" class="'+(remapAction===a?'waiting':'')+'">'+(remapAction===a?'aperte…':keyName(S.keys[a]))+'</button></div>').join('');
  document.querySelectorAll('[data-ctrl]').forEach(b=>b.onclick=()=>{remapAction=b.dataset.ctrl;renderControls();});
}
function syncSettingsUI(){
  $('set-master').value=S.settings.master??90;
  $('set-music').value=S.settings.music;$('set-sfx').value=S.settings.sfx;
  $('set-sens').value=S.settings.sens||100;
  $('set-flash').checked=!!S.settings.reduceFlash;
  $('set-colorblind').checked=!!S.settings.colorblind;
  $('set-bigtext').checked=!!S.settings.bigText;
  document.body.classList.toggle('bigtext',!!S.settings.bigText);
  $('set-quality').value=String(S.settings.quality);
  $('set-shake').checked=S.settings.shake;$('set-touch').checked=S.settings.touch;
}
