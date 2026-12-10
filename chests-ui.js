
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Chest Interface */

(()=>{
"use strict";

const api=()=>window.OSW_CHEST_SYSTEM;

let selected="standard";
let quantity=1;
let opening=false;

const css=document.createElement("style");

css.textContent=`
.cx-screen{
 color:#f8f4ff;
 padding:4px;
}

.cx-header{
 padding:24px 18px;
 border:1px solid #7952a5;
 border-radius:22px;
 background:linear-gradient(135deg,#302044,#15121d);
 margin-bottom:14px;
}

.cx-header h1{
 font-size:29px;
 margin:8px 0;
 font-weight:900;
}

.cx-label{
 color:#b78aff;
 font-size:10px;
 letter-spacing:3px;
 font-weight:900;
}

.cx-muted{
 color:#ada3bd;
 font-size:12px;
 line-height:1.6;
}

.cx-wallet{
 display:flex;
 gap:10px;
 margin:12px 0;
}

.cx-balance{
 flex:1;
 padding:14px;
 background:#211a2d;
 border:1px solid #ffffff15;
 border-radius:13px;
 font-size:17px;
 font-weight:800;
}

.cx-grid{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:12px;
}

.cx-card{
 position:relative;
 min-width:0;
 padding:0;
 overflow:hidden;
 text-align:left;
 border:1px solid var(--chest);
 border-radius:18px;
 background:#1b1624;
 color:white;
}

.cx-card img{
 display:block;
 width:100%;
 aspect-ratio:1;
 object-fit:cover;
}

.cx-card-info{
 padding:13px 10px;
}

.cx-card-name{
 font-size:16px;
 font-weight:900;
}

.cx-price{
 margin-top:7px;
 font-size:13px;
 color:var(--chest);
 font-weight:800;
}

.cx-preview{
 width:100%;
 aspect-ratio:1;
 object-fit:cover;
 border-radius:22px;
 border:1px solid var(--chest);
}

.cx-panel{
 background:#1c1725;
 border:1px solid #ffffff15;
 border-radius:17px;
 padding:16px;
 margin:12px 0;
}

.cx-action{
 width:100%;
 min-height:46px;
 padding:14px;
 margin:5px 0;
 border:1px solid #ffffff18;
 border-radius:13px;
 background:#30243f;
 color:white;
 font-weight:800;
}

.cx-gold{
 background:linear-gradient(135deg,#ffe49d,#dca332);
 color:#211506;
 border-color:#ffe6a5;
}

.cx-action:disabled{
 opacity:.45;
}

.cx-quantities{
 display:flex;
 gap:8px;
 margin:12px 0;
}

.cx-quantity{
 flex:1;
 min-height:44px;
 background:#211a2b;
 color:white;
 border:1px solid #ffffff15;
 border-radius:12px;
 font-weight:800;
}

.cx-quantity.active{
 background:#503275;
 border-color:#b78aff;
}

.cx-odds{
 display:flex;
 justify-content:space-between;
 padding:10px 0;
 border-bottom:1px solid #ffffff0c;
 font-size:13px;
}

.cx-rewards{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:10px;
}

.cx-reward{
 overflow:hidden;
 padding:12px;
 border:1px solid var(--rarity);
 border-radius:15px;
 background:#241b30;
 text-align:center;
 animation:cx-reveal .3s ease both;
}

.cx-reward img{
 width:100%;
 aspect-ratio:3/4;
 object-fit:cover;
 border-radius:10px;
}

.cx-reward-icon{
 font-size:40px;
 padding:16px 0;
}

.cx-reward strong{
 display:block;
 margin:7px 0;
}

.cx-opening{
 text-align:center;
 padding:25px 0;
}

.cx-opening img{
 width:85%;
 max-width:320px;
 border-radius:20px;
 animation:cx-open .8s ease both;
}

.cx-credit{
 text-align:center;
 color:#756d81;
 font-size:10px;
 padding:24px 0;
}

@keyframes cx-reveal{
 from{
  opacity:0;
  transform:translateY(12px);
 }
 to{
  opacity:1;
  transform:translateY(0);
 }
}

@keyframes cx-open{
 0%{transform:scale(.92)}
 50%{transform:scale(1.03)}
 100%{transform:scale(1)}
}

@media(prefers-reduced-motion:reduce){
 .cx-opening img,.cx-reward{
  animation:none;
 }
}

.osw-no-motion .cx-opening img,
.osw-no-motion .cx-reward{
 animation:none;
}
`;

document.head.appendChild(css);

const esc=v=>String(v??"")
.replace(/[&<>"']/g,c=>({
 "&":"&amp;",
 "<":"&lt;",
 ">":"&gt;",
 '"':"&quot;",
 "'":"&#39;"
})[c]);

const descriptions={

 standard:"Расходники и шанс получения персонажа.",

 premium:"Гарантированный персонаж и дополнительные награды.",

 arsenal:"Оружие, экипировка и материалы.",

 medical:"Лечебные и персональные расходники.",

 obsidian:"Персонажи мифической редкости и выше.",

 district:"Ежедневные бесплатные награды."

};

function chestImage(chest,cls=""){

 return `
 <img class="${cls}"
 src="${esc(chest.image)}"
 alt="${esc(chest.name)}"
 decoding="async"
 onerror="this.onerror=null;this.src=this.src.replace('.webp','.png')">
 `;

}

function price(chest,count=1){

 if(chest.daily)
  return "Бесплатно";

 return chest.price*count+
 (chest.currency==="gems"
 ?" 💎":" 🪙");

}

function wallet(){

 return `
 <div class="cx-wallet">

 <div class="cx-balance"
 style="color:#eebd45">
 🪙 ${Number(data.coins)||0}
 </div>

 <div class="cx-balance"
 style="color:#b78aff">
 💎 ${Number(data.gems)||0}
 </div>

 </div>`;

}

function card(id,chest){

 return `
 <button class="cx-card"
 style="--chest:${chest.color}"
 onclick="oswChestDetails('${id}')">

 ${chestImage(chest)}

 <div class="cx-card-info">

 <div class="cx-card-name">
 ${esc(chest.name)}
 </div>

 <div class="cx-muted">
 ${esc(descriptions[id])}
 </div>

 <div class="cx-price">
 ${price(chest)}
 </div>

 </div>
 </button>`;

}

function draw(){

 if(opening)return;

 app.innerHTML=`
 <section class="cx-screen">

 <button class="cx-action"
 onclick="navigate('home')">
 ‹ Главное меню
 </button>

 <div class="cx-header">

 <div class="cx-label">
 STREET SURVIVAL
 </div>

 <h1>СУНДУКИ</h1>

 <div class="cx-muted">
 Собирай персонажей, оружие
 и экипировку.
 </div>

 </div>

 ${wallet()}

 <div class="cx-grid">

 ${Object.entries(api().chests)
 .map(([id,chest])=>card(id,chest))
 .join("")}

 </div>

 <button class="cx-action"
 onclick="oswInventory()">
 Открыть рюкзак
 </button>

 <div class="cx-credit">
 Obsidian Software Works · 0.9.6
 </div>

 </section>`;

}

function contents(chest){

 const lines=[];

 if(chest.consumables)
  lines.push(
   "Расходники: "+
   chest.consumables.join("–")
  );

 if(chest.characterChance)
  lines.push(
   "Шанс персонажа: "+
   chest.characterChance+"%"
  );

 if(chest.equipmentChance)
  lines.push(
   "Шанс экипировки: "+
   chest.equipmentChance+"%"
  );

 if(chest.equipment)
  lines.push(
   "Экипировка: "+
   chest.equipment.join("–")
  );

 if(chest.materials)
  lines.push(
   "Материалы: "+
   chest.materials.join("–")
  );

 if(chest.universalShards)
  lines.push(
   "Универсальные осколки: "+
   chest.universalShards.join("–")
  );

 if(chest.coins)
  lines.push(
   "Монеты: "+
   chest.coins.join("–")
  );

 return lines.map(line=>
  `<div class="cx-odds">
   ${esc(line)}
   </div>`
 ).join("");

}

function details(id){

 if(opening)return;

 const chest=api().chests[id];

 if(!chest)return;

 selected=id;

 if(chest.daily)
  quantity=1;

 const odds=chest.characterChance
 ?api().characterOdds(id)
 :[];

 const ready=
 typeof window.OSW_PURCHASE_CHESTS
 ==="function";

 app.innerHTML=`
 <section class="cx-screen"
 style="--chest:${chest.color}">

 <button class="cx-action"
 onclick="oswChests()">
 ‹ Все сундуки
 </button>

 ${wallet()}

 ${chestImage(chest,"cx-preview")}

 <div class="cx-panel">

 <h1 style="color:${chest.color}">
 ${esc(chest.name)}
 </h1>

 <p class="cx-muted">
 ${esc(descriptions[id])}
 </p>

 ${!chest.daily?`
 <div class="cx-quantities">

 ${[1,5,10].map(n=>`
 <button
 class="cx-quantity
 ${quantity===n?"active":""}"
 onclick="oswChestQuantity(${n})">
 ×${n}
 </button>`).join("")}

 </div>`:""}

 <button class="cx-action cx-gold"
 ${ready?"":"disabled"}
 onclick="oswChestOpen()">

 ${chest.daily?
 "ПОЛУЧИТЬ":
 "ОТКРЫТЬ ×"+quantity}

 · ${price(chest,quantity)}

 </button>

 ${ready?"":`
 <p class="cx-muted">
 Покупка станет доступна
 после подключения экономики.
 </p>`}

 </div>

 <div class="cx-panel">

 <h3>Возможные награды</h3>

 ${contents(chest)}

 </div>

 ${odds.length?`
 <div class="cx-panel">

 <h3>Редкость персонажа</h3>

 <p class="cx-muted">
 Шансы при условии выпадения карточки.
 Защита от дубликатов может
 изменить распределение.
 </p>

 ${odds.map(entry=>{

 const r=
 window.OSW_RARITIES[entry.rarity];

 return `
 <div class="cx-odds">

 <span style="color:${r.color}">
 ${esc(r.name)}
 </span>

 <strong>
 ${entry.chance.toFixed(2)}%
 </strong>

 </div>`;

 }).join("")}

 </div>`:""}

 <div class="cx-panel">

 <h3>Повторные карточки</h3>

 <p class="cx-muted">
 Дубликаты превращаются в осколки
 для повышения звёздности.
 </p>

 </div>

 </section>`;

 window.scrollTo(0,0);

}

function rewardCard(reward){

 const r=
 window.OSW_RARITIES[reward.rarity]||
 window.OSW_RARITIES.common;

 const icons={
  coins:"🪙",
  materials:"🔧",
  universalShards:"💎",
  shards:"💎"
 };

 const labels={
  character:"Новый персонаж",
  shards:"Осколки персонажа",
  consumable:"Расходник",
  equipment:"Экипировка",
  materials:"Материалы",
  universalShards:"Универсальные осколки",
  coins:"Валюта"
 };

 return `
 <div class="cx-reward"
 style="--rarity:${r.color}">

 ${reward.image?`
 <img src="${esc(reward.image)}"
 alt="${esc(reward.name)}">`:`
 <div class="cx-reward-icon">
 ${esc(reward.icon||
 icons[reward.type]||"🎁")}
 </div>`}

 <strong>${esc(reward.name)}</strong>

 <div class="cx-muted">
 ${esc(labels[reward.type]||"Награда")}
 </div>

 <div style="color:${r.color}">
 ×${reward.amount||1}
 </div>

 </div>`;

}

function showRewards(rewards){

 opening=false;

 app.innerHTML=`
 <section class="cx-screen">

 <div class="cx-header"
 style="text-align:center">

 <div class="cx-label">
 НАГРАДЫ ПОЛУЧЕНЫ
 </div>

 <h1>ТВОЯ ДОБЫЧА</h1>

 <p class="cx-muted">
 Награды добавлены в коллекцию
 и рюкзак.
 </p>

 </div>

 <div class="cx-rewards">

 ${rewards.map(rewardCard).join("")}

 </div>

 <button class="cx-action cx-gold"
 onclick="oswChests()">
 ПРОДОЛЖИТЬ
 </button>

 <button class="cx-action"
 onclick="oswInventory()">
 Открыть рюкзак
 </button>

 </section>`;

 window.scrollTo(0,0);

}

window.oswChests=draw;

window.oswChestDetails=function(id){
 quantity=1;
 details(id);
};

window.oswChestQuantity=function(n){

 if(![1,5,10].includes(n))
  return;

 quantity=n;
 details(selected);

};

window.oswChestOpen=async function(){

 if(opening)return;

 if(typeof window.OSW_PURCHASE_CHESTS
 !=="function")
  return;

 opening=true;

 const chest=api().chests[selected];

 try{

 const rewards=await
 window.OSW_PURCHASE_CHESTS(
  selected,quantity
 );

 if(!Array.isArray(rewards)||
 !rewards.length){

  opening=false;
  details(selected);
  return;

 }

 app.innerHTML=`
 <div class="cx-opening">

 ${chestImage(chest)}

 <h2>Открытие сундука</h2>

 <button class="cx-action"
 id="cx-skip">
 Пропустить
 </button>

 </div>`;

 let finished=false;

 function finish(){

  if(finished)return;

  finished=true;
  showRewards(rewards);

 }

 document.getElementById("cx-skip")
 ?.addEventListener("click",finish);

 setTimeout(finish,850);

 }catch(e){

  opening=false;

  console.error(e);

  alert("Не удалось завершить открытие.");

  details(selected);

 }

};

console.log("OSW Chest UI loaded");

})();
