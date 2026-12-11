/* OSW 12.3 — fictional automatic arena abilities. Shared team budgets, no extra energy charge. */
(function(root){'use strict';
const loadout=Object.freeze({ilnar:'fire',gleb:'fire',mustafa:'smoke',leha:'smoke'});
const defs=Object.freeze({fire:{r:34,duration:4.8,tick:.8,damage:6},smoke:{r:43,duration:5.5}});
const limits=Object.freeze({first:16,interval:32,total:3,each:2});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function init(m){if(!m.zone123){m.zone123={teams:[0,1].map(()=>({fire:0,smoke:0,total:0,next:limits.first})),pending:[],check:0,history:[]};m.zones=[];m.scorch123=[];}return m.zone123;}
function available(m,u){const st=init(m),k=loadout[u.id],b=st.teams[u.s];return !!k&&!m.result&&u.hp>0&&u.age>=2.5&&!u.zoneUsed&&!u.stun&&!u.silence&&u.order!=='rest'&&m.elapsed>=b.next&&b.total<limits.total&&b[k]<limits.each;}
function activate(m,u,t){if(!available(m,u)||!t||t.hp<=0||t.base||t.s===u.s)return false;const st=init(m),k=loadout[u.id],b=st.teams[u.s],d=defs[k];if(!m.sameHalf(u,t)||dist(u,t)>u.range+18||!m.canHit(u,t))return false;const x=clamp(t.x,43,317),y=clamp(t.y,43,427);if(m.zones.some(z=>dist(z,{x,y})<24)||st.pending.some(z=>dist(z,{x,y})<24))return false;u.zoneUsed=true;b.total++;b[k]++;b.next=m.elapsed+limits.interval;const z={k,s:u.s,id:u.id,source:u,x,y,fromX:u.x,fromY:u.y,r:d.r,start:m.elapsed,land:m.elapsed+.65};st.pending.push(z);st.history.push({s:u.s,k,id:u.id,at:m.elapsed,uid:u.uid});m.emit('zoneLaunch',{x:u.x,y:u.y,s:u.s,id:u.id,k});m.emit('speech',{x:u.x,y:u.y,s:u.s,id:u.id,text:k==='fire'?'Огонь на арене!':'Дымовая завеса!'});return true;}
function step(m){const st=init(m);for(const z of st.pending.filter(z=>z.land<=m.elapsed)){const d=defs[z.k];z.born=z.land;z.end=z.land+d.duration;z.next=z.land+(d.tick||0);m.zones.push(z);m.emit(z.k,{x:z.x,y:z.y,s:z.s,id:z.id});}st.pending=st.pending.filter(z=>z.land>m.elapsed);
for(const z of m.zones){if(z.k!=='fire')continue;while(z.next<=Math.min(m.elapsed,z.end)+1e-7){z.next+=defs.fire.tick;for(const u of m.units)if(u.hp>0&&u.s!==z.s&&dist(z,u)<z.r)m.damage(z.source,u,defs.fire.damage);}}
for(const z of m.zones.filter(z=>z.end<=m.elapsed&&z.k==='fire'))m.scorch123.push({x:z.x,y:z.y,r:z.r});m.zones=m.zones.filter(z=>z.end>m.elapsed);if(m.elapsed<st.check)return;st.check=m.elapsed+.35;
for(const s of [0,1]){const candidates=m.units.filter(u=>u.s===s&&available(m,u)).sort((a,b)=>a.uid-b.uid);for(const u of candidates){const t=m.target(u);if(activate(m,u,t))break;}}}
function obscured(m,u,t){return (m.zones||[]).some(z=>z.k==='smoke'&&(dist(z,u)<z.r||dist(z,t)<z.r));}
function budget(m,s){return init(m).teams[s];}
// All sprite effects are painted beneath fighters and HP bars. The animation uses simulation time, including pause.
let flame,smoke;if(typeof Image!=='undefined'){flame=new Image();flame.src='./flame-atlas123.webp?v=12301';smoke=new Image();smoke.src='./smoke-atlas123.webp?v=12301';}
const TAU=Math.PI*2;const ready=a=>a&&a.complete&&a.naturalWidth>0;
function glow(g,x,y,rx,ry,c){g.save();g.translate(x,y);g.scale(rx,ry);const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,c);grad.addColorStop(.45,c);grad.addColorStop(1,'#00000000');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();}
function sprite(g,im,f,x,y,w,h,alpha){if(!ready(im)||alpha<=0)return;g.save();g.globalAlpha=clamp(alpha,0,1);f=((Math.floor(f)%16)+16)%16;g.drawImage(im,(f%4)*128,Math.floor(f/4)*160,128,160,x-w/2,y-h,w,h);g.restore();}
function draw(g,m){const st=init(m),t=m.elapsed;g.save();for(const z of m.scorch123){glow(g,z.x,z.y,z.r*.9,z.r*.52,'#120a0b88');}
for(const z of m.zones){const a=Math.min(1,(t-z.born)*5,(z.end-t)*1.5),phase=t-z.born;if(a<=0)continue;g.save();g.globalAlpha=a;
if(z.k==='fire'){glow(g,z.x,z.y,z.r*1.3,z.r*.85,'#ff630d45');glow(g,z.x,z.y,z.r*.72,z.r*.46,'#ffb03d80');
for(let i=0;i<5;i++){let p=i*2.399,x=z.x+Math.cos(p)*z.r*.42,y=z.y+Math.sin(p)*z.r*.27;sprite(g,smoke,t*10+i*3,x,y-12,65,84,a*.42);}
for(let i=0;i<9;i++){let p=i*2.399,r=i===0?0:z.r*(.28+(i%3)*.14),x=z.x+Math.cos(p)*r,y=z.y+Math.sin(p)*r*.60,w=27+(i%4)*6,h=43+(i%3)*9;sprite(g,flame,t*15+i*3,x,y+5,w,h,a);}
for(let i=0;i<23;i++){const f=(phase*.7+i*.618)%1,ang=i*2.399,x=z.x+Math.cos(ang)*(6+f*24)+Math.sin(f*7+i)*3,y=z.y+Math.sin(ang)*12-f*51;g.globalAlpha=a*(1-f)*.9;g.fillStyle=i%3?'#ffc269':'#fff2bb';g.beginPath();g.ellipse(x,y,1.1,.7+f,0,0,TAU);g.fill();}
}else{glow(g,z.x,z.y,z.r*1.15,z.r*.72,'#b3b9c336');for(let i=0;i<8;i++){const p=i*2.399+phase*.18,r=z.r*(.15+(i%3)*.20);sprite(g,smoke,t*9+i*2,z.x+Math.cos(p)*r,z.y+Math.sin(p)*r*.55+15,68+(i%3)*13,75+(i%3)*12,a*.76);}}
g.restore();}
for(const z of st.pending){const p=clamp((t-z.start)/(z.land-z.start),0,1),x=z.fromX+(z.x-z.fromX)*p,y=z.fromY+(z.y-z.fromY)*p-Math.sin(p*Math.PI)*29;g.save();g.strokeStyle=z.k==='fire'?'#ffcd8b99':'#d9e2ed88';g.lineWidth=1.3;g.beginPath();for(let i=0;i<6;i++){const q=Math.max(0,p-i*.045),xx=z.fromX+(z.x-z.fromX)*q,yy=z.fromY+(z.y-z.fromY)*q-Math.sin(q*Math.PI)*29;i?g.lineTo(xx,yy):g.moveTo(xx,yy);}g.stroke();g.translate(x,y);g.rotate(p*TAU);g.fillStyle=z.k==='fire'?'#e1a95e':'#8c9da8';g.fillRect(-3,-5,6,10);g.fillStyle='#e7e5d4';g.fillRect(-1,-7,2,3);g.restore();}g.restore();}
root.Zones123={loadout,defs,limits,init,available,activate,step,obscured,budget,draw};})(globalThis);
