/* CHERNIKOVKA: LEGENDS — COMBAT REVOLUTION
 * Obsidian Software Works | 0.9.6 experimental PvE core
 */
(()=>{
'use strict';
const W=window;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const n=(v,d=0)=>Number.isFinite(v)?v:d;
const copy=v=>JSON.parse(JSON.stringify(v));
const CONFIG=Object.freeze({activeCost:30,ultimateCost:80,maxTurns:80,guardReduction:55,attackEnergy:23,guardEnergy:31,turnEnergy:10});
const DIFFICULTIES=Object.freeze({easy:{scale:.85,skill:.35},normal:{scale:1,skill:.7},hard:{scale:1.12,skill:.9},nightmare:{scale:1.25,skill:1}});
const other=s=>s==='player'?'enemy':'player';
const alive=f=>f&&f.hp>0;
const ratio=f=>f.hp/f.maxHP;
const catalog=id=>W.OSW_CHARACTERS.find(c=>c.id===id);
const total=(f,k)=>f.effects.reduce((a,e)=>a+n(e[k]),0);
const has=(f,k)=>f.effects.some(e=>e[k]);
class BattleEngine{
 constructor(o={}){
  this.random=typeof o.random==='function'?o.random:Math.random;
  this.difficulty=DIFFICULTIES[o.difficulty]?o.difficulty:'normal';
  this.arena=o.arena||'black-square';this.normalized=!!o.normalized;
  this.turn=1;this.over=false;this.winner=null;this.reason=null;this.events=[];this.log=[];this.busy=false;
  this.teams={};this.active={player:0,enemy:0};this.usedItems={};this.items={};this.usedCount=0;
  for(const side of ['player','enemy']){
   const ids=o[side];if(!Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3||!ids.every(catalog))throw Error('Invalid team: '+side);
   if(side==='player'&&o.owned&&!ids.every(id=>o.owned.includes(id)))throw Error('Unowned fighter');
   this.teams[side]=ids.map(id=>this.fighter(id,side));
  }
  this.maxItems=3+clamp(Math.max(...this.teams.player.map(f=>n(f.gear.extraConsumableSlots)+n(f.skills.passive?.extraConsumableSlots))),0,3);
  let left=this.maxItems;
  const stock=W.OSW_INVENTORY.getData().consumables;
  if(!this.normalized)for(const [id,count] of Object.entries(o.consumables||{})){
   const item=W.OSW_ITEMS[id];if(item?.type!=='consumable'||!Number.isSafeInteger(count)||count<=0)continue;
   const q=Math.min(left,count,n(stock[id]));if(q>0){this.items[id]=q;left-=q;}
  }
  for(const side of ['player','enemy'])this.initial(side);
  this.currentSide=this.speed(this.getActive('player'))>=this.speed(this.getActive('enemy'))?'player':'enemy';
  this.emit('start',{arena:this.arena});this.startTurn();
 }
 fighter(id,side){
  const c=catalog(id), normalized=this.normalized||side==='enemy';
  const s=W.OSW_PROGRESSION.getStats(id,normalized), gear=normalized?{}:W.OSW_INVENTORY.equipmentBonuses(id);
  const scale=side==='enemy'&&!this.normalized?DIFFICULTIES[this.difficulty].scale:1;
  const hp=Math.max(1,Math.round(s.hp*scale));
  return {id,uid:side+':'+id,side,name:c.name,image:c.image,role:c.role,rarity:c.rarity,level:s.level,stars:s.stars,hp,maxHP:hp,atk:s.atk*scale,def:s.def*scale,spd:s.spd,maxEnergy:Math.max(100,n(s.energy,100)),energy:50,maxResilience:Math.max(40,n(s.resilience,100)),resilience:Math.max(40,n(s.resilience,100)),crit:n(s.crit),dodge:n(s.dodge),resistance:n(s.debuffResistance),penetration:n(s.armorPenetration),gear,skills:copy(W.OSW_ABILITIES[id]||{}),effects:[],shield:0,guard:false,broken:false,cooldown:0,ultimateCooldown:0,nextDodge:false,counter:0,protection:0,blockedFirst:false,afterDodge:0,stats:{damage:0,received:0,healing:0,kills:0,criticals:0,dodges:0,skills:0,ultimates:0,items:0}};
 }
 chance(p){return this.random()*100<clamp(p,0,100);}
 emit(type,p={}){this.events.push({type,turn:this.turn,...p});if(this.events.length>300)this.events.shift();}
 say(text){this.log.unshift({turn:this.turn,text});this.log=this.log.slice(0,100);}
 getActive(side){return this.teams[side][this.active[side]];}
 living(side){return this.teams[side].filter(alive);}
 energy(f,v){f.energy=clamp(f.energy+v,0,f.maxEnergy);}
 resilience(f,v){f.resilience=clamp(f.resilience+v,0,f.maxResilience);if(f.resilience===0&&!f.broken&&alive(f)){f.broken=true;this.emit('break',{target:f.uid});this.say(f.name+' теряет стойкость.');}}
 attack(f){const p=f.skills.passive||{};return Math.max(1,f.atk*(1+clamp(total(f,'attackBonus')-total(f,'attackReduction')+n(p.attackPerLost20HP)*Math.floor((1-ratio(f))*5)+(f.id==='akim'&&ratio(f)<.35?25:0)+f.afterDodge,-80,150)/100));}
 defense(f){return Math.max(0,f.def*(1+clamp(total(f,'defenseBonus')-total(f,'defenseReduction')+(ratio(f)<.35?n(f.skills.passive?.lowHealthDefenseBonus):0),-90,150)/100));}
 speed(f){return Math.max(1,f.spd*(1+clamp(total(f,'speedBonus')-total(f,'speedReduction'),-90,150)/100));}
 initial(side){const team=this.teams[side];for(const f of team){const p=f.skills.passive||{};f.shield=Math.round(f.maxHP*n(p.initialShield)/100);if(p.arena===this.arena){f.spd*=1+n(p.speedBonus)/100;f.maxResilience+=n(p.resilienceBonus);}for(const a of team)a.maxResilience+=n(p.teamResilience);}
  for(const s of W.OSW_SYNERGIES||[]){const ids=s.characters||[];if(ids.length&&ids.every(id=>team.some(f=>f.id===id)))for(const f of team.filter(f=>ids.includes(f.id))){f.atk*=1+n(s.attackBonus)/100;f.def*=1+n(s.defenseBonus)/100;f.maxResilience+=n(s.resilienceBonus);}}
  for(const f of team)f.resilience=f.maxResilience;
 }
 effect(f,key,values,duration=1,negative=true){if(!alive(f))return false;const p=f.skills.passive||{};if(negative){if(p.blockFirstDebuff&&!f.blockedFirst){f.blockedFirst=true;this.say(f.name+' блокирует эффект.');return false;}if(this.chance(clamp(f.resistance+n(p.debuffResistance)+f.resilience*.15+(f.id==='damir'?20:0),0,70))){this.say(f.name+' сопротивляется.');return false;}}
  f.effects=f.effects.filter(e=>e.key!==key);f.effects.push({key,...values,negative,remaining:Math.max(1,duration-(negative?n(p.debuffDurationReduction):0)),applied:this.turn});this.emit('effect',{target:f.uid,key});return true;
 }
 cleanse(f,count=1,negative=true){let removed=0;f.effects=f.effects.filter(e=>{if(e.negative===negative&&removed<count){removed++;return false;}return true;});return removed;}
 heal(f,pct,source=f){if(!alive(f))return 0;const amount=Math.max(0,Math.min(f.maxHP-f.hp,Math.round(f.maxHP*pct/100*(source.side==='enemy'?.8:1))));f.hp+=amount;source.stats.healing+=amount;this.emit('heal',{target:f.uid,amount});return amount;}
 damage(a,b,pct=100,o={}){if(!alive(a)||!alive(b))return 0;const p=b.skills.passive||{};
  if(!o.unavoidable&&(b.nextDodge||this.chance(clamp(b.dodge+n(p.dodge),0,60)))){b.nextDodge=false;b.stats.dodges++;b.afterDodge=n(p.bonusAfterDodge);this.energy(b,n(p.energyOnDodge,5));this.emit('dodge',{target:b.uid});const counter=b.counter;b.counter=0;if(counter&&!o.counter)this.damage(b,a,counter,{unavoidable:true,counter:true});return 0;}
  const pen=clamp(a.penetration+n(o.armorPenetration),0,85);let d=this.attack(a)*pct/100*(pct===100&&Object.keys(o).length===0?1.3:1.2)*100/(100+this.defense(b)*(1-pen/100));d*=.94+this.random()*.12;
  if(a.skills.counters?.includes(b.id))d*=1.1;if(b.broken)d*=1.25;if(a.id==='mustafa'&&b.effects.some(e=>e.negative))d*=1.1;
  const crit=this.chance(clamp(8+a.crit,0,65));if(crit){d*=1.5;a.stats.criticals++;this.resilience(b,n(p.resilienceOnCrit));}
  if(b.guard){d*=.45;b.guard=false;}d*=1-clamp(total(b,'damageReduction'),0,85)/100;d=Math.max(1,Math.round(d));const absorbed=Math.min(b.shield,d);b.shield-=absorbed;d=Math.min(b.hp,d-absorbed);b.hp-=d;a.stats.damage+=d;b.stats.received+=d;a.afterDodge=0;this.resilience(b,-Math.round(d*.12)-n(o.resilienceDamage)-n(a.gear.resilienceDamage));this.energy(b,Math.min(12,d*.08));this.emit('damage',{source:a.uid,target:b.uid,amount:d,critical:crit,absorbed});this.say(a.name+' → '+b.name+': '+d+' урона'+(crit?' (крит)':'')+'.');
  if(!alive(b)){a.stats.kills++;b.effects=[];this.emit('defeat',{target:b.uid});for(const f of this.living(b.side)){const bonus=n(f.skills.passive?.attackOnAllyDefeat);if(bonus)this.effect(f,'ally-loss',{attackBonus:bonus},3,false);}}return d;
 }
 skill(a,b,s){const allies=this.living(a.side),enemies=this.living(b.side),duration=n(s.duration,2);let pct=n(s.damage);if(s.minDamage!==undefined)pct=s.minDamage+this.random()*(s.maxDamage-s.minDamage);if(ratio(a)<.3&&s.lowHealthDamage)pct=s.lowHealthDamage;if(ratio(b)<.25&&s.finishingDamage)pct=s.finishingDamage;
  if(s.hits){for(let i=0;i<s.hits&&alive(a)&&alive(b);i++)this.damage(a,b,n(s.damagePerHit,100),s);}else if(pct)this.damage(a,b,pct,s);
  if(!alive(a))return;
  if(s.dodge===100)a.nextDodge=true;if(s.counterDamage)a.counter=s.counterDamage;
  if(s.heal)this.heal(a,s.heal);if(s.energy)this.energy(a,s.energy);if(s.resilience)this.resilience(a,s.resilience);
  if(s.selfEnergyLoss)this.energy(a,-s.selfEnergyLoss);if(s.selfResilienceLoss)this.resilience(a,-s.selfResilienceLoss);
  if(s.selfDefenseReduction)this.effect(a,'self-armor',{defenseReduction:s.selfDefenseReduction},duration,true);
  const buff={};for(const k of ['damageReduction','defenseBonus','attackBonus','speedBonus'])if(s[k])buff[k]=s[k];if(Object.keys(buff).length)this.effect(a,'skill-buff',buff,duration,false);
  const debuff={};for(const k of ['attackReduction','defenseReduction','speedReduction'])if(s[k])debuff[k]=s[k];if(Object.keys(debuff).length)this.effect(b,'skill-debuff',debuff,duration);
  for(const k of ['stun','skillBlock','swapBlock','itemBlock'])if(s[k])this.effect(b,k,{[k]:true},s[k]);
  if(s.resilienceReduction)this.resilience(b,-b.maxResilience*s.resilienceReduction/100);
  if(s.debuff){const d=W.OSW_DEBUFFS?.[s.debuff];if(d)this.effect(b,s.debuff,d,n(d.duration,duration));}
  if(s.removeBuffs)this.cleanse(b,99,false);if(s.enemyCooldownIncrease)b.cooldown+=s.enemyCooldownIncrease;
  for(const f of allies){if(s.teamHeal)this.heal(f,s.teamHeal,a);if(s.cleanse)this.cleanse(f,s.cleanse);if(s.teamEnergy)this.energy(f,s.teamEnergy);if(s.teamResilience)this.resilience(f,s.teamResilience);if(s.teamShield)f.shield=Math.min(f.maxHP, f.shield+Math.round(f.maxHP*s.teamShield/100));const v={};if(s.teamAttackBonus)v.attackBonus=s.teamAttackBonus;if(s.teamSpeedBonus)v.speedBonus=s.teamSpeedBonus;if(s.teamDamageReduction)v.damageReduction=s.teamDamageReduction;if(s.allyDamageReduction&&f!==a)v.damageReduction=s.allyDamageReduction;if(Object.keys(v).length)this.effect(f,'team-buff',v,duration,false);}
  for(const f of enemies){if(s.removeTeamBuffs)this.cleanse(f,s.removeTeamBuffs,false);if(s.enemyTeamEnergyLoss)this.energy(f,-s.enemyTeamEnergyLoss);}
 }
 startTurn(){if(this.over)return;const f=this.getActive(this.currentSide);f.guard=false;this.energy(f,CONFIG.turnEnergy);this.resilience(f,12);f.cooldown=Math.max(0,f.cooldown-1);f.ultimateCooldown=Math.max(0,f.ultimateCooldown-1);if(f.protection>0)f.protection--;this.emit('turnStart',{side:this.currentSide});}
 actions(){if(this.over)return [];const f=this.getActive(this.currentSide);if(has(f,'stun')||has(f,'skipTurn')||f.broken)return [{type:'skip'}];const out=[{type:'attack'},{type:'guard'}];if(!has(f,'skillBlock')){if(f.skills.active&&f.cooldown===0&&f.energy>=CONFIG.activeCost)out.push({type:'skill'});if(f.skills.ultimate&&f.ultimateCooldown===0&&f.energy>=CONFIG.ultimateCost)out.push({type:'ultimate'});}if(!has(f,'swapBlock'))this.teams[f.side].forEach((a,i)=>{if(alive(a)&&i!==this.active[f.side])out.push({type:'swap',target:i});});if(f.side==='player'&&!has(f,'itemBlock'))for(const [id,count] of Object.entries(this.items)){const item=W.OSW_ITEMS[id];if(count>0&&item&&item.combatEffect!==false&&(!item.characters||item.characters.includes(f.id)))out.push({type:'item',id});}return out;}
 useItem(f,id){const item=W.OSW_ITEMS[id];this.items[id]--;this.usedItems[id]=(this.usedItems[id]||0)+1;this.usedCount++;f.stats.items++;if(item.heal)this.heal(f,item.heal);if(item.energy)this.energy(f,item.energy);if(item.resilience)this.resilience(f,item.resilience);if(item.removeWeakness){f.effects=f.effects.filter(e=>e.key!=='weakness');f.protection=n(item.protectionTurns,4);}if(item.randomEffect){if(this.chance(50))this.energy(f,15);else{const d=W.OSW_DEBUFFS?.[item.debuff];if(d)this.effect(f,item.debuff,d,n(d.duration,1));}}this.emit('item',{target:f.uid,id});}
 step(action,side=this.currentSide){if(this.over||this.busy||side!==this.currentSide)return {ok:false,reason:'Invalid turn'};if(!action||!this.actions().some(a=>a.type===action.type&&a.target===action.target&&a.id===action.id))return {ok:false,reason:'Invalid action'};this.busy=true;try{const f=this.getActive(side),b=this.getActive(other(side));switch(action.type){case 'attack':this.damage(f,b);this.energy(f,CONFIG.attackEnergy);break;case 'guard':f.guard=true;this.energy(f,CONFIG.guardEnergy);this.resilience(f,20);break;case 'skill':case 'ultimate':{const ult=action.type==='ultimate',s=f.skills[ult?'ultimate':'active'];this.energy(f,-(ult?CONFIG.ultimateCost:CONFIG.activeCost));if(ult){f.ultimateCooldown=4;f.stats.ultimates++;}else{f.cooldown=Math.max(1,n(s.cooldown,3)-Math.floor(n(f.gear.cooldownBonus)/10));f.stats.skills++;}this.say(f.name+': '+s.name);this.skill(f,b,s);break;}case 'swap':this.active[side]=action.target;this.emit('swap',{side,target:this.getActive(side).uid});break;case 'item':this.useItem(f,action.id);break;case 'skip':if(f.broken){f.broken=false;f.resilience=Math.min(f.maxResilience,45);}this.say(f.name+' пропускает ход.');break;}
  f.effects=f.effects.filter(e=>{if(e.applied!==this.turn)e.remaining--;return e.remaining>0;});this.resolve();if(!this.over){if(this.turn>=CONFIG.maxTurns){const score=s=>this.teams[s].reduce((v,x)=>v+ratio(x),0);const diff=score('player')-score('enemy');this.finish(Math.abs(diff)<1e-8?'draw':diff>0?'player':'enemy','limit');}else{this.turn++;this.currentSide=other(side);this.startTurn();}}return {ok:true,state:this.getState()};}finally{this.busy=false;}}
 resolve(){for(const side of ['player','enemy']){if(!this.living(side).length){this.finish(other(side),'defeat');return;}if(!alive(this.getActive(side))){this.active[side]=this.teams[side].findIndex(alive);this.emit('autoSwap',{side,target:this.getActive(side).uid});}}}
 aiAction(){if(this.currentSide!=='enemy'||this.over)return null;const actions=this.actions(),f=this.getActive('enemy'),b=this.getActive('player');const intelligence=DIFFICULTIES[this.difficulty].skill;if(this.random()>intelligence)return actions[Math.floor(this.random()*actions.length)];const score=a=>{switch(a.type){case 'skip':return 1000;case 'attack':return 40+Math.min(30,this.attack(f)/Math.max(1,b.hp)*30);case 'guard':return f.energy<30?55:ratio(f)<.25?42:15;case 'skill':case 'ultimate':{const s=f.skills[a.type==='skill'?'active':'ultimate'];return 35+n(s.damage,n(s.maxDamage,n(s.hits)*n(s.damagePerHit)))*.16+n(s.heal)*(1-ratio(f))*2+n(s.teamHeal)*this.living('enemy').reduce((v,x)=>v+1-ratio(x),0)+n(s.stun)*15+n(s.damageReduction)*.3+n(s.dodge)*.25+n(s.energy)*.4+n(s.skillBlock)*10;}case 'swap':{const x=this.teams.enemy[a.target];return 15+(ratio(x)-ratio(f))*55+(x.skills.counters?.includes(b.id)?25:0)-(ratio(f)>.6?25:0);}default:return 0;}};return actions.map(a=>({a,s:score(a)+this.random()*8})).sort((a,b)=>b.s-a.s)[0].a;}
 enemyTurn(){const a=this.aiAction();return a?this.step(a,'enemy'):{ok:false};}
 finish(winner,reason){if(this.over)return;this.over=true;this.winner=winner;this.reason=reason;this.emit('finish',{winner,reason});}
 surrender(){this.finish('enemy','surrender');return this.getState();}
 getState(){return copy({turn:this.turn,arena:this.arena,difficulty:this.difficulty,currentSide:this.currentSide,teams:this.teams,active:this.active,items:this.items,usedItems:this.usedItems,over:this.over,winner:this.winner,reason:this.reason,events:this.events,log:this.log,actions:this.actions()});}
 getResult(){if(!this.over)return null;return copy({winner:this.winner,reason:this.reason,turns:this.turn,usedItems:this.usedItems,participants:this.teams.player.map(f=>f.id),statistics:this.teams.player.map(f=>({id:f.id,...f.stats})),suggestedRewards:this.normalized?{coins:0,gems:0,xp:0}:this.winner==='player'?{coins:120,gems:1,xp:100}:this.winner==='enemy'?{coins:15,gems:0,xp:25}:{coins:0,gems:0,xp:0}});}
}
W.OSW_BATTLE_ENGINE=Object.freeze({BattleEngine,CONFIG,DIFFICULTIES,version:'1.1.0-alpha'});
})();
