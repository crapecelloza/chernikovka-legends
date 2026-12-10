
/*
 * CHERNIKOVKA: LEGENDS 0.2
 * Legends Update
 * Obsidian Software Works
 */

CHARACTERS.push(
{
  id:'danil',
  name:'Данил',
  role:'Ассасин',
  rarity:'epic',
  hp:320,
  atk:95,
  def:20,
  spd:180,
  skill:'Фантом',
  kind:'phantom',
  description:'Уклонение от следующего удара и контратака с 200% урона. Пассивно: 20% шанс уклонения от обычной атаки.',
  quote:'Сначала поймай меня.',
  image:'./danil.webp'
},
{
  id:'ilnar',
  name:'Ильнар',
  role:'Хаос',
  rarity:'epic',
  hp:350,
  atk:100,
  def:65,
  spd:95,
  skill:'Непредсказуемый удар',
  kind:'chaos',
  description:'Наносит от 120% до 250% обычного урона.',
  quote:'Ща нормально всё будет.',
  image:'./ilnar.webp'
},
{
  id:'akim',
  name:'Аким',
  role:'Боец',
  rarity:'legendary',
  hp:400,
  atk:155,
  def:80,
  spd:65,
  skill:'Без тормозов',
  kind:'rage',
  description:'250% урона. Собственная защита снижается на 40% до следующего хода.',
  quote:'Я тебя щас наебашу, попрошайка!',
  image:'./akim.webp',
  cooldown:4
},
{
  id:'mustafa',
  name:'Мустафа',
  role:'Тактик',
  rarity:'rare',
  hp:340,
  atk:95,
  def:75,
  spd:100,
  skill:'Хитрый ход',
  kind:'tactic',
  description:'130% урона. Снижает защиту противника на 40% на два хода.',
  quote:'Самса будиш?',
  image:'./mustafa.webp'
},
{
  id:'insaf',
  name:'Инсаф',
  role:'Танк',
  rarity:'legendary',
  hp:520,
  atk:105,
  def:140,
  spd:40,
  skill:'Крепость Максимовки',
  kind:'fortress',
  description:'Снижает входящий урон на 80% на два хода и восстанавливает 15% здоровья.',
  quote:'Максимовка своих не бросает.',
  image:'./insaf.webp',
  cooldown:4
},
{
  id:'danis',
  name:'Данис',
  role:'Боец',
  rarity:'legendary',
  hp:430,
  atk:135,
  def:100,
  spd:85,
  skill:'Последний рубеж',
  kind:'laststand',
  description:'180% урона. При здоровье ниже 30% наносит 250% урона.',
  quote:'Я тут кое-что проебал.',
  image:'./danis.webp',
  cooldown:4
}
);

ARENAS.push({
  name:'Максимовка',
  desc:'Крепость северных окраин'
});

const oldDamage = damage;

damage = function(a,d,m=1,pierce=false,counter=false){

  if(d.phantom && !counter){
    d.phantom = false;

    log(d.name + ' исчезает и уклоняется!');

    damage(d,a,2,false,true);

    return 0;
  }

  if(
    d.id === 'danil' &&
    m === 1 &&
    !counter &&
    Math.random() < .20
  ){
    log(d.name + ' уклоняется!');
    return 0;
  }

  const originalDef = d.def;
  const originalGuard = d.guard;

  if(d.armorBreak > 0){
    d.def = Math.round(d.def * .6);
  }

  if(d.fortress > 0){
    d.guard = Math.max(d.guard,.8);
  }

  try {
    return oldDamage(a,d,m,pierce);
  } finally {
    d.def = originalDef;

    if(d.fortress > 0){
      d.guard = 0;
    }
  }
};

const oldAbility = ability;

ability = function(a,d){

  const special = [
    'phantom',
    'chaos',
    'rage',
    'tactic',
    'fortress',
    'laststand'
  ];

  if(!special.includes(a.kind)){
    return oldAbility(a,d);
  }

  a.cd = (a.cooldown || 3) + 1;

  log(a.name + ': «' + a.quote + '»');
  log('Способность: ' + a.skill);

  switch(a.kind){

    case 'phantom':
      a.phantom = true;
      log('Фантом готов к контратаке.');
      break;

    case 'chaos':
      damage(a,d,1.2 + Math.random()*1.3);
      break;

    case 'rage':
      damage(a,d,2.5);
      a.armorBreak = 2;
      break;

    case 'tactic':
      damage(a,d,1.3);
      d.armorBreak = 2;
      log('Защита противника снижена.');
      break;

    case 'fortress':
      a.fortress = 3;

      const heal = Math.min(
        a.maxHP-a.hp,
        Math.round(a.maxHP*.15)
      );

      a.hp += heal;

      log('Крепость активирована.');
      log('Восстановлено ' + heal + ' HP');
      break;

    case 'laststand':
      damage(
        a,d,
        a.hp/a.maxHP < .3 ? 2.5 : 1.8
      );
      break;
  }
};

const oldTick = tick;

tick = function(c){

  oldTick(c);

  if(c.armorBreak > 0){
    c.armorBreak--;
  }

  if(c.fortress > 0){
    c.fortress--;
  }
};

const oldShowCharacter = showCharacter;

showCharacter = function(id){

  oldShowCharacter(id);

  const c = find(id);

  const tags = document.querySelectorAll(
    '#modalContent .tag'
  );

  tags.forEach(tag=>{
    if(tag.textContent.includes('Перезарядка')){
      tag.textContent =
        'Перезарядка: ' +
        (c.cooldown || 3) +
        ' хода';
    }
  });
};

const legendsStyle =
  document.createElement('style');

legendsStyle.textContent = `
.character .portrait {
  height:auto;
  aspect-ratio:3/4;
  position:relative;
}

.character .portrait img {
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
  object-position:center;
}

.character {
  box-shadow:
    0 0 16px color-mix(
      in srgb,
      var(--rarity) 12%,
      transparent
    );
}

.modal-inner .portrait {
  height:auto;
  aspect-ratio:3/4;
  max-height:340px;
}

.character .stats > div {
  padding:8px 2px;
  background:#ffffff06;
  border-radius:8px;
}

.character .rarity {
  letter-spacing:.5px;
  text-transform:uppercase;
}

.fighter .portrait {
  position:relative;
  height:auto;
  aspect-ratio:3/4;
}

.fighter .portrait img {
  position:absolute;
  inset:0;
  object-fit:cover;
  object-position:center;
}

.character.locked .portrait {
  filter:brightness(.5);
}

.modal-inner {
  overscroll-behavior:contain;
}
`;

document.head.append(legendsStyle);

const oldRender = render;

render = function(){

  oldRender();

  const footer = app.querySelector('footer');

  if(footer){
    footer.innerHTML =
      'CHERNIKOVKA: LEGENDS · 0.2 ALPHA' +
      '<br><br>Obsidian Software Works © 2026';
  }

  app.querySelectorAll('.tile small')
    .forEach(el=>{
      if(el.textContent === '5 локаций'){
        el.textContent = ARENAS.length + ' локаций';
      }
    });
};

render();

const allowed = [
  'damir','danil','ilnar',
  'akim','mustafa','insaf','danis'
];

for(let i=CHARACTERS.length-1;i>=0;i--){
  if(!allowed.includes(CHARACTERS[i].id)){
    CHARACTERS.splice(i,1);
  }
}

function cleanRoster(s){
  for(const id of Object.keys(s.owned)){
    if(!allowed.includes(id)){
      delete s.owned[id];
    }
  }

  const starters=['damir','danil','ilnar'];

  for(const id of starters){
    if(!s.owned[id]){
      s.owned[id]={level:1,copies:0};
    }
  }

  s.team=s.team.filter(
    id=>allowed.includes(id)&&s.owned[id]
  );

  for(const id of starters){
    if(s.team.length>=3) break;
    if(!s.team.includes(id)){
      s.team.push(id);
    }
  }

  return s;
}

const originalFresh=fresh;
fresh=function(){
  return cleanRoster(originalFresh());
};

cleanRoster(data);

RARITIES.common.chance=0;
RARITIES.rare.chance=50;
RARITIES.epic.chance=35;
RARITIES.legendary.chance=15;
RARITIES.mythic.chance=0;
RARITIES.unique.chance=0;

save();
render();
// OSW — Dark Phonk Audio

const bgMusic = new Audio('./phonk.mp3');

bgMusic.loop = true;
bgMusic.volume = 0.25;
bgMusic.preload = 'auto';

let musicEnabled =
  localStorage.getItem('cl_music') !== 'off';

const musicButton = document.createElement('button');

musicButton.textContent =
  musicEnabled ? '♫' : '♪̸';

musicButton.style.cssText = `
  position:fixed;
  top:85px;
  right:14px;
  width:42px;
  height:42px;
  border-radius:12px;
  background:#17171f;
  border:1px solid #a855f7;
  color:#c084fc;
  font-size:22px;
  z-index:999;
`;

document.body.appendChild(musicButton);

function startMusic(){
  if(musicEnabled && !document.hidden){
    bgMusic.play().catch(()=>{});
  }
}

document.addEventListener('click', startMusic);

musicButton.onclick = function(e){
  e.stopPropagation();

  musicEnabled = !musicEnabled;

  localStorage.setItem(
    'cl_music',
    musicEnabled ? 'on' : 'off'
  );

  musicButton.textContent =
    musicEnabled ? '♫' : '♪̸';

  if(musicEnabled){
    startMusic();
  }else{
    bgMusic.pause();
  }
};

document.addEventListener(
  'visibilitychange',()=>{
    if(document.hidden){
      bgMusic.pause();
    }else{
      startMusic();
    }
  }
);

// OSW — Arena Visual Update 0.3

const arenaImages = {
  'Чёрный квадрат':'black-square.webp',
  'Черный квадрат':'black-square.webp',
  'Первомайская':'pervomayskaya.webp',
  'Парк Победы':'victory-park.webp',
  'ДК Орджоникидзе':'ordzhonikidze.webp',
  'Дворы Черниковки':'chernikovka-yards.webp',
  'Максимовка':'maksimovka.webp',
  'Новая Максимовка':'maksimovka.webp'
};

ARENAS.forEach(a=>{
  if(a.name==='Максимовка'){
    a.name='Новая Максимовка';
  }
});

const originalBattleView = battleView;

battleView = function(){
  const content = originalBattleView();

  if(!battle || !battle.arena){
    return content;
  }

  const name = typeof battle.arena === 'string'
    ? battle.arena
    : battle.arena.name;

  const image = arenaImages[name];

  if(!image) return content;

  return `
    <div class="arena-scene">
      <img src="./${image}" alt="">
      <div class="arena-shade"></div>
      <div class="arena-title">
        <small>БОЕВАЯ АРЕНА</small>
        <strong>${name}</strong>
      </div>
    </div>
    ${content}
  `;
};

const arenaStyle = document.createElement('style');

arenaStyle.textContent = `
.arena-scene {
  position:relative;
  width:100%;
  aspect-ratio:3/2;
  overflow:hidden;
  border-radius:18px;
  margin-bottom:16px;
  border:1px solid #a855f755;
  background:#17171f;
  box-shadow:0 6px 25px #0006;
}

.arena-scene img {
  width:100%;
  height:100%;
  object-fit:cover;
  display:block;
}

.arena-shade {
  position:absolute;
  inset:0;
  background:linear-gradient(
    transparent 35%,
    #09090ddd 100%
  );
}

.arena-title {
  position:absolute;
  bottom:16px;
  left:16px;
  right:16px;
}

.arena-title small {
  display:block;
  color:#c084fc;
  font-size:10px;
  letter-spacing:3px;
  font-weight:700;
}

.arena-title strong {
  display:block;
  color:white;
  font-size:24px;
  margin-top:5px;
  text-shadow:0 2px 8px #000;
}
`;

document.head.appendChild(arenaStyle);

render();
// OSW — Chest Visual Update

const chestStyle = document.createElement('style');

chestStyle.textContent = `
.osw-chest {
  width:100%;
  aspect-ratio:1/1;
  object-fit:cover;
  display:block;
  border-radius:16px;
  margin-bottom:14px;
  border:1px solid #a855f766;
  box-shadow:0 0 20px #a855f722;
  transition:transform .2s;
}

.osw-chest.premium {
  border-color:#eab30888;
  box-shadow:0 0 24px #eab30833;
}

.osw-chest:active {
  transform:scale(.97);
}

.chest-opening {
  animation:chestShake .45s ease;
}

@keyframes chestShake {
  0%,100% {transform:translateX(0)}
  20%,60% {transform:translateX(-5px)}
  40%,80% {transform:translateX(5px)}
}
`;

document.head.appendChild(chestStyle);

const renderBeforeChests = render;

render = function(){
  renderBeforeChests();

  app.querySelectorAll('h2,h3,h4').forEach(h=>{
    const name = h.textContent.toLowerCase();

    if(!name.includes('сундук')) return;

    const premium = name.includes('премиаль');
    const standard = name.includes('обычн');

    if(!premium && !standard) return;

    const parent = h.parentElement;

    if(parent.querySelector('.osw-chest')) return;

    const img = document.createElement('img');

    img.src = premium
      ? './chest-premium.webp'
      : './chest-standard.webp';

    img.className = premium
      ? 'osw-chest premium'
      : 'osw-chest';

    img.alt = h.textContent;

    parent.insertBefore(img,h);

    img.onclick = ()=>{
      img.classList.remove('chest-opening');
      void img.offsetWidth;
      img.classList.add('chest-opening');
    };
  });
};

render();
