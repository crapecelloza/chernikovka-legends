
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Chest System */

(()=>{
"use strict";

const CHESTS={

 standard:{
  name:"Дворовый",
  image:"./chest-standard.webp",
  currency:"coins",
  price:200,
  consumables:[1,3],
  characterChance:25,
  equipmentChance:10,
  color:"#a66aff"
 },

 premium:{
  name:"Премиальный",
  image:"./chest-premium.webp",
  currency:"gems",
  price:5,
  consumables:[3,5],
  characterChance:100,
  equipmentChance:30,
  color:"#eebd45"
 },

 arsenal:{
  name:"Арсенал",
  image:"./chest-arsenal.webp",
  currency:"coins",
  price:750,
  equipment:[2,3],
  materials:[10,30],
  color:"#529bff"
 },

 medical:{
  name:"Аптечка",
  image:"./chest-medical.webp",
  currency:"coins",
  price:150,
  consumables:[3,5],
  medicalOnly:true,
  color:"#ed5267"
 },

 obsidian:{
  name:"Обсидиановый",
  image:"./chest-obsidian.webp",
  currency:"gems",
  price:25,
  characterChance:100,
  minRank:6,
  equipment:[1,2],
  universalShards:[15,30],
  color:"#a66aff"
 },

 district:{
  name:"Районный",
  image:"./chest-district.webp",
  currency:null,
  price:0,
  daily:true,
  coins:[50,150],
  consumables:[1,3],
  characterChance:10,
  color:"#56bd69"
 }

};

const RATES={

 standard:{
  common:25,
  uncommon:22,
  rare:18,
  superrare:13,
  epic:10,
  mythic:6,
  legendary:3.5,
  ultra:1.5,
  obsidian:0.8,
  unique:0.2
 },

 premium:{
  rare:25,
  superrare:25,
  epic:23,
  mythic:14,
  legendary:8,
  ultra:3.5,
  obsidian:1.3,
  unique:0.2
 },

 obsidian:{
  mythic:45,
  legendary:35,
  ultra:13,
  obsidian:6,
  unique:1
 }

};

const MEDICAL=[
 "medkit",
 "inhaler",
 "heart_pills",
 "ainur_pills"
];

function randomInt(min,max){
 return Math.floor(
  Math.random()*(max-min+1)
 )+min;
}

function chance(percent){
 return Math.random()*100<percent;
}

function pick(list){

 if(!list.length)
  return null;

 return list[randomInt(0,list.length-1)];
}

function weighted(list){

 const total=list.reduce(
  (sum,x)=>sum+x.weight,0
 );

 if(total<=0)
  return null;

 let roll=Math.random()*total;

 for(const entry of list){

  roll-=entry.weight;

  if(roll<0)
   return entry.value;
 }

 return list[list.length-1].value;
}

function characterPool(type){

 const chest=CHESTS[type];

 return window.OSW_CHARACTERS.filter(c=>{

  const rank=
   window.OSW_RARITIES[c.rarity]?.rank||1;

  return rank>=(chest.minRank||1);
 });
}

function rarityPool(type,pool){

 const rates=RATES[type]||RATES.standard;

 return Object.entries(rates)
 .filter(([rarity,weight])=>
  weight>0&&pool.some(
   c=>c.rarity===rarity
  )
 )
 .map(([rarity,weight])=>({
  value:rarity,
  weight
 }));
}

function characterOdds(type){

 const pool=characterPool(type);
 const entries=rarityPool(type,pool);

 const total=entries.reduce(
  (sum,x)=>sum+x.weight,0
 );

 if(!total)
  return [];

 return entries.map(x=>({
  rarity:x.value,
  chance:x.weight/total*100
 }));
}

function rollCharacter(
 type,
 owned=[],
 duplicateStreak=0
){

 let pool=characterPool(type);

 const unowned=pool.filter(
  c=>!owned.includes(c.id)
 );

 const guaranteed=
  duplicateStreak>=10&&unowned.length>0;

 if(guaranteed)
  pool=unowned;

 const rarity=weighted(
  rarityPool(type,pool)
 );

 if(!rarity)
  return null;

 const character=pick(
  pool.filter(c=>c.rarity===rarity)
 );

 if(!character)
  return null;

 const duplicate=owned.includes(
  character.id
 );

 const shards=duplicate
 ?window.OSW_INVENTORY.shardRewards[
  character.rarity
 ]||5
 :0;

 return {
  type:duplicate?"shards":"character",
  id:character.id,
  name:character.name,
  rarity:character.rarity,
  image:character.image,
  amount:duplicate?shards:1,
  guaranteed
 };
}

function rollItem(type,medicalOnly=false){

 const pool=Object.entries(
  window.OSW_ITEMS
 ).filter(([id,item])=>{

  if(item.type!==type)
   return false;

  if(medicalOnly)
   return MEDICAL.includes(id);

  return true;
 });

 const entry=weighted(
  pool.map(([id,item])=>({

   value:[id,item],

   weight:1/Math.pow(
    window.OSW_RARITIES[item.rarity]?.rank||1,
    2
   )

  }))
 );

 if(!entry)
  return null;

 const [id,item]=entry;

 return {
  type,
  id,
  name:item.name,
  rarity:item.rarity,
  icon:item.icon,
  amount:1
 };
}

function generateRewards(
 type,
 owned=[],
 duplicateStreak=0
){

 const chest=CHESTS[type];

 if(!chest)
  return [];

 const rewards=[];

 function add(reward){

  if(reward)
   rewards.push(reward);
 }

 if(chest.consumables){

  const count=randomInt(
   ...chest.consumables
  );

  for(let i=0;i<count;i++){

   add(rollItem(
    "consumable",
    chest.medicalOnly
   ));
  }
 }

 if(chest.characterChance&&
 chance(chest.characterChance)){

  add(rollCharacter(
   type,
   owned,
   duplicateStreak
  ));
 }

 if(chest.equipmentChance&&
 chance(chest.equipmentChance)){

  add(rollItem("equipment"));
 }

 if(chest.equipment){

  const count=randomInt(
   ...chest.equipment
  );

  for(let i=0;i<count;i++)
   add(rollItem("equipment"));
 }

 if(chest.materials){

  add({
   type:"materials",
   name:"Материалы",
   amount:randomInt(...chest.materials)
  });
 }

 if(chest.universalShards){

  add({
   type:"universalShards",
   name:"Универсальные осколки",
   amount:randomInt(
    ...chest.universalShards
   )
  });
 }

 if(chest.coins){

  add({
   type:"coins",
   name:"Монеты",
   amount:randomInt(...chest.coins)
  });
 }

 return rewards;
}

window.OSW_CHEST_SYSTEM={

 chests:CHESTS,
 rates:RATES,
 generateRewards,
 characterOdds

};

console.log(
 "OSW Chest System:",
 Object.keys(CHESTS).length,
 "chests loaded"
);

})();
