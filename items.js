
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Item Database */

window.OSW_ITEMS = {

 // =========================
 // РАСХОДНИКИ
 // =========================

 shawarma:{
  name:"Шавуха",
  type:"consumable",
  rarity:"common",
  price:100,
  heal:25,
  icon:"🥙"
 },

 alcohol:{
  name:"Бухло",
  type:"consumable",
  rarity:"common",
  price:80,
  randomEffect:true,
  debuff:"hangover",
  icon:"🍺"
 },

 cigarettes:{
  name:"Сиги",
  type:"consumable",
  rarity:"common",
  price:60,
  randomEffect:true,
  debuff:"breathless",
  icon:"🚬"
 },

 snus:{
  name:"Снюс",
  type:"consumable",
  rarity:"rare",
  price:120,
  randomEffect:true,
  debuff:"nausea",
  icon:"📦"
 },

 nicotine_strips:{
  name:"Никотиновые пластинки",
  type:"consumable",
  rarity:"rare",
  price:120,
  randomEffect:true,
  debuff:"nausea",
  icon:"📦"
 },

 hashish:{
  name:"Гашиш",
  type:"consumable",
  rarity:"epic",
  price:200,
  randomEffect:true,
  debuff:"confusion",
  icon:"📦"
 },

 antidepressants:{
  name:"Антидепрессанты",
  type:"consumable",
  rarity:"rare",
  price:100,
  combatEffect:false,
  icon:"💊"
 },

 energy_drink:{
  name:"Энергетик",
  type:"consumable",
  rarity:"common",
  price:80,
  energy:25,
  icon:"⚡"
 },

 tea:{
  name:"Чай из дома",
  type:"consumable",
  rarity:"common",
  price:50,
  resilience:25,
  icon:"☕"
 },

 medkit:{
  name:"Аптечка",
  type:"consumable",
  rarity:"rare",
  price:250,
  heal:40,
  icon:"🩹"
 },

 // =========================
 // ПЕРСОНАЛЬНЫЕ РАСХОДНИКИ
 // =========================

 inhaler:{
  name:"Ингалятор",
  type:"consumable",
  rarity:"common",
  price:0,
  removeWeakness:"asthma",
  protectionTurns:4,
  characters:["damir","radmir"],
  icon:"💨"
 },

 heart_pills:{
  name:"Сердечные таблетки",
  type:"consumable",
  rarity:"common",
  price:0,
  removeWeakness:"heart",
  protectionTurns:4,
  characters:["danil"],
  icon:"💊"
 },

 ainur_pills:{
  name:"Таблетки Айнура",
  type:"consumable",
  rarity:"common",
  price:0,
  removeWeakness:"epilepsy",
  protectionTurns:4,
  characters:["ainur"],
  icon:"💊"
 },

 // =========================
 // ОРУЖИЕ
 // =========================

 bat:{
  name:"Бейсбольная бита",
  type:"equipment",
  slot:"weapon",
  rarity:"common",
  atk:8,
  icon:"🏏"
 },

 brass_knuckles:{
  name:"Кастет",
  type:"equipment",
  slot:"weapon",
  rarity:"common",
  crit:5,
  icon:"👊"
 },

 wrench:{
  name:"Гаечный ключ",
  type:"equipment",
  slot:"weapon",
  rarity:"common",
  resilienceDamage:10,
  icon:"🔧"
 },

 baton:{
  name:"Телескопическая дубинка",
  type:"equipment",
  slot:"weapon",
  rarity:"rare",
  controlBonus:10,
  icon:"⚔️"
 },

 pipe:{
  name:"Металлическая труба",
  type:"equipment",
  slot:"weapon",
  rarity:"rare",
  atk:15,
  spd:-5,
  icon:"⚔️"
 },

 butterfly:{
  name:"Нож-бабочка",
  type:"equipment",
  slot:"weapon",
  rarity:"epic",
  crit:10,
  icon:"⚔️"
 },

 machete:{
  name:"Мачете",
  type:"equipment",
  slot:"weapon",
  rarity:"epic",
  atk:18,
  icon:"⚔️"
 },

 pistol:{
  name:"Пистолет",
  type:"equipment",
  slot:"weapon",
  rarity:"legendary",
  armorPenetration:15,
  icon:"⚔️"
 },

 shotgun:{
  name:"Обрез",
  type:"equipment",
  slot:"weapon",
  rarity:"legendary",
  atk:25,
  spd:-15,
  icon:"⚔️"
 },

 obsidian_knuckles:{
  name:"Обсидиановый кастет",
  type:"equipment",
  slot:"weapon",
  rarity:"obsidian",
  atk:20,
  crit:8,
  icon:"👊"
 },

 // =========================
 // ГОЛОВНЫЕ УБОРЫ
 // =========================

 cap:{
  name:"Бейсболка",
  type:"equipment",
  slot:"head",
  rarity:"common",
  resilience:5,
  icon:"🧢"
 },

 balaclava:{
  name:"Балаклава",
  type:"equipment",
  slot:"head",
  rarity:"rare",
  dodge:5,
  icon:"🎭"
 },

 panama:{
  name:"Панама",
  type:"equipment",
  slot:"head",
  rarity:"common",
  debuffResistance:5,
  icon:"👒"
 },

 // =========================
 // ОДЕЖДА
 // =========================

 tracksuit:{
  name:"Олимпийка",
  type:"equipment",
  slot:"body",
  rarity:"common",
  spd:8,
  icon:"👕"
 },

 puffer:{
  name:"Пуховик",
  type:"equipment",
  slot:"body",
  rarity:"rare",
  def:10,
  icon:"🧥"
 },

 leather:{
  name:"Кожанка",
  type:"equipment",
  slot:"body",
  rarity:"epic",
  hp:8,
  icon:"🧥"
 },

 // =========================
 // ОБУВЬ
 // =========================

 sneakers:{
  name:"Кроссовки",
  type:"equipment",
  slot:"feet",
  rarity:"common",
  spd:10,
  icon:"👟"
 },

 boots:{
  name:"Берцы",
  type:"equipment",
  slot:"feet",
  rarity:"rare",
  resilience:10,
  icon:"🥾"
 },

 // =========================
 // ПЕРЧАТКИ
 // =========================

 gloves:{
  name:"Перчатки",
  type:"equipment",
  slot:"hands",
  rarity:"common",
  atk:8,
  icon:"🧤"
 },

 bear_gloves:{
  name:"Медвежья лапа",
  type:"equipment",
  slot:"hands",
  rarity:"legendary",
  atk:15,
  resilience:10,
  preferredCharacter:"alan",
  icon:"🧤"
 },

 // =========================
 // АКСЕССУАРЫ
 // =========================

 chain:{
  name:"Серебряная цепь",
  type:"equipment",
  slot:"accessory",
  rarity:"rare",
  crit:5,
  icon:"⛓️"
 },

 headphones:{
  name:"Наушники",
  type:"equipment",
  slot:"accessory",
  rarity:"epic",
  debuffResistance:10,
  icon:"🎧"
 },

 watch:{
  name:"Часы 102",
  type:"equipment",
  slot:"accessory",
  rarity:"legendary",
  cooldownBonus:10,
  icon:"⌚"
 },

 // =========================
 // СУМКИ
 // =========================

 shoulder_bag:{
  name:"Барсетка",
  type:"equipment",
  slot:"bag",
  rarity:"rare",
  extraConsumableSlots:1,
  icon:"👜"
 },

 backpack:{
  name:"Рюкзак",
  type:"equipment",
  slot:"bag",
  rarity:"epic",
  energy:15,
  icon:"🎒"
 }

};

// =========================
// СЛОТЫ ЭКИПИРОВКИ
// =========================

window.OSW_EQUIPMENT_SLOTS = {
 weapon:"Оружие",
 head:"Головной убор",
 body:"Одежда",
 feet:"Обувь",
 hands:"Перчатки",
 accessory:"Аксессуар",
 bag:"Сумка"
};

// =========================
// ДЕБАФЫ
// =========================

window.OSW_DEBUFFS = {

 hangover:{
  name:"Похмелье",
  attackReduction:25,
  duration:2
 },

 work:{
  name:"Завтра на работу",
  speedReduction:30,
  duration:2
 },

 sleep:{
  name:"Недосып",
  defenseReduction:20,
  duration:2
 },

 breathless:{
  name:"Одышка",
  speedReduction:15,
  duration:2
 },

 nausea:{
  name:"Тошнота",
  skipTurn:1,
  duration:1
 },

 confusion:{
  name:"Потеря концентрации",
  attackReduction:20,
  duration:2
 },

 empty_pocket:{
  name:"Пустой карман",
  itemBlock:2,
  duration:2
 },

 bad_mood:{
  name:"Плохое настроение",
  attackReduction:20,
  duration:2
 },

 mom_call:{
  name:"Мама звонит",
  skipTurn:1,
  duration:1
 },

 salary_delay:{
  name:"Зарплату задержали",
  defenseReduction:15,
  duration:2
 }

};

// =========================
// УЛУЧШЕНИЯ
// =========================

window.OSW_UPGRADES = {
 maxLevel:10,
 basePrice:150,
 bonusPerLevel:0.08,
 maxDurability:100,
 dismantleDuplicates:true
};

// =========================
// СУНДУКИ
// =========================

window.OSW_CHESTS = {

 standard:{
  name:"Обычный сундук",
  currency:"coins",
  price:200,
  consumablesMin:1,
  consumablesMax:3,
  characterChance:25,
  equipmentChance:10
 },

 premium:{
  name:"Премиальный сундук",
  currency:"gems",
  price:5,
  consumablesMin:3,
  consumablesMax:5,
  characterChance:100,
  equipmentChance:30
 }

};

// =========================
// ПРАВИЛА ИНВЕНТАРЯ
// =========================

window.OSW_INVENTORY_RULES = {
 initialSlots:30,
 maxConsumablesPerBattle:3,
 consumableUsesTurn:true,
 allowEquipmentTransfer:true,
 autoUpgrade:false,
 autoSpendCurrency:false
};

console.log(
 "OSW Item Database:",
 Object.keys(window.OSW_ITEMS).length,
 "items loaded"
);
