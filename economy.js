
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Economy System */

(()=>{
"use strict";

const KEY="cl_economy_v1";

let busy=false;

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
    localStorage.getItem(KEY)||"{}"
   )
  );

 }catch(e){

  return fresh();

 }

}

let economy=load();

function saveEconomy(){

 localStorage.setItem(
  KEY,
  JSON.stringify(economy)
 );

}

function today(){

 return new Date()
 .toISOString()
 .slice(0,10);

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

 return Number.isSafeInteger(amount)&&
 amount>=0&&
 balance(currency)>=amount;

}

function addCurrency(currency,amount){

 if(!["coins","gems"].includes(currency))
  return false;

 if(!Number.isSafeInteger(amount)||
 amount<=0)
  return false;

 data[currency]=balance(currency)+amount;

 return true;

}

function grantReward(reward){

 const inv=window.OSW_INVENTORY;

 const amount=reward.amount||1;

 switch(reward.type){

  case "character":{

   data.owned||={};

   if(data.owned[reward.id]){

    const shards=inv.duplicateCharacter(
     reward.id
    );

    return {
     ...reward,
     type:"shards",
     amount:shards
    };

   }

   data.owned[reward.id]={
    level:1,
    xp:0
   };

   inv.newCharacterReceived();

   break;

  }

  case "shards":{

   inv.duplicateCharacter(reward.id);

   break;

  }

  case "consumable":{

   inv.addConsumable(
    reward.id,amount
   );

   break;

  }

  case "equipment":{

   for(let i=0;i<amount;i++)
    inv.addEquipment(reward.id);

   break;

  }

  case "materials":{

   inv.addMaterials(amount);

   break;

  }

  case "universalShards":{

   inv.addUniversalShards(amount);

   break;

  }

  case "coins":{

   addCurrency("coins",amount);

   break;

  }

  case "gems":{

   addCurrency("gems",amount);

   break;

  }

  default:

   throw new Error(
    "Unknown reward type"
   );

 }

 return reward;

}

function addHistory(type,rewards,cost){

 economy.history.unshift({

  id:crypto.randomUUID(),

  chest:type,

  date:Date.now(),

  cost,

  rewards

 });

 economy.history=
 economy.history.slice(0,100);

}

window.OSW_PURCHASE_CHESTS=function(
 type,
 quantity=1
){

 if(busy)
  return [];

 if(typeof battle!=="undefined"&&
 battle&&!battle.over){

  alert("Сначала заверши сражение.");

  return [];

 }

 const system=window.OSW_CHEST_SYSTEM;

 const chest=system.chests[type];

 if(!chest)
  return [];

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

 busy=true;

 try{

  const rewards=[];

  if(chest.currency){

   data[chest.currency]=
    balance(chest.currency)-cost;

  }

  for(let i=0;i<quantity;i++){

   const inv=
    window.OSW_INVENTORY.getData();

   const generated=
    system.generateRewards(
     type,
     owned(),
     inv.duplicateStreak
    );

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

  addHistory(
   type,
   rewards,
   cost
  );

  save();

  saveEconomy();

  return rewards;

 }finally{

  busy=false;

 }

};

window.OSW_ECONOMY={

 dailyAvailable,

 balance,

 canAfford,

 getHistory:()=>JSON.parse(
  JSON.stringify(economy.history)
 ),

 getData:()=>JSON.parse(
  JSON.stringify(economy)
 ),

 upgradeEquipment(uid){

  const result=
   window.OSW_INVENTORY
   .upgradeEquipment(uid,data);

  if(result)
   save();

  return result;

 },

 repairEquipment(uid){

  const result=
   window.OSW_INVENTORY
   .repairEquipment(uid,data);

  if(result)
   save();

  return result;

 }

};

console.log("OSW Economy System loaded");

})();
