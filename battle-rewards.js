/* COMBAT REWARDS — Obsidian Software Works */
(()=>{
'use strict';
const sessions=new WeakMap();
window.OSW_BATTLE_REWARDS=Object.freeze({
 register(engine,mode='training'){
  if(!(engine instanceof window.OSW_BATTLE_ENGINE.BattleEngine)||engine.over||sessions.has(engine)) throw Error('Invalid battle registration');
  if(!['training','pve'].includes(mode)) throw Error('Invalid mode');
  sessions.set(engine,{id:crypto.randomUUID(),mode});
 },
 settle(engine){
  const session=sessions.get(engine);
  if(!session||session.mode==='training'||engine.normalized) return {status:'training'};
  const result=engine.getResult();
  if(!result) return {status:'unfinished'};
  return window.OSW_ECONOMY.settleBattle(session.id,result);
 }
});
})();
