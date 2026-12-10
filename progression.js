
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Progression System */

(()=>{
"use strict";

const KEY="cl_progression_v1";

const MAX_LEVEL=50;

const LEVEL_BONUS=0.025;

const ROLES={

 "Боец":"attack",
 "Берсерк":"attack",
 "Ассасин":"attack",
 "Разрушитель":"attack",
 "Дуэлянт":"attack",

 "Танк":"defense",
 "Страж":"defense",
 "Тяжеловес":"defense",
 "Выживальщик":"defense",
 "Контратакующий":"defense",

 "Тактик":"control",
 "Хаос":"control",
 "Контролёр":"control",
 "Манипулятор":"control",
 "Провокатор":"control",

 "Медик":"support",
 "Харизматик":"support",
 "Лидер":"support",
 "Снабженец":"support",
 "Энергетик":"support"

};

function fresh(){

 return {
  levels:{},
  xp:{},
  favoriteTeam:[],
  presets:{}
 };

}

function load(){

 try{

  return Object.assign(
   fresh(),
   JSON.parse(
    localStorage.getItem(KEY)||"{}"
   )
  );

 }catch(e){

  return fresh();

 }

}

let progress=load();

function save(){

 localStorage.setItem(
  KEY,
  JSON.stringify(progress)
 );

}

function character(id){

 return window.OSW_CHARACTERS.find(
  c=>c.id===id
 );

}

function getLevel(id){

 return progress.levels[id]||1;

}

function getXP(id){

 return progress.xp[id]||0;

}

function xpRequired(level){

 return Math.floor(
  100*Math.pow(level,1.35)
 );

}

function addXP(id,amount){

 if(!character(id))
  return false;

 if(!Number.isSafeInteger(amount)||
 amount<=0)
  return false;

 let level=getLevel(id);

 let xp=getXP(id)+amount;

 while(
  level<MAX_LEVEL&&
  xp>=xpRequired(level)
 ){

  xp-=xpRequired(level);

  level++;

 }

 progress.levels[id]=level;

 progress.xp[id]=
  level>=MAX_LEVEL?0:xp;

 save();

 return {
  level,
  xp:progress.xp[id]
 };

}

function getStats(id,normalized=false){

 const c=character(id);

 if(!c)
  return null;

 const level=normalized
 ?1
 :getLevel(id);

 const stars=normalized
 ?1
 :window.OSW_INVENTORY.getStars(id);

 const equipment=normalized
 ?{}
 :window.OSW_INVENTORY
 .equipmentBonuses(id);

 const multiplier=
  (1+(level-1)*LEVEL_BONUS)*
  (1+(stars-1)*0.05);

 const result={

  id:c.id,
  name:c.name,
  role:c.role,
  rarity:c.rarity,

  level,
  stars,

  hp:Math.round(
   c.hp*multiplier+
   (equipment.hp||0)
  ),

  atk:Math.round(
   c.atk*multiplier+
   (equipment.atk||0)
  ),

  def:Math.round(
   c.def*multiplier+
   (equipment.def||0)
  ),

  spd:Math.max(
   1,
   Math.round(
    c.spd*(1+(stars-1)*0.02)+
    (equipment.spd||0)
   )
  ),

  resilience:Math.min(
   150,
   Math.round(
    c.resilience+
    (equipment.resilience||0)
   )
  ),

  energy:Math.min(
   150,
   100+(equipment.energy||0)
  ),

  crit:equipment.crit||0,

  dodge:equipment.dodge||0,

  armorPenetration:
   equipment.armorPenetration||0,

  debuffResistance:
   equipment.debuffResistance||0

 };

 return result;

}

function power(id,normalized=false){

 const s=getStats(id,normalized);

 if(!s)
  return 0;

 const ability=
  window.OSW_ABILITIES[id]||{};

 const active=ability.active||{};

 const passive=ability.passive||{};

 const ultimate=ability.ultimate||{};

 let score=

  s.hp*0.5+
  s.atk*3+
  s.def*2.5+
  s.spd*1.5+
  s.resilience*1.5+
  s.energy*0.5+
  s.crit*5+
  s.dodge*5+
  s.armorPenetration*4+
  s.debuffResistance*3;

 score+=(active.damage||0)*0.4;

 score+=(ultimate.damage||0)*0.25;

 score+=(passive.dodge||0)*4;

 score+=(active.stun||0)*45;

 score+=(active.skillBlock||0)*40;

 score+=(active.teamHeal||0)*5;

 score+=(active.heal||0)*3;

 score+=(active.energy||0)*2;

 score+=(active.damageReduction||0)*2;

 score+=(active.armorPenetration||0)*2;

 score+=(ultimate.teamHeal||0)*4;

 if(ability.weakness)
  score*=0.95;

 return Math.round(score);

}

function teamScore(ids,normalized=false){

 let score=0;

 const roles=new Set();

 for(const id of ids){

  const c=character(id);

  if(!c)
   continue;

  score+=power(id,normalized);

  roles.add(ROLES[c.role]||"attack");

 }

 // Бонус разнообразия команды

 score+=roles.size*100;

 if(roles.has("attack"))
  score+=80;

 if(roles.has("defense"))
  score+=80;

 if(roles.has("support"))
  score+=100;

 if(roles.has("control"))
  score+=80;

 // Индивидуальная синергия

 for(const id of ids){

  const ability=
   window.OSW_ABILITIES[id]||{};

  for(const ally of ability.synergy||[]){

   if(ids.includes(ally))
    score+=50;

  }

 }

 // Особые командные связки

 for(const synergy of
 window.OSW_SYNERGIES||[]){

  if(synergy.characters.every(
   id=>ids.includes(id)
  )){

   score+=150;

  }

 }

 return Math.round(score);

}

function autoTeam(
 owned=[],
 normalized=false
){

 const pool=[...new Set(owned)]
 .filter(id=>character(id));

 if(pool.length<3){

  return {
   team:pool,
   score:teamScore(pool,normalized)
  };

 }

 let best=[];

 let bestScore=-Infinity;

 for(let a=0;a<pool.length;a++){

  for(let b=a+1;b<pool.length;b++){

   for(let c=b+1;c<pool.length;c++){

    const team=[
     pool[a],
     pool[b],
     pool[c]
    ];

    const score=
     teamScore(team,normalized);

    if(score>bestScore){

     best=team;

     bestScore=score;

    }

   }

  }

 }

 best.sort((a,b)=>
  getStats(b,normalized).spd-
  getStats(a,normalized).spd
 );

 return {
  team:best,
  score:bestScore
 };

}

function saveTeam(ids,owned=[]){

 if(!Array.isArray(ids)||
 ids.length!==3)
  return false;

 if(new Set(ids).size!==3)
  return false;

 if(!ids.every(id=>
  character(id)&&owned.includes(id)
 ))
  return false;

 progress.favoriteTeam=[...ids];

 save();

 return true;

}

function savePreset(name,ids,owned=[]){

 if(typeof name!=="string")
  return false;

 name=name.trim().slice(0,30);

 if(!name)
  return false;

 if(!Array.isArray(ids)||
 ids.length!==3||
 new Set(ids).size!==3)
  return false;

 if(!ids.every(id=>
  character(id)&&owned.includes(id)
 ))
  return false;

 progress.presets[name]=[...ids];

 save();

 return true;

}

function deletePreset(name){

 delete progress.presets[name];

 save();

}

function battleXP(ids,won){

 const amount=won?100:25;

 for(const id of new Set(ids))
  addXP(id,amount);

 return amount;

}

window.OSW_PROGRESSION={

 restoreSnapshot(snapshot){ progress=JSON.parse(JSON.stringify(snapshot)); },
 MAX_LEVEL,

 getLevel,
 getXP,
 xpRequired,
 addXP,

 getStats,
 power,
 teamScore,

 autoTeam,
 saveTeam,
 savePreset,
 deletePreset,

 battleXP,

 getData:()=>JSON.parse(
  JSON.stringify(progress)
 )

};

console.log(
 "OSW Progression System loaded"
);

})();
