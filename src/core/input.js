/* Módulo: entrada — teclado, mouse, touch e gamepad */
/* ---------------- Entrada (teclado/mouse/touch/gamepad) ---------------- */
const canvas=$('game'),ctx=canvas.getContext('2d');
const keysDown={},pressed={};
let mouse={x:W/2,y:H/2,down:false,seen:false};
const touchState={};
let remapAction=null;
function canvasPos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
canvas.addEventListener('mousemove',e=>{const p=canvasPos(e);const k=clamp((S.settings.sens||100)/100,.3,1.6);mouse.x=lerp(mouse.x,p.x,k);mouse.y=lerp(mouse.y,p.y,k);mouse.seen=true;});
canvas.addEventListener('mousedown',e=>{AudioSys.resume();if(e.button===0)mouse.down=true;if(e.button===2&&!G.gta)placePortal('B');});
window.addEventListener('mouseup',()=>mouse.down=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('touchstart',e=>{AudioSys.resume();const p=canvasPos(e.touches[0]);mouse.x=p.x;mouse.y=p.y;},{passive:true});
window.addEventListener('keydown',e=>{
  AudioSys.resume();
  if(remapAction){e.preventDefault();S.keys[remapAction]=e.code;remapAction=null;save();renderControls();return;}
  if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  if(!keysDown[e.code])pressed[e.code]=true;
  keysDown[e.code]=true;
  if(e.code==='Escape'||e.code==='KeyP'){if(G.mode==='playing')pauseGame();else if(G.mode==='paused')resumeGame();}
  if(G.mode==='playing'&&!G.gta){
    if(e.code==='Digit1')setWeapon(1);if(e.code==='Digit2')setWeapon(2);
    if(e.code===S.keys.portalA)placePortal('A');
    if(e.code===S.keys.portalB)placePortal('B');
    if(e.code===S.keys.meeseeks)summonMeeseeks();
    if(e.code==='KeyF')useSpecial();
    const itemKeys={Digit3:'potion',Digit4:'battery',Digit5:'bomb',Digit6:'aegis'};
    if(itemKeys[e.code])useItem(itemKeys[e.code]);
  }
});
window.addEventListener('keyup',e=>keysDown[e.code]=false);
document.querySelectorAll('#touch button').forEach(btn=>{
  const k=btn.dataset.t;
  const on=e=>{e.preventDefault();AudioSys.resume();touchState[k]=true;
    if(k==='portalA')placePortal('A');if(k==='portalB')placePortal('B');
    if(k==='weapon')setWeapon(G.weapon===1?2:1);if(k==='special')useSpecial();};
  const off=e=>{e.preventDefault();touchState[k]=false;};
  btn.addEventListener('touchstart',on,{passive:false});btn.addEventListener('touchend',off);
  btn.addEventListener('mousedown',on);btn.addEventListener('mouseup',off);btn.addEventListener('mouseleave',off);
});
function actionDown(a){
  const code=S.keys[a];
  if(keysDown[code])return true;
  if(a==='left'&&(keysDown.ArrowLeft||touchState.left))return true;
  if(a==='right'&&(keysDown.ArrowRight||touchState.right))return true;
  if(a==='jump'&&(keysDown.ArrowUp||keysDown.KeyW||touchState.jump))return true;
  if(a==='dash'&&touchState.dash)return true;
  if(a==='shoot'&&(mouse.down||touchState.shoot))return true;
  return false;
}
function actionPressed(a){
  if(pressed[S.keys[a]])return true;
  if(a==='jump'&&(pressed.ArrowUp||pressed.KeyW))return true;
  return false;
}
let padPrev=[];
function pollGamepad(){
  const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;
  if(!gp)return;
  const ax=gp.axes[0]||0,b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);
  touchState.left=ax<-.35||b(14);touchState.right=ax>.35||b(15);
  if(b(0)&&!padPrev[0])pressed[S.keys.jump]=true;touchState.jump=b(0);
  if(b(1)&&!padPrev[1])pressed[S.keys.dash]=true;touchState.dash=b(1);
  touchState.shoot=b(7)||b(2);
  if(b(4)&&!padPrev[4])placePortal('A');
  if(b(5)&&!padPrev[5])placePortal('B');
  if(b(3)&&!padPrev[3])summonMeeseeks();
  if(b(6)&&!padPrev[6])useSpecial();
  if(b(9)&&!padPrev[9]){if(G.mode==='playing')pauseGame();else if(G.mode==='paused')resumeGame();}
  padPrev=gp.buttons.map(x=>x.pressed);
}
