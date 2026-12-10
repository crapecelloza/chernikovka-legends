
/* CHERNIKOVKA: LEGENDS
   STREET SURVIVAL 0.9.6
   Obsidian Software Works
   Integration Core */

(()=>{
"use strict";

const VERSION="0.9.6";

const modules=[
 ["Персонажи","OSW_CHARACTERS"],
 ["Редкости","OSW_RARITIES"],
 ["Способности","OSW_ABILITIES"],
 ["Предметы","OSW_ITEMS"],
 ["Инвентарь","OSW_INVENTORY"],
 ["Сундуки","OSW_CHEST_SYSTEM"],
 ["Прокачка","OSW_PROGRESSION"],
 ["Интерфейс инвентаря","oswInventory"],
 ["Интерфейс коллекции","oswCollection"],
 ["Интерфейс сундуков","oswChests"],
 ["Экономика","OSW_ECONOMY"]
];

function diagnostics(){

 return modules.map(([name,key])=>({

  name,
  key,
  loaded:typeof window[key]!=="undefined"

 }));

}

function ready(){

 return diagnostics().every(
  module=>module.loaded
 );

}

const css=document.createElement("style");

css.textContent=`
.ss-screen{
 padding:16px;
 color:#f5efff;
}

.ss-header{
 padding:24px 18px;
 border:1px solid #a66aff;
 border-radius:20px;
 background:linear-gradient(
  135deg,#36204e,#15111e
 );
 margin-bottom:16px;
}

.ss-header h1{
 font-size:26px;
 margin:10px 0;
 font-weight:900;
}

.ss-label{
 color:#b78aff;
 font-size:11px;
 font-weight:800;
 letter-spacing:3px;
}

.ss-muted{
 color:#a59ab5;
 font-size:12px;
}

.ss-panel{
 background:#1b1723;
 border:1px solid #ffffff15;
 border-radius:16px;
 padding:16px;
 margin:12px 0;
}

.ss-module{
 display:flex;
 justify-content:space-between;
 align-items:center;
 padding:10px 0;
 border-bottom:1px solid #ffffff10;
 font-size:13px;
}

.ss-button{
 width:100%;
 padding:16px;
 margin:6px 0;
 border-radius:14px;
 border:1px solid #ffffff18;
 background:#30243f;
 color:white;
 font-size:14px;
 font-weight:800;
}

.ss-button:disabled{
 opacity:.4;
}

.ss-launch{
 position:fixed;
 bottom:110px;
 right:12px;
 z-index:9990;
 border:1px solid #b78aff;
 border-radius:12px;
 padding:12px;
 background:#21152f;
 color:#d5b5ff;
 font-size:11px;
 font-weight:900;
}

.ss-credit{
 text-align:center;
 color:#756d81;
 font-size:10px;
 padding:20px;
}
`;

document.head.appendChild(css);

function open(){

 if(typeof battle!=="undefined"&&
 battle&&!battle.over){

  alert("Сначала заверши бой.");
  return;

 }

 const status=diagnostics();

 const loaded=status.filter(
  m=>m.loaded
 ).length;

 app.innerHTML=`
 <section class="ss-screen">

 <button class="ss-button"
 onclick="navigate('home')">
 ‹ Главное меню
 </button>

 <div class="ss-header">

 <div class="ss-label">
 DEVELOPMENT BUILD
 </div>

 <h1>STREET SURVIVAL</h1>

 <p>Версия ${VERSION} · TEST</p>

 <div class="ss-muted">
 Проверка новых игровых модулей
 </div>

 </div>

 <div class="ss-panel">

 <h3>Диагностика ${loaded}/${status.length}</h3>

 ${status.map(m=>`
 <div class="ss-module">

 <span>${m.name}</span>

 <strong style="color:${
 m.loaded?"#52bd91":"#ed5267"
 }">

 ${m.loaded?"OK":"ERROR"}

 </strong>

 </div>`).join("")}

 </div>

 <div class="ss-panel">

 <h3>Тестовые разделы</h3>

 <button class="ss-button"
 ${ready()?"":"disabled"}
 onclick="oswInventory()">
 🎒 ИНВЕНТАРЬ
 </button>

 <button class="ss-button"
  ${ready()?"":"disabled"}
   onclick="oswCollection()">
    🃏 КОЛЛЕКЦИЯ
 </button>

 <button class="ss-button"

 ${ready()?"":"disabled"}

 onclick="oswChests()">

 📦 СУНДУКИ

</button>

 <p class="ss-muted">
 Коллекция и покупки временно
 заблокированы до проверки
 совместимости сохранений.
 </p>

 </div>

 <div class="ss-credit">
 Obsidian Software Works
 </div>

 </section>`;

 window.scrollTo(0,0);

}

window.OSW_SURVIVAL={

 version:VERSION,
 diagnostics,
 ready,
 open

};

function install(){

 if(document.getElementById("ss-launch"))
  return;

 const button=document.createElement("button");

 button.id="ss-launch";
 button.className="ss-launch";
 button.textContent="0.9.6 TEST";

 button.addEventListener("click",open);

 document.body.appendChild(button);

}

install();

console.log(
 "OSW STREET SURVIVAL",
 VERSION,
 diagnostics()
);

})();
