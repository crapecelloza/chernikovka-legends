
/* CHERNIKOVKA: LEGENDS 0.4
   Obsidian Software Works */
(()=>{
const key='cl_profile_v1';

let p={
  avatar:'',
  banner:'./black-square.webp',
  frame:'plain',
  title:'Новичок',
  volume:25,
  animations:true
};

try{
  Object.assign(p,JSON.parse(
    localStorage.getItem(key)||'{}'
  ));
}catch(e){}

function store(){
  try{
    localStorage.setItem(key,JSON.stringify(p));
    return true;
  }catch(e){
    alert('Недостаточно места для сохранения.');
    return false;
  }
}

const escP=s=>String(s??'').replace(
  /[&<>"']/g,c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c])
);

const img=s=>escP(
  /^data:image\/(jpeg|png|webp);base64,/.test(s)||
  /^\.\/[\w-]+\.png$/.test(s)
  ?s:'./icon.png'
);

const frames=[
  ['plain','Стандартная',0],
  ['violet','Фиолетовая',5],
  ['gold','Золотая',15],
  ['neon','Неоновая',50],
  ['obsidian','Обсидиановая',100]
];

const titles=()=>[
  ['Новичок',true,'По умолчанию'],
  ['Свой на районе',data.wins>=5,'5 побед'],
  ['Уличный боец',data.wins>=15,'15 побед'],
  ['Коллекционер',
    CHARACTERS.every(c=>data.owned[c.id]),
    'Все карты'],
  ['Ветеран Черниковки',data.wins>=50,'50 побед'],
  ['Легенда района',data.wins>=100,'100 побед'],
  ['Король Черниковки',data.wins>=250,'250 побед']
];

let tab='main';

const refresh=()=>render();

window.oswProfileTab=t=>{
  tab=t;
  refresh();
};

window.oswFrame=f=>{
  if(frames.some(x=>x[0]===f&&data.wins>=x[2])){
    p.frame=f;
    store();
    refresh();
  }
};

window.oswTitle=i=>{
  const t=titles()[i];
  if(t&&t[1]){
    p.title=t[0];
    store();
    refresh();
  }
};

window.oswBanner=s=>{
  p.banner=s;
  store();
  refresh();
};

window.oswClear=k=>{
  p[k]=k==='banner'?'./black-square.webp':'';
  store();
  refresh();
};

window.oswUpload=(input,k)=>{
  const f=input.files[0];
  if(!f)return;

  const u=URL.createObjectURL(f);
  const im=new Image();

  im.onload=()=>{
    try{
      const c=document.createElement('canvas');
      const w=k==='avatar'?400:960;
      const h=k==='avatar'?400:480;

      c.width=w;
      c.height=h;

      const scale=Math.max(
        w/im.width,h/im.height
      );

      c.getContext('2d').drawImage(
        im,
        (w-im.width*scale)/2,
        (h-im.height*scale)/2,
        im.width*scale,
        im.height*scale
      );

      const old=p[k];

      p[k]=c.toDataURL('image/jpeg',.78);

      if(!store())p[k]=old;

      refresh();
    }finally{
      URL.revokeObjectURL(u);
    }
  };

  im.onerror=()=>{
    URL.revokeObjectURL(u);
    alert('Попробуй фотографию JPG или PNG.');
  };

  im.src=u;
};

window.oswMusic=()=>{
  if(typeof musicEnabled==='undefined')return;

  musicEnabled=!musicEnabled;

  localStorage.setItem(
    'cl_music',
    musicEnabled?'on':'off'
  );

  if(musicEnabled)startMusic();
  else bgMusic.pause();

  refresh();
};

window.oswVolume=v=>{
  p.volume=Number(v);

  if(typeof bgMusic!=='undefined'){
    bgMusic.volume=p.volume/100;
  }

  store();

  const el=document.getElementById('oswVol');

  if(el)el.textContent=p.volume+'%';
};

window.oswAnimations=()=>{
  p.animations=!p.animations;
  store();
  apply();
  refresh();
};

window.oswReset=()=>{
  if(!confirm(
    'Удалить игровой прогресс и оформление?'
  ))return;

  localStorage.removeItem(key);

  p={
    avatar:'',
    banner:'./black-square.webp',
    frame:'plain',
    title:'Новичок',
    volume:25,
    animations:true
  };

  data=fresh();
  battle=null;
  save();

  tab='main';

  apply();
  refresh();
};

function apply(){
  if(typeof bgMusic!=='undefined'){
    bgMusic.volume=p.volume/100;
  }

  if(typeof musicButton!=='undefined'){
    musicButton.style.display='none';
  }

  document.documentElement.classList.toggle(
    'osw-no-motion',!p.animations
  );
}

const btn=(label,action)=>`
  <button class="op-btn" onclick="${action}">
    ${label}
  </button>
`;

const hero=()=>{
  const f=frames.find(
    x=>x[0]===p.frame&&data.wins>=x[2]
  )||frames[0];

  const t=titles().find(
    x=>x[0]===p.title&&x[1]
  );

  return `
    <div class="op-hero">
      <img class="op-banner"
        src="${img(p.banner)}">

      <div class="op-ident">
        <img class="op-avatar ${f[0]}"
          src="${img(p.avatar||'./icon.png')}">

        <div>
          <h2>${escP(data.name)}</h2>

          <div class="op-title">
            ${escP(t?t[0]:'Новичок')}
          </div>

          <small>
            Уровень ${1+Math.floor(data.xp/150)}
          </small>

          <div class="op-track">
            <i style="width:${data.xp%150/150*100}%"></i>
          </div>

          <small>${data.xp%150} / 150 XP</small>
        </div>
      </div>
    </div>
  `;
};

profileView=function(){

  const wins=data.wins||0;
  const losses=data.losses||0;
  const total=wins+losses;

  let body='';

  if(tab==='main'){

    const stats=[
      ['Бои',total],
      ['Победы',wins],
      ['Винрейт',total
        ?Math.round(wins/total*100)+'%'
        :'0%'],
      ['Карты',
        (window.OSW_CHARACTERS||CHARACTERS).filter(c=>data.owned[c.id]).length+
        '/'+(window.OSW_CHARACTERS||CHARACTERS).length]
    ];

    body=`
      <div class="op-stats">
        ${stats.map(x=>`
          <div>
            <strong>${x[1]}</strong>
            <small>${x[0]}</small>
          </div>
        `).join('')}
      </div>

      ${btn('Оформление профиля ›',
        "oswProfileTab('edit')")}

      ${btn('Настройки ›',
        "oswProfileTab('settings')")}
    `;
  }

  else if(tab==='edit'){

    body=`
      ${btn('‹ Назад',"oswProfileTab('main')")}

      <div class="op-panel">

        <h3>Никнейм</h3>

        <input id="nickname" maxlength="24"
          value="${escP(data.name)}">

        ${btn('Сохранить имя','rename()')}

        <h3>Аватарка</h3>

        <label class="op-btn">
          Загрузить фото
          <input hidden type="file"
            accept="image/*"
            onchange="oswUpload(this,'avatar')">
        </label>

        ${btn('Убрать фото',"oswClear('avatar')")}

        <h3>Баннер</h3>

        <label class="op-btn">
          Загрузить баннер
          <input hidden type="file"
            accept="image/*"
            onchange="oswUpload(this,'banner')">
        </label>

        ${btn('Сбросить баннер',"oswClear('banner')")}

        <div class="op-banners">
          ${[
            'black-square',
            'pervomayskaya',
            'victory-park',
            'ordzhonikidze',
            'chernikovka-yards',
            'maksimovka'
          ].map(s=>`
            <button onclick="oswBanner('./${s}.png')">
              <img src="./${s}.png" alt="${s}">
            </button>
          `).join('')}
        </div>

        <h3>Рамки</h3>

        <div class="op-frames">
          ${frames.map(([id,n,w])=>`
            <button
              ${wins<w?'disabled':''}
              onclick="oswFrame('${id}')">

              <span class="op-frame ${id}"></span>

              <small>
                ${n}
                ${wins<w
                  ?' · '+w+' побед'
                  :p.frame===id?' ✓':''}
              </small>
            </button>
          `).join('')}
        </div>

        <h3>Титулы</h3>

        ${titles().map(([n,ok,req],i)=>`
          <button class="op-btn"
            ${ok?'':'disabled'}
            onclick="oswTitle(${i})">

            ${n}
            ${ok
              ?(p.title===n?' ✓':'')
              :' · '+req}
          </button>
        `).join('')}

      </div>
    `;
  }

  else{

    body=`
      ${btn('‹ Назад',"oswProfileTab('main')")}

      <div class="op-panel">

        <h3>Звук</h3>

        ${btn(
          'Музыка: '+(
            typeof musicEnabled!=='undefined'&&
            musicEnabled?'Вкл':'Выкл'
          ),
          'oswMusic()'
        )}

        <label>
          Громкость музыки
          <span id="oswVol">${p.volume}%</span>

          <input type="range"
            min="0" max="100"
            value="${p.volume}"
            oninput="oswVolume(this.value)">
        </label>

        ${btn(
          'Звуковые эффекты: '+
          (data.sound?'Вкл':'Выкл'),
          'toggleSound()'
        )}

        ${btn(
          'Анимации: '+
          (p.animations?'Вкл':'Выкл'),
          'oswAnimations()'
        )}

        <h3>Данные</h3>

        <p>
          Оформление и прогресс хранятся
          на этом устройстве.
        </p>

        ${btn(
          'Сбросить прогресс и оформление',
          'oswReset()'
        )}

      </div>
    `;
  }

  return `
    <section class="osw-profile">
      <h1>Профиль</h1>
      ${hero()}
      ${body}

      <small class="op-credit">
        Obsidian Software Works · 0.4 Alpha
      </small>
    </section>
  `;
};

const style=document.createElement('style');

style.textContent=`

.osw-profile{
  display:grid;
  gap:14px;
  padding-bottom:24px;
}

.op-hero,.op-panel{
  background:#17171f;
  border:1px solid #ffffff15;
  border-radius:18px;
  overflow:hidden;
}

.op-banner{
  display:block;
  width:100%;
  height:145px;
  object-fit:cover;
}

.op-ident{
  display:grid;
  grid-template-columns:92px minmax(0,1fr);
  gap:14px;
  padding:0 14px 16px;
  align-items:end;
}

.op-ident h2{
  margin:8px 0 3px;
  overflow-wrap:anywhere;
}

.op-avatar{
  width:92px;
  height:92px;
  object-fit:cover;
  border-radius:18px;
  border:3px solid #777;
  margin-top:-24px;
  position:relative;
  background:#17171f;
}

.op-title{
  color:#c084fc;
  font-size:13px;
  margin-bottom:8px;
}

.op-track{
  height:6px;
  background:#ffffff20;
  border-radius:9px;
  overflow:hidden;
  margin:6px 0;
}

.op-track i{
  display:block;
  height:100%;
  background:#a855f7;
}

.op-stats{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:6px;
}

.op-stats div{
  background:#17171f;
  border:1px solid #ffffff15;
  border-radius:12px;
  padding:12px 3px;
  text-align:center;
}

.op-stats strong,.op-stats small{
  display:block;
}

.op-stats small{
  font-size:10px;
  color:#aaa;
  margin-top:5px;
}

.op-btn{
  display:block;
  width:100%;
  box-sizing:border-box;
  padding:13px;
  margin:0 0 8px;
  background:#24212e;
  border:1px solid #ffffff18;
  border-radius:12px;
  color:#fff;
  text-align:center;
  font:inherit;
  cursor:pointer;
}

.op-btn:disabled,
.op-frames button:disabled{
  opacity:.45;
}

.op-panel{
  padding:14px;
}

.op-panel h3{
  margin:18px 0 10px;
}

.op-panel input:not([type=file]){
  width:100%;
  box-sizing:border-box;
  margin:8px 0;
}

.op-banners,.op-frames{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:8px;
}

.op-banners button,.op-frames button{
  padding:5px;
  min-width:0;
  background:#24212e;
  border:1px solid #ffffff15;
  border-radius:10px;
  color:white;
}

.op-banners img{
  width:100%;
  aspect-ratio:2/1;
  object-fit:cover;
  display:block;
  border-radius:6px;
}

.op-frame{
  display:block;
  width:40px;
  height:40px;
  margin:4px auto;
  border:3px solid #777;
  border-radius:10px;
}

.op-avatar.violet,.op-frame.violet{
  border-color:#a855f7;
  box-shadow:0 0 12px #a855f7;
}

.op-avatar.gold,.op-frame.gold{
  border-color:#eab308;
  box-shadow:0 0 12px #eab308;
}

.op-avatar.neon,.op-frame.neon{
  border-color:#22d3ee;
  box-shadow:0 0 12px #22d3ee;
}

.op-avatar.obsidian,.op-frame.obsidian{
  border-color:#f0abfc;
  box-shadow:
    0 0 0 3px #312e81,
    0 0 15px #d946ef;
}

.op-credit{
  text-align:center;
  color:#888;
  font-size:10px;
}

.osw-no-motion *{
  animation:none!important;
  transition:none!important;
}
`;

document.head.append(style);

apply();
render();

})();
