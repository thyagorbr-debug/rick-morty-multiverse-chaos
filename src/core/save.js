/* Módulo: salvamento com checksum + backup anti-corrupção */
/* ---------------- Salvamento ---------------- */
const SAVE_KEY='rick-morty-multiverse-chaos-v2';
function defaultSave(){return{unlocked:0,completed:[],character:'rick',xp:0,xpLevel:1,flurbos:0,
 upgrades:{},achievements:{},kills:0,portalUses:0,deaths:0,leaderboard:[],difficulty:1,skillPoints:0,skills:{},inventory:{potion:1,battery:1,bomb:0,aegis:0},crystals:{},gtaMission:0,
 settings:{master:90,music:55,sfx:80,quality:2,shake:true,touch:('ontouchstart' in window),sens:100,reduceFlash:false,colorblind:false,bigText:false},
 keys:{left:'KeyA',right:'KeyD',jump:'Space',dash:'ShiftLeft',portalA:'KeyQ',portalB:'KeyE',shoot:'KeyJ',shield:'KeyC',slow:'KeyV',meeseeks:'KeyR'}};}
let S=defaultSave();
function checksum(str){let h=0;for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;return h;}
function loadSave(){
  for(const key of [SAVE_KEY,SAVE_KEY+'-backup']){
    try{const raw=localStorage.getItem(key);if(!raw)continue;
      const p=JSON.parse(raw);
      if(p._sum!==undefined){const copy=Object.assign({},p);delete copy._sum;
        if(checksum(JSON.stringify(copy))!==p._sum)continue;} // save corrompido: tenta o backup
      const merged=Object.assign(defaultSave(),p);
      merged.settings=Object.assign(defaultSave().settings,p.settings||{});
      merged.keys=Object.assign(defaultSave().keys,p.keys||{});
      merged.inventory=Object.assign(defaultSave().inventory,p.inventory||{});
      return merged;
    }catch(e){/* tenta o próximo slot */}
  }
  return defaultSave();
}
S=loadSave();
function save(){try{
  const prev=localStorage.getItem(SAVE_KEY);
  if(prev)localStorage.setItem(SAVE_KEY+'-backup',prev);
  const copy=Object.assign({},S);copy._sum=checksum(JSON.stringify(copy));
  localStorage.setItem(SAVE_KEY,JSON.stringify(copy));
}catch(e){}}
const hasSkill=id=>!!S.skills[id];
const upg=id=>S.upgrades[id]||0;
const charDef=()=>CHARACTERS.find(c=>c.id===S.character)||CHARACTERS[0];
