
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Collection UI */

(()=>{
"use strict";

let filter="all";
let sorting="power";
let search="";
let selected=null;

const css=document.createElement("style");

css.textContent=`
.clx-screen{
 color:#f7f3ff;
 padding:4px;
}

.clx-header{
 background:linear-gradient(135deg,#302044,#15121d);
 border:1px solid #7952a5;
 border-radius:22px;
 padding:22px 18px;
 margin-bottom:14px;
}

.clx-header h1{
 margin:8px 0;
 font-size:29px;
 font-weight:900;
}

.clx-label{
 color:#b78aff;
 font-size:10px;
 letter-spacing:3px;
 font-weight:900;
}

.clx-muted{
 color:#a59ab5;
 font-size:12px;
}

.clx-team{
 display:grid;
 grid-template-columns:repeat(3,minmax(0,1fr));
 gap:8px;
 margin:14px 0;
}

.clx-team-card{
 position:relative;
 overflow:hidden;
 border:1px solid var(--rarity);
 border-radius:14px;
 background:#21182d;
 min-height:130px;
}

.clx-team-card img{
 width:100%;
 height:130px;
 object-fit:cover;
 object-position:center 25%;
}

.clx-team-name{
 position:absolute;
 bottom:0;
 left:0;
 right:0;
 padding:22px 8px 10px;
 background:linear-gradient(transparent,#090810);
 font-weight:800;
 font-size:12px;
}

.clx-action{
 width:100%;
 border:1px solid #ffffff18;
 border-radius:13px;
 padding:14px;
 background:#2b203b;
 color:white;
 font-weight:800;
 margin:5px 0;
 min-height:44px;
}

.clx-gold{
 background:linear-gradient(135deg,#ffe39a,#dca332);
 color:#211506;
 border-color:#ffe6a5;
}

.clx-purple{
 background:linear-gradient(135deg,#9a5be9,#6533a8);
}

.clx-tools{
 display:grid;
 gap:8px;
 margin:15px 0;
}

.clx-tools input,
.clx-tools select{
 width:100%;
 box-sizing:border-box;
 min-height:44px;
 background:#1b1723;
 border:1px solid #ffffff18;
 border-radius:12px;
 padding:12px;
 color:white;
 font-size:16px;
}

.clx-filters{
 display:flex;
 gap:8px;
 overflow-x:auto;
 scrollbar-width:none;
}

.clx-filter{
 flex-shrink:0;
 border:1px solid #ffffff18;
 background:#211a2b;
 color:#aaa0b9;
 border-radius:12px;
 padding:12px 15px;
}

.clx-filter.active{
 background:#442966;
 color:white;
 border-color:#a66aff;
}

.clx-grid{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:12px;
}

.clx-card{
 position:relative;
 overflow:hidden;
 min-width:0;
 padding:0;
 text-align:left;
 border:1px solid var(--rarity);
 border-radius:17px;
 background:#1b1624;
 color:white;
}

.clx-card img{
 display:block;
 width:100%;
 aspect-ratio:3/4;
 object-fit:cover;
 object-position:center 25%;
}

.clx-card.locked img{
 filter:grayscale(.85) brightness(.6);
}

.clx-card-info{
 padding:12px 10px;
}

.clx-name{
 font-size:17px;
 font-weight:900;
}

.clx-rarity{
 color:var(--rarity);
 font-size:11px;
 margin:4px 0;
}

.clx-stars{
 color:#efc568;
 font-size:12px;
 letter-spacing:1px;
}

.clx-badge{
 position:absolute;
 top:8px;
 right:8px;
 border-radius:8px;
 padding:6px 8px;
 background:#090810dd;
 font-size:10px;
}

.clx-power{
 color:#eec46b;
 font-size:13px;
 font-weight:800;
 margin-top:7px;
}

.clx-portrait{
 width:100%;
 max-height:380px;
 object-fit:cover;
 object-position:center 25%;
 border-radius:20px;
 border:1px solid var(--rarity);
}

.clx-panel{
 border:1px solid #ffffff15;
 background:#1b1723;
 border-radius:17px;
 padding:16px;
 margin:12px 0;
}

.clx-panel h3{
 margin:0 0 12px;
 font-size:17px;
}

.clx-stat{
 margin:12px 0;
}

.clx-stat-row{
 display:flex;
 justify-content:space-between;
 font-size:13px;
}

.clx-bar{
 height:7px;
 border-radius:10px;
 background:#ffffff12;
 overflow:hidden;
 margin-top:6px;
}

.clx-bar span{
 display:block;
 height:100%;
 border-radius:10px;
}

.clx-skill{
 border-left:3px solid #a66aff;
 padding:12px;
 background:#291e38;
 border-radius:8px;
 margin:10px 0;
}

.clx-skill strong{
 display:block;
 margin:5px 0;
}

.clx-skill small{
 color:#c2b5d3;
 line-height:1.6;
}

.clx-matchups{
 display:flex;
 flex-wrap:wrap;
 gap:8px;
}

.clx-matchup{
 padding:8px 10px;
 border-radius:9px;
 background:#252032;
 font-size:12px;
}

.clx-slots{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:8px;
}

.clx-slot{
 border:1px solid #ffffff15;
 border-radius:12px;
 background:#251d31;
 padding:12px;
 min-height:65px;
}

.clx-slot strong{
 display:block;
 font-size:12px;
 margin-top:5px;
}

.clx-credit{
 color:#756d81;
 text-align:center;
 font-size:10px;
 padding:22px 0;
}
`;

document.head.appendChild(css);

const escapeHTML=v=>String(v??"")
.replace(/[&<>"']/g,c=>({
 "&":"&amp;",
 "<":"&lt;",
 ">":"&gt;",
 '"':"&quot;",
 "'":"&#39;"
})[c]);

const characters=()=>window.OSW_CHARACTERS;

const character=id=>characters().find(
 c=>c.id===id
);

const rarity=id=>window.OSW_RARITIES[id]||
 window.OSW_RARITIES.common;

function owned(){

 return Object.keys(data.owned||{})
 .filter(id=>Boolean(data.owned[id]));

}

function portrait(c,cls=""){

 return `<img class="${cls}"
 src="${escapeHTML(c.image)}"
 alt="${escapeHTML(c.name)}"
 decoding="async"
 onerror="this.onerror=null;this.src='./${c.id}.png'">`;

}

function card(c){

 const r=rarity(c.rarity);
 const unlocked=owned().includes(c.id);
 const stars=window.OSW_INVENTORY.getStars(c.id);
 const level=window.OSW_PROGRESSION.getLevel(c.id);
 const power=window.OSW_PROGRESSION.power(c.id);

 return `
 <button class="clx-card ${unlocked?"":"locked"}"
 style="--rarity:${r.color}"
 onclick="oswCollectionDetails('${c.id}')">

 ${portrait(c)}

 <span class="clx-badge">
 ${unlocked?"УР. "+level:"НЕ ПОЛУЧЕН"}
 </span>

 <div class="clx-card-info">

 <div class="clx-name">
 ${escapeHTML(c.name)}
 </div>

 <div class="clx-rarity">
 ${escapeHTML(r.name)}
 </div>

 <div class="clx-muted">
 ${escapeHTML(c.role)}
 </div>

 <div class="clx-stars">
 ${"★".repeat(stars)}
 ${"☆".repeat(6-stars)}
 </div>

 <div class="clx-power">
 Мощь: ${power}
 </div>

 </div>
 </button>`;

}

function stat(name,value,max,color){

 return `
 <div class="clx-stat">

 <div class="clx-stat-row">
 <span>${name}</span>
 <b>${value}</b>
 </div>

 <div class="clx-bar">
 <span style="width:${Math.min(100,value/max*100)}%;
 background:${color}"></span>
 </div>

 </div>`;

}

const EFFECT_NAMES={

 damage:"Урон, %",
 minDamage:"Минимальный урон, %",
 maxDamage:"Максимальный урон, %",
 cooldown:"Перезарядка, ходов",
 duration:"Длительность, ходов",
 stun:"Оглушение, ходов",
 dodge:"Шанс уклонения, %",
 counterDamage:"Урон контратаки, %",
 heal:"Лечение, %",
 teamHeal:"Лечение команды, %",
 cleanse:"Снятие негативных эффектов",
 energy:"Восстановление энергии",
 resilience:"Восстановление стойкости",
 resilienceDamage:"Урон по стойкости",
 skillBlock:"Блокировка способности, ходов",
 swapBlock:"Блокировка смены, ходов",
 itemBlock:"Блокировка расходников, ходов",
 armorPenetration:"Пробивание защиты, %",
 defenseReduction:"Снижение защиты, %",
 attackReduction:"Снижение атаки, %",
 speedReduction:"Снижение скорости, %",
 damageReduction:"Снижение урона, %",
 teamEnergy:"Энергия команды",
 teamResilience:"Стойкость команды",
 debuffResistance:"Сопротивление дебафам, %",
 initialShield:"Начальный щит, % HP",
 teamShield:"Командный щит, % HP",
 hits:"Количество ударов",
 damagePerHit:"Урон за удар, %",
 chance:"Вероятность, %",
 extraConsumableSlots:"Дополнительные расходники",
 blockFirstDebuff:"Блокировка первого дебафа",
 selfDefenseReduction:"Снижение своей защиты, %",
 lowHealthDamage:"Урон при низком HP, %",
 attackPerLost20HP:"Атака за каждые потерянные 20% HP",
 selfEnergyLoss:"Потеря своей энергии",
 bonusAfterDodge:"Бонус атаки после уклонения, %",
 finishingDamage:"Урон при добивании, %",
 resilienceOnCrit:"Стойкость при получении крита",
 removeBuffs:"Снятие усилений",
 enemyCooldownIncrease:"Увеличение перезарядки врага",
 energyOnDodge:"Энергия при уклонении",
 selfResilienceLoss:"Потеря своей стойкости",
 teamDamageReduction:"Защита команды от урона, %",
 durabilityProtection:"Защита прочности, %",
 teamAttackBonus:"Атака команды, %",
 teamSpeedBonus:"Скорость команды, %",
 debuffDurationReduction:"Сокращение дебафа, ходов",
 allyDamageReduction:"Защита союзника от урона, %",
 attackOnAllyDefeat:"Атака при поражении союзника, %",
 resilienceReduction:"Снижение стойкости, %",
 speedBonus:"Бонус скорости, %",
 resilienceBonus:"Бонус стойкости, %",
 removeTeamBuffs:"Снятие усилений команды врага",
 enemyTeamEnergyLoss:"Потеря энергии команды врага",
 lowHealthDefenseBonus:"Защита при низком HP, %",
 defenseBonus:"Бонус защиты, %",
 skipTurn:"Пропуск хода",
 debuff:"Негативный эффект",
 arena:"Арена"

};

function effects(skill){

 return Object.entries(skill||{})
 .filter(([key])=>key!=="name")
 .map(([key,value])=>{

  if(key==="description")
   return escapeHTML(value);

  if(key==="debuff")
   value=window.OSW_DEBUFFS[value]?.name||value;

  if(key==="arena"&&value==="black-square")
   value="Чёрный квадрат";

  if(typeof value==="boolean")
   value=value?"Да":"Нет";

  return escapeHTML(
   (EFFECT_NAMES[key]||key)+": "+value
  );

 }).join("<br>");

}

function skillPanel(label,skill){

 if(!skill)return "";

 return `
 <div class="clx-skill">

 <small>${label}</small>

 <strong>
 ${escapeHTML(skill.name)}
 </strong>

 <small>${effects(skill)}</small>

 </div>`;

}

function matchups(title,ids,color){

 if(!ids?.length)return "";

 return `
 <div class="clx-panel">

 <h3 style="color:${color}">
 ${title}
 </h3>

 <div class="clx-matchups">

 ${ids.map(id=>`
 <button class="clx-matchup"
 onclick="oswCollectionDetails('${id}')">

 ${escapeHTML(character(id)?.name||id)}

 </button>`).join("")}

 </div>
 </div>`;

}

function detail(id){

 const c=character(id);

 if(!c)return;

 selected=id;

 const r=rarity(c.rarity);

 const s=window.OSW_PROGRESSION.getStats(id);

 const ability=window.OSW_ABILITIES[id]||{};

 const inv=window.OSW_INVENTORY.getData();

 const unlocked=owned().includes(id);

 const weakness=window.OSW_WEAKNESSES[
  ability.weakness
 ];

 const slots=inv.equipped[id]||{};

 const stars=window.OSW_INVENTORY.getStars(id);

 const cost=window.OSW_INVENTORY.starCosts[stars+1];

 app.innerHTML=`
 <section class="clx-screen"
 style="--rarity:${r.color}">

 <button class="clx-action"
 onclick="oswCollection()">
 ‹ Коллекция
 </button>

 ${portrait(c,"clx-portrait")}

 <div class="clx-header">

 <div style="color:${r.color};font-weight:900">
 ${escapeHTML(r.name.toUpperCase())}
 </div>

 <h1>${escapeHTML(c.name)}</h1>

 <div>${escapeHTML(ability.title||c.role)}</div>

 <p class="clx-muted">
 ${escapeHTML(c.role)} · Уровень ${s.level}
 </p>

 <div class="clx-stars">
 ${"★".repeat(stars)}
 ${"☆".repeat(6-stars)}
 </div>

 <h2 class="clx-power">
 Мощь: ${window.OSW_PROGRESSION.power(id)}
 </h2>

 ${ability.quote?`
 <p style="font-style:italic">
 «${escapeHTML(ability.quote)}»
 </p>`:""}

 ${!unlocked?`
 <p class="clx-muted">
 Персонаж ещё не получен.
 Может выпасть из сундука.
 </p>`:""}

 </div>

 <div class="clx-panel">

 <h3>Характеристики</h3>

 ${stat("Здоровье",s.hp,550,"#e85c62")}
 ${stat("Атака",s.atk,180,"#e6a14e")}
 ${stat("Защита",s.def,140,"#659df5")}
 ${stat("Скорость",s.spd,180,"#b78aff")}
 ${stat("Стойкость",s.resilience,100,"#52bd91")}
 ${stat("Энергия",s.energy,100,"#eebd45")}

 </div>

 <div class="clx-panel">

 <h3>Способности</h3>

 ${skillPanel("АКТИВНАЯ",ability.active)}
 ${skillPanel("ПАССИВНАЯ",ability.passive)}
 ${skillPanel("УЛЬТИМЕЙТ",ability.ultimate)}

 </div>

 ${weakness?`
 <div class="clx-panel">

 <h3 style="color:#ff858b">
 Персональная особенность
 </h3>

 <strong>${escapeHTML(weakness.name)}</strong>

 <p class="clx-muted">
 Шанс: ${weakness.chance}%
 </p>

 <p class="clx-muted">
 ${effects(Object.fromEntries(
 Object.entries(weakness).filter(
 ([k])=>!["name","chance","item"].includes(k)
 )
 ))}
 </p>

 <p>
 Расходник:
 ${escapeHTML(
 window.OSW_ITEMS[weakness.item]?.name||""
 )}
 </p>

 <small class="clx-muted">
 Вымышленная игровая механика.
 </small>

 </div>`:""}

 ${matchups(
 "Силён против",
 ability.counters,
 "#52bd91"
 )}

 ${matchups(
 "Слаб против",
 ability.weakAgainst,
 "#e85c62"
 )}

 ${matchups(
 "Командная синергия",
 ability.synergy,
 "#b78aff"
 )}

 ${unlocked?`

 <div class="clx-panel">

 <h3>Звёздность</h3>

 <div class="clx-stars">
 ${"★".repeat(stars)}
 ${"☆".repeat(6-stars)}
 </div>

 <p>
 ${cost?
 (inv.shards[id]||0)+"/"+cost+" осколков":
 "Максимальная звёздность"}
 </p>

 ${cost?`
 <button class="clx-action clx-purple"
 onclick="oswCollectionStar('${id}')">
 Повысить звёздность
 </button>`:""}

 </div>

 <div class="clx-panel">

 <h3>Экипировка</h3>

 <div class="clx-slots">

 ${Object.entries(
 window.OSW_EQUIPMENT_SLOTS
 ).map(([slot,name])=>{

 const e=window.OSW_INVENTORY.getEquipment(
 slots[slot]
 );

 const item=e?
 window.OSW_ITEMS[e.itemId]:null;

 return `
 <div class="clx-slot">

 <small class="clx-muted">
 ${escapeHTML(name)}
 </small>

 <strong>
 ${item?
 escapeHTML(item.icon+" "+item.name):
 "Свободно"}
 </strong>

 ${e?`
 <small class="clx-muted">
 Ур. ${e.level} · ${e.durability}%
 </small>`:""}

 </div>`;

 }).join("")}

 </div>

 <button class="clx-action clx-purple"
 onclick="oswCollectionEquip('${id}')">
 Экипировать лучшее
 </button>

 </div>`:""}

 <div class="clx-credit">
 Obsidian Software Works · 0.9.6
 </div>

 </section>`;

 window.scrollTo(0,0);

}

function draw(){

 selected=null;

 const unlocked=owned();

 let list=characters().filter(c=>{

 if(filter==="owned"&&!unlocked.includes(c.id))
  return false;

 if(filter==="locked"&&unlocked.includes(c.id))
  return false;

 return (
 c.name+" "+c.role
 ).toLowerCase().includes(search.toLowerCase());

 });

 list.sort((a,b)=>{

 if(sorting==="rarity")
  return rarity(b.rarity).rank-rarity(a.rarity).rank;

 if(sorting==="level")
  return window.OSW_PROGRESSION.getLevel(b.id)-
   window.OSW_PROGRESSION.getLevel(a.id);

 if(sorting==="name")
  return a.name.localeCompare(b.name,"ru");

 return window.OSW_PROGRESSION.power(b.id)-
  window.OSW_PROGRESSION.power(a.id);

 });

 const team=(data.team||[])
 .map(character)
 .filter(Boolean);

 app.innerHTML=`
 <section class="clx-screen">

 <button class="clx-action"
 onclick="navigate('home')">
 ‹ Главное меню
 </button>

 <div class="clx-header">

 <div class="clx-label">
 STREET SURVIVAL
 </div>

 <h1>КОЛЛЕКЦИЯ</h1>

 <div class="clx-muted">
 Получено ${unlocked.length}/${characters().length}
 персонажей
 </div>

 </div>

 <div class="clx-panel">

 <h3>Твоя команда</h3>

 <div class="clx-team">

 ${team.map(c=>`
 <button class="clx-team-card"
 style="--rarity:${rarity(c.rarity).color}"
 onclick="oswCollectionDetails('${c.id}')">

 ${portrait(c)}

 <div class="clx-team-name">
 ${escapeHTML(c.name)}
 </div>

 </button>`).join("")}

 </div>

 <div class="clx-power">
 Мощь команды:
 ${window.OSW_PROGRESSION.teamScore(
 team.map(c=>c.id)
 )}
 </div>

 <button class="clx-action clx-gold"
 onclick="oswCollectionAutoTeam()">
 ⚡ СОБРАТЬ ЛУЧШУЮ КОМАНДУ
 </button>

 <button class="clx-action"
 onclick="oswInventory()">
 Открыть рюкзак
 </button>

 </div>

 <div class="clx-tools">

 <input type="search"
 placeholder="Поиск персонажа"
 value="${escapeHTML(search)}"
 onchange="oswCollectionSearch(this.value)">

 <select onchange="oswCollectionSort(this.value)">

 ${[
 ["power","По боевой мощи"],
 ["rarity","По редкости"],
 ["level","По уровню"],
 ["name","По имени"]
 ].map(([id,name])=>`
 <option value="${id}"
 ${sorting===id?"selected":""}>
 ${name}
 </option>`).join("")}

 </select>

 <div class="clx-filters">

 ${[
 ["all","Все"],
 ["owned","Полученные"],
 ["locked","Не полученные"]
 ].map(([id,name])=>`
 <button class="clx-filter ${filter===id?"active":""}"
 onclick="oswCollectionFilter('${id}')">
 ${name}
 </button>`).join("")}

 </div>
 </div>

 <div class="clx-grid">
 ${list.map(card).join("")}
 </div>

 ${list.length?"":`
 <p class="clx-muted">
 Персонажи не найдены.
 </p>`}

 <div class="clx-credit">
 Obsidian Software Works · 0.9.6
 </div>

 </section>`;

}

window.oswCollection=function(){
 draw();
};

window.oswCollectionDetails=detail;

window.oswCollectionFilter=function(value){
 filter=value;
 draw();
};

window.oswCollectionSort=function(value){
 sorting=value;
 draw();
};

window.oswCollectionSearch=function(value){
 search=String(value).slice(0,50);
 draw();
};

window.oswCollectionAutoTeam=function(){

 if(battle&&!battle.over){
  alert("Сначала заверши сражение.");
  return;
 }

 const result=window.OSW_PROGRESSION.autoTeam(
  owned()
 );

 if(result.team.length!==3){
  alert("Нужно минимум три персонажа.");
  return;
 }

 const names=result.team.map(
  id=>character(id).name
 ).join(", ");

 if(!confirm(
 "Установить команду: "+names+
 "? Мощь: "+result.score
 ))return;

 data.team=[...result.team];

 save();

 draw();

};

window.oswCollectionEquip=function(id){

 if(!owned().includes(id))return;

 if(battle&&!battle.over){
  alert("Сначала заверши сражение.");
  return;
 }

 window.OSW_INVENTORY.autoEquip(id);

 detail(id);

};

window.oswCollectionStar=function(id){

 if(!owned().includes(id))return;

 if(battle&&!battle.over){
  alert("Сначала заверши сражение.");
  return;
 }

 if(!confirm("Повысить звёздность?"))
  return;

 if(!window.OSW_INVENTORY.upgradeStars(id,false)){
  alert("Недостаточно осколков или достигнут максимум.");
 }

 detail(id);

};

console.log("OSW Collection UI loaded");

})();
