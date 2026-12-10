
/* CHERNIKOVKA: LEGENDS 0.9.1
   Performance Update
   Obsidian Software Works */

(()=>{
  const assets=[
    'icon.png',

    'damir.webp',
    'danil.webp',
    'ilnar.webp',
    'akim.webp',
    'mustafa.webp',
    'insaf.webp',
    'danis.webp',

    'black-square.webp',
    'pervomayskaya.webp',
    'victory-park.webp',
    'ordzhonikidze.webp',
    'chernikovka-yards.webp',
    'maksimovka.webp',

    'chest-standard.webp',
    'chest-premium.webp'
  ];

  const style=document.createElement('style');

  style.textContent=`

    #osw-loading{
      position:fixed;
      inset:0;
      z-index:99999;
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      padding:28px;
      background:#09090e;
      color:white;
      text-align:center;
      transition:opacity .35s;
    }

    #osw-loading img{
      width:110px;
      height:110px;
      object-fit:contain;
      border-radius:24px;
      margin-bottom:25px;
    }

    #osw-loading h1{
      font-size:clamp(20px,6vw,32px);
      font-weight:900;
      letter-spacing:1px;
      margin:0;
    }

    #osw-loading h2{
      color:#c084fc;
      letter-spacing:7px;
      font-size:15px;
      margin:8px 0 35px;
    }

    .osw-load-track{
      width:100%;
      max-width:280px;
      height:6px;
      background:#ffffff15;
      border-radius:10px;
      overflow:hidden;
    }

    #osw-load-fill{
      display:block;
      width:0%;
      height:100%;
      background:linear-gradient(
        90deg,#7e22ce,#d8b4fe
      );
      transition:width .2s;
    }

    #osw-load-text{
      font-size:12px;
      color:#aaa;
      margin-top:14px;
    }

    .osw-load-credit{
      position:absolute;
      bottom:35px;
      font-size:10px;
      color:#666;
      letter-spacing:2px;
    }

    .osw-load-skip{
      margin-top:24px;
      padding:10px 20px;
      border-radius:10px;
      background:#ffffff08;
      border:1px solid #ffffff20;
      color:#aaa;
      font-size:12px;
    }

    .portrait img,
    .arena-scene img,
    .pv-fighter img,
    .pv-character img,
    .st-image img{
      image-rendering:auto;
    }

    .osw-no-motion #osw-loading,
    .osw-no-motion #osw-load-fill{
      transition:none;
    }
  `;

  document.head.appendChild(style);

  const loader=document.createElement('div');

  loader.id='osw-loading';

  loader.innerHTML=`
    <img src="./icon.png" alt="">

    <h1>CHERNIKOVKA</h1>
    <h2>LEGENDS</h2>

    <div class="osw-load-track">
      <i id="osw-load-fill"></i>
    </div>

    <div id="osw-load-text">
      Загрузка ресурсов · 0%
    </div>

    <button class="osw-load-skip">
      Продолжить
    </button>

    <div class="osw-load-credit">
      OBSIDIAN SOFTWARE WORKS
    </div>
  `;

  document.body.appendChild(loader);

  let loaded=0;
  let failed=0;
  let finished=false;

  const images=[];

  function finishLoading(){

    if(finished)return;

    finished=true;

    loader.style.opacity='0';
    loader.style.pointerEvents='none';

    setTimeout(()=>{
      loader.remove();
    },350);
  }

  loader.querySelector(
    '.osw-load-skip'
  ).onclick=finishLoading;

  function updateProgress(){

    if(finished)return;

    const percent=Math.round(
      loaded/assets.length*100
    );

    const fill=document.getElementById(
      'osw-load-fill'
    );

    const text=document.getElementById(
      'osw-load-text'
    );

    if(fill){
      fill.style.width=percent+'%';
    }

    if(text){
      text.textContent=
        'Загрузка ресурсов · '+percent+'%';
    }

    if(loaded>=assets.length){

      if(text){
        text.textContent=failed
          ?'Готово. Некоторые ресурсы недоступны.'
          :'Игра готова';
      }

      setTimeout(finishLoading,250);
    }
  }

  async function preload(src){

    return new Promise(resolve=>{

      const image=new Image();

      images.push(image);

      image.onload=async()=>{

        try{
          if(image.decode){
            await image.decode();
          }
        }catch(e){}

        loaded++;
        updateProgress();
        resolve();
      };

      image.onerror=()=>{

        failed++;
        loaded++;

        updateProgress();
        resolve();
      };

      image.src='./'+src;
    });
  }

  async function loadAssets(){

    let index=0;

    async function worker(){

      while(index<assets.length){

        const src=assets[index++];

        await preload(src);
      }
    }

    await Promise.all([
      worker(),
      worker(),
      worker(),
      worker()
    ]);

    finishLoading();
  }

  // Не задерживаем запуск игры
  // дольше восьми секунд.

  setTimeout(finishLoading,8000);

  loadAssets().catch(finishLoading);

  console.log(
    'OSW Performance Update 0.9.1 loaded'
  );

})();
