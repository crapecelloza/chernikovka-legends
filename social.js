
/* CHERNIKOVKA: LEGENDS 0.8.1
   Social Update
   Obsidian Software Works */

(()=>{
  const URL_DB=
    'https://uapvrshyewcorpbbtrug.supabase.co';

  const PUBLIC_KEY=
    'sb_publishable_E3Sf5fQ4C9uk6UfUS7o0Zg_eRbVPYMT';

  let db=null;
  let user=null;
  let opened=false;
  let busy=false;
  let tab='friends';

  let friends=[];
  let incoming=[];
  let outgoing=[];
  let found=null;
  let message='';

  const esc=s=>String(s??'').replace(
    /[&<>"']/g,c=>({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c])
  );

  function status(text){
    message=text;

    const el=document.getElementById(
      'social-status'
    );

    if(el)el.textContent=text;
  }

  async function session(){

    if(!db){
      if(!window.supabase){
        throw new Error(
          'Сервер ещё подключается.'
        );
      }

      db=window.supabase.createClient(
        URL_DB,PUBLIC_KEY
      );
    }

    const {data:s,error}=await db.auth
      .getSession();

    if(error)throw error;

    user=s.session?.user||null;

    if(!user){
      throw new Error(
        'Войди в игровой аккаунт.'
      );
    }
  }

  async function run(fn){

    if(busy)return;

    busy=true;

    try{
      await session();
      await fn();
    }catch(e){
      status(e.message||'Ошибка сервера.');
    }finally{
      busy=false;
    }
  }

  async function loadFriends(){

    const {data:rows,error}=await db
      .from('friendships')
      .select('*')
      .or(
        `sender_id.eq.${user.id},receiver_id.eq.${user.id}`
      );

    if(error)throw error;

    const ids=[...new Set(
      rows.map(r=>
        r.sender_id===user.id
          ?r.receiver_id
          :r.sender_id
      )
    )];

    let profiles=[];

    if(ids.length){

      const {data:p,error:err}=await db
        .from('profiles')
        .select('id,player_id,nickname')
        .in('id',ids);

      if(err)throw err;

      profiles=p;
    }

    const all=rows.map(r=>{

      const id=r.sender_id===user.id
        ?r.receiver_id
        :r.sender_id;

      return {
        ...r,
        profile:profiles.find(
          p=>p.id===id
        )
      };
    });

    friends=all.filter(
      r=>r.status==='accepted'
    );

    incoming=all.filter(
      r=>r.status==='pending'&&
      r.receiver_id===user.id
    );

    outgoing=all.filter(
      r=>r.status==='pending'&&
      r.sender_id===user.id
    );
  }

  window.oswSocial=()=>{

    if(battle&&!battle.over)return;

    opened=true;
    found=null;
    message='';
    tab='friends';

    render();

    run(async()=>{
      await loadFriends();
      render();
    });

    window.scrollTo(0,0);
  };

  window.oswSocialTab=t=>{

    tab=t;
    found=null;
    message='';

    render();

    run(async()=>{
      await loadFriends();
      render();
    });
  };

  window.oswSocialExit=()=>{
    opened=false;
    navigate('home');
  };

  window.oswSocialRefresh=()=>run(
    async()=>{
      await loadFriends();
      message='Список обновлён.';
      render();
    }
  );

  window.oswFindPlayer=()=>run(
    async()=>{

      const input=document.getElementById(
        'social-search'
      );

      const id=input.value.trim()
        .replace(/^#/,'')
        .trim();

      if(!/^[1-9]\d{0,14}$/.test(id)){
        throw new Error(
          'Введи числовой игровой ID.'
        );
      }

      const {data:p,error}=await db
        .from('profiles')
        .select('id,player_id,nickname')
        .eq('player_id',id)
        .maybeSingle();

      if(error)throw error;

      found=p;

      if(!p){
        message='Игрок не найден.';
      }else if(p.id===user.id){
        found=null;
        message='Это твой аккаунт.';
      }else{
        message='Игрок найден.';
      }

      render();
    }
  );

  window.oswSendFriend=()=>run(
    async()=>{

      if(!found)return;

      const {error}=await db
        .from('friendships')
        .insert({
          sender_id:user.id,
          receiver_id:found.id
        });

      if(error){

        if(error.code==='23505'){
          throw new Error(
            'Заявка уже существует или игрок уже в друзьях.'
          );
        }

        throw error;
      }

      found=null;
      message='Заявка отправлена.';

      await loadFriends();

      tab='outgoing';

      render();
    }
  );

  window.oswFriendRespond=(id,accept)=>run(
    async()=>{

      const {data:rows,error}=await db
        .from('friendships')
        .update({
          status:accept
            ?'accepted'
            :'rejected'
        })
        .eq('id',id)
        .eq('receiver_id',user.id)
        .eq('status','pending')
        .select('id');

      if(error)throw error;

      if(!rows.length){
        throw new Error(
          'Заявка больше недоступна.'
        );
      }

      message=accept
        ?'Игрок добавлен в друзья.'
        :'Заявка отклонена.';

      await loadFriends();

      render();
    }
  );

  window.oswRemoveFriend=id=>run(
    async()=>{

      if(!confirm(
        'Удалить друга или отменить заявку?'
      ))return;

      const {error}=await db
        .from('friendships')
        .delete()
        .eq('id',id);

      if(error)throw error;

      message='Запись удалена.';

      await loadFriends();

      render();
    }
  );

  function playerCard(p,buttons=''){

    if(!p)return '';

    return `
      <div class="so-player">

        <img src="./icon.png" alt="">

        <div class="so-info">
          <strong>
            ${esc(p.nickname)}
          </strong>

          <small>
            ID #${esc(p.player_id)}
          </small>
        </div>

        <div class="so-actions">
          ${buttons}
        </div>

      </div>
    `;
  }

  function listHTML(rows,type){

    if(!rows.length){
      return `
        <div class="so-empty">
          ${
            type==='friends'
              ?'У тебя пока нет друзей.'
              :'Нет заявок.'
          }
        </div>
      `;
    }

    return rows.map(r=>{

      const id=Number(r.id);

      if(!Number.isSafeInteger(id)){
        return '';
      }

      let buttons='';

      if(type==='incoming'){

        buttons=`
          <button class="so-accept"
            onclick="oswFriendRespond(${id},true)">
            Принять
          </button>

          <button class="so-remove"
            onclick="oswFriendRespond(${id},false)">
            Отклонить
          </button>
        `;

      }else{

        buttons=`
          <button class="so-remove"
            onclick="oswRemoveFriend(${id})">

            ${
              type==='friends'
                ?'Удалить'
                :'Отменить'
            }

          </button>
        `;
      }

      return playerCard(
        r.profile,buttons
      );

    }).join('');
  }

  function socialHTML(){

    let content='';

    if(tab==='friends'){
      content=listHTML(friends,'friends');
    }

    if(tab==='incoming'){
      content=listHTML(incoming,'incoming');
    }

    if(tab==='outgoing'){
      content=listHTML(outgoing,'outgoing');
    }

    if(tab==='search'){

      content=`
        <div class="so-panel">

          <h3>Поиск игрока</h3>

          <input id="social-search"
            inputmode="numeric"
            placeholder="Игровой ID">

          <button class="so-main"
            onclick="oswFindPlayer()">
            Найти игрока
          </button>

        </div>

        ${found?playerCard(found,`
          <button class="so-accept"
            onclick="oswSendFriend()">
            Добавить в друзья
          </button>
        `):''}
      `;
    }

    return `
      <section class="social-page">

        <button class="so-back"
          onclick="oswSocialExit()">
          ‹ Главное меню
        </button>

        <div class="so-cover">
          <small>CHERNIKOVKA ONLINE</small>
          <h1>СВОИ НА РАЙОНЕ</h1>
          <p>Найди свою команду.</p>

          <strong>
            ${friends.length} друзей
          </strong>
        </div>

        <div class="so-tabs">

          ${[
            ['friends','Друзья'],
            ['search','Поиск'],
            ['incoming','Входящие'],
            ['outgoing','Исходящие']
          ].map(([id,name])=>`
            <button
              class="${tab===id?'active':''}"
              onclick="oswSocialTab('${id}')">

              ${name}

              ${id==='incoming'&&incoming.length
                ?' ('+incoming.length+')'
                :''}

            </button>
          `).join('')}

        </div>

        <button class="so-back"
          onclick="oswSocialRefresh()">
          Обновить список
        </button>

        ${content}

        <div id="social-status">
          ${esc(message)}
        </div>

        <small class="so-credit">
          Obsidian Software Works · 0.8.1
        </small>

      </section>
    `;
  }

  const oldHome=homeView;

  homeView=function(...args){

    return `
      ${oldHome(...args)}

      <button class="so-home"
        onclick="oswSocial()">

        <small>СОЦИАЛЬНАЯ СИСТЕМА</small>

        <strong>Друзья</strong>

        <span>
          Поиск игроков и заявки ›
        </span>

      </button>
    `;
  };

  const oldNavigate=navigate;

  navigate=function(...args){

    opened=false;

    return oldNavigate(...args);
  };

  const oldRender=render;

  render=function(...args){

    const result=oldRender(...args);

    if(opened){
      app.innerHTML=socialHTML();
    }

    return result;
  };

  const style=document.createElement('style');

  style.textContent=`

    .social-page{
      display:grid;
      gap:14px;
      padding-bottom:24px;
    }

    .so-cover{
      padding:24px 18px;
      border-radius:18px;
      border:1px solid #a855f788;

      background:
        linear-gradient(
          #09090d44,#09090dee
        ),
        url('./black-square.webp')
        center/cover;
    }

    .so-cover small,.so-home small{
      font-size:10px;
      color:#d8b4fe;
      letter-spacing:2px;
    }

    .so-cover h1{
      font-size:28px;
      margin:12px 0;
    }

    .so-cover p{
      font-size:13px;
      color:#ccc;
    }

    .so-cover strong{
      color:#c084fc;
    }

    .so-tabs{
      display:grid;
      grid-template-columns:
        repeat(2,minmax(0,1fr));
      gap:8px;
    }

    .so-tabs button,.so-back{
      padding:12px;
      border-radius:10px;
      background:#24212e;
      border:1px solid #ffffff18;
      color:#ccc;
      font-size:13px;
    }

    .so-tabs .active{
      background:#a855f733;
      border-color:#a855f7;
      color:white;
    }

    .so-player{
      display:flex;
      flex-wrap:wrap;
      align-items:center;
      gap:12px;
      padding:14px;
      border-radius:14px;
      background:#17171f;
      border:1px solid #ffffff15;
    }

    .so-player img{
      width:54px;
      height:54px;
      object-fit:cover;
      border-radius:12px;
      border:1px solid #a855f766;
    }

    .so-info{
      flex:1;
      min-width:0;
      overflow-wrap:anywhere;
    }

    .so-info strong,.so-info small{
      display:block;
    }

    .so-info small{
      margin-top:5px;
      color:#c084fc;
      font-size:12px;
    }

    .so-actions{
      display:flex;
      width:100%;
      gap:8px;
    }

    .so-actions button{
      flex:1;
      padding:11px 6px;
      border-radius:9px;
      font-size:12px;
    }

    .so-accept,.so-main{
      background:#7e22ce;
      border:1px solid #a855f7;
      color:white;
    }

    .so-remove{
      background:#ef444411;
      border:1px solid #ef444444;
      color:#f87171;
    }

    .so-panel,.so-empty{
      padding:18px;
      border-radius:14px;
      background:#17171f;
      border:1px solid #ffffff15;
    }

    .so-empty{
      text-align:center;
      font-size:13px;
      color:#aaa;
    }

    .so-panel input{
      width:100%;
      box-sizing:border-box;
      padding:14px;
      margin:12px 0;
      background:#101016;
      border:1px solid #ffffff20;
      border-radius:10px;
      color:white;
      font-size:16px;
    }

    .so-main{
      width:100%;
      padding:14px;
      border-radius:10px;
      font-weight:700;
    }

    .so-home{
      display:flex;
      flex-direction:column;
      align-items:flex-start;
      width:100%;
      gap:8px;
      padding:20px;
      margin:16px 0;
      border-radius:16px;
      text-align:left;
      color:white;
      border:1px solid #a855f766;

      background:
        linear-gradient(
          #09090d66,#09090dee
        ),
        url('./pervomayskaya.webp')
        center/cover;
    }

    .so-home strong{
      font-size:24px;
    }

    .so-home span{
      font-size:12px;
      color:#ccc;
    }

    #social-status{
      color:#c084fc;
      font-size:13px;
      text-align:center;
    }

    .so-credit{
      font-size:10px;
      color:#777;
      text-align:center;
    }
  `;

  document.head.appendChild(style);

  render();

  console.log(
    'OSW Social Update 0.8.1 loaded'
  );

})();
