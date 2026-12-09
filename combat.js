
/* CHERNIKOVKA: LEGENDS 0.5
   Combat Update
   Obsidian Software Works */

(()=>{
  const style=document.createElement('style');

  style.textContent=`
    .fighter{
      position:relative;
      isolation:isolate;
    }

    .fighter img{
      transition:filter .2s,transform .2s;
    }

    .osw-attack{
      animation:oswAttack .35s ease;
    }

    .osw-impact{
      animation:oswImpact .4s ease;
    }

    .osw-skill{
      animation:oswSkill .55s ease;
    }

    .osw-heal{
      animation:oswHeal .5s ease;
    }

    .osw-evade{
      animation:oswEvade .4s ease;
    }

    .osw-damage{
      position:absolute;
      top:30%;
      left:50%;
      z-index:20;
      pointer-events:none;
      white-space:nowrap;
      font-size:32px;
      font-weight:900;
      color:#ff4545;
      text-shadow:
        0 2px 3px #000,
        0 0 12px #ff333388;
      animation:oswFloat .85s ease forwards;
    }

    .osw-damage.healing{
      color:#4ade80;
    }

    .osw-damage.evade{
      color:#67e8f9;
      font-size:18px;
    }

    .osw-damage.skill{
      color:#c084fc;
      font-size:17px;
    }

    .fighter .hp-fill,
    .fighter .bar i,
    .fighter .hp-bar div{
      transition:width .45s ease;
    }

    @keyframes oswAttack{
      0%,100%{transform:translateX(0)}
      40%{transform:scale(1.05) translateY(-8px)}
    }

    @keyframes oswImpact{
      0%,100%{
        transform:translateX(0);
        filter:none;
      }
      20%,60%{
        transform:translateX(-5px);
        filter:brightness(1.4) saturate(2);
      }
      40%,80%{
        transform:translateX(5px);
        filter:sepia(1) saturate(8);
      }
    }

    @keyframes oswSkill{
      0%,100%{box-shadow:none}
      50%{
        box-shadow:
          0 0 25px #a855f7,
          inset 0 0 20px #a855f766;
      }
    }

    @keyframes oswHeal{
      0%,100%{box-shadow:none}
      50%{
        box-shadow:0 0 25px #22c55e;
      }
    }

    @keyframes oswEvade{
      0%,100%{
        transform:translateX(0);
        opacity:1;
      }
      50%{
        transform:translateX(12px);
        opacity:.35;
      }
    }

    @keyframes oswFloat{
      0%{
        opacity:0;
        transform:translate(-50%,10px) scale(.6);
      }
      20%{
        opacity:1;
        transform:translate(-50%,-10px) scale(1.1);
      }
      70%{opacity:1}
      100%{
        opacity:0;
        transform:translate(-50%,-75px);
      }
    }

    .osw-no-motion .osw-damage{
      display:none;
    }
  `;

  document.head.appendChild(style);

  const effects=[];

  function enabled(){
    return !document.documentElement
      .classList.contains('osw-no-motion');
  }

  function side(c){
    if(!battle)return -1;

    if(battle.player.includes(c))return 0;
    if(battle.enemy.includes(c))return 1;

    return -1;
  }

  function queue(c,kind,text=''){
    if(!enabled())return;

    const index=side(c);

    if(index<0)return;

    effects.push({
      index,
      kind,
      text
    });
  }

  function animate(el,name){
    if(!el)return;

    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);

    setTimeout(()=>{
      el.classList.remove(name);
    },600);
  }

  function floating(el,text,kind){
    if(!el||!text)return;

    const n=document.createElement('span');

    n.className='osw-damage '+kind;
    n.textContent=text;

    el.appendChild(n);

    setTimeout(()=>n.remove(),900);
  }

  const baseDamage=damage;

  damage=function(a,d,...args){
    const before=d.hp;

    const result=baseDamage(a,d,...args);

    const amount=Math.max(0,before-d.hp);

    queue(a,'attack');

    if(amount>0){
      queue(d,'impact','−'+amount);
    }else if(d.hp===before){
      queue(d,'evade','УКЛОНЕНИЕ');
    }

    return result;
  };

  const baseAbility=ability;

  ability=function(a,d,...args){
    const before=a.hp;

    queue(a,'skill',a.skill);

    const result=baseAbility(a,d,...args);

    const healed=Math.max(0,a.hp-before);

    if(healed>0){
      queue(a,'heal','+'+healed);
    }

    return result;
  };

  const baseRender=render;

  render=function(...args){
    const result=baseRender(...args);

    const fighters=app.querySelectorAll('.fighter');

    const pending=effects.splice(0);

    if(!enabled()||fighters.length<2){
      return result;
    }

    pending.forEach((effect,i)=>{
      const el=fighters[effect.index];

      setTimeout(()=>{
        if(!el||!el.isConnected)return;

        animate(el,'osw-'+effect.kind);

        const kind=
          effect.kind==='heal'?'healing':
          effect.kind==='evade'?'evade':
          effect.kind==='skill'?'skill':'';

        floating(el,effect.text,kind);

      },i*65);
    });

    return result;
  };

  render();

  console.log('OSW Combat Update 0.5 loaded');

})();
