
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Inventory System */

(()=>{
"use strict";

const KEY = "cl_inventory_v1";

function fresh(){
 return {
  version:1,
  consumables:{},
  equipment:[],
  equipped:{},
  shards:{},
  stars:{},
  universalShards:0,
  materials:0,
  duplicateStreak:0,
  presets:[]
 };
}

function load(){
 try{
  return Object.assign(
   fresh(),
   JSON.parse(localStorage.getItem(KEY)||"{}")
  );
 }catch(e){
  return fresh();
 }
}

let inventory=load();

let transactionBackup=null;

function save(){

 if(transactionBackup!==null)
  return;

 localStorage.setItem(
  KEY,
  JSON.stringify(inventory)
 );

}

function beginTransaction(){

 if(transactionBackup!==null)
  throw new Error("Transaction already active");

 transactionBackup=JSON.stringify(inventory);

 return true;
}

function commitTransaction(){

 if(transactionBackup===null)
  return false;

 localStorage.setItem(
  KEY,
  JSON.stringify(inventory)
 );

 transactionBackup=null;

 return true;
}

function rollbackTransaction(){

 if(transactionBackup===null)
  return false;

 inventory=JSON.parse(transactionBackup);

 transactionBackup=null;

 return true;
}

const SHARD_REWARDS={
 common:5,
 uncommon:10,
 rare:15,
 superrare:20,
 epic:25,
 mythic:35,
 legendary:50,
 ultra:75,
 obsidian:100,
 unique:150
};

const STAR_COSTS={
 2:25,
 3:50,
 4:75,
 5:100,
 6:150
};

function getCharacter(id){
 return window.OSW_CHARACTERS.find(
  c=>c.id===id
 );
}

function getItem(id){
 return window.OSW_ITEMS[id];
}

function validAmount(n){
 return Number.isSafeInteger(n)&&n>0;
}

function addConsumable(id,amount=1){

 const item=getItem(id);

 if(!item||item.type!=="consumable")
  return false;

 if(!validAmount(amount))
  return false;

 inventory.consumables[id]=
  (inventory.consumables[id]||0)+amount;

 save();
 return true;
}

function removeConsumable(id,amount=1){

 if(!validAmount(amount))
  return false;

 const count=inventory.consumables[id]||0;

 if(count<amount)
  return false;

 inventory.consumables[id]=count-amount;

 if(inventory.consumables[id]===0)
  delete inventory.consumables[id];

 save();
 return true;
}

function addEquipment(id){

 const item=getItem(id);

 if(!item||item.type!=="equipment")
  return null;

 const instance={
  uid:crypto.randomUUID(),
  itemId:id,
  level:1,
  durability:100,
  locked:false
 };

 inventory.equipment.push(instance);

 save();

 return instance.uid;
}

function getEquipment(uid){
 return inventory.equipment.find(
  e=>e.uid===uid
 );
}

function equip(characterId,uid){

 if(!getCharacter(characterId))
  return false;

 const equipment=getEquipment(uid);

 if(!equipment)
  return false;

 const item=getItem(equipment.itemId);

 if(!item||equipment.durability<=0)
  return false;

 for(const slots of Object.values(
  inventory.equipped
 )){
  for(const slot of Object.keys(slots)){
   if(slots[slot]===uid)
    delete slots[slot];
  }
 }

 inventory.equipped[characterId]||={};

 inventory.equipped[characterId][item.slot]=uid;

 save();
 return true;
}

function unequip(characterId,slot){

 const slots=inventory.equipped[characterId];

 if(!slots||!slots[slot])
  return false;

 delete slots[slot];

 save();
 return true;
}

function addShards(id,amount){

 if(!getCharacter(id)||!validAmount(amount))
  return false;

 inventory.shards[id]=
  (inventory.shards[id]||0)+amount;

 save();
 return true;
}

function duplicateCharacter(id){

 const character=getCharacter(id);

 if(!character)
  return 0;

 const amount=
  SHARD_REWARDS[character.rarity]||5;

 addShards(id,amount);

 inventory.duplicateStreak++;

 save();

 return amount;
}

function newCharacterReceived(){
 inventory.duplicateStreak=0;
 save();
}

function getStars(id){
 return inventory.stars[id]||1;
}

function starBonus(id){
 return (getStars(id)-1)*0.05;
}

function upgradeStars(id,useUniversal=false){

 if(!getCharacter(id))
  return false;

 const current=getStars(id);

 if(current>=6)
  return false;

 const cost=STAR_COSTS[current+1];

 const personal=inventory.shards[id]||0;

 const missing=Math.max(0,cost-personal);

 if(missing>0&&(
  !useUniversal||
  inventory.universalShards<missing
 )){
  return false;
 }

 inventory.shards[id]=Math.max(0,personal-cost);

 inventory.universalShards-=missing;

 inventory.stars[id]=current+1;

 save();
 return true;
}

function upgradeCost(uid){

 const e=getEquipment(uid);

 if(!e||e.level>=10)
  return null;

 return e.level*150;
}

function dismantle(uid){

 const e=getEquipment(uid);

 if(!e||e.locked)
  return false;

 for(const slots of Object.values(
  inventory.equipped
 )){
  if(Object.values(slots).includes(uid))
   return false;
 }

 const item=getItem(e.itemId);

 const rank=
  window.OSW_RARITIES[item.rarity]?.rank||1;

 inventory.materials+=rank*5*e.level;

 inventory.equipment=
  inventory.equipment.filter(
   x=>x.uid!==uid
  );

 save();
 return true;
}

function setLocked(uid,value){

 const e=getEquipment(uid);

 if(!e)
  return false;

 e.locked=Boolean(value);

 save();
 return true;
}

function equipmentBonuses(characterId){

 const slots=
  inventory.equipped[characterId]||{};

 const bonuses={};

 const stats=[
  "hp","atk","def","spd",
  "resilience","energy",
  "crit","dodge",
  "armorPenetration",
  "debuffResistance",
  "resilienceDamage",
  "controlBonus",
  "cooldownBonus",
  "extraConsumableSlots"
 ];

 for(const uid of Object.values(slots)){

  const e=getEquipment(uid);

  if(!e||e.durability<=0)
   continue;

  const item=getItem(e.itemId);

  if(!item)
   continue;

  const multiplier=1+(e.level-1)*0.08;

  for(const stat of stats){

   if(typeof item[stat]!=="number")
    continue;

   const value=stat==="extraConsumableSlots"
    ?item[stat]
    :item[stat]*multiplier;

   bonuses[stat]=(bonuses[stat]||0)+value;
  }
 }

 return bonuses;
}
function upgradeEquipment(uid,wallet){

 const e=getEquipment(uid);

 if(!e||e.level>=10)
  return false;

 const cost=upgradeCost(uid);

 if(!wallet||
 !Number.isFinite(wallet.coins)||
 wallet.coins<cost)
  return false;

 wallet.coins-=cost;
 e.level++;

 save();
 return true;
}

function repairCost(uid){

 const e=getEquipment(uid);

 if(!e)
  return null;

 return Math.ceil(
  (100-e.durability)*2*e.level
 );
}

function repairEquipment(uid,wallet){

 const e=getEquipment(uid);

 if(!e||e.durability>=100)
  return false;

 const cost=repairCost(uid);

 if(!wallet||
 !Number.isFinite(wallet.coins)||
 wallet.coins<cost)
  return false;

 wallet.coins-=cost;
 e.durability=100;

 save();
 return true;
}

function wearEquipment(characterId){

 const slots=
  inventory.equipped[characterId]||{};

 for(const uid of Object.values(slots)){

  const e=getEquipment(uid);

  if(e)
   e.durability=Math.max(
    0,e.durability-2
   );
 }

 save();
}

function equipmentScore(characterId,e){

 const c=getCharacter(characterId);
 const item=getItem(e.itemId);

 if(!c||!item||e.durability<=0)
  return 0;

 let score=
  (item.hp||0)*0.5+
  (item.atk||0)*3+
  (item.def||0)*2.5+
  (item.spd||0)*2+
  (item.resilience||0)*2+
  (item.crit||0)*5+
  (item.dodge||0)*5+
  (item.energy||0)*2+
  (item.armorPenetration||0)*4+
  (item.debuffResistance||0)*3+
  (item.extraConsumableSlots||0)*20+
  (item.resilienceDamage||0)*2+
  (item.controlBonus||0)*3+
  (item.cooldownBonus||0)*3;

 if(["Танк","Страж","Тяжеловес"]
 .includes(c.role)){

  score+=(item.def||0)*3;
  score+=(item.hp||0);
 }

 if(["Ассасин","Дуэлянт",
 "Контратакующий"].includes(c.role)){

  score+=(item.spd||0)*3;
  score+=(item.dodge||0)*5;
 }

 if(["Боец","Берсерк","Разрушитель"]
 .includes(c.role)){

  score+=(item.atk||0)*3;
 }

 if(["Харизматик","Медик",
 "Энергетик","Снабженец"]
 .includes(c.role)){

  score+=(item.energy||0)*3;
  score+=(item.extraConsumableSlots||0)*15;
 }

 if(item.preferredCharacter===characterId)
  score*=1.25;

 return score*
  (1+(e.level-1)*0.08);
}

function autoEquip(characterId){

 if(!getCharacter(characterId))
  return false;

 const occupied=new Set();

 for(const [id,slots] of
 Object.entries(inventory.equipped)){

  if(id!==characterId){

   for(const uid of Object.values(slots))
    occupied.add(uid);
  }
 }

 for(const slot of Object.keys(
 window.OSW_EQUIPMENT_SLOTS)){

  const candidates=inventory.equipment
  .filter(e=>{

   const item=getItem(e.itemId);

   return item&&
    item.slot===slot&&
    e.durability>0&&
    !occupied.has(e.uid);
  })
  .sort((a,b)=>
   equipmentScore(characterId,b)-
   equipmentScore(characterId,a)
  );

  if(candidates.length&&
  equipmentScore(characterId,candidates[0])>0)
   equip(characterId,candidates[0].uid);
 }

 save();

 return true;
}
window.OSW_INVENTORY={
    beginTransaction,
 commitTransaction,
 rollbackTransaction,
 addMaterials(amount){

  if(!validAmount(amount))
   return false;

  inventory.materials+=amount;

  save();
  return true;
 },

 addUniversalShards(amount){

  if(!validAmount(amount))
   return false;

  inventory.universalShards+=amount;

  save();
  return true;
 },
 upgradeEquipment,
 repairCost,
 repairEquipment,
 wearEquipment,
 equipmentScore,
 autoEquip,
 getData:()=>JSON.parse(
  JSON.stringify(inventory)
 ),

 addConsumable,
 removeConsumable,

 addEquipment,
 getEquipment:uid=>{
  const e=getEquipment(uid);
  return e?{...e}:null;
 },

 equip,
 unequip,

 addShards,
 duplicateCharacter,
 newCharacterReceived,

 getStars,
 starBonus,
 upgradeStars,

 upgradeCost,
 dismantle,
 setLocked,
 equipmentBonuses,

 shardRewards:SHARD_REWARDS,
 starCosts:STAR_COSTS

};

console.log("OSW Inventory System loaded");

})();
