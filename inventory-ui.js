
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Inventory UI */

(()=>{
"use strict";

let tab="all";
let selected=null;

const css=document.createElement("style");

css.textContent=`
.iv-screen{
 color:#f4f1fa;
 padding:4px 4px 130px;
}
.iv-screen > .iv-action:first-child{
 margin-bottom:16px;
}
.iv-tabs{
 gap:10px;
}
.iv-hero{
 margin-top:4px;
}
.iv-hero{
 padding:24px 18px;
 border:1px solid #69429a;
 border-radius:22px;
 background:linear-gradient(135deg,#302044,#15121d);
 margin-bottom:16px;
}
.iv-hero h1{
 font-size:28px;
 margin:8px 0;
 font-weight:900;
}
.iv-label{
 color:#ba8aff;
 font-size:10px;
 letter-spacing:3px;
 font-weight:800;
}
.iv-muted{
 color:#a29aaf;
 font-size:12px;
}
.iv-resources{
 display:grid;
 grid-template-columns:repeat(2,1fr);
 gap:8px;
 margin:12px 0;
}
.iv-resource{
 background:#1b1723;
 border:1px solid #ffffff12;
 border-radius:14px;
 padding:14px;
}
.iv-resource strong{
 display:block;
 font-size:22px;
 margin-top:5px;
}
.iv-tabs{
 display:flex;
 gap:8px;
 overflow-x:auto;
 padding:8px 0 16px;
 scrollbar-width:none;
}
.iv-tab{
 flex-shrink:0;
 background:#211c2b;
 color:#aaa2b7;
 border:1px solid #ffffff15;
 border-radius:12px;
 padding:12px 15px;
 font-weight:700;
}
.iv-tab.active{
 color:white;
 background:#422763;
 border-color:#a66aff;
}
.iv-grid{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:10px;
}
.iv-item{
 position:relative;
 min-width:0;
 text-align:left;
 background:linear-gradient(145deg,#211b2c,#15131b);
 border:1px solid var(--rarity);
 border-radius:16px;
 padding:14px;
 color:white;
 overflow:hidden;
}
.iv-item-icon{
 display:flex;
 align-items:center;
 justify-content:center;
 height:75px;
 font-size:44px;
}
.iv-item-name{
 font-size:14px;
 font-weight:800;
 margin:8px 0 4px;
}
.iv-item-rarity{
 color:var(--rarity);
 font-size:11px;
}
.iv-count{
 position:absolute;
 right:8px;
 top:8px;
 background:#0009;
 border-radius:8px;
 padding:5px 8px;
 font-size:12px;
}
.iv-bar{
 height:5px;
 background:#ffffff12;
 border-radius:10px;
 overflow:hidden;
 margin-top:10px;
}
.iv-bar span{
 display:block;
 height:100%;
 background:var(--rarity);
 border-radius:10px;
}
.iv-empty{
 text-align:center;
 padding:50px 20px;
 color:#a29aaf;
}
.iv-action{
 width:100%;
 padding:15px;
 border-radius:13px;
 border:1px solid #ffffff15;
 background:#30243f;
 color:white;
 font-weight:800;
 margin-top:8px;
}
.iv-primary{
 background:linear-gradient(135deg,#a66aff,#6731b0);
}
.iv-danger{
 background:#382025;
 color:#ff858b;
}
.iv-portrait{
 width:100%;
 height:120px;
 object-fit:cover;
 object-position:center 25%;
 border-radius:10px;
}
.iv-detail{
 padding:18px;
 border:1px solid #ffffff18;
 border-radius:18px;
 background:#1b1723;
 margin-top:14px;
}
.iv-stat{
 display:flex;
 justify-content:space-between;
 padding:9px 0;
 border-bottom:1px solid #ffffff0b;
}
.iv-credit{
 text-align:center;
 color:#70697c;
 font-size:10px;
 padding:24px 0;
}
`;

document.head.appendChild(css);

const esc=value=>String(value??"")
.replace(/[&<>"']/g,c=>({
 "&":"&amp;",
 "<":"&lt;",
 ">":"&gt;",
 '"':"&quot;",
 "'":"&#39;"
})[c]);

function rarity(id){
 return window.OSW_RARITIES[id]||
 window.OSW_RARITIES.common;
}

function itemCard(id,amount,instance){

 const item=window.OSW_ITEMS[id];

 if(!item)
  return "";

 const r=rarity(item.rarity);

 const action=instance
 ?`oswInventorySelect('${instance.uid}')`
 :`oswInventoryItem('${id}')`;

 return `
 <button class="iv-item"
 style="--rarity:${r.color}"
 onclick="${action}">

 <span class="iv-count">
 ${instance?"УР. "+instance.level:"×"+amount}
 </span>

 <div class="iv-item-icon">
 ${esc(item.icon)}
 </div>

 <div class="iv-item-name">
 ${esc(item.name)}
 </div>

 <div class="iv-item-rarity">
 ${esc(r.name)}
 </div>

 ${instance?`
 <div class="iv-bar">
 <span style="width:${Math.max(0,Math.min(100,instance.durability))}%"></span>
 </div>
 <small class="iv-muted">
 Прочность ${instance.durability}%
 </small>
 `:""}

 </button>`;
}

function shardCard(id,count,stars){

 const c=window.OSW_CHARACTERS.find(
  x=>x.id===id
 );

 if(!c)
  return "";

 const r=rarity(c.rarity);

 const cost=
 window.OSW_INVENTORY.starCosts[stars+1];

 return `
 <button class="iv-item"
 style="--rarity:${r.color}"
 onclick="oswInventoryShard('${id}')">

 <img class="iv-portrait"
 src="${esc(c.image)}"
 alt="${esc(c.name)}">

 <div class="iv-item-name">
 ${esc(c.name)}
 </div>

 <div style="color:#eebd45">
 ${"★".repeat(stars)}
 ${"☆".repeat(6-stars)}
 </div>

 <div class="iv-muted">
 ${cost?count+"/"+cost+" осколков":"Максимум"}
 </div>

 <div class="iv-bar">
 <span style="width:${cost?Math.min(100,count/cost*100):100}%"></span>
 </div>

 </button>`;
}

function detail(){

 if(!selected)
  return "";

 const api=window.OSW_INVENTORY;

 const inv=api.getData();

 if(selected.type==="equipment"){

  const e=api.getEquipment(selected.id);

  if(!e)
   return "";

  const item=window.OSW_ITEMS[e.itemId];

  if(!item)
   return "";

  const owner=Object.entries(inv.equipped)
  .find(([id,slots])=>
   Object.values(slots).includes(e.uid)
  );

  const ownerName=owner
  ?window.OSW_CHARACTERS.find(
   c=>c.id===owner[0]
  )?.name
  :null;

  return `
  <div class="iv-detail">

  <h2>${esc(item.icon)} ${esc(item.name)}</h2>

  <div class="iv-stat">
  <span>Уровень</span>
  <strong>${e.level}/10</strong>
  </div>

  <div class="iv-stat">
  <span>Прочность</span>
  <strong>${e.durability}%</strong>
  </div>

  <div class="iv-stat">
  <span>Экипирован</span>
  <strong>${esc(ownerName||"Нет")}</strong>
  </div>

  <div class="iv-stat">
  <span>Цена улучшения</span>
  <strong>${api.upgradeCost(e.uid)??"MAX"}</strong>
  </div>

  <div class="iv-stat">
  <span>Цена ремонта</span>
  <strong>${api.repairCost(e.uid)}</strong>
  </div>
<div style="margin:16px 0">

 <h3>Экипировка персонажа</h3>

 <select id="iv-character"
 style="
 width:100%;
 padding:14px;
 border-radius:12px;
 background:#251d31;
 color:white;
 border:1px solid #ffffff20;
 font-size:16px;
 ">

 ${window.OSW_CHARACTERS
 .filter(c=>data.owned?.[c.id])
 .map(c=>`
 <option value="${c.id}">
 ${esc(c.name)}
 </option>
 `).join("")}

 </select>

 <button class="iv-action iv-primary"
 onclick="oswInventoryEquip('${e.uid}')">
 Экипировать
 </button>

 ${owner?`
 <button class="iv-action"
 onclick="oswInventoryUnequip('${e.uid}')">
 Снять экипировку
 </button>
 `:""}

</div>
<button class="iv-action iv-primary"
${e.level>=10?"disabled":""}
onclick="oswInventoryUpgrade('${e.uid}')">
 Улучшить · ${api.upgradeCost(e.uid)??"MAX"} 🪙
</button>

<button class="iv-action"
${e.durability>=100?"disabled":""}
onclick="oswInventoryRepair('${e.uid}')">
 Ремонт · ${api.repairCost(e.uid)} 🪙
</button>
  <button class="iv-action"
  onclick="oswInventoryLock('${e.uid}')">
  ${e.locked?"Снять блокировку":"Заблокировать предмет"}
  </button>

  ${!owner&&!e.locked?`
  <button class="iv-action iv-danger"
  onclick="oswInventoryDismantle('${e.uid}')">
  Разобрать предмет
  </button>`:""}

  </div>`;
 }

 if(selected.type==="shards"){

  const id=selected.id;

  const c=window.OSW_CHARACTERS.find(
   x=>x.id===id
  );

  if(!c)
   return "";

  const stars=api.getStars(id);

  return `
  <div class="iv-detail">

  <h2>${esc(c.name)}</h2>

  <div class="iv-stat">
  <span>Звёздность</span>
  <strong>${stars}/6</strong>
  </div>

  <div class="iv-stat">
  <span>Осколки</span>
  <strong>${inv.shards[id]||0}</strong>
  </div>

  <div class="iv-stat">
  <span>Бонус развития</span>
  <strong>+${Math.round(api.starBonus(id)*100)}%</strong>
  </div>

  <div class="iv-muted">
  Повышение звёздности станет доступно
  после подключения коллекции персонажей.
  </div>

  </div>`;
 }

 const item=window.OSW_ITEMS[selected.id];

 if(!item)
  return "";

 return `
 <div class="iv-detail">
 <h2>${esc(item.icon)} ${esc(item.name)}</h2>
 <p class="iv-muted">
 В наличии: ${inv.consumables[selected.id]||0}
 </p>
 <p>Используется в бою.</p>
 </div>`;
}

function draw(){

 const inv=window.OSW_INVENTORY.getData();

 const tabs=[
  ["all","Всё"],
  ["consumables","Расходники"],
  ["weapon","Оружие"],
  ["equipment","Экипировка"],
  ["shards","Осколки"]
 ];

 let cards="";

 if(tab==="all"||tab==="consumables"){

  for(const [id,count] of
  Object.entries(inv.consumables)){

   if(count>0)
    cards+=itemCard(id,count,null);
  }
 }

 if(["all","weapon","equipment"].includes(tab)){

  for(const e of inv.equipment){

   const item=window.OSW_ITEMS[e.itemId];

   if(!item)
    continue;

   if(tab==="weapon"&&item.slot!=="weapon")
    continue;

   if(tab==="equipment"&&item.slot==="weapon")
    continue;

   cards+=itemCard(e.itemId,1,e);
  }
 }

 if(tab==="all"||tab==="shards"){

  for(const [id,count] of
  Object.entries(inv.shards)){

   if(count>0||window.OSW_INVENTORY.getStars(id)>1)
    cards+=shardCard(
     id,count,
     window.OSW_INVENTORY.getStars(id)
    );
  }
 }

 app.innerHTML=`
 <section class="iv-screen">

 <button class="iv-action"
 onclick="navigate('home')">
 ‹ Главное меню
 </button>

 <div class="iv-hero">
 <div class="iv-label">STREET SURVIVAL</div>
 <h1>РЮКЗАК</h1>
 <div class="iv-muted">
 Всё твоё снаряжение в одном месте
 </div>
 </div>

 <div class="iv-resources">

 <div class="iv-resource">
 <small class="iv-muted">Материалы</small>
 <strong>🔧 ${inv.materials}</strong>
 </div>

 <div class="iv-resource">
 <small class="iv-muted">Универсальные осколки</small>
 <strong>💎 ${inv.universalShards}</strong>
 </div>

 </div>

 <div class="iv-tabs">
 ${tabs.map(([id,name])=>`
 <button
 class="iv-tab ${tab===id?"active":""}"
 onclick="oswInventoryTab('${id}')">
 ${name}
 </button>`).join("")}
 </div>

 ${detail()}

 ${cards?`
 <div class="iv-grid" style="margin-top:12px">
 ${cards}
 </div>`:`
 <div class="iv-empty">
 <div style="font-size:48px">🎒</div>
 <h3>Здесь пока пусто</h3>
 <p>Предметы появятся после открытия сундуков.</p>
 </div>`}

 <div class="iv-credit">
 Obsidian Software Works · 0.9.6
 </div>

 </section>`;
}

window.oswInventory=function(){
 tab="all";
 selected=null;
 draw();
};

window.oswInventoryTab=function(id){
 tab=id;
 selected=null;
 draw();
};

window.oswInventorySelect=function(id){
 selected={type:"equipment",id};
 draw();
};

window.oswInventoryItem=function(id){
 selected={type:"consumable",id};
 draw();
};

window.oswInventoryShard=function(id){
 selected={type:"shards",id};
 draw();
};

window.oswInventoryLock=function(uid){

 const e=window.OSW_INVENTORY.getEquipment(uid);

 if(!e)
  return;

 window.OSW_INVENTORY.setLocked(
  uid,!e.locked
 );

 draw();
};

window.oswInventoryDismantle=function(uid){

 if(!confirm("Разобрать этот предмет?"))
  return;

 if(window.OSW_INVENTORY.dismantle(uid))
  selected=null;

 draw();
};
window.oswInventoryUpgrade=function(uid){

 const cost=window.OSW_INVENTORY
 .upgradeCost(uid);

 if(cost===null)return;

 if(!confirm(
  "Улучшить предмет за "+cost+" монет?"
 ))return;

 if(!window.OSW_ECONOMY
 .upgradeEquipment(uid)){

  alert("Улучшение недоступно.");
 }

 draw();
};

window.oswInventoryRepair=function(uid){

 const cost=window.OSW_INVENTORY
 .repairCost(uid);

 if(!cost)return;

 if(!confirm(
  "Отремонтировать за "+cost+" монет?"
 ))return;

 if(!window.OSW_ECONOMY
 .repairEquipment(uid)){

  alert("Ремонт недоступен.");
 }

 draw();
};
   window.oswInventoryEquip=function(uid){

 if(battle&&!battle.over){
  alert("Сначала заверши бой.");
  return;
 }

 const id=document.getElementById(
  "iv-character"
 )?.value;

 if(!id||!data.owned?.[id])
  return;

 const api=window.OSW_INVENTORY;

 const e=api.getEquipment(uid);

 if(!e||e.durability<=0){
  alert("Предмет необходимо отремонтировать.");
  return;
 }

 if(!confirm("Экипировать предмет?"))
  return;

 if(!api.equip(id,uid)){
  alert("Не удалось экипировать предмет.");
 }

 draw();

};

window.oswInventoryUnequip=function(uid){

 if(battle&&!battle.over){
  alert("Сначала заверши бой.");
  return;
 }

 const api=window.OSW_INVENTORY;
 const inv=api.getData();

 for(const [id,slots] of
 Object.entries(inv.equipped)){

  for(const [slot,itemUid] of
  Object.entries(slots)){

   if(itemUid===uid){

    api.unequip(id,slot);

    draw();
    return;

   }
  }
 }

};
console.log("OSW Inventory UI loaded");

})();
