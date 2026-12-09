
/* CHERNIKOVKA: LEGENDS 0.6
   Audio Update
   Obsidian Software Works */

(()=>{
  const AudioContextClass=
    window.AudioContext||
    window.webkitAudioContext;

  if(!AudioContextClass)return;

  let ctx=null;
  let musicGain=null;
  let effectsGain=null;
  let musicSource=null;

  const key='cl_audio_v1';

  let settings={
    music:25,
    effects:65
  };

  try{
    Object.assign(settings,JSON.parse(
      localStorage.getItem(key)||'{}'
    ));
  }catch(e){}

  function saveAudio(){
    localStorage.setItem(
      key,JSON.stringify(settings)
    );
  }

  function initAudio(){

    if(!ctx){

      ctx=new AudioContextClass();

      musicGain=ctx.createGain();
      effectsGain=ctx.createGain();

      musicGain.connect(ctx.destination);
      effectsGain.connect(ctx.destination);

      musicGain.gain.value=
        settings.music/100;

      effectsGain.gain.value=
        settings.effects/100;

      if(typeof bgMusic!=='undefined'){

        musicSource=
          ctx.createMediaElementSource(bgMusic);

        musicSource.connect(musicGain);

        bgMusic.volume=1;
      }
    }

    if(ctx.state==='suspended'){
      ctx.resume().catch(()=>{});
    }
  }

  document.addEventListener(
    'pointerdown',initAudio,true
  );

  document.addEventListener(
    'click',initAudio,true
  );

  function tone(
    frequency,
    duration,
    type='sine',
    volume=.2,
    endFrequency=frequency,
    delay=0
  ){

    if(!ctx||!data.sound)return;

    const t=ctx.currentTime+delay;

    const osc=ctx.createOscillator();
    const gain=ctx.createGain();

    osc.type=type;

    osc.frequency.setValueAtTime(
      frequency,t
    );

    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20,endFrequency),
      t+duration
    );

    gain.gain.setValueAtTime(.001,t);

    gain.gain.exponentialRampToValueAtTime(
      Math.max(.001,volume),
      t+.008
    );

    gain.gain.exponentialRampToValueAtTime(
      .001,t+duration
    );

    osc.connect(gain);
    gain.connect(effectsGain);

    osc.start(t);
    osc.stop(t+duration+.02);
  }

  function noise(duration=.12,volume=.2){

    if(!ctx||!data.sound)return;

    const length=Math.floor(
      ctx.sampleRate*duration
    );

    const buffer=ctx.createBuffer(
      1,length,ctx.sampleRate
    );

    const samples=buffer.getChannelData(0);

    for(let i=0;i<length;i++){
      samples[i]=Math.random()*2-1;
    }

    const source=ctx.createBufferSource();
    const filter=ctx.createBiquadFilter();
    const gain=ctx.createGain();

    source.buffer=buffer;

    filter.type='lowpass';
    filter.frequency.value=1400;

    gain.gain.setValueAtTime(
      volume,ctx.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      .001,ctx.currentTime+duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(effectsGain);

    source.start();
  }

  function playEffect(name){

    if(!ctx||!data.sound)return;

    switch(name){

      case 'hit':
        noise(.12,.25);
        tone(140,.15,'triangle',.3,40);
        break;

      case 'skill':
        tone(220,.3,'sawtooth',.09,650);
        tone(440,.35,'triangle',.15,880,.05);
        break;

      case 'heal':
        [392,523,659,784].forEach((f,i)=>{
          tone(f,.25,'sine',.16,f,i*.08);
        });
        break;

      case 'evade':
        tone(900,.18,'triangle',.12,180);
        break;

      case 'guard':
        noise(.08,.15);
        tone(320,.2,'triangle',.2,90);
        break;

      case 'chest':
        noise(.15,.16);

        [261,392,523,659,1046].forEach((f,i)=>{
          tone(f,.3,'triangle',.16,f,i*.09);
        });

        break;

      case 'victory':
        [261,329,392,523,659,784].forEach((f,i)=>{
          tone(f,.4,'triangle',.18,f,i*.13);
        });
        break;

      case 'defeat':
        [392,329,261,130].forEach((f,i)=>{
          tone(f,.5,'triangle',.18,f,i*.2);
        });
        break;

      case 'click':
        tone(420,.055,'sine',.07,280);
        break;
    }
  }

  const audioDamage=damage;

  damage=function(a,d,...args){

    const before=d.hp;

    const result=audioDamage(a,d,...args);

    playEffect(
      d.hp<before?'hit':'evade'
    );

    return result;
  };

  const audioAbility=ability;

  ability=function(a,d,...args){

    const before=a.hp;

    playEffect('skill');

    const result=audioAbility(a,d,...args);

    if(a.hp>before){
      playEffect('heal');
    }

    return result;
  };

  const audioAct=act;

  act=function(action,...args){

    if(
      action==='guard'&&
      battle&&!battle.over&&!battle.busy
    ){
      playEffect('guard');
    }

    return audioAct(action,...args);
  };

  const audioFinish=finish;

  finish=function(win,...args){

    const valid=battle&&!battle.over;

    const result=audioFinish(win,...args);

    if(valid){
      playEffect(win?'victory':'defeat');
    }

    return result;
  };

  const audioChest=openChest;

  openChest=function(...args){

    const before=data.opened;

    const result=audioChest(...args);

    if(data.opened>before){
      playEffect('chest');
    }

    return result;
  };

  window.oswVolume=function(v){

    initAudio();

    settings.music=Math.max(
      0,Math.min(100,Number(v)||0)
    );

    musicGain.gain.setTargetAtTime(
      settings.music/100,
      ctx.currentTime,.03
    );

    saveAudio();

    const el=document.getElementById('oswVol');

    if(el){
      el.textContent=settings.music+'%';
    }
  };

  window.oswEffectsVolume=function(v){

    initAudio();

    settings.effects=Math.max(
      0,Math.min(100,Number(v)||0)
    );

    effectsGain.gain.setTargetAtTime(
      settings.effects/100,
      ctx.currentTime,.03
    );

    saveAudio();

    const el=document.getElementById(
      'oswEffectsVol'
    );

    if(el){
      el.textContent=settings.effects+'%';
    }
  };

  const audioProfile=profileView;

  profileView=function(...args){

    let html=audioProfile(...args);

    if(!html.includes('id="oswVol"')){
      return html;
    }

    html=html.replace(
      /(<span id="oswVol">).*?(<\/span>)/,
      '$1'+settings.music+'%$2'
    );

    html=html.replace(
      /value="[^"]*"(\s+oninput="oswVolume)/,
      'value="'+settings.music+'"$1'
    );

    const extra=`
      <div class="audio-settings">

        <label>
          Громкость эффектов

          <span id="oswEffectsVol">
            ${settings.effects}%
          </span>

          <input type="range"
            min="0"
            max="100"
            value="${settings.effects}"
            oninput="oswEffectsVolume(this.value)">
        </label>

        <button class="op-btn"
          onclick="oswTestSound()">
          Проверить звук
        </button>

      </div>
    `;

    return html.replace(
      '<h3>Данные</h3>',
      extra+'<h3>Данные</h3>'
    );
  };

  window.oswTestSound=()=>{
    initAudio();
    playEffect('chest');
  };

  document.addEventListener('click',e=>{

    if(e.target.closest('button')){
      playEffect('click');
    }
  });

  document.addEventListener(
    'visibilitychange',()=>{

      if(!ctx)return;

      if(document.hidden){
        ctx.suspend().catch(()=>{});
      }else{
        ctx.resume().catch(()=>{});
      }
    }
  );

  const style=document.createElement('style');

  style.textContent=`
    .audio-settings{
      margin:16px 0;
      padding:14px;
      border-radius:12px;
      background:#ffffff05;
      border:1px solid #ffffff15;
    }

    .audio-settings label{
      display:block;
      font-size:13px;
    }

    .audio-settings span{
      float:right;
      color:#c084fc;
      font-weight:700;
    }

    .audio-settings input[type=range]{
      width:100%;
      accent-color:#a855f7;
      margin:16px 0;
    }
  `;

  document.head.appendChild(style);

  render();

  console.log('OSW Audio Update 0.6 loaded');

})();
