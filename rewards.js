
/* CHERNIKOVKA: LEGENDS 0.7.1
   Campaign Rewards
   Obsidian Software Works */

(()=>{
  const storyKey='cl_story_v1';
  const rewardKey='cl_campaign_rewards';
  const profileKey='cl_profile_v1';

  function unlocked(){
    try{
      const s=JSON.parse(
        localStorage.getItem(storyKey)||'{}'
      );

      return Array.from(
        {length:30},(_,i)=>i+1
      ).every(n=>
        Array.isArray(s.completed)&&
        s.completed.includes(n)
      );
    }catch(e){
      return false;
    }
  }

  function selected(){
    try{
      return JSON.parse(
        localStorage.getItem(rewardKey)||'{}'
      )||{};
    }catch(e){
      return {};
    }
  }

  window.oswCampaignReward=kind=>{

    if(!unlocked()){
      alert('Пройди все 30 уровней кампании.');
      return;
    }

    if(!['frame','title'].includes(kind))return;

    const r=selected();

    r[kind]=!r[kind];

    localStorage.setItem(
      rewardKey,JSON.stringify(r)
    );

    render();
  };

  function clearReward(kind){

    const r=selected();

    r[kind]=false;

    localStorage.setItem(
      rewardKey,JSON.stringify(r)
    );
  }

  const oldFrame=oswFrame;

  window.oswFrame=function(...args){
    clearReward('frame');
    return oldFrame(...args);
  };

  const oldTitle=oswTitle;

  window.oswTitle=function(...args){
    clearReward('title');
    return oldTitle(...args);
  };

  const oldReset=oswReset;

  window.oswReset=function(...args){

    const previousData=data;

    const result=oldReset(...args);

    if(data!==previousData){

      localStorage.removeItem(storyKey);
      localStorage.removeItem(rewardKey);

      location.reload();
    }

    return result;
  };

  const style=document.createElement('style');

  style.textContent=`

    .op-avatar.campaign-crown{
      border:4px solid #d8b4fe;

      box-shadow:
        0 0 0 3px #581c87,
        0 0 0 6px #a855f7,
        0 0 25px #a855f799;

      animation:crownGlow 3s infinite;
    }

    .op-title.campaign-title{
      color:#facc15;
      font-weight:800;
      text-shadow:0 0 10px #eab30866;
    }

    .campaign-rewards{
      padding:16px;
      margin-top:20px;
      border-radius:16px;
      border:1px solid #a855f788;

      background:linear-gradient(
        145deg,#241333,#101016
      );
    }

    .campaign-rewards h3{
      color:#d8b4fe;
      font-size:17px;
      margin:8px 0;
    }

    .campaign-rewards p{
      font-size:12px;
      color:#aaa;
      line-height:1.5;
    }

    .campaign-emblem{
      text-align:center;
      color:#c084fc;
      font-size:64px;
      text-shadow:0 0 25px #a855f7;
    }

    .campaign-reward-button{
      display:block;
      width:100%;
      padding:14px 8px;
      margin-top:10px;
      border-radius:12px;
      background:#a855f719;
      border:1px solid #a855f766;
      color:#e9d5ff;
      font-weight:700;
    }

    .campaign-reward-button:disabled{
      opacity:.4;
    }

    .campaign-reward-button.active{
      border-color:#22c55e;
    }

    @keyframes crownGlow{
      0%,100%{
        filter:brightness(1);
      }
      50%{
        filter:brightness(1.2);
      }
    }
  `;

  document.head.appendChild(style);

  const oldRender=render;

  render=function(...args){

    const result=oldRender(...args);

    const profile=app.querySelector(
      '.osw-profile'
    );

    if(!profile)return result;

    const available=unlocked();
    const r=selected();

    if(available){

      const avatar=profile.querySelector(
        '.op-avatar'
      );

      const title=profile.querySelector(
        '.op-title'
      );

      if(avatar&&r.frame){
        avatar.classList.add('campaign-crown');
      }

      if(title&&r.title){

        title.classList.add('campaign-title');

        title.textContent=
          '♛ Властелин Черниковки';
      }
    }

    if(profile.querySelector('#nickname')){

      const panel=profile.querySelector(
        '.op-panel'
      );

      if(panel){

        const box=document.createElement('div');

        box.className='campaign-rewards';

        box.innerHTML=`
          <div class="campaign-emblem">♛</div>

          <h3>Обсидиановая корона</h3>

          <p>
            Эксклюзивные награды кампании
            «Район помнит своих».
          </p>

          <p>
            ${available
              ?'Кампания пройдена!'
              :'🔒 Пройди все 30 уровней'}
          </p>

          <button
            class="campaign-reward-button
              ${available&&r.frame?'active':''}"
            ${available?'':'disabled'}
            onclick="oswCampaignReward('frame')">

            ${available&&r.frame?'✓ ':''}
            Рамка «Обсидиановая корона»

          </button>

          <button
            class="campaign-reward-button
              ${available&&r.title?'active':''}"
            ${available?'':'disabled'}
            onclick="oswCampaignReward('title')">

            ${available&&r.title?'✓ ':''}
            Титул «Властелин Черниковки»

          </button>
        `;

        panel.appendChild(box);
      }
    }

    return result;
  };

  render();

  console.log(
    'OSW Campaign Rewards 0.7.1 loaded'
  );

})();
