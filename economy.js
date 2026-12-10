
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Economy System 2.0 */

(()=>{
"use strict";

const ECONOMY_KEY="cl_economy_v1";
const INVENTORY_KEY="cl_inventory_v1";
const GAME_KEY="cl_save_v1";

let busy=false;
let blocked=false;

const clone=value=>
 JSON.parse(JSON.stringify(value));

function fresh(){
 return {
  version:1,
  lastDaily:"",
  opened:0,
  history:[]
 };
}

function load(){
 try{
  return Object.assign(
   fresh(),
   JSON.parse(
    localStorage.getItem(ECONOMY_KEY)||"{}"
   )
  );
 }catch(e){
  return fresh();
 }
}

let economy=load();

function today(){
 return new Date().toISOString().slice(0,10);
}

function dailyAvailable(){
 return economy.lastDaily!==today();
}

function owned(){
 return Object.keys(data.owned||{})
 .filter(id=>Boolean(data.owned[id]));
}

function balance(currency){
 return Number(data[currency])||0;
}

function canAfford(currency,amount){
 return ["coins","gems"].includes(currency)&&
 Number.isSafeInteger(amount)&&
 amount>=0&&
 balance(currency)>=amount;
}

function requireSuccess(result,message){
 if(!result)
  throw new Error(message);
 return result;
}

function addCurrency(currency,amount){

 if(!["coins","gems"].includes(currency))
  throw new Error("Invalid currency");

 if(!Number.isSafeInteger(amount)||amount<=0)
  throw new Error("Invalid amount");

 const total=balance(currency)+amount;

 if(!Number.isSafeInteger(total))
  throw new Error("Balance overflow");

 data[currency]=total;

 return true;
}

function grantReward(reward){

 const inv=window.OSW_INVENTORY;
 const amount=reward.amount??1;

 if(!Number.isSafeInteger(amount)||amount<=0)
  throw new Error("Invalid reward amount");

 switch(reward.type){

  case "character":{

   const character=window.OSW_CHARACTERS.find(
    c=>c.id===reward.id
   );

   requireSuccess(character,"Unknown character");

   data.owned||={};

   if(data.owned[reward.id]){

    const shards=requireSuccess(
     inv.duplicateCharacter(reward.id),
     "Duplicate reward failed"
    );

    return {
     ...reward,
     type:"shards",
     amount:shards
    };
   }

   data.owned[reward.id]={
    level:1,
    copies:0,
    xp:0
   };

   inv.newCharacterReceived();

   break;
  }

  case "shards":{

   const shards=requireSuccess(
    inv.duplicateCharacter(reward.id),
    "Shard reward failed"
   );

   return {...reward,amount:shards};
  }

  case "consumable":

   requireSuccess(
    inv.addConsumable(reward.id,amount),
    "Consumable reward failed"
   );

   break;

  case "equipment":

   for(let i=0;i<amount;i++){

    requireSuccess(
     inv.addEquipment(reward.id),
     "Equipment reward failed"
    );
   }

   break;

  case "materials":

   requireSuccess(
    inv.addMaterials(amount),
    "Materials reward failed"
   );

   break;

  case "universalShards":

   requireSuccess(
    inv.addUniversalShards(amount),
    "Universal shards reward failed"
   );

   break;

  case "coins":
  case "gems":

   addCurrency(reward.type,amount);

   break;

  default:

   throw new Error("Unknown reward type");
 }

 return reward;
}

function addHistory(type,rewards,cost){

 economy.history.unshift({

  id:crypto.randomUUID(),
  chest:type,
  date:Date.now(),
  cost,
  rewards:clone(rewards)

 });

 economy.history=economy.history.slice(0,100);
}

function snapshotStorage(){

 return [
  GAME_KEY,
  INVENTORY_KEY,
  ECONOMY_KEY,
  "cl_progression_v1"
 ].map(key=>({
  key,
  value:localStorage.getItem(key)
 }));

}

function restoreStorage(snapshot){

 for(const entry of snapshot){

  if(entry.value===null)
   localStorage.removeItem(entry.key);
  else
   localStorage.setItem(
    entry.key,
    entry.value
   );
 }

}

function transaction(operation){

 if(busy||blocked)
  throw new Error("Economy unavailable");

 const inv=window.OSW_INVENTORY;

 let oldProgress;
 let oldGame;
 let oldEconomy;
 let oldStorage;
 let started=false;

 busy=true;

 try{

  oldProgress=window.OSW_PROGRESSION.getData();
  oldGame=clone(data);
  oldEconomy=clone(economy);
  oldStorage=snapshotStorage();

  requireSuccess(
   inv.beginTransaction(),
   "Transaction start failed"
  );

  started=true;

  const result=operation();

  requireSuccess(
   save()===true,
   "Game save failed"
  );

  localStorage.setItem(
   ECONOMY_KEY,
   JSON.stringify(economy)
  );

  requireSuccess(
   inv.commitTransaction(),
   "Inventory save failed"
  );

  started=false;

  return result;

 }catch(error){

  console.error("Economy error:",error);

  try{

   if(started)
    inv.rollbackTransaction();

   if(oldProgress)
    window.OSW_PROGRESSION.restoreSnapshot(oldProgress);

   if(oldGame)
    data=oldGame;

   if(oldEconomy)
    economy=oldEconomy;

   if(oldStorage)
    restoreStorage(oldStorage);

  }catch(rollbackError){

   blocked=true;

   console.error(
    "Recovery failed:",
    rollbackError
   );

  }

  try{
   wallet();
  }catch(e){
   console.error(e);
  }

  if(blocked){

   alert(
    "Ошибка восстановления сохранений. "+
    "Экономика заблокирована. "+
    "Не продолжай покупки."
   );

  }else{

   alert(
    "Операция отменена. "+
    "Предыдущее состояние восстановлено."
   );

  }

  return null;

 }finally{

  busy=false;

 }

}

function battleActive(){

 return typeof battle!=="undefined"&&
 battle&&!battle.over;

}

window.OSW_PURCHASE_CHESTS=function(
 type,
 quantity=1
){

 if(busy||blocked)
  return [];

 if(battleActive()){

  alert("Сначала заверши сражение.");

  return [];
 }

 const system=window.OSW_CHEST_SYSTEM;

 if(!Object.prototype.hasOwnProperty.call(
  system.chests,type
 ))
  return [];

 const chest=system.chests[type];

 if(![1,5,10].includes(quantity))
  return [];

 if(chest.daily){

  if(quantity!==1)
   return [];

  if(!dailyAvailable()){

   alert(
    "Районный сундук уже получен. "+
    "Возвращайся завтра!"
   );

   return [];
  }
 }

 const cost=chest.price*quantity;

 if(chest.currency&&
 !canAfford(chest.currency,cost)){

  alert(
   chest.currency==="gems"
   ?"Недостаточно кристаллов."
   :"Недостаточно монет."
  );

  return [];
 }

 return transaction(()=>{

  const rewards=[];

  if(chest.currency)
   data[chest.currency]-=cost;

  for(let i=0;i<quantity;i++){

   const inv=window.OSW_INVENTORY.getData();

   const generated=system.generateRewards(
    type,
    owned(),
    inv.duplicateStreak
   );

   if(!Array.isArray(generated)||
   generated.length===0)
    throw new Error("Empty reward");

   for(const reward of generated){

    rewards.push(
     grantReward(reward)
    );

   }

   economy.opened++;

   data.opened=
    (Number(data.opened)||0)+1;

  }

  if(chest.daily)
   economy.lastDaily=today();

  addHistory(type,rewards,cost);

  return rewards;

 })||[];

};

window.OSW_ECONOMY={

 settleBattle(id,result){
  if(busy||blocked||battleActive()) return null;
  return transaction(()=>{
   const ledger=economy.battleClaims ||= {};
   if(Object.hasOwn(ledger,id)) return {status:"duplicate",...ledger[id]};
   const inv=window.OSW_INVENTORY;
   const ids=result.participants;
   if(ids.length!==3||new Set(ids).size!==3||!ids.every(x=>owned().includes(x))) throw Error("Invalid participants");
   const rewards=result.reason==="surrender"?{coins:0,gems:0,xp:0}:result.suggestedRewards;
   for(const [item,q] of Object.entries(result.usedItems)) requireSuccess(inv.removeConsumable(item,q),"Missing consumable");
   for(const currency of ["coins","gems"]) if(rewards[currency]) addCurrency(currency,rewards[currency]);
   for(const character of ids){
    if(rewards.xp) requireSuccess(window.OSW_PROGRESSION.addXP(character,rewards.xp),"XP failed");
    inv.wearEquipment(character);
   }
   if(result.reason!=="surrender"){if(result.winner==="player")data.wins=(Number(data.wins)||0)+1;else if(result.winner==="enemy")data.losses=(Number(data.losses)||0)+1;}
   const receipt={...rewards,wear:2,usedItems:clone(result.usedItems)};
   ledger[id]=receipt;
   return {status:"applied",...receipt};
  });
 },
 dailyAvailable,
 balance,
 canAfford,

 getHistory:()=>clone(economy.history),

 getData:()=>clone(economy),

 isBusy:()=>busy,

 isBlocked:()=>blocked,

 upgradeEquipment(uid){

  if(busy||blocked||battleActive())
   return false;

  const inv=window.OSW_INVENTORY;

  const cost=inv.upgradeCost(uid);

  if(cost===null||
  !canAfford("coins",cost))
   return false;

  return transaction(()=>{

   return requireSuccess(
    inv.upgradeEquipment(uid,data),
    "Equipment upgrade failed"
   );

  })===true;

 },

 repairEquipment(uid){

  if(busy||blocked||battleActive())
   return false;

  const inv=window.OSW_INVENTORY;

  const cost=inv.repairCost(uid);

  if(cost===null||cost<=0||
  !canAfford("coins",cost))
   return false;

  return transaction(()=>{

   return requireSuccess(
    inv.repairEquipment(uid,data),
    "Equipment repair failed"
   );

  })===true;

 }

};

console.log("OSW Economy System 2.0 loaded");

})();
