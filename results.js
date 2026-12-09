
/* CHERNIKOVKA: LEGENDS 0.5.1
   Battle Results
   Obsidian Software Works */

(()=>{
  const records=new WeakMap();

  function record(c){
    if(!records.has(c)){
      records.set(c,{
        damage:0,
        healing:0,
        hits:0
      });
    }

    return records.get(c);
  }

  const previousDamage=damage;

  damage=function(a,d,...args){
    const before=d.hp;

    const result=previousDamage(a,d,...args);

    const amount=Math.max(0,before-d.hp);

    record(a).damage+=amount;

    if(amount>0)record(a).hits++;

    return result;
  };

  const previousAbility=ability;

  ability=function(a,d,...args){
    const before=a.hp;

    const result=previousAbility(a,d,...args);

    record(a).healing+=Math.max(
      0,a.hp-before
    );

    return result;
  };

  const escapeR=s=>String(s??'').replace(
    /[&<>"']/g,c=>({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c])
  );

  const previousFinish=finish;

  finish=function(win){

    if(!battle||battle.over)return;

    const team=battle.player;

    const totalDamage=team.reduce(
      (n,c)=>n+record(c).damage,0
    );

    const totalHealing=team.reduce(
      (n,c)=>n+record(c).healing,0
    );

    const turns=battle.turn||1;

    const mvp=[...team].sort((a,b)=>
      (record(b).damage+record(b).healing)-
      (record(a).damage+record(a).healing)
    )[0];

    const before={
      coins:data.coins,
      gems:data.gems,
      xp:data.xp
    };

    const result=previousFinish(win);

    const rewards={
      coins:data.coins-before.coins,
      gems:data.gems-before.gems,
      xp:data.xp-before.xp
    };

    const modal=document.querySelector(
      '.modal-inner'
    );

    if(!modal)return result;

    modal.innerHTML=`
      <section class="osw-result
        ${win?'victory':'defeat'}">

        <div class="or-symbol">
          ${win?'♛':'✕'}
        </div>

        <div class="or-label">
          CHERNIKOVKA: LEGENDS
        </div>

        <h1>
          ${win?'ПОБЕДА':'ПОРАЖЕНИЕ'}
        </h1>

        <p class="or-phrase">
          ${win
            ?'Район за тобой.'
            :'Район не прощает.'}
        </p>

        <div class="or-rewards">

          <div>
            <span>◈</span>
            <strong>+${rewards.coins}</strong>
            <small>Монеты</small>
          </div>

          <div>
            <span>◆</span>
            <strong>+${rewards.gems}</strong>
            <small>Кристаллы</small>
          </div>

          <div>
            <span>XP</span>
            <strong>+${rewards.xp}</strong>
            <small>Опыт</small>
          </div>

        </div>

        <h3>СТАТИСТИКА БОЯ</h3>

        <div class="or-stats">

          <div>
            <span>Ходы</span>
            <b>${turns}</b>
          </div>

          <div>
            <span>Нанесённый урон</span>
            <b>${totalDamage}</b>
          </div>

          <div>
            <span>Лечение</span>
            <b>${totalHealing}</b>
          </div>

          <div>
            <span>Выжившие бойцы</span>
            <b>
              ${team.filter(c=>c.hp>0).length}
              /${team.length}
            </b>
          </div>

        </div>

        ${mvp?`
          <div class="or-mvp">

            <img src="${escapeR(
              mvp.image||'./icon.png'
            )}" alt="">

            <div>
              <small>ЛУЧШИЙ БОЕЦ</small>

              <h2>${escapeR(mvp.name)}</h2>

              <p>
                ${record(mvp).damage} урона
                · ${record(mvp).healing} лечения
              </p>
            </div>

          </div>
        `:''}

        <button class="or-primary"
          onclick="oswNextBattle()">
          ${win?'Следующий бой':'Реванш'}
        </button>

        <button class="or-secondary"
          onclick="oswResultHome()">
          Главное меню
        </button>

        <div class="or-credit">
          Obsidian Software Works
        </div>

      </section>
    `;

    return result;
  };

  window.oswNextBattle=()=>{
    closeModal();
    startBattle();
  };

  window.oswResultHome=()=>{
    closeModal();
    navigate('home');
  };

  const style=document.createElement('style');

  style.textContent=`

    .osw-result{
      --accent:#facc15;
      --glow:#eab30833;

      padding:18px 4px 8px;
      text-align:center;
      animation:orAppear .4s ease;
    }

    .osw-result.defeat{
      --accent:#ef4444;
      --glow:#ef444433;
    }

    .or-symbol{
      font-size:76px;
      line-height:1;
      color:var(--accent);
      text-shadow:0 0 30px var(--accent);
      margin:8px 0 16px;
      animation:orPulse 2s infinite;
    }

    .or-label{
      font-size:10px;
      letter-spacing:3px;
      color:#aaa;
    }

    .osw-result h1{
      font-size:clamp(25px,8vw,36px);
      letter-spacing:2px;
      color:var(--accent);
      margin:12px 0 5px;
      text-shadow:0 0 18px var(--glow);
    }

    .or-phrase{
      color:#aaa;
      font-size:13px;
      margin-bottom:22px;
    }

    .or-rewards{
      display:grid;
      grid-template-columns:repeat(3,minmax(0,1fr));
      gap:8px;
      margin:18px 0;
    }

    .or-rewards>div{
      background:#ffffff06;
      border:1px solid #ffffff15;
      border-radius:12px;
      padding:12px 4px;
    }

    .or-rewards span{
      display:block;
      font-size:23px;
      color:var(--accent);
      margin-bottom:8px;
    }

    .or-rewards strong{
      display:block;
      font-size:20px;
      color:white;
    }

    .or-rewards small{
      font-size:10px;
      color:#aaa;
    }

    .osw-result h3{
      text-align:left;
      font-size:11px;
      letter-spacing:2px;
      color:#aaa;
      margin:22px 0 10px;
    }

    .or-stats{
      border:1px solid #ffffff15;
      border-radius:12px;
      padding:5px 12px;
      background:#ffffff04;
    }

    .or-stats>div{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:8px;
      padding:10px 0;
      font-size:13px;
      border-bottom:1px solid #ffffff0a;
    }

    .or-stats>div:last-child{
      border-bottom:0;
    }

    .or-stats span{
      color:#aaa;
    }

    .or-stats b{
      color:white;
    }

    .or-mvp{
      display:flex;
      align-items:center;
      gap:14px;
      text-align:left;
      margin:18px 0;
      padding:10px;
      background:var(--glow);
      border:1px solid var(--accent);
      border-radius:14px;
    }

    .or-mvp img{
      width:72px;
      height:96px;
      object-fit:cover;
      border-radius:9px;
    }

    .or-mvp small{
      color:var(--accent);
      font-size:10px;
      letter-spacing:1px;
    }

    .or-mvp h2{
      margin:6px 0;
      font-size:20px;
    }

    .or-mvp p{
      font-size:11px;
      color:#ccc;
    }

    .or-primary,.or-secondary{
      display:block;
      width:100%;
      padding:14px;
      border-radius:12px;
      margin-top:10px;
      font-weight:700;
      font-size:14px;
    }

    .or-primary{
      background:var(--accent);
      color:#111;
      border:0;
      box-shadow:0 0 20px var(--glow);
    }

    .or-secondary{
      background:#ffffff08;
      border:1px solid #ffffff20;
      color:white;
    }

    .or-credit{
      font-size:9px;
      color:#777;
      margin-top:20px;
    }

    @keyframes orAppear{
      from{
        opacity:0;
        transform:scale(.94);
      }
      to{
        opacity:1;
        transform:scale(1);
      }
    }

    @keyframes orPulse{
      0%,100%{
        transform:scale(1);
      }
      50%{
        transform:scale(1.08);
      }
    }
  `;

  document.head.appendChild(style);

  console.log('OSW Battle Results 0.5.1 loaded');

})();
