
/* CHERNIKOVKA: LEGENDS 0.9
   Multiplayer Update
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
  let timer=null;
  let match=null;
  let fighters=[];
  let actions=[];
  let selected=[];
  let message='';

  let friends=[];
  let invites=[];
  let matches=[];

  const esc=s=>String(s??'').replace(
    /[&<>"']/g,c=>({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c])
  );

  function character(id){
    return CHARACTERS.find(c=>c.id===id);
  }

  function status(text){
    message=text;

    const el=document.getElementById(
      'pvp-status'
    );

    if(el)el.textContent=text;
  }

  async function connect(){

    if(!db){

      if(!window.supabase){
        throw new Error(
          'Сервер ещё подключается'
        );
      }

      db=window.supabase.createClient(
        URL_DB,PUBLIC_KEY
      );
    }

    const {data:s,error}=await db.auth
      .getSession();

    if(error)throw error;

    const nextUser=s.session?.user||null;

    if(user?.id!==nextUser?.id){
      match=null;
      fighters=[];
      actions=[];
      selected=[];
      friends=[];
      invites=[];
      matches=[];
    }

    user=nextUser;

    if(!user){
      throw new Error(
        'Войди в игровой аккаунт'
      );
    }
  }

  async function rpc(name,args){

    const {data:result,error}=await db.rpc(
      name,args
    );

    if(error)throw error;

    return result;
  }

  async function run(fn){

    if(busy||!opened)return;

    busy=true;

    try{
      await connect();
      await fn();
    }catch(e){
      status(e.message||'Ошибка сервера');
    }finally{
      busy=false;
    }
  }

  async function lobby(){

    const {data:rows,error}=await db
      .from('friendships')
      .select('*')
      .eq('status','accepted')
      .or(
        `sender_id.eq.${user.id},receiver_id.eq.${user.id}`
      );

    if(error)throw error;

    const ids=rows.map(r=>
      r.sender_id===user.id
        ?r.receiver_id
        :r.sender_id
    );

    friends=[];

    if(ids.length){

      const {data:p,error:e}=await db
        .from('profiles')
        .select('id,nickname,player_id')
        .in('id',ids);

      if(e)throw e;

      friends=p;
    }

    const {data:i,error:ie}=await db
      .from('pvp_invites')
      .select('*')
      .eq('status','pending')
      .gt('expires_at',new Date().toISOString());

    if(ie)throw ie;

    invites=i;

    const {data:m,error:me}=await db
      .from('pvp_matches')
      .select('*')
      .in('status',['waiting','active'])
      .order('created_at',{
        ascending:false
      });

    if(me)throw me;

    matches=m;

    draw();
  }

  async function loadMatch(id){

    const {data:m,error}=await db
      .from('pvp_matches')
      .select('*')
      .eq('id',id)
      .single();

    if(error)throw error;

    match=m;

    const {data:f,error:fe}=await db
      .from('pvp_fighters')
      .select('*')
      .eq('match_id',id)
      .order('slot');

    if(fe)throw fe;

    fighters=f;

    const {data:a,error:ae}=await db
      .from('pvp_actions')
      .select('*')
      .eq('match_id',id)
      .order('turn_number',{
        ascending:false
      })
      .limit(6);

    if(ae)throw ae;

    actions=a;

    if(match.status==='waiting'){

      const ready= fighters.filter(
        f=>f.owner_id===user.id
      );

      if(ready.length===3){
        selected=ready.map(
          f=>f.character_id
        );
      }

      if(fighters.length===6){

        await rpc('pvp_start',{
          match_uuid:id
        });

        return loadMatch(id);
      }
    }

    if(
      match.status==='active'&&
      match.turn_deadline&&
      Date.now()>=Date.parse(
        match.turn_deadline
      )
    ){

      try{

        await rpc('pvp_move',{
          match_uuid:id,
          expected_turn:match.turn_number,
          move_type:'timeout',
          target_slot:null
        });

        return loadMatch(id);

      }catch(e){
        // Сервер проверяет время самостоятельно.
      }
    }

    draw();
  }

  window.oswPvp=()=>{

    if(battle&&!battle.over)return;

    opened=true;
    match=null;
    selected=[];
    message='';

    draw();

    run(lobby);

    clearInterval(timer);

    timer=setInterval(()=>{

      if(!opened||document.hidden)return;

      run(async()=>{

        if(match){
          await loadMatch(match.id);
        }else{
          await lobby();
        }
      });

    },2000);

    window.scrollTo(0,0);
  };

  window.oswPvpExit=()=>{

    opened=false;

    clearInterval(timer);

    navigate('home');
  };

  window.oswPvpInvite=id=>run(async()=>{

    await rpc('pvp_invite',{
      target:id
    });

    message='Вызов отправлен';

    await lobby();
  });

  window.oswPvpRespond=(id,accept)=>
    run(async()=>{

      const result=await rpc(
        'pvp_respond',{
          invite_id:id,
          accept_invite:accept
        }
      );

      if(accept&&result){

        selected=[];

        await loadMatch(result);

      }else{

        message='Вызов отклонён';

        await lobby();
      }
    });

  window.oswPvpCancel=id=>run(async()=>{

    await rpc('pvp_cancel',{
      invite_id:id
    });

    await lobby();
  });

  window.oswPvpJoin=id=>run(async()=>{

    selected=[];

    await loadMatch(id);
  });

  window.oswPvpSelect=id=>{

    if(!match||match.status!=='waiting'){
      return;
    }

    if(fighters.some(
      f=>f.owner_id===user?.id
    ))return;

    if(selected.includes(id)){

      selected=selected.filter(
        x=>x!==id
      );

    }else if(selected.length<3){

      selected.push(id);
    }

    draw();
  };

  window.oswPvpReady=()=>run(async()=>{

    if(!match||selected.length!==3){
      return;
    }

    await rpc('pvp_select_team',{
      match_uuid:match.id,
      team_ids:selected
    });

    await loadMatch(match.id);
  });

  window.oswPvpMove=(type,slot=null)=>
    run(async()=>{

      if(!match||match.status!=='active'){
        return;
      }

      if(type==='surrender'&&
        !confirm('Сдаться в этом бою?')){
        return;
      }

      await rpc('pvp_move',{
        match_uuid:match.id,
        expected_turn:match.turn_number,
        move_type:type,
        target_slot:slot
      });

      await loadMatch(match.id);
    });

  window.oswPvpLobby=()=>{

    match=null;
    selected=[];
    message='';

    draw();

    run(lobby);
  };

  function nickname(id){

    const p=friends.find(
      f=>f.id===id
    );

    return p?p.nickname:'Соперник';
  }

  function button(label,action,disabled=false){

    return `
      <button class="pv-button"
        ${disabled?'disabled':''}
        onclick="${action}">
        ${label}
      </button>
    `;
  }

  function lobbyHTML(){

    return `
      <div class="pv-cover">
        <small>ONLINE MULTIPLAYER</small>
        <h1>PvP АРЕНА</h1>
        <p>Сражения 3 на 3</p>
        <span>Тестовый режим</span>
      </div>

      <h3>Текущие сражения</h3>

      ${matches.length?matches.map(m=>`
        <div class="pv-panel">

          <b>
            ${m.status==='active'
              ?'Сражение идёт'
              :'Подготовка команды'}
          </b>

          <p>
            ${esc(nickname(
              m.player_one===user?.id
                ?m.player_two
                :m.player_one
            ))}
          </p>

          ${button(
            'Продолжить',
            `oswPvpJoin('${m.id}')`
          )}

        </div>
      `).join(''):'<p>Нет активных матчей</p>'}

      <h3>Приглашения</h3>

      ${invites.length?invites.map(i=>{

        const incoming=
          i.receiver_id===user?.id;

        return `
          <div class="pv-panel">

            <b>
              ${esc(nickname(
                incoming
                  ?i.sender_id
                  :i.receiver_id
              ))}
            </b>

            <p>
              ${incoming
                ?'Вызывает тебя на бой'
                :'Ожидает ответа'}
            </p>

            ${incoming
              ?button(
                'Принять',
                `oswPvpRespond('${i.id}',true)`
              )+button(
                'Отклонить',
                `oswPvpRespond('${i.id}',false)`
              )
              :button(
                'Отменить',
                `oswPvpCancel('${i.id}')`
              )}

          </div>
        `;
      }).join(''):'<p>Нет приглашений</p>'}

      <h3>Вызвать друга</h3>

      ${friends.length?friends.map(f=>`
        <div class="pv-panel">

          <b>${esc(f.nickname)}</b>

          <p>ID #${esc(f.player_id)}</p>

          ${button(
            'Вызвать на бой',
            `oswPvpInvite('${f.id}')`
          )}

        </div>
      `).join(''):'<p>Добавь друзей для PvP</p>'}
    `;
  }

  function teamHTML(){

    const ready=fighters.filter(
      f=>f.owner_id===user?.id
    ).length===3;

    const enemyReady=fighters.filter(
      f=>f.owner_id!==user?.id
    ).length===3;

    return `
      <div class="pv-panel">
        <h2>Выбор команды</h2>

        <p>
          Выбери трёх бойцов.
          Все персонажи первого уровня.
        </p>

        <b>${selected.length}/3</b>
      </div>

      <div class="pv-roster">

        ${CHARACTERS.map(c=>`
          <button class="pv-character
            ${selected.includes(c.id)
              ?'chosen':''}"

            ${ready?'disabled':''}

            onclick="oswPvpSelect('${c.id}')">

            <img src="${esc(
              c.image||'./icon.png'
            )}" alt="">

            <strong>${esc(c.name)}</strong>

            <small>${esc(c.role)}</small>

          </button>
        `).join('')}

      </div>

      ${button(
        ready?'Команда готова':'Подтвердить команду',
        'oswPvpReady()',
        ready||selected.length!==3
      )}

      <div class="pv-panel">
        <p>
          Ты: ${ready?'Готов':'Выбор команды'}
        </p>

        <p>
          Соперник:
          ${enemyReady?'Готов':'Выбор команды'}
        </p>
      </div>
    `;
  }

  function fighterHTML(f){

    if(!f)return '';

    const c=character(f.character_id);

    const percent=Math.max(
      0,Math.min(100,f.hp/f.max_hp*100)
    );

    return `
      <div class="pv-fighter">

        <img src="${esc(
          c?.image||'./icon.png'
        )}" alt="">

        <h3>${esc(c?.name||f.character_id)}</h3>

        <div class="pv-hp">
          <i style="width:${percent}%"></i>
        </div>

        <small>${f.hp} / ${f.max_hp} HP</small>

        <div class="pv-stats">
          ATK ${f.attack} · DEF ${f.defense}
        </div>

        <small>
          Способность:
          ${f.cooldown
            ?f.cooldown+' ход.'
            :'Готова'}
        </small>

      </div>
    `;
  }

  function combatHTML(){

    const myTeam=fighters.filter(
      f=>f.owner_id===user?.id
    );

    const enemyTeam=fighters.filter(
      f=>f.owner_id!==user?.id
    );

    const me=myTeam.find(f=>f.active);
    const enemy=enemyTeam.find(f=>f.active);

    const myTurn=match.current_turn===user?.id;

    const seconds=Math.max(
      0,Math.min(30,Math.ceil(
        (
          Date.parse(match.turn_deadline)-
          Date.now()
        )/1000
      ))
    );

    const blocked=!myTurn||seconds<=0;

    return `
      <div class="pv-arena">
        <img src="./black-square.webp" alt="">
        <b>${esc(match.arena)}</b>
      </div>

      <div class="pv-turn
        ${myTurn?'my-turn':''}">

        <small>ХОД ${match.turn_number}</small>

        <h2>
          ${myTurn?'Твой ход':'Ход соперника'}
        </h2>

        <strong id="pv-clock">
          ${seconds} сек.
        </strong>

      </div>

      <div class="pv-duel">
        ${fighterHTML(me)}
        ${fighterHTML(enemy)}
      </div>

      <div class="pv-controls">

        ${button(
          'Атака',
          "oswPvpMove('attack')",
          blocked
        )}

        ${button(
          'Защита',
          "oswPvpMove('guard')",
          blocked
        )}

        ${button(
          'Способность',
          "oswPvpMove('skill')",
          blocked||!me||me.cooldown>0
        )}

        ${button(
          'Сдаться',
          "oswPvpMove('surrender')"
        )}

      </div>

      <h3>Твоя команда</h3>

      <div class="pv-team">

        ${myTeam.map(f=>{

          const c=character(f.character_id);

          return `
            <button
              ${blocked||f.active||f.hp<=0
                ?'disabled':''}

              onclick="oswPvpMove(
                'switch',${f.slot}
              )">

              <img src="${esc(
                c?.image||'./icon.png'
              )}" alt="">

              <b>${esc(c?.name||'')}</b>

              <small>${f.hp} HP</small>

            </button>
          `;
        }).join('')}

      </div>

      <h3>Журнал боя</h3>

      <div class="pv-panel">

        ${actions.map(a=>{

          const r=a.result||{};

          const names={
            attack:'Атака',
            guard:'Защита',
            skill:'Способность',
            switch:'Смена бойца',
            timeout:'Пропуск хода',
            surrender:'Сдача'
          };

          return `
            <p class="pv-log">

              ${a.player_id===user?.id
                ?'Ты':'Соперник'}:

              ${names[a.action]||esc(a.action)}

              ${r.damage
                ?' · −'+r.damage+' HP':''}

              ${r.counter_damage
                ?' · Контратака '+r.counter_damage
                :''}

              ${r.healing
                ?' · +'+r.healing+' HP':''}

              ${r.critical?' · КРИТ':''}

              ${r.evaded?' · Уклонение':''}

            </p>
          `;
        }).join('')||'Сражение началось'}

      </div>
    `;
  }

  function resultHTML(){

    const win=match.winner_id===user?.id;

    return `
      <div class="pv-result
        ${win?'win':'loss'}">

        <div class="pv-symbol">
          ${win?'♛':'✕'}
        </div>

        <h1>
          ${match.status==='cancelled'
            ?'МАТЧ ОТМЕНЁН'
            :win?'ПОБЕДА':'ПОРАЖЕНИЕ'}
        </h1>

        <p>Онлайн-сражение завершено</p>

        <p>Тестовый PvP · Без наград</p>

        ${button(
          'Вернуться в лобби',
          'oswPvpLobby()'
        )}

      </div>
    `;
  }

  function draw(){

    if(!opened)return;

    let content='';

    if(!match){

      content=lobbyHTML();

    }else if(match.status==='waiting'){

      content=teamHTML();

    }else if(match.status==='active'){

      content=combatHTML();

    }else{

      content=resultHTML();
    }

    const nextHTML=`
      
<section class="pvp-page">

        ${button(
          '‹ Главное меню',
          'oswPvpExit()'
        )}

        ${content}

        <div id="pvp-status">
          ${esc(message)}
        </div>

        <small class="pv-credit">
          Obsidian Software Works · 0.9 Alpha
        </small>

      </section>
      `;
if(app.innerHTML !== nextHTML){
  app.innerHTML = nextHTML;
}
  }

  const oldHome=homeView;

  homeView=function(...args){

    return `
      ${oldHome(...args)}

      <button class="pv-home"
        onclick="oswPvp()">

        <small>ONLINE MULTIPLAYER</small>

        <strong>PvP Арена</strong>

        <span>
          Сразись с друзьями ›
        </span>

      </button>
    `;
  };

  const oldNavigate=navigate;

  navigate=function(...args){

    opened=false;

    clearInterval(timer);

    return oldNavigate(...args);
  };

  const oldRender=render;

  render=function(...args){

    const result=oldRender(...args);

    if(opened)draw();

    return result;
  };

  const style=document.createElement('style');

  style.textContent=`

    .pvp-page{
      display:grid;
      gap:12px;
      padding-bottom:24px;
    }

    .pv-cover,.pv-home{
      padding:24px 18px;
      border-radius:18px;
      border:1px solid #a855f788;

      background:
        linear-gradient(
          #09090d44,#09090dee
        ),
        url('./black-square.webp')
        center/cover;

      color:white;
    }

    .pv-home{
      width:100%;
      display:flex;
      flex-direction:column;
      align-items:flex-start;
      gap:8px;
      margin:14px 0;
      text-align:left;
    }

    .pv-home strong{
      font-size:26px;
    }

    .pv-cover small,.pv-home small{
      font-size:10px;
      letter-spacing:2px;
      color:#d8b4fe;
    }

    .pv-cover span{
      color:#c084fc;
      font-size:12px;
    }

    .pv-panel{
      background:#17171f;
      border:1px solid #ffffff15;
      border-radius:14px;
      padding:14px;
    }

    .pv-panel p{
      font-size:13px;
      color:#aaa;
    }

    .pv-button{
      display:block;
      width:100%;
      padding:13px 8px;
      margin:5px 0;
      border-radius:11px;
      background:#7e22ce;
      border:1px solid #a855f766;
      color:white;
      font-weight:700;
    }

    .pv-button:disabled{
      opacity:.35;
    }

    .pv-roster,.pv-team{
      display:grid;
      grid-template-columns:
        repeat(3,minmax(0,1fr));
      gap:8px;
    }

    .pv-character,.pv-team button{
      min-width:0;
      padding:6px;
      border-radius:12px;
      border:1px solid #ffffff18;
      background:#17171f;
      color:white;
      overflow:hidden;
    }

    .pv-character.chosen{
      border:2px solid #a855f7;
      box-shadow:0 0 15px #a855f755;
    }

    .pv-character img,.pv-team img{
      display:block;
      width:100%;
      aspect-ratio:3/4;
      object-fit:cover;
      border-radius:8px;
    }

    .pv-character strong,
    .pv-character small,
    .pv-team b,
    .pv-team small{
      display:block;
      margin-top:5px;
      font-size:11px;
    }

    .pv-team button:disabled{
      opacity:.55;
    }

    .pv-arena{
      position:relative;
      overflow:hidden;
      border-radius:16px;
      height:140px;
    }

    .pv-arena img{
      width:100%;
      height:100%;
      object-fit:cover;
    }

    .pv-arena b{
      position:absolute;
      bottom:0;
      left:0;
      right:0;
      padding:14px;
      background:#09090dcc;
    }

    .pv-turn{
      text-align:center;
      padding:14px;
      border:1px solid #ffffff20;
      border-radius:14px;
      background:#17171f;
    }

    .pv-turn.my-turn{
      border-color:#a855f7;
    }

    .pv-turn h2{
      font-size:20px;
      margin:5px 0;
    }

    .pv-turn strong{
      color:#c084fc;
    }

    .pv-duel,.pv-controls{
      display:grid;
      grid-template-columns:
        repeat(2,minmax(0,1fr));
      gap:10px;
    }

    .pv-fighter{
      min-width:0;
      padding:9px;
      border:1px solid #ffffff18;
      border-radius:14px;
      background:#17171f;
      text-align:center;
    }

    .pv-fighter img{
      width:100%;
      aspect-ratio:3/4;
      object-fit:cover;
      border-radius:10px;
    }

    .pv-fighter h3{
      margin:8px 0;
    }

    .pv-fighter small{
      font-size:10px;
      color:#ccc;
    }

    .pv-hp{
      height:8px;
      border-radius:8px;
      background:#ffffff15;
      overflow:hidden;
    }

    .pv-hp i{
      display:block;
      height:100%;
      background:#22c55e;
    }

    .pv-stats{
      font-size:10px;
      margin:8px 0;
      color:#aaa;
    }

    .pv-log{
      padding:8px 0;
      border-bottom:1px solid #ffffff10;
    }

    .pv-result{
      padding:24px 14px;
      text-align:center;
      border-radius:18px;
      background:#17171f;
    }

    .pv-result.win{
      border:1px solid #eab308;
      color:#facc15;
    }

    .pv-result.loss{
      border:1px solid #ef4444;
      color:#ef4444;
    }

    .pv-symbol{
      font-size:80px;
    }

    #pvp-status{
      color:#c084fc;
      font-size:13px;
      text-align:center;
    }

    .pv-credit{
      color:#777;
      font-size:10px;
      text-align:center;
    }
  `;

  document.head.appendChild(style);

  render();

  console.log('OSW Multiplayer 0.9 loaded');

})();
