/* Módulo: renderização Canvas (arte procedural, parallax, efeitos) */
/* ---------------- Desenho ---------------- */
/* Sprites do Rick recortados do mockup (assets/rick/*.png) */
const CHAR_SPRITES={rick:{},morty:{},beth:{},summer:{},poopy:{}};
if(typeof Image!=='undefined'){
  for(const n of ['front','idle','portal','shoot','run','teleport-in','teleport-out','hurt','victory']){
    const img=new Image();img.src='assets/rick/'+n+'.png';CHAR_SPRITES.rick[n]=img;
  }
  for(const n of ['front','idle','portal','shoot','run','special','hover','hurt','victory']){
    const img=new Image();img.src='assets/morty/'+n+'.png';CHAR_SPRITES.morty[n]=img;
  }
  for(const cid of ['beth','summer','poopy']){
    for(const n of ['front','idle','run','hover','shoot','special','hurt','victory']){
      const img=new Image();img.src='assets/'+cid+'/'+n+'.png';CHAR_SPRITES[cid][n]=img;
    }
  }
}
function drawCharSprite(id,x,yBottom,face,state,height,invuln){
  const set=CHAR_SPRITES[id];if(!set)return false;
  const img=set[state]||set.idle;
  if(!img||!img.complete||!img.naturalWidth)return false;
  const h=height||86,w=h*img.naturalWidth/img.naturalHeight;
  ctx.save();ctx.translate(x,yBottom);ctx.scale(face,1);
  if(invuln&&Math.floor(G.time*16)%2===0)ctx.globalAlpha=.35;
  ctx.drawImage(img,-w/2,-h,w,h);
  ctx.restore();return true;
}
function charState(id){
  if(!P)return 'idle';
  if(G.mode==='victory')return 'victory';
  if(P.hurtT>0)return 'hurt';
  if(P.specialT>0&&CHAR_SPRITES[id]&&CHAR_SPRITES[id].special)return 'special';
  if(P.portalT>0)return id==='rick'?(P.portalT>.22?'teleport-in':'teleport-out'):(id==='morty'?'portal':'shoot');
  if(P.dashTime>0)return 'run';
  if(P.shootCd>.14)return 'shoot';
  if(!P.onGround)return (CHAR_SPRITES[id]&&CHAR_SPRITES[id].hover)?'hover':'run';
  if(Math.abs(P.vx)>45)return 'run';
  return 'idle';
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawBackground(L,cam,t){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,L.sky[0]);g.addColorStop(.55,L.sky[1]);g.addColorStop(1,L.sky[2]);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // estrelas / partículas do céu
  ctx.fillStyle='rgba(255,255,255,.75)';
  for(let i=0;i<70;i++){const sx=((i*173-cam*.08)%(W+40)+(W+40))%(W+40)-20,sy=(i*97)%300;
    ctx.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.4+i));ctx.fillRect(sx,sy,2.4,2.4);}
  ctx.globalAlpha=1;
  // planeta / lua
  const px=W-190-(cam*.05%60),py=92;
  const pg=ctx.createRadialGradient(px-18,py-18,8,px,py,58);
  pg.addColorStop(0,'#ffffff');pg.addColorStop(.35,L.accent);pg.addColorStop(1,'rgba(0,0,0,.25)');
  ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,py,52,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=5;
  ctx.beginPath();ctx.ellipse(px,py+8,86,20,-.32,0,Math.PI*2);ctx.stroke();
  // camada distante (silhuetas por tema)
  ctx.fillStyle=L.far;
  for(let i=-1;i<9;i++){
    const bx=i*150-(cam*.28%150),bh=120+((i*67+G.level*31)%130);
    if(G.level===0){ctx.fillRect(bx,GROUND_Y-bh,118,bh); // casas
      ctx.beginPath();ctx.moveTo(bx-8,GROUND_Y-bh);ctx.lineTo(bx+59,GROUND_Y-bh-44);ctx.lineTo(bx+126,GROUND_Y-bh);ctx.fill();}
    else if(G.level===1){ctx.fillRect(bx,GROUND_Y-bh-70,86,bh+70); // torres da cidadela
      ctx.beginPath();ctx.arc(bx+43,GROUND_Y-bh-70,30,Math.PI,0);ctx.fill();}
    else if(G.level===2){ctx.beginPath();ctx.moveTo(bx,GROUND_Y);ctx.lineTo(bx+60,GROUND_Y-bh-60);ctx.lineTo(bx+130,GROUND_Y);ctx.fill();} // mesas deserto
    else if(G.level===3){ctx.fillRect(bx,GROUND_Y-bh,44,bh);ctx.beginPath();ctx.arc(bx+22,GROUND_Y-bh,30,0,Math.PI*2);ctx.fill();} // canos
    else if(G.level===4){ctx.beginPath();ctx.ellipse(bx+62,GROUND_Y-bh/2,64,bh/2+40,0,0,Math.PI*2);ctx.fill();} // órgãos
    else{ctx.fillRect(bx,GROUND_Y-bh,104,bh); // ruínas tortas
      ctx.save();ctx.translate(bx+52,GROUND_Y-bh);ctx.rotate(.16);ctx.fillRect(-52,-26,104,30);ctx.restore();}
  }
  // janelas / brilhos
  ctx.fillStyle=L.accent;ctx.globalAlpha=.55;
  for(let i=0;i<36;i++){const wx=((i*211-cam*.28)%(W+60)+(W+60))%(W+60)-30,wy=GROUND_Y-60-(i*53)%190;
    ctx.fillRect(wx,wy,7,10);}
  ctx.globalAlpha=1;
  // camada próxima
  ctx.fillStyle=L.near;
  for(let i=-1;i<7;i++){const bx=i*210-(cam*.55%210);
    ctx.beginPath();ctx.ellipse(bx+100,GROUND_Y+26,150,74,0,Math.PI,0);ctx.fill();}
}
function drawPlatforms(L,cam){
  for(const p of G.platforms){
    const x=p.x-cam;if(x+p.w<-40||x>W+40)continue;
    if(p.barrier){
      ctx.fillStyle='rgba(255,60,120,.28)';ctx.fillRect(x,p.y,p.w,p.h);
      ctx.strokeStyle='#ff3c78';ctx.lineWidth=3;ctx.strokeRect(x,p.y,p.w,p.h);
      ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=2;
      for(let yy=p.y+12;yy<p.y+p.h;yy+=30){ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+p.w,yy+14);ctx.stroke();}
      continue;
    }
    ctx.fillStyle=p.moving?'#5a3a8a':L.ground;rr(x,p.y,p.w,p.h,7);ctx.fill();
    if(p.moving){ctx.fillStyle='#ff5cd0';ctx.font='13px Rubik';ctx.textAlign='center';ctx.fillText('⇕',x+p.w/2,p.y+14);}
    ctx.fillStyle=L.plat;rr(x,p.y,p.w,Math.min(17,p.h),7);ctx.fill();
    ctx.fillStyle=L.accent;ctx.globalAlpha=.8;ctx.fillRect(x,p.y,p.w,3.5);ctx.globalAlpha=1;
    ctx.fillStyle='rgba(0,0,0,.22)';
    for(let dx=18;dx<p.w-8;dx+=46)ctx.fillRect(x+dx,p.y+24+((dx*7)%22),14,5);
  }
  for(const hz of G.hazards){
    const x=hz.x-cam;if(x+hz.w<-40||x>W+40)continue;
    if(hz.type==='acid'){
      ctx.fillStyle='rgba(124,252,0,.85)';rr(x,hz.y,hz.w,hz.h+6,7);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.75)';
      for(let i=0;i<5;i++){const bx=x+14+i*26,by=hz.y+4+Math.sin(G.time*5+i*2)*2.4;
        ctx.beginPath();ctx.arc(bx,by,4.4,0,Math.PI*2);ctx.fill();}
    }else{
      ctx.fillStyle='#ffb3c8';
      for(let sx=x;sx<x+hz.w;sx+=17){ctx.beginPath();ctx.moveTo(sx,hz.y+hz.h);
        ctx.lineTo(sx+8,hz.y-16);ctx.lineTo(sx+17,hz.y+hz.h);ctx.fill();}
    }
  }
  for(const sw of G.switches){
    const x=sw.x-cam;if(x<-60||x>W+60)continue;
    ctx.save();ctx.translate(x,sw.y);
    ctx.shadowBlur=S.settings.quality===2?18:0;ctx.shadowColor=sw.on?'#7CFC00':'#ffd94d';
    ctx.fillStyle=sw.on?'#2c6b3a':'#6b5510';ctx.beginPath();ctx.arc(0,0,sw.r+7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=sw.on?'#7CFC00':'#ffd94d';ctx.beginPath();ctx.arc(0,0,sw.r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#0b1026';ctx.font='bold 17px Rubik';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(sw.on?'✔':'!',0,1);ctx.restore();
  }
}
function drawPortal(portal,cam,t){
  if(!portal)return;
  const x=portal.x-cam,y=portal.y;
  const color=portalColor(portal.which);
  ctx.save();ctx.translate(x,y);
  ctx.shadowBlur=S.settings.quality===2?30:0;ctx.shadowColor=color;
  for(let i=0;i<4;i++){
    ctx.strokeStyle=i%2?'rgba(255,255,255,.85)':color;
    ctx.lineWidth=6-i;
    ctx.beginPath();
    ctx.ellipse(0,0,25-i*4.4,44-i*6.5,Math.sin(t*3+i)*.14,t*4.4+i*1.5,t*4.4+i*1.5+Math.PI*1.55);
    ctx.stroke();
  }
  const g=ctx.createRadialGradient(0,0,2,0,0,42);
  g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,color);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.globalAlpha=.5;ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,25,44,0,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function drawExit(cam,t){
  if(G.arcade)return;
  const x=G.exitX-cam;if(x<-120||x>W+120)return;
  const y=GROUND_Y-92;
  ctx.save();ctx.translate(x,y);
  if(G.exitOpen){
    ctx.shadowBlur=S.settings.quality===2?42:0;ctx.shadowColor='#7CFC00';
    for(let i=0;i<5;i++){ctx.strokeStyle=i%2?'#eaffd0':'#7CFC00';ctx.lineWidth=8-i;
      ctx.beginPath();ctx.ellipse(0,0,44-i*7,86-i*11,Math.sin(t*2.6+i)*.1,t*4+i*1.3,t*4+i*1.3+Math.PI*1.6);ctx.stroke();}
    ctx.fillStyle='#fff';ctx.font='800 16px Rubik';ctx.textAlign='center';
    ctx.fillText('🌀 SAÍDA',0,-108+Math.sin(t*4)*4);
  }else{
    ctx.globalAlpha=.35;ctx.strokeStyle='#9fb4d8';ctx.lineWidth=5;
    ctx.beginPath();ctx.ellipse(0,0,42,84,0,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=1;ctx.fillStyle='#dbe7ff';ctx.font='800 15px Rubik';ctx.textAlign='center';
    ctx.fillText('🔒 derrote o chefão',0,-104);
  }
  ctx.restore();
}
function drawPickup(pk,cam){
  const x=pk.x-cam,y=pk.y+Math.sin(pk.t)*4;
  if(x<-40||x>W+40)return;
  ctx.save();ctx.translate(x,y);
  ctx.shadowBlur=S.settings.quality===2?16:0;
  const conf={crystal:['💎','#37e6ff',23],item:['🎒','#ffd94d',19],flurbo:['⬢','#ffd94d',19],seed:['🌱','#7CFC00',19],heart:['❤','#ff5c8a',19],
    energy:['🔋','#37e6ff',18],rapid:['⚡','#ffd94d',20],triple:['🔱','#ff5cd0',18]}[pk.type];
  ctx.shadowColor=conf[1];ctx.fillStyle=conf[1];
  ctx.font=conf[2]+'px Rubik';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(conf[0],0,0);ctx.restore();
}
/* Personagens desenhados proceduralmente (vetor) */
function drawCharacter(x,y,face,anim,id,aimAng,invuln){
  ctx.save();ctx.translate(x,y);ctx.scale(face,1);
  if(invuln&&Math.floor(G.time*16)%2===0)ctx.globalAlpha=.35;
  const run=Math.sin(anim)*9,air=!P||!P.onGround;
  const skin=id==='meeseeks'?'#37b6ff':'#f2c9a4';
  const shirt=id==='rick'?'#9fd8e8':id==='morty'?'#ffd94d':id==='summer'?'#ff8fab':id==='beth'?'#c0392b':id==='poopy'?'#7a4a21':'#37b6ff';
  const coat=id==='rick';
  // pernas
  ctx.strokeStyle=id==='rick'?'#5a4632':id==='morty'?'#2a4a8a':'#333';ctx.lineWidth=8;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-3,34);ctx.lineTo(-3+(air?-6:run),52);ctx.stroke();
  ctx.beginPath();ctx.moveTo(5,34);ctx.lineTo(5+(air?9:-run),52);ctx.stroke();
  // jaleco / corpo
  if(coat){ctx.fillStyle='#f4f8ff';rr(-15,2,30,40,7);ctx.fill();
    ctx.fillStyle=shirt;rr(-8,4,16,34,5);ctx.fill();}
  else{ctx.fillStyle=shirt;rr(-13,2,26,36,8);ctx.fill();}
  // braço da arma
  const aa=face>0?aimAng:Math.PI-aimAng;
  ctx.strokeStyle=skin;ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(4,12);ctx.lineTo(4+Math.cos(aa)*20,12+Math.sin(aa)*20);ctx.stroke();
  // arma
  ctx.save();ctx.translate(4+Math.cos(aa)*22,12+Math.sin(aa)*22);ctx.rotate(aa);
  ctx.fillStyle='#2a3350';rr(0,-4,24,8,3);ctx.fill();
  ctx.fillStyle='#7CFC00';ctx.beginPath();ctx.arc(25,0,4.6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#37e6ff';rr(6,-8,9,5,2);ctx.fill();ctx.restore();
  // cabeça
  ctx.fillStyle=skin;ctx.beginPath();ctx.arc(2,-14,15,0,Math.PI*2);ctx.fill();
  if(id==='rick'){
    ctx.fillStyle='#a8e6f0'; // cabelo espetado azul
    for(let i=0;i<7;i++){const a=-2.7+i*.42;
      ctx.beginPath();ctx.moveTo(2+Math.cos(a)*11,-16+Math.sin(a)*11);
      ctx.lineTo(2+Math.cos(a)*27,-16+Math.sin(a)*27);
      ctx.lineTo(2+Math.cos(a+.3)*11,-16+Math.sin(a+.3)*11);ctx.fill();}
    ctx.strokeStyle='#7a8a99';ctx.lineWidth=2.4; // monocelha
    ctx.beginPath();ctx.moveTo(-7,-19);ctx.lineTo(12,-20);ctx.stroke();
    ctx.fillStyle='rgba(124,252,0,.85)';ctx.fillRect(6,-4,4,8); // baba verde
  }else if(id==='morty'){
    ctx.fillStyle='#6b4423';ctx.beginPath();ctx.arc(0,-20,14,Math.PI*.95,Math.PI*2.02);ctx.fill();
  }else if(id==='summer'){
    ctx.fillStyle='#e86a2a';ctx.beginPath();ctx.arc(-1,-19,14.5,Math.PI*.9,Math.PI*2.05);ctx.fill();
    ctx.beginPath();ctx.ellipse(-15,-6+Math.sin(anim)*2,6,17,.35,0,Math.PI*2);ctx.fill(); // rabo de cavalo
  }else if(id==='beth'){
    ctx.fillStyle='#e8c85a';ctx.beginPath();ctx.arc(-1,-19,14.5,Math.PI*.88,Math.PI*2.06);ctx.fill();
    ctx.beginPath();ctx.ellipse(-14,-2+Math.sin(anim)*2,6.5,19,.22,0,Math.PI*2);ctx.fill();
  }else if(id==='poopy'){
    ctx.fillStyle='#2a2a3a';ctx.fillRect(-13,-34,30,6);ctx.fillRect(-7,-48,18,15); // cartola
    ctx.fillStyle='#4a3220';ctx.beginPath();ctx.ellipse(8,-5,9,4,0,0,Math.PI*2);ctx.fill(); // bigode
  }else if(id==='meeseeks'){
    ctx.fillStyle='#37b6ff';ctx.beginPath();ctx.arc(2,-14,15,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#0b4a6b';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.arc(7,-9,7,.15,Math.PI-.4);ctx.stroke(); // sorriso enorme
  }
  // olhos
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(7,-14,5,0,Math.PI*2);ctx.arc(15,-14,4.4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(8.6,-14,2,0,Math.PI*2);ctx.arc(16.4,-14,1.8,0,Math.PI*2);ctx.fill();
  if(id!=='meeseeks'){ctx.strokeStyle='#8a5a3a';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(9,-5,5,id==='morty'?3.4:.3,id==='morty'?6:.3+2.4);ctx.stroke();}
  ctx.restore();
}
function drawEnemy(e,cam){
  const x=e.x-cam;if(x+e.w<-70||x>W+70)return;
  const cx=x+e.w/2,cy=e.y+e.h/2;
  ctx.save();ctx.translate(cx,cy);ctx.scale(e.face,1);
  const wob=Math.sin(e.t*7)*2.4;
  const flash=e.flash>0;
  const palettes={walker:'#8ac249',flyer:'#c77dff',shooter:'#ff8c42',charger:'#e63946',
    spitter:'#43aa8b',exploder:'#ffb703',tank:'#6a4c93',shielded:'#4a6fa5',portalist:'#b5179e',healer:'#2ec4b6'};
  let col=flash?'#ffffff':(palettes[e.type]||'#8ac249');
  if(e.isBoss)col=flash?'#ffffff':({bug:'#7fb069',morty:'#3a3a55',king:'#c97b2d',pickle:'#4a9e2f',virus:'#d64570',cronen:'#5e7a4a'}[e.style]||'#888');
  ctx.fillStyle=col;
  const bw=e.w,bh=e.h;
  if(e.type==='flyer'||e.style==='virus'){
    ctx.beginPath();ctx.arc(0,0,bw/2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.55)';
    const flap=Math.sin(e.t*26)*.7;
    ctx.save();ctx.rotate(-.5-flap);ctx.beginPath();ctx.ellipse(-bw/2,-8,20,8,-.5,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.save();ctx.rotate(.2+flap*.4);ctx.beginPath();ctx.ellipse(-bw/2,4,17,7,.4,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.strokeStyle=col;ctx.lineWidth=4;
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+e.t;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*bw/2,Math.sin(a)*bw/2);
      ctx.lineTo(Math.cos(a)*(bw/2+11),Math.sin(a)*(bw/2+11));ctx.stroke();
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(Math.cos(a)*(bw/2+13),Math.sin(a)*(bw/2+13),4,0,Math.PI*2);ctx.fill();}
  }else if(e.style==='pickle'){
    rr(-bw/2,-bh/2,bw,bh,bw/2);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.18)';
    for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(-bw/3+(i*37)%(bw*.66),-bh/3+(i*53)%(bh*.66),4.5,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle=col;ctx.lineWidth=9;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-8,bh/3);ctx.lineTo(-14+wob,bh/2+14);ctx.stroke();
    ctx.beginPath();ctx.moveTo(10,bh/3);ctx.lineTo(16-wob,bh/2+14);ctx.stroke();
    ctx.beginPath();ctx.moveTo(bw/2-4,-6);ctx.lineTo(bw/2+24,-20+wob);ctx.stroke();
  }else{
    // corpo humanoide/alienígena
    rr(-bw/2,-bh/2+12,bw,bh-12,13);ctx.fill();
    ctx.beginPath();ctx.arc(2,-bh/2+12,bw*.36,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=col;ctx.lineWidth=e.isBoss?13:8;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-6,bh/2-8);ctx.lineTo(-8+wob,bh/2+8);ctx.stroke();
    ctx.beginPath();ctx.moveTo(8,bh/2-8);ctx.lineTo(10-wob,bh/2+8);ctx.stroke();
    ctx.beginPath();ctx.moveTo(bw/2-6,-4);ctx.lineTo(bw/2+15,8+wob);ctx.stroke();
    if(e.type==='tank'||e.style==='king'){ // ombreiras / coroa
      ctx.fillStyle='#ffd94d';
      ctx.beginPath();ctx.moveTo(-16,-bh/2-8);ctx.lineTo(-10,-bh/2-26);ctx.lineTo(-2,-bh/2-12);
      ctx.lineTo(6,-bh/2-28);ctx.lineTo(13,-bh/2-12);ctx.lineTo(20,-bh/2-24);ctx.lineTo(20,-bh/2-6);ctx.closePath();ctx.fill();
    }
    if(e.style==='morty'){ctx.fillStyle='#111';ctx.fillRect(-14,-bh/2-20,32,7);ctx.fillRect(-7,-bh/2-38,18,19);
      ctx.fillStyle='#c00';ctx.fillRect(2,-bh/2+16,7,26);} // cartola + gravata
    if(e.style==='bug'){ctx.strokeStyle=col;ctx.lineWidth=3.4;
      ctx.beginPath();ctx.moveTo(-4,-bh/2-2);ctx.quadraticCurveTo(-16,-bh/2-26,-26,-bh/2-30);ctx.stroke();
      ctx.beginPath();ctx.moveTo(8,-bh/2-2);ctx.quadraticCurveTo(18,-bh/2-26,28,-bh/2-30);ctx.stroke();}
    if(e.style==='cronen'){ctx.fillStyle=col; // tentáculos mutantes
      for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(-bw/2+8+i*16,-bh/2-12-Math.sin(e.t*5+i)*5,7,17,(i-1.5)*.35,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle='#a8e6f0';for(let i=0;i<5;i++){const a=-2.6+i*.5;
        ctx.beginPath();ctx.moveTo(2+Math.cos(a)*10,-bh/2+8+Math.sin(a)*10);
        ctx.lineTo(2+Math.cos(a)*24,-bh/2+8+Math.sin(a)*24);
        ctx.lineTo(2+Math.cos(a+.3)*10,-bh/2+8+Math.sin(a+.3)*10);ctx.fill();}}
    if(e.type==='exploder'){
      ctx.fillStyle=Math.floor(e.t*7)%2?'#ff3b3b':'#fff';
      ctx.beginPath();ctx.arc(0,2,10+Math.sin(e.t*12)*2.4,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#111';ctx.font='bold 13px Rubik';ctx.textAlign='center';ctx.fillText('!',0,7);
    }
    if(e.type==='shielded'){ // escudo frontal
      ctx.fillStyle='rgba(55,230,255,.5)';rr(bw/2+8,-bh/2+4,13,bh-6,6);ctx.fill();
      ctx.strokeStyle='#bdf3ff';ctx.lineWidth=2.6;rr(bw/2+8,-bh/2+4,13,bh-6,6);ctx.stroke();
      ctx.fillStyle='#fff';ctx.font='bold 15px Rubik';ctx.textAlign='center';ctx.fillText('🛡',bw/2+15,6);}
    if(e.type==='healer'){ctx.fillStyle='#fff';ctx.fillRect(-4,-bh/2-24,9,24);ctx.fillRect(-12,-bh/2-17,25,9);}
    if(e.type==='portalist'){ctx.strokeStyle='#ff5cd0';ctx.lineWidth=3.4;
      ctx.beginPath();ctx.ellipse(-bw/2-12,0,9,20,0,G.time*6,G.time*6+Math.PI*1.6);ctx.stroke();}
    if(e.type==='shooter'||e.type==='spitter'){
      ctx.fillStyle='#2a3350';rr(bw/2+2,-2,26,9,3);ctx.fill();
      ctx.fillStyle=e.type==='spitter'?'#43aa8b':'#ff8c42';
      ctx.beginPath();ctx.arc(bw/2+29,2,4.6,0,Math.PI*2);ctx.fill();
    }
  }
  // olhos furiosos
  const ey=e.isBoss?-bh/2+8:-bh/2+10;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(6,ey,6,0,Math.PI*2);ctx.arc(17,ey,5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=e.phase===2?'#ff0000':'#111';
  ctx.beginPath();ctx.arc(8,ey,2.6,0,Math.PI*2);ctx.arc(19,ey,2.3,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#111';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(0,ey-9);ctx.lineTo(11,ey-4);ctx.moveTo(22,ey-9);ctx.lineTo(13,ey-4);ctx.stroke();
  // boca com dentes
  ctx.fillStyle='#3a0d14';rr(2,ey+11,20,9,4);ctx.fill();
  ctx.fillStyle='#fff';for(let i=0;i<4;i++){ctx.beginPath();
    ctx.moveTo(4+i*5,ey+11);ctx.lineTo(6.5+i*5,ey+17);ctx.lineTo(9+i*5,ey+11);ctx.fill();}
  ctx.restore();
  // telegrafia de investida
  if((e.state==='telegraph'||e.state==='telegraphCharge')&&Math.floor(G.time*14)%2===0){
    ctx.fillStyle='rgba(255,60,60,.30)';
    const dir=e.face,tw=e.isBoss?430:330;
    ctx.fillRect(dir>0?cx:cx-tw,e.y+e.h-26,tw,20);
    ctx.fillStyle='#ff5c5c';ctx.font='bold 21px Rubik';ctx.textAlign='center';
    ctx.fillText('⚠',cx,e.y-16);
  }
  // barra de vida de inimigos resistentes
  if(!e.isBoss&&e.maxHp>=6&&e.hp<e.maxHp){
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(cx-24,e.y-14,48,6);
    ctx.fillStyle='#7CFC00';ctx.fillRect(cx-23,e.y-13,46*clamp(e.hp/e.maxHp,0,1),4);
  }
}
function drawGame(){
  const L=LEVELS[G.level];
  const cam=G.camera;
  ctx.save();
  if(G.shake>0)ctx.translate(rand(-G.shake,G.shake),rand(-G.shake,G.shake)*.6);
  drawBackground(L,cam,G.time);
  drawPlatforms(L,cam);
  drawExit(cam,G.time);
  drawPortal(G.portals.A,cam,G.time);
  drawPortal(G.portals.B,cam,G.time+2);
  if(G.plate){const pl=G.plate;ctx.fillStyle=pl.rewarded?'#7CFC00':'#ffd94d';
    rr(pl.x-cam,pl.y,pl.w,pl.h,5);ctx.fill();
    ctx.fillStyle='#0b1026';ctx.font='800 10px Rubik';ctx.textAlign='center';
    ctx.fillText(pl.rewarded?'ABERTO':'PLACA',pl.x-cam+pl.w/2,pl.y+10);}
  for(const crate of G.crates){const x=crate.x-cam;
    ctx.fillStyle='#8a5a2a';rr(x,crate.y,crate.w,crate.h,5);ctx.fill();
    ctx.strokeStyle='#5a3a16';ctx.lineWidth=3;rr(x,crate.y,crate.w,crate.h,5);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x,crate.y);ctx.lineTo(x+crate.w,crate.y+crate.h);
    ctx.moveTo(x+crate.w,crate.y);ctx.lineTo(x,crate.y+crate.h);ctx.stroke();
    ctx.fillStyle='#ffd94d';ctx.font='15px Rubik';ctx.textAlign='center';ctx.fillText('📦',x+crate.w/2,crate.y+27);}
  for(const pk of G.pickups)drawPickup(pk,cam);
  for(const a of G.allies)drawCharacter(a.x+a.w/2-cam,a.y+6,a.face,a.t*9,'meeseeks',0,false);
  for(const e of G.enemies)if(!e.dead)drawEnemy(e,cam);
  // jogador
  if(P&&!P.dead){
    const aim=aimPoint();
    const ang=Math.atan2(aim.y-(P.y+22),aim.x-(P.x+P.w/2));
    if(P.shield){ctx.save();ctx.strokeStyle='rgba(55,230,255,.9)';ctx.lineWidth=3.4;
      ctx.shadowBlur=S.settings.quality===2?22:0;ctx.shadowColor='#37e6ff';
      ctx.beginPath();ctx.arc(P.x+P.w/2-cam,P.y+P.h/2,44+Math.sin(G.time*7)*3,0,Math.PI*2);ctx.stroke();ctx.restore();}
    if(P.rage>0||P.panic>0){ctx.save();ctx.globalAlpha=.5+Math.sin(G.time*12)*.2;
      ctx.strokeStyle=P.rage>0?'#ff5c8a':'#ffd94d';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(P.x+P.w/2-cam,P.y+P.h/2,42,0,Math.PI*2);ctx.stroke();ctx.restore();}
    if(drawCharSprite(S.character,P.x+P.w/2-cam,P.y+P.h+2,P.face,charState(S.character),S.character==='morty'?80:88,P.invuln>0&&P.hurtT<=0)){}
    else drawCharacter(P.x+P.w/2-cam,P.y+2,P.face,P.anim,S.character,ang,P.invuln>0);
    if(upg('drone')>0){
      const dx=P.x+P.w/2+Math.cos(P.droneAngle)*52-cam,dy=P.y-14+Math.sin(P.droneAngle)*20;
      ctx.save();ctx.translate(dx,dy);
      ctx.fillStyle='#2a3350';ctx.beginPath();ctx.ellipse(0,0,17,10,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#37e6ff';ctx.beginPath();ctx.arc(0,-3,6,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(-22,-9);ctx.lineTo(22,-9);ctx.stroke();ctx.restore();
    }
    // mira
    if(mouse.seen&&!S.settings.touch&&G.mode==='playing'){
      ctx.strokeStyle='rgba(124,252,0,.9)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(mouse.x,mouse.y,11,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(mouse.x-17,mouse.y);ctx.lineTo(mouse.x-5,mouse.y);
      ctx.moveTo(mouse.x+5,mouse.y);ctx.lineTo(mouse.x+17,mouse.y);
      ctx.moveTo(mouse.x,mouse.y-17);ctx.lineTo(mouse.x,mouse.y-5);
      ctx.moveTo(mouse.x,mouse.y+5);ctx.lineTo(mouse.x,mouse.y+17);ctx.stroke();
    }
  }
  // projéteis
  for(const b of G.bullets){
    ctx.save();ctx.shadowBlur=S.settings.quality===2?15:0;ctx.shadowColor=b.color;
    ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(b.x-cam,b.y,b.r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x-cam,b.y,b.r*.45,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  for(const b of G.eBullets){
    ctx.save();ctx.shadowBlur=S.settings.quality===2?15:0;ctx.shadowColor='#ff5c5c';
    ctx.fillStyle=b.shock?'#ff8c42':'#ff5c5c';
    ctx.beginPath();ctx.arc(b.x-cam,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  // partículas e textos flutuantes
  for(const p of G.particles){ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);
    ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x-cam,p.y,p.r,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
  ctx.font='800 15px Rubik';ctx.textAlign='center';
  for(const t of G.texts){ctx.globalAlpha=clamp(t.life,0,1);ctx.fillStyle=t.color;
    ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    ctx.strokeText(t.text,t.x-cam,t.y);ctx.fillText(t.text,t.x-cam,t.y);}
  ctx.globalAlpha=1;
  ctx.restore();
  // vinheta + efeito de lentidão temporal
  const vg=ctx.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,H*.95);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,G.slowmo?'rgba(20,60,140,.5)':'rgba(0,0,0,.42)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(G.slowmo){ctx.fillStyle='rgba(55,230,255,.08)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#bdf3ff';ctx.font='800 15px Rubik';ctx.textAlign='center';
    ctx.fillText('⏳ LENTIDÃO TEMPORAL',W/2,66);}
}
function drawMenuScene(t){
  const L=LEVELS[Math.min(S.unlocked,5)];
  drawBackground(L,t*26,t);
  ctx.fillStyle=L.ground;ctx.fillRect(0,GROUND_Y,W,H-GROUND_Y);
  ctx.fillStyle=L.accent;ctx.fillRect(0,GROUND_Y,W,4);
  drawPortal({x:W/2-300,y:GROUND_Y-110,which:'A'},0,t);
  drawPortal({x:W/2+300,y:GROUND_Y-110,which:'B'},0,t+2);
  const bob=Math.sin(t*2.4)*5;
  if(!drawCharSprite('rick',W/2-120,GROUND_Y+2,1,'idle',104,false))drawCharacter(W/2-120,GROUND_Y-56+bob*.4,1,t*2,'rick',-.15,false);
  if(!drawCharSprite('morty',W/2-52,GROUND_Y+2,1,'idle',96,false))drawCharacter(W/2-52,GROUND_Y-52-bob*.4,1,t*2+2,'morty',.1,false);
  if(!drawCharSprite('summer',W/2+118,GROUND_Y+2,-1,'idle',92,false))drawCharacter(W/2+118,GROUND_Y-54+bob*.3,-1,t*2+4,'summer',Math.PI+.1,false);
  if(!drawCharSprite('poopy',W/2+182,GROUND_Y+2,-1,'idle',88,false))drawCharacter(W/2+182,GROUND_Y-50-bob*.3,-1,t*2+1,'poopy',Math.PI,false);
  if(!drawCharSprite('beth',W/2+248,GROUND_Y+2,-1,'idle',96,false))drawCharacter(W/2+248,GROUND_Y-54+bob*.35,-1,t*2+3,'beth',Math.PI-.1,false);
  if(Math.random()<.24)G.particles.push({x:rand(0,W),y:H+8,vx:rand(-16,16),vy:rand(-70,-34),
    life:rand(1.4,2.6),maxLife:2.6,color:choice(['#7CFC00','#37e6ff','#ff5cd0','#ffd94d']),r:rand(2,4.6)});
  for(const p of G.particles){ctx.globalAlpha=clamp(p.life/p.maxLife,0,1)*.85;
    ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
}
