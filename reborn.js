
/* CHERNIKOVKA: LEGENDS
   0.9.5 REBORN
   Obsidian Software Works */

(()=>{
'use strict';

const icons={
 home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
 cards:'<rect x="3" y="5" width="13" height="17" rx="2"/><path d="M8 2h13v17"/>',
 chest:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 11h18M10 10v5h4v-5"/>',
 friends:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 3a4 4 0 0 1 0 8M18 14a6 6 0 0 1 4 7"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
 battle:'<path d="m3 3 6 2 12 14-2 2L5 9zM3 21l5-5M3 16l5 5M21 3l-6 2-3 4M16 12l5-9"/>',
 map:'<path d="m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17"/>'
};

function icon(name){
 return `<svg viewBox="0 0 24 24"
 fill="none" stroke="currentColor"
 stroke-width="1.7"
 stroke-linecap="round"
 stroke-linejoin="round"
 aria-hidden="true">
 ${icons[name]||icons.battle}
 </svg>`;
}

const style=document.createElement('style');

style.textContent=`
:root{
 --rb-gold:#f5ca69;
 --rb-purple:#b78aff;
}

.rb-lobby{
 display:grid;
 gap:14px;
 color:#f8f6ff;
}

.rb-lobby button{
 -webkit-tap-highlight-color:transparent;
}

.rb-player{
 display:flex;
 align-items:center;
 gap:12px;
 text-align:left;
 background:linear-gradient(120deg,#21172e,#14121c);
 border:1px solid #ffffff12;
 padding:12px;
 border-radius:18px;
}

.rb-avatar{
 width:48px;
 height:48px;
 border-radius:14px;
 border:1px solid #ad79ff;
 object-fit:cover;
}

.rb-player-info{
 flex:1;
 min-width:0;
}

.rb-player-info strong{
 display:block;
 overflow:hidden;
 text-overflow:ellipsis;
 white-space:nowrap;
 font-size:16px;
}

.rb-player-info small{
 color:#b6a8c8;
 font-size:11px;
}

.rb-xp{
 height:4px;
 margin-top:7px;
 background:#ffffff15;
 border-radius:10px;
 overflow:hidden;
}

.rb-xp i{
 display:block;
 height:100%;
 background:linear-gradient(90deg,#7640df,#d2a4ff);
}

.rb-hero{
 position:relative;
 min-height:205px;
 border-radius:22px;
 overflow:hidden;
 isolation:isolate;
 display:flex;
 align-items:flex-end;
 padding:22px 18px;
 border:1px solid #b78aff35;
 background:#21132f;
}

.rb-hero::before{
 content:'';
 position:absolute;
 inset:0;
 z-index:-2;
 background:url('./chernikovka-yards.webp')
 center/cover no-repeat;
 animation:rb-scene 18s ease-in-out infinite alternate;
}

.rb-hero::after{
 content:'';
 position:absolute;
 inset:0;
 z-index:-1;
 background:linear-gradient(0deg,#0b0913 0%,#10091c88 48%,transparent 100%);
}

@keyframes rb-scene{
 from{transform:scale(1)}
 to{transform:scale(1.07)}
}

.rb-hero small{
 font-size:10px;
 font-weight:900;
 letter-spacing:4px;
 color:#d5b5ff;
}

.rb-hero h1{
 margin:7px 0 0;
 font-size:clamp(23px,7vw,42px);
 font-weight:1000;
 font-style:italic;
 letter-spacing:-1.6px;
 line-height:1;
 text-shadow:0 3px 15px #000;
}

.rb-hero h2{
 color:#c39bff;
 font-size:17px;
 letter-spacing:9px;
 margin:7px 0 0;
}

.rb-hero p{
 font-size:12px;
 margin:8px 0 0;
 color:#ddd1ec;
}

.rb-heading{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:8px;
}

.rb-heading h3{
 font-size:17px;
 margin:0;
}

.rb-link{
 border:0;
 background:transparent;
 color:#c39bff;
 font-size:12px;
 padding:10px 0 10px 10px;
}

.rb-team{
 display:grid;
 grid-template-columns:repeat(3,minmax(0,1fr));
 gap:8px;
}

.rb-fighter{
 position:relative;
 overflow:hidden;
 padding:0;
 min-width:0;
 height:155px;
 border-radius:15px;
 background:#21182e;
 border:1px solid var(--rb-rarity);
 text-align:left;
}

.rb-fighter img{
 position:absolute;
 inset:0;
 width:100%;
 height:100%;
 object-fit:cover;
 object-position:center 25%;
}

.rb-fighter-info{
 position:absolute;
 inset:auto 0 0;
 padding:24px 8px 10px;
 background:linear-gradient(transparent,#090810 85%);
}

.rb-fighter-info strong{
 display:block;
 font-size:13px;
}

.rb-fighter-info small{
 color:#e4d7f4;
 font-size:10px;
}

.rb-mode-grid{
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:10px;
}

.rb-mode{
 display:flex;
 flex-direction:column;
 align-items:flex-start;
 justify-content:flex-end;
 position:relative;
 overflow:hidden;
 isolation:isolate;
 text-align:left;
 min-height:115px;
 padding:14px;
 border-radius:18px;
 background:#231933;
 border:1px solid #b78aff30;
}

.rb-mode::before{
 content:'';
 position:absolute;
 inset:0;
 z-index:-1;
 background:linear-gradient(0deg,#100b1bed,#1a102a55),
 var(--rb-image) center/cover;
}

.rb-mode svg{
 width:25px;
 height:25px;
 color:#d5b5ff;
 margin-bottom:8px;
}

.rb-mode strong{
 font-size:15px;
}

.rb-mode small{
 margin-top:5px;
 color:#c9bdd8;
 font-size:10px;
}

.rb-play{
 position:relative;
 width:100%;
 min-height:72px;
 border:1px solid #ffe4a0;
 border-radius:18px;
 background:linear-gradient(125deg,#ffe29b,#e8aa38);
 color:#211506;
 box-shadow:0 6px 0 #906020,0 8px 28px #e6ad3525;
 display:flex;
 align-items:center;
 justify-content:center;
 gap:14px;
}

.rb-play svg{
 width:31px;
 height:31px;
}

.rb-play strong{
 display:block;
 font-size:26px;
 font-weight:1000;
 font-style:italic;
 letter-spacing:1px;
}

.rb-play small{
 display:block;
 font-size:10px;
 color:#61400c;
}

.rb-help{
 width:100%;
 border:1px solid #ffffff12;
 background:#17131f;
 color:#c9b8e3;
 font-size:12px;
 min-height:44px;
}

.rb-stats{
 display:grid;
 grid-template-columns:repeat(3,1fr);
 background:#15121d;
 border:1px solid #ffffff10;
 border-radius:16px;
 padding:14px 5px;
 text-align:center;
}

.rb-stats b{
 display:block;
 font-size:19px;
 color:#e8d8ff;
}

.rb-stats small{
 color:#a59ab5;
 font-size:10px;
}

.rb-dialog{
 display:grid;
 gap:10px;
}

.rb-dialog h2{
 font-size:24px;
 margin-bottom:5px;
}

.rb-dialog button{
 display:flex;
 align-items:center;
 gap:14px;
 text-align:left;
 min-height:70px;
 padding:15px;
 background:#261b36;
 border:1px solid #a855f740;
}

.rb-dialog button svg{
 width:28px;
 height:28px;
 flex-shrink:0;
 color:#c39bff;
}

.rb-dialog button strong{
 display:block;
 font-size:16px;
}

.rb-dialog button small{
 display:block;
 color:#b7a9c8;
 font-size:11px;
 margin-top:5px;
}

#nav.rb-nav{
 background:#121019f5;
 border:1px solid #b78aff25;
 border-radius:20px;
 padding:6px 3px;
}

#nav.rb-nav button{
 min-width:0;
 min-height:55px;
 border-radius:13px;
 font-size:10px;
}

#nav.rb-nav svg{
 display:block;
 width:23px;
 height:23px;
 margin:0 auto 5px;
}

#nav.rb-nav button.active{
 color:#d4b5ff;
 background:#a855f720;
}

@media(max-width:350px){
 .rb-fighter{height:130px}
 .rb-mode{padding:10px}
 .rb-mode strong{font-size:13px}
}

@media(prefers-reduced-motion:reduce){
 .rb-hero::before{animation:none}
}

.osw-no-motion .rb-hero::before{
 animation:none;
}
`;

document.head.appendChild(style);

window.rbGo=function(mode){

 closeModal();

 if(battle&&!battle.over&&mode!=='battle'){
   navigate('battle');
   return;
 }

 if(mode==='online'){
   window.oswPvp();
 }else if(mode==='friends'){
   window.oswSocial();
 }else if(mode==='story'){
   window.oswStory();
 }else{
   navigate(mode);
 }
};

window.rbModes=function(){

 modal(`
 <div class="rb-dialog">
 <h2>Выбери режим</h2>

 <button onclick="rbGo('battle')">
 ${icon('battle')}
 <div>
 <strong>Быстрый бой</strong>
 <small>Сражение против компьютера</small>
 </div>
 </button>

 <button onclick="rbGo('story')">
 ${icon('map')}
 <div>
 <strong>Кампания</strong>
 <small>30 сюжетных испытаний</small>
 </div>
 </button>

 <button onclick="rbGo('online')">
 ${icon('friends')}
 <div>
 <strong>Играть с другом</strong>
 <small>Онлайн-сражение 3 на 3</small>
 </div>
 </button>

 <button onclick="closeModal()">
 Назад
 </button>
 </div>
 `);
};

window.rbHelp=function(){

 modal(`
 <div class="rb-dialog">
 <h2>Как играть?</h2>

 <p><b>1. Собери команду</b><br>
 Открой раздел «Карты» и выбери
 трёх персонажей.</p>

 <p><b>2. Начни сражение</b><br>
 Нажми «В бой» и выбери режим.</p>

 <p><b>3. Получай награды</b><br>
 Сражайся, зарабатывай ресурсы
 и открывай сундуки.</p>

 <p><b>4. Играй с друзьями</b><br>
 Войди в аккаунт через профиль.
 Добавь друга по игровому ID.
 Затем открой «Играть с другом»
 и отправь вызов.</p>

 <button onclick="closeModal()">
 Понятно
 </button>
 </div>
 `);
};

const previousHome=homeView;

homeView=function(){

 try{

 const team=data.team.map(id=>{

 const c=find(id);

 if(!c)return '';

 const rarity=RARITIES[c.rarity];
 const color=rarity?.color||'#b78aff';

 return `
 <button class="rb-fighter"
 style="--rb-rarity:${color}"
 onclick="showCharacter('${id}')">

 <img src="./${id}.webp"
 alt="${esc(c.name)}"
 decoding="async"
 onerror="this.onerror=null;this.src='./${id}.png'">

 <div class="rb-fighter-info">
 <strong>${esc(c.name)}</strong>
 <small>
 Ур. ${data.owned[id]?.level||1}
 </small>
 </div>
 </button>`;
 }).join('');

 return `
 <div class="rb-lobby">

 <button class="rb-player"
 onclick="rbGo('profile')">

 <img class="rb-avatar"
 src="./icon.png" alt="Профиль">

 <div class="rb-player-info">
 <strong>${esc(data.name)}</strong>
 <small>Уровень ${level()}</small>
 <div class="rb-xp">
 <i style="width:${data.xp%150/150*100}%"></i>
 </div>
 </div>

 <span>›</span>
 </button>

 <div class="rb-hero">
 <div>
 <small>УФА / 102</small>
 <h1>CHERNIKOVKA</h1>
 <h2>LEGENDS</h2>
 <p>Район помнит своих.</p>
 </div>
 </div>

 <div class="rb-heading">
 <h3>Твоя команда</h3>
 <button class="rb-link"
 onclick="rbGo('collection')">
 Изменить ›
 </button>
 </div>

 <div class="rb-team">
 ${team}
 </div>

 <button class="rb-play"
 onclick="rbModes()">
 ${icon('battle')}
 <div>
 <strong>В БОЙ</strong>
 <small>Выбрать режим игры</small>
 </div>
 </button>

 <div class="rb-mode-grid">

 <button class="rb-mode"
 style="--rb-image:url('./pervomayskaya.webp')"
 onclick="rbGo('story')">
 ${icon('map')}
 <strong>Кампания</strong>
 <small>Продолжить историю</small>
 </button>

 <button class="rb-mode"
 style="--rb-image:url('./black-square.webp')"
 onclick="rbGo('online')">
 ${icon('friends')}
 <strong>Играть с другом</strong>
 <small>Онлайн · 3 на 3</small>
 </button>

 </div>

 <div class="rb-stats">
 <div>
 <b>${data.wins}</b>
 <small>Победы</small>
 </div>
 <div>
 <b>${Object.keys(data.owned).length}/${CHARACTERS.length}</b>
 <small>Карты</small>
 </div>
 <div>
 <b>${data.opened}</b>
 <small>Сундуки</small>
 </div>
 </div>

 <button class="rb-help"
 onclick="rbHelp()">
 Как играть? · Помощь новичку
 </button>

 </div>
 `;

 }catch(e){
 console.error('REBORN:',e);
 return previousHome();
 }
};

const previousRender=render;

render=function(...args){

 const result=previousRender.apply(this,args);

 const nav=document.getElementById('nav');

 if(nav){

 nav.classList.add('rb-nav');

 const tabs=[
 ['home','home','Главная'],
 ['collection','cards','Карты'],
 ['chests','chest','Сундуки'],
 ['friends','friends','Друзья'],
 ['profile','user','Профиль']
 ];

 nav.innerHTML=tabs.map(([id,img,label])=>`
 <button
 class="${(app.querySelector('.social-page')?'friends':page)===id?'active':''}"
 onclick="rbGo('${id}')">
 ${icon(img)}
 ${label}
 </button>
 `).join('');

 }

 const footer=app.querySelector('footer');

 if(footer){
 footer.innerHTML=
 'CHERNIKOVKA: LEGENDS · 0.9.5<br><br>'+
 'Obsidian Software Works © 2026';
 }

 return result;
};

if(page==='home')render();
document.addEventListener('click', event => {
 const button = event.target.closest('#nav button');
 if (!button) return;

 const index = Array.from(
  button.parentElement.children
 ).indexOf(button);

 requestAnimationFrame(() => {
  const buttons = document.querySelectorAll('#nav button');

  buttons.forEach((btn, i) => {
   btn.classList.toggle('active', i === index);
  });
 });
});
console.log('OSW REBORN 0.9.5 loaded');

})();
