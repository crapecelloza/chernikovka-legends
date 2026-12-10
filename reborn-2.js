/* OSW — REBORN 2.0 */
(()=>{
 const old=window.rbGo;
 window.rbGo=function(mode){
  if(typeof battle!=='undefined'&&battle&&!battle.over)return old(mode);
  if(mode==='collection'){closeModal();page='collection';render();window.oswCollection();window.scrollTo(0,0);return;}
  if(mode==='chests'){closeModal();page='chests';render();window.oswChests();window.scrollTo(0,0);return;}
  if(mode==='battle'){closeModal();window.oswRaid();return;}
  return old(mode);
 };
 if(!window.OSW_TEST_MODE){document.querySelectorAll('.ss-launch').forEach(x=>x.hidden=true);}
})();

if(typeof render==="function")render();
