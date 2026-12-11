
/* CHERNIKOVKA: LEGENDS 0.8
   Online Update
   Obsidian Software Works */

(()=>{
  const URL_DB=
    'https://uapvrshyewcorpbbtrug.supabase.co';

  const PUBLIC_KEY=
    'sb_publishable_E3Sf5fQ4C9uk6UfUS7o0Zg_eRbVPYMT';

  const SITE=
    'https://crapecelloza.github.io/chernikovka-legends/';

  let db=null;
  window.oswAdminConnection=()=>({db,user});
  let user=null;
  let player=null;
  let recovery=false;
  let busy=false;
  let message='';

  function read(key){
    try{
      return JSON.parse(
        localStorage.getItem(key)||'{}'
      );
    }catch(e){
      return {};
    }
  }

  function escapeO(s){
    return String(s??'').replace(
      /[&<>"']/g,c=>({
        '&':'&amp;',
        '<':'&lt;',
        '>':'&gt;',
        '"':'&quot;',
        "'":'&#39;'
      }[c])
    );
  }

  function status(text){
    message=text;

    const el=document.getElementById(
      'online-status'
    );

    if(el)el.textContent=text;
  }

  async function run(fn){
    if(busy)return;

    if(!db){
      status('Сервер ещё подключается.');
      return;
    }

    busy=true;

    try{
      await fn();
    }catch(e){
      status(e.message||'Ошибка подключения');
    }finally{
      busy=false;
    }
  }

  function credentials(){
    const email=document.getElementById(
      'online-email'
    ).value.trim();

    const password=document.getElementById(
      'online-password'
    ).value;

    if(!email.includes('@')){
      throw new Error('Введи электронную почту.');
    }

    if(password.length<8){
      throw new Error(
        'Пароль должен содержать минимум 8 символов.'
      );
    }

    return {email,password};
  }

  async function loadPlayer(){

    if(!user){
      player=null;
      return;
    }

    const {data:row,error}=await db
      .from('profiles')
      .select('player_id,nickname')
      .eq('id',user.id)
      .single();

    if(error)throw error;

    player=row;
  }

  window.oswRegister=()=>run(async()=>{

    const {email,password}=credentials();

    const {data:result,error}=await db.auth.signUp({
      email,
      password,
      options:{
        emailRedirectTo:SITE
      }
    });

    if(error)throw error;

    status(result.session
      ?'Аккаунт создан.'
      :'Проверь почту для подтверждения аккаунта.'
    );
  });

  window.oswLogin=()=>run(async()=>{

    const {email,password}=credentials();

    const {error}=await db.auth
      .signInWithPassword({
        email,password
      });

    if(error)throw error;

    status('Вход выполнен.');
  });

  window.oswLogout=()=>run(async()=>{

    if(!confirm(
      'Выйти из аккаунта? Локальный прогресс останется на устройстве.'
    ))return;

    const {error}=await db.auth.signOut();

    if(error)throw error;

    user=null;
    player=null;

    status('Ты вышел из аккаунта.');
    render();
  });

  window.oswRecover=()=>run(async()=>{

    const email=document.getElementById(
      'online-email'
    ).value.trim();

    if(!email.includes('@')){
      throw new Error('Введи электронную почту.');
    }

    const {error}=await db.auth
      .resetPasswordForEmail(email,{
        redirectTo:SITE
      });

    if(error)throw error;

    status('Проверь почту для восстановления пароля.');
  });

  window.oswNewPassword=()=>run(async()=>{

    const password=document.getElementById(
      'online-new-password'
    ).value;

    if(password.length<8){
      throw new Error('Минимум 8 символов.');
    }

    const {error}=await db.auth.updateUser({
      password
    });

    if(error)throw error;

    recovery=false;
    status('Пароль успешно изменён.');
    render();
  });

  window.oswCloudSave=()=>run(async()=>{

    if(!user)return;

    const uid=user.id;

    if(!confirm(
      'Сохранить текущий прогресс в облако? Предыдущее облачное сохранение будет заменено.'
    ))return;

    save();

    const profile=read('cl_profile_v1');

    const payload={
      user_id:uid,
      game_data:JSON.parse(
        JSON.stringify(data)
      ),
      profile_data:profile,
      story_data:read('cl_story_v1'),
      audio_data:read('cl_audio_v1'),
      rewards_data:read('cl_campaign_rewards'),
      updated_at:new Date().toISOString()
    };

    const {error}=await db
      .from('player_saves')
      .upsert(payload,{
        onConflict:'user_id'
      });

    if(error)throw error;

    const {error:profileError}=await db
      .from('profiles')
      .update({
        nickname:String(data.name||'Новичок')
          .slice(0,24),
        updated_at:new Date().toISOString()
      })
      .eq('id',uid);

    if(profileError){
      status(
        'Прогресс сохранён, но никнейм не синхронизирован.'
      );
      return;
    }

    status('Прогресс сохранён в облаке.');
  });

  window.oswCloudLoad=()=>run(async()=>{

    if(!user)return;

    const {data:row,error}=await db
      .from('player_saves')
      .select('*')
      .eq('user_id',user.id)
      .single();

    if(error)throw error;

    const g=row.game_data;

    if(!g||!g.owned||!Array.isArray(g.team)){
      status('Облачное сохранение пока отсутствует.');
      return;
    }

    const validTeam=
      g.team.length<=3&&
      g.team.every(id=>
        g.owned[id]&&
        CHARACTERS.some(c=>c.id===id)
      );

    if(!validTeam){
      throw new Error(
        'Сохранение несовместимо с текущей версией.'
      );
    }

    if(!confirm(
      'Загрузить облачный прогресс? Текущий локальный прогресс будет заменён.'
    ))return;

    const entries=[
      [KEY,row.game_data],
      ['cl_profile_v1',row.profile_data],
      ['cl_story_v1',row.story_data],
      ['cl_audio_v1',row.audio_data],
      ['cl_campaign_rewards',row.rewards_data]
    ];

    const backup=entries.map(([k])=>[
      k,localStorage.getItem(k)
    ]);

    try{

      for(const [k,v] of entries){
        localStorage.setItem(
          k,JSON.stringify(v||{})
        );
      }

    }catch(e){

      for(const [k,v] of backup){
        if(v===null){
          localStorage.removeItem(k);
        }else{
          localStorage.setItem(k,v);
        }
      }

      throw new Error(
        'Недостаточно места для загрузки сохранения.'
      );
    }

    location.reload();
  });

  window.oswCopyID=()=>run(async()=>{

    if(!player)return;

    await navigator.clipboard.writeText(
      String(player.player_id)
    );

    status('Игровой ID скопирован.');
  });

  function accountHTML(){

    if(recovery){
      return `
        <h3>Восстановление пароля</h3>

        <input id="online-new-password"
          type="password"
          autocomplete="new-password"
          placeholder="Новый пароль">

        <button onclick="oswNewPassword()">
          Сохранить пароль
        </button>
      `;
    }

    if(!user){
      return `
        <h3>Игровой аккаунт</h3>

        <p>
          Войди, чтобы сохранять прогресс
          в облаке.
        </p>

        <input id="online-email"
          type="email"
          autocomplete="email"
          placeholder="Электронная почта">

        <input id="online-password"
          type="password"
          autocomplete="current-password"
          placeholder="Пароль">

        <button onclick="oswLogin()">
          Войти
        </button>

        <button onclick="oswRegister()">
          Создать аккаунт
        </button>

        <button onclick="oswRecover()">
          Забыл пароль
        </button>
      `;
    }

    return `
      <div class="on-connected">
        АККАУНТ ПОДКЛЮЧЁН
      </div>

      <h3>${escapeO(data.name)}</h3>

      <p>${escapeO(user.email||'')}</p>

      <div class="on-id">
        <small>ИГРОВОЙ ID</small>

        <strong>
          #${escapeO(
            player?player.player_id:'...'
          )}
        </strong>
      </div>

      <button onclick="oswCopyID()">
        Копировать ID
      </button>

      <div id="osw-admin-entry"></div>
      <h3>Облачные сохранения</h3>

      <button onclick="oswCloudSave()">
        Сохранить в облако
      </button>

      <button onclick="oswCloudLoad()">
        Загрузить из облака
      </button>

      <button class="on-logout"
        onclick="oswLogout()">
        Выйти из аккаунта
      </button>
    `;
  }

  function refreshAccount(){

    const el=document.getElementById(
      'osw-account'
    );

    if(!el)return;

    el.innerHTML=accountHTML()+`
      <div id="online-status">
        ${escapeO(message)}
      </div>
    `;
  }

  const oldRender=render;

  render=function(...args){

    const result=oldRender(...args);

    const profile=app.querySelector(
      '.osw-profile'
    );

    if(profile&&
       !profile.querySelector('#osw-account')){

      const panel=document.createElement('section');

      panel.id='osw-account';

      profile.appendChild(panel);

      refreshAccount();
    }

    return result;
  };

  const style=document.createElement('style');

  style.textContent=`

    #osw-account{
      padding:18px;
      border-radius:18px;
      border:1px solid #a855f755;
      background:linear-gradient(
        145deg,#21152d,#15151d
      );
    }

    #osw-account h3{
      margin:12px 0;
      font-size:18px;
    }

    #osw-account p{
      font-size:12px;
      color:#aaa;
      overflow-wrap:anywhere;
    }

    #osw-account input{
      display:block;
      width:100%;
      box-sizing:border-box;
      margin:10px 0;
      padding:14px;
      border-radius:10px;
      border:1px solid #ffffff20;
      background:#101016;
      color:white;
      font-size:16px;
    }

    #osw-account button{
      display:block;
      width:100%;
      padding:13px;
      margin:9px 0;
      border-radius:10px;
      border:1px solid #a855f755;
      background:#a855f71a;
      color:#e9d5ff;
      font-weight:700;
    }

    .on-connected{
      font-size:10px;
      color:#4ade80;
      letter-spacing:2px;
    }

    .on-id{
      padding:16px;
      text-align:center;
      border-radius:12px;
      background:#0003;
    }

    .on-id small{
      display:block;
      font-size:10px;
      color:#aaa;
      letter-spacing:2px;
    }

    .on-id strong{
      display:block;
      font-size:30px;
      color:#c084fc;
      margin-top:8px;
    }

    #osw-account .on-logout{
      color:#f87171;
      border-color:#ef444444;
      background:#ef444411;
    }

    #online-status{
      font-size:12px;
      color:#d8b4fe;
      line-height:1.5;
      margin-top:12px;
    }
  `;

  document.head.appendChild(style);

  async function init(){

    db=window.supabase.createClient(
      URL_DB,PUBLIC_KEY,{
        auth:{
          persistSession:true,
          autoRefreshToken:true,
          detectSessionInUrl:true
        }
      }
    );

    db.auth.onAuthStateChange(
      (event,session)=>{

        const before=user?.id;
        user=session?.user||null;
        if(before!==user?.id)window.districtClearRank?.();
        window.oswAdminReset?.();

        if(event==='PASSWORD_RECOVERY'){
          recovery=true;
        }

        setTimeout(async()=>{

          try{
            await loadPlayer();
          }catch(e){
            status(e.message);
          }

          render();

          if(recovery){
            navigate('profile');
          }

        },0);
      }
    );

    render();
  }

  const sdk=document.createElement('script');

  sdk.src=
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  sdk.onload=()=>{
    init().catch(e=>status(e.message));
  };

  sdk.onerror=()=>{
    status('Не удалось подключиться к Supabase.');
  };

  document.head.appendChild(sdk);

  render();

})();
