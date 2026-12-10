
/* CHERNIKOVKA: LEGENDS 0.7
   Район помнит своих
   Obsidian Software Works */

(()=>{
  const key='cl_story_v1';

  let progress={
    completed:[],
    unlocked:1
  };

  try{
    Object.assign(progress,JSON.parse(
      localStorage.getItem(key)||'{}'
    ));
  }catch(e){}

  const chapters=[
    {
      name:'Начало легенды',
      arena:'Дворы Черниковки',
      image:'chernikovka-yards.webp',
      boss:'mustafa',
      coins:500,
      gems:3,
      intro:'Районный турнир возвращается. Семь бойцов начинают путь к Обсидиановой короне.',
      dialogue:'Мустафа: Думаешь, всё будет так просто?'
    },
    {
      name:'Свои правила',
      arena:'Чёрный квадрат',
      image:'black-square.webp',
      boss:'ilnar',
      coins:750,
      gems:5,
      intro:'На Чёрном квадрате действуют свои правила. Здесь невозможно предугадать следующий ход.',
      dialogue:'Ильнар: Ща нормально всё будет.'
    },
    {
      name:'Неудержимый',
      arena:'Первомайская',
      image:'pervomayskaya.webp',
      boss:'akim',
      coins:1000,
      gems:7,
      intro:'Аким бросает вызов участникам турнира. Отступать уже поздно.',
      dialogue:'Аким: Покажи, на что способен!'
    },
    {
      name:'Испытание тени',
      arena:'Парк Победы',
      image:'victory-park.webp',
      boss:'danil',
      coins:1500,
      gems:10,
      intro:'Одной силы недостаточно. Теперь всё решают скорость и тактика.',
      dialogue:'Данил: Сначала поймай меня.'
    },
    {
      name:'Последний рубеж',
      arena:'ДК Орджоникидзе',
      image:'ordzhonikidze.webp',
      boss:'danis',
      coins:2000,
      gems:15,
      intro:'Дамир и Данис объединяются перед решающим испытанием.',
      dialogue:'Данис: Я ещё не закончил.'
    },
    {
      name:'Крепость Максимовки',
      arena:'Новая Максимовка',
      image:'maksimovka.webp',
      boss:'insaf',
      coins:3000,
      gems:25,
      intro:'Обсидиановая корона совсем близко. Осталось пройти последнее испытание.',
      dialogue:'Инсаф: Максимовка своих не бросает.'
    }
  ];

  let storyMode=false;
  let activeStage=0;
  let storyScreen=false;

  function saveStory(){
    localStorage.setItem(
      key,JSON.stringify(progress)
    );
  }

  function chapterOf(n){
    return chapters[Math.floor((n-1)/5)];
  }

  function stageName(n){
    const names=[
      'Первый вызов',
      'Проверка силы',
      'Без отступления',
      'Решающий шаг',
      'Битва с боссом'
    ];

    return names[(n-1)%5];
  }

  function storyHTML(){
    return `
      <section class="story-page">

        <button class="st-back"
          onclick="oswStoryExit()">
          ‹ Главное меню
        </button>

        <div class="st-cover">
          <small>СЮЖЕТНАЯ КАМПАНИЯ</small>
          <h1>РАЙОН ПОМНИТ СВОИХ</h1>
          <p>Путь к Обсидиановой короне</p>

          <div class="st-progress">
            <i style="width:${
              progress.completed.length/30*100
            }%"></i>
          </div>

          <b>${progress.completed.length}/30</b>
        </div>

        ${chapters.map((c,i)=>{
          const start=i*5+1;
          const unlocked=
            progress.unlocked>=start;

          return `
            <article class="st-chapter
              ${unlocked?'':'locked'}">

              <div class="st-image">
                <img src="./${c.image}" alt="">
                <div>
                  <small>ГЛАВА ${i+1}</small>
                  <h2>${c.name}</h2>
                  <span>${c.arena}</span>
                </div>
              </div>

              <p>${c.intro}</p>

              <div class="st-levels">
                ${Array.from({length:5},(_,j)=>{
                  const n=start+j;
                  const done=
                    progress.completed.includes(n);
                  const locked=
                    n>progress.unlocked;

                  return `
                    <button
                      class="
                        ${done?'done':''}
                        ${j===4?'boss':''}
                      "
                      ${locked?'disabled':''}
                      onclick="oswStage(${n})">

                      <strong>
                        ${locked?'🔒':done?'✓':n}
                      </strong>

                      <small>
                        ${j===4?'БОСС':'БОЙ'}
                      </small>

                    </button>
                  `;
                }).join('')}
              </div>

              <div class="st-reward">
                Награда главы:
                ${c.coins} ◈ · ${c.gems} ◆
              </div>

            </article>
          `;
        }).join('')}

        <div class="st-final">
          <div class="st-crown">♛</div>
          <h2>Обсидиановая корона</h2>
          <p>Властелин Черниковки</p>

          <small>
            ${progress.completed.length===30
              ?'Кампания пройдена'
              :'Пройди все 30 испытаний'}
          </small>
        </div>

        <small class="st-credit">
          Obsidian Software Works · 0.7 Alpha
        </small>

      </section>
    `;
  }

  window.oswStory=()=>{
    if(battle&&!battle.over)return;

    storyScreen=true;
    storyMode=false;

    render();

    window.scrollTo(0,0);
  };

  window.oswStoryExit=()=>{
    storyScreen=false;
    storyMode=false;

    navigate('home');
  };

  window.oswStage=n=>{

    if(n<1||n>30||
       n>progress.unlocked)return;

    const c=chapterOf(n);
    const boss=n%5===0;

    app.innerHTML=`
      <section class="story-page">

        <button class="st-back"
          onclick="oswStory()">
          ‹ Кампания
        </button>

        <div class="st-chapter">

          <div class="st-image">
            <img src="./${c.image}" alt="">
            <div>
              <small>УРОВЕНЬ ${n}</small>
              <h2>${stageName(n)}</h2>
            </div>
          </div>

          <div class="st-dialogue">

            <h2>${c.name}</h2>
            <p>${c.intro}</p>

            <blockquote>
              ${boss
                ?c.dialogue
                :'Следующее испытание начинается. Собери команду и докажи своё превосходство.'}
            </blockquote>

            <p>
              ${boss
                ?'Особое испытание: босс главы'
                :'Обычное сюжетное сражение'}
            </p>

            <button class="st-start"
              onclick="oswStoryBattle(${n})">
              Начать сражение
            </button>

          </div>
        </div>
      </section>
    `;

    window.scrollTo(0,0);
  };

  const baseStart=startBattle;

  window.oswStoryBattle=n=>{

    if(n<1||n>30||
       n>progress.unlocked)return;

    if(data.team.length!==3){
      alert('Собери команду из трёх бойцов.');
      return;
    }

    if(battle&&!battle.over)return;

    storyScreen=false;
    storyMode=true;
    activeStage=n;

    baseStart();

    if(!battle||battle.over){
      storyMode=false;
      return;
    }

    const c=chapterOf(n);

    const arena=ARENAS.find(a=>
      a.name===c.arena||
      (
        c.arena==='Новая Максимовка'&&
        a.name==='Максимовка'
      )
    );

    if(arena){
      battle.arena=arena;
    }

    const bossStage=n%5===0;

    const boss=CHARACTERS.find(
      x=>x.id===c.boss
    );

    const pool=CHARACTERS.filter(
      x=>x.id!==c.boss
    );

    const shuffled=[...pool];

    for(let i=shuffled.length-1;i>0;i--){
      const j=Math.floor(
        Math.random()*(i+1)
      );

      [shuffled[i],shuffled[j]]=
        [shuffled[j],shuffled[i]];
    }

    let selected=shuffled.slice(0,3);

    if(bossStage&&boss){
      selected=[
        boss,
        ...shuffled.slice(0,2)
      ];

      if(n===25){
        const damir=CHARACTERS.find(
          x=>x.id==='damir'
        );

        if(damir){
          selected=[
            boss,
            damir,
            ...shuffled.filter(
              x=>x.id!=='damir'
            ).slice(0,1)
          ];
        }
      }
    }

    const enemyLevel=Math.min(
      20,1+Math.floor((n-1)/3)
    );

    battle.enemy=selected.map((x,i)=>{

      const f=fighter(x,enemyLevel);

      const scale=
        bossStage&&i===0?1.25:1;

      f.hp=Math.round(f.hp*scale);
      f.maxHP=f.hp;

      f.atk=Math.round(f.atk*scale);
      f.def=Math.round(f.def*scale);

      return f;
    });

    battle.ei=0;

    render();
  };

  startBattle=function(...args){

    storyMode=false;
    storyScreen=false;
    activeStage=0;

    return baseStart(...args);
  };

  const baseFinish=finish;

  finish=function(win,...args){

    const campaign=
      storyMode&&battle&&!battle.over;

    const stage=activeStage;

    const result=baseFinish(win,...args);

    if(!campaign)return result;

    let bonusCoins=0;
    let bonusGems=0;

    const first=
      !progress.completed.includes(stage);

    if(win&&first){

      progress.completed.push(stage);

      progress.unlocked=Math.min(
        30,
        Math.max(progress.unlocked,stage+1)
      );

      if(stage%5===0){

        const c=chapterOf(stage);

        bonusCoins=c.coins;
        bonusGems=c.gems;

      }else{

        bonusCoins=50+stage*5;
        bonusGems=0;
      }

      data.coins+=bonusCoins;
      data.gems+=bonusGems;

      saveStory();
      save();
    }

    storyMode=false;

    const resultBox=document.querySelector(
      '.osw-result'
    );

    if(resultBox){

      const extra=document.createElement('div');

      extra.className='st-result';

      extra.innerHTML=`
        <small>СЮЖЕТНАЯ КАМПАНИЯ</small>

        <h3>Уровень ${stage}/30</h3>

        <p>
          ${win
            ?first
              ?'Испытание пройдено!'
              :'Повторное прохождение'
            :'Попробуй ещё раз'}
        </p>

        ${win&&first?`
          <p class="st-bonus">
            Бонус кампании:
            +${bonusCoins} ◈
            · +${bonusGems} ◆
          </p>
        `:''}

        ${win&&stage===30?`
          <h2>♛ Кампания завершена!</h2>
        `:''}

        <button class="st-start"
          onclick="oswStoryReturn()">
          Вернуться к кампании
        </button>
      `;

      const primary=resultBox.querySelector(
        '.or-primary'
      );

      if(primary){
        primary.textContent=win&&stage<30
          ?'Следующий уровень'
          :win?'Карта кампании':'Повторить бой';

        primary.onclick=()=>{
          closeModal();

          if(win&&stage===30){
            oswStory();
          }else{
            storyScreen=true;
            oswStage(win?stage+1:stage);
          }
        };

        resultBox.insertBefore(extra,primary);

      }else{
        resultBox.appendChild(extra);
      }
    }

    return result;
  };

  window.oswStoryReturn=()=>{
    closeModal();
    oswStory();
  };

  const baseNavigate=navigate;

  navigate=function(...args){

    storyScreen=false;

    return baseNavigate(...args);
  };

  const baseHome=homeView;

  homeView=function(...args){

    return `
      <button class="st-home"
        onclick="oswStory()">

        <small>СЮЖЕТНЫЙ РЕЖИМ</small>

        <strong>Район помнит своих</strong>

        <span>
          Кампания ·
          ${progress.completed.length}/30
        </span>

      </button>

      ${baseHome(...args)}
    `;
  };

  const baseRender=render;

  render=function(...args){

    const result=baseRender(...args);

    if(storyScreen){
      app.innerHTML=storyHTML();
    }

    return result;
  };

  const style=document.createElement('style');

  style.textContent=`

    .story-page{
      display:grid;
      gap:16px;
      padding-bottom:24px;
    }

    .st-cover{
      padding:24px 18px;
      border-radius:18px;
      border:1px solid #a855f788;
      background:
        linear-gradient(
          #09090d55,#09090dee
        ),
        url('./black-square.webp')
        center/cover;
    }

    .st-cover small,.st-home small{
      color:#d8b4fe;
      font-size:10px;
      letter-spacing:2px;
    }

    .st-cover h1{
      font-size:28px;
      line-height:1.15;
      margin:12px 0;
    }

    .st-cover p{
      font-size:13px;
      color:#ccc;
    }

    .st-progress{
      height:7px;
      border-radius:10px;
      background:#ffffff22;
      overflow:hidden;
      margin:18px 0 8px;
    }

    .st-progress i{
      display:block;
      height:100%;
      background:#a855f7;
    }

    .st-chapter{
      border:1px solid #ffffff15;
      border-radius:16px;
      overflow:hidden;
      background:#17171f;
    }

    .st-chapter.locked{
      opacity:.65;
    }

    .st-image{
      position:relative;
      height:170px;
    }

    .st-image img{
      width:100%;
      height:100%;
      object-fit:cover;
    }

    .st-image>div{
      position:absolute;
      inset:0;
      display:flex;
      flex-direction:column;
      justify-content:flex-end;
      padding:14px;
      background:linear-gradient(
        transparent,#09090de8
      );
    }

    .st-image small{
      color:#d8b4fe;
      font-size:10px;
      letter-spacing:2px;
    }

    .st-image h2{
      font-size:21px;
      margin:6px 0;
    }

    .st-image span{
      color:#ccc;
      font-size:12px;
    }

    .st-chapter>p{
      margin:14px;
      font-size:13px;
      line-height:1.5;
      color:#bbb;
    }

    .st-levels{
      display:grid;
      grid-template-columns:
        repeat(5,minmax(0,1fr));
      gap:6px;
      padding:0 12px 14px;
    }

    .st-levels button{
      padding:12px 2px;
      min-width:0;
      background:#24212e;
      color:white;
      border:1px solid #a855f755;
      border-radius:10px;
    }

    .st-levels strong{
      display:block;
      font-size:19px;
    }

    .st-levels small{
      display:block;
      font-size:8px;
      margin-top:5px;
      color:#aaa;
    }

    .st-levels .boss{
      border-color:#eab308;
    }

    .st-levels .done{
      background:#14532d;
      border-color:#22c55e;
    }

    .st-levels button:disabled{
      opacity:.35;
    }

    .st-reward{
      padding:12px;
      font-size:12px;
      color:#eab308;
      border-top:1px solid #ffffff10;
    }

    .st-final{
      padding:25px 12px;
      text-align:center;
      border:1px solid #a855f766;
      border-radius:18px;
      background:#17111f;
    }

    .st-crown{
      color:#c084fc;
      font-size:76px;
      text-shadow:0 0 25px #a855f7;
    }

    .st-final small{
      color:#aaa;
    }

    .st-home{
      display:flex;
      flex-direction:column;
      justify-content:flex-end;
      align-items:flex-start;
      width:100%;
      min-height:150px;
      padding:18px;
      margin-bottom:16px;
      color:white;
      text-align:left;
      border:1px solid #a855f788;
      border-radius:16px;
      background:
        linear-gradient(
          transparent,#09090def
        ),
        url('./chernikovka-yards.webp')
        center/cover;
    }

    .st-home strong{
      font-size:22px;
      margin:8px 0;
    }

    .st-home span{
      font-size:12px;
      color:#ddd;
    }

    .st-back,.st-start{
      display:block;
      width:100%;
      padding:14px;
      border-radius:12px;
      color:white;
      border:1px solid #ffffff20;
      background:#24212e;
      font-weight:700;
    }

    .st-start{
      background:#7e22ce;
      margin-top:12px;
    }

    .st-dialogue{
      padding:18px;
      line-height:1.6;
    }

    .st-dialogue blockquote{
      border-left:3px solid #a855f7;
      margin:20px 0;
      padding:12px;
      background:#ffffff06;
      color:#d8b4fe;
    }

    .st-result{
      border:1px solid #a855f755;
      background:#a855f711;
      padding:14px;
      margin:14px 0;
      border-radius:12px;
    }

    .st-result small{
      font-size:10px;
      color:#c084fc;
    }

    .st-bonus{
      color:#eab308;
      font-size:13px;
    }

    .st-credit{
      color:#777;
      text-align:center;
      font-size:10px;
    }
  `;

  document.head.appendChild(style);

  render();

  console.log('OSW Story Update 0.7 loaded');

})();
