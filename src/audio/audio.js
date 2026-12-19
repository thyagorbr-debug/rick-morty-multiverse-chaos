/* Módulo: áudio sintetizado (Web Audio API) */
/* ---------------- Áudio sintetizado ---------------- */
const AudioSys={ctx:null,master:null,musicGain:null,sfxGain:null,step:0,nextNote:0,
 init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();
  this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);
  this.musicGain=this.ctx.createGain();this.musicGain.connect(this.master);
  this.sfxGain=this.ctx.createGain();this.sfxGain.connect(this.master);this.applyVol();}catch(e){}},
 applyVol(){if(!this.ctx)return;this.master.gain.value=(S.settings.master??90)/100;this.musicGain.gain.value=(S.settings.music/100)*.34;this.sfxGain.gain.value=(S.settings.sfx/100)*.9;},
 resume(){this.init();if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();},
 tone(freq,dur,type,vol,slide,dest){if(!this.ctx)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+dur);
  g.gain.setValueAtTime(vol||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(dest||this.sfxGain);o.start(t);o.stop(t+dur+.02);},
 noise(dur,vol,filterFreq){if(!this.ctx)return;const t=this.ctx.currentTime,len=this.ctx.sampleRate*dur,
  buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  const src=this.ctx.createBufferSource();src.buffer=buf;const f=this.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=filterFreq||1200;
  const g=this.ctx.createGain();g.gain.value=vol||.3;src.connect(f);f.connect(g);g.connect(this.sfxGain);src.start(t);},
 sfx(name){if(!this.ctx)return;switch(name){
  case 'shoot':this.tone(880,.12,'sawtooth',.12,220);break;
  case 'grenade':this.tone(300,.18,'square',.14,90);break;
  case 'explosion':this.noise(.45,.5,700);this.tone(90,.4,'sine',.4,35);break;
  case 'portal':this.tone(240,.35,'sine',.22,980);this.tone(480,.3,'triangle',.14,1440);break;
  case 'teleport':this.tone(1200,.22,'sine',.2,300);break;
  case 'jump':this.tone(340,.14,'square',.1,640);break;
  case 'dash':this.noise(.16,.18,2400);break;
  case 'hit':this.tone(160,.16,'sawtooth',.2,70);break;
  case 'hurt':this.tone(220,.25,'sawtooth',.25,80);this.noise(.15,.2,900);break;
  case 'pickup':this.tone(990,.1,'sine',.16);setTimeout(()=>this.tone(1480,.14,'sine',.16),60);break;
  case 'coin':this.tone(1560,.08,'square',.1);setTimeout(()=>this.tone(2090,.16,'square',.1),55);break;
  case 'levelup':[523,659,784,1046].forEach((f,i)=>setTimeout(()=>this.tone(f,.22,'triangle',.2),i*95));break;
  case 'boss':this.tone(73,.7,'sawtooth',.3,55);this.tone(110,.7,'square',.18,82);break;
  case 'meeseeks':this.tone(1175,.16,'sine',.2,1568);break;
  case 'switch':this.tone(660,.12,'square',.16,990);break;
  case 'win':[392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>this.tone(f,.3,'triangle',.22),i*120));break;
  case 'lose':[392,370,349,311].forEach((f,i)=>setTimeout(()=>this.tone(f,.34,'sawtooth',.16),i*170));break;
 }},
 musicTick(root,intense){if(!this.ctx||S.settings.music===0)return;const now=this.ctx.currentTime;
  if(now<this.nextNote)return;this.nextNote=now+(intense?.21:.27);
  const scale=[1,1.189,1.335,1.498,1.782,2,2.378],bassPat=[0,0,3,0,5,3,2,1],arpPat=[0,2,4,6,4,2,5,4];
  const s=this.step++;
  if(s%2===0)this.tone(root*Math.pow(2,bassPat[(s>>1)%8]/6),.24,'triangle',.5,null,this.musicGain);
  if(s%4!==3)this.tone(root*4*scale[arpPat[s%8]%7]/2,.16,'square',.07,null,this.musicGain);
  if(intense&&s%4===2)this.noise(.05,.05,6000);}
};
