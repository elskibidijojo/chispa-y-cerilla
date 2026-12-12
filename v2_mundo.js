/* v2_mundo.js — v2.0 exploration.
   1) RUN & GUN: every run & gun gets 2 secret upper routes: a spring, a high platform, a moving (or crumbling)
      platform above it and a hidden coin at the very top. Built from the pieces the levels already use, placed
      only where the floor is solid and the sky is free. Hidden coins have their own ids, so old saves are fine.
   2) MISIONES DEL CARTERO: press N on the map. The mailman Don Sobre hands out side missions (15 parries in a
      row, beat an island-2 boss without a scratch, 3 Experto wins, 10 Súpers…). Rewards are coins, and one
      gives a skin. Progress is saved; finished missions pay out on their own. */
(function(){
/* ---------- 1) upper routes in run & guns ---------- */
function addRoutes(L,id){if(!L.solids||!L.coins)return;const G=GROUND,grounds=L.solids.filter(s=>s.ground);if(!grounds.length)return;
  const end=Math.max(...grounds.map(s=>s.x+s.w)),start=Math.min(...grounds.map(s=>s.x));let made=0;
  for(const f of [.3,.62,.45,.8]){if(made>=2)break;const sx=Math.round(start+(end-start)*f);
    const gd=grounds.find(s=>sx-40>=s.x&&sx+260<=s.x+s.w);if(!gd)continue;
    const busy=L.solids.some(s=>!s.ground&&s.x<sx+340&&s.x+s.w>sx-80&&s.y<G-40);if(busy)continue;
    L.solids.push({x:sx-22,y:G-16,w:44,h:16,oneWay:true,spring:true,boing:0,v2:1});
    L.solids.push({x:sx+70,y:G-230,w:130,h:14,oneWay:true,v2:1});
    if(made%2===0)L.solids.push({x:sx+150,y:G-340,w:110,h:14,oneWay:true,mv:{cx:sx+150,cy:G-340,ax:60,ay:0,sp:1.6},py:G-340,dx:0,v2:1});
    else L.solids.push({x:sx+150,y:G-340,w:110,h:14,oneWay:true,crumble:true,y0:G-340,shake:0,fall:0,fy:0,vy:0,gone:0,v2:1});
    const cid=id+'-v2-'+made;L.coins.push({id:cid,x:sx+205,y:G-400,got:false,was:!!(save.taken&&save.taken[cid])});made++;}}
for(const id of Object.keys(LEVELS)){const d=LEVELS[id];if(!d||d.kind!=='run'||typeof d.create!=='function')continue;const c=d.create;d.create=function(){const L=c.apply(this,arguments);try{addRoutes(L,id);}catch(e){}return L;};}

/* ---------- 2) side missions ---------- */
const Q=[
  {id:'parry15',t:'Haz 15 parries seguidos sin que te golpeen',goal:15,coins:5},
  {id:'isl2limpio',t:'Vence a un jefe de la Isla 2 sin recibir daño',goal:1,coins:6},
  {id:'experto3',t:'Vence a 3 jefes en dificultad Experto',goal:3,coins:8},
  {id:'super10',t:'Lanza 10 Súper',goal:10,coins:4},
  {id:'runs3',t:'Completa 3 niveles Run & Gun',goal:3,coins:4},
  {id:'rangoA5',t:'Vence a 5 jefes con rango A o mejor',goal:5,coins:6},
  {id:'chispero',t:'Vence a un jefe usando solo el Chispero',goal:1,coins:5},
  {id:'monedas',t:'Encuentra 4 monedas escondidas en las rutas secretas de los Run & Gun',goal:4,coins:6},
  {id:'parry100',t:'Haz 100 parries en total',goal:100,coins:10,skin:'skin_vaquero'}];
const QS=()=>{if(!save.v2q)save.v2q={p:{},d:{}};return save.v2q;};
function prog(id,n,set){if(typeof save==='undefined'||!save)return;const s=QS();if(s.d[id])return;const q=Q.find(x=>x.id===id);s.p[id]=set?Math.max(s.p[id]||0,n):(s.p[id]||0)+n;
  if(s.p[id]>=q.goal){s.d[id]=1;save.coins=(save.coins||0)+q.coins;let extra='';if(q.skin&&save.owned&&!save.owned.includes(q.skin)){save.owned.push(q.skin);extra=' + skin';}
    if(typeof ACHQ!=='undefined')ACHQ.push({a:{name:'Misión: '+q.t,coins:q.coins},t:0});sfx('coin');}try{persist();}catch(e){}}
window.V2_MISIONES={Q,prog};
const _dp=doParry;doParry=function(L,p,o){_dp(L,p,o);if(!p)return;p._pst=(p._pst||0)+1;prog('parry15',p._pst,true);prog('parry100',1);};
const _h=hurt;hurt=function(L,p){const b=p?p.hp:0;_h(L,p);if(p&&p.hp<b)p._pst=0;};
const _ss=startSuper;startSuper=function(L,p){const r=_ss(L,p);prog('super10',1);return r;};
const _fi=finish;finish=function(L){_fi(L);try{if(!L||L.state!=='results')return;const d=LEVELS[L.id]||{};
  if(d.kind==='run'){prog('runs3',1);const hid=(L.coinsGot||[]).filter(c=>/-v2-/.test(c)).length;if(hid)prog('monedas',hid);return;}
  if(!L.boss)return;if(d.isl===2&&L.hits===0)prog('isl2limpio',1);if(cfg.diff==='experto')prog('experto3',1);
  const g=save.done&&save.done[L.id];if(L.result&&['A-','A','A+','S'].includes(L.result.grade))prog('rangoA5',1);
  if(L.Ps.every(p=>(p.eq.w1==='chispero'||p.eq.w1==='chispa')&&!p.eq.w2))prog('chispero',1);}catch(e){}};
/* panel on the map */
const MQ={open:false,t:0};
addEventListener('keydown',e=>{if(scene!=='map')return;if(e.code==='KeyN'){MQ.open=!MQ.open;MQ.t=0;sfx(MQ.open?'card':'back');}else if(MQ.open&&(e.code==='Escape'||e.code==='Backspace')){MQ.open=false;sfx('back');}});
const _um=updMap;updMap=function(dt,IN){if(MQ.open){MQ.t+=dt;if(IN&&IN.M&&(IN.M.no||IN.M.pause||IN.M.ok)){MQ.open=false;sfx('back');}return;}_um(dt,IN);};
function mailman(x,y,t){ctx.save();ctx.translate(x,y+Math.sin(t*3)*2);rr(-12,-6,24,26,6,'#3a5a8a',2.5);circ(0,-16,11,'#f6d2b0',2.5);rr(-13,-30,26,9,3,'#3a5a8a',2.2);rr(-15,-23,30,4,2,'#2a3a5a',0);circ(-4,-17,1.8,C.ink,0);circ(4,-17,1.8,C.ink,0);
  rr(10,2,16,12,2,'#efe0bf',2);line(10,2,18,9,1.5);line(26,2,18,9,1.5);ctx.restore();}
const _dm=drawMap;drawMap=function(){_dm();const s=typeof save!=='undefined'&&save?QS():{p:{},d:{}},left=Q.filter(q=>!s.d[q.id]).length;const t=MAPS.t||0;
  const by=118;ctx.save();rr(14,by-22,200,44,12,'rgba(20,13,8,.72)',2);mailman(40,by+6,t);btxt('N · Misiones',128,by-8,14,C.paper,'center',900);btxt(left?left+' pendientes':'¡todas hechas!',128,by+10,12,left?'#ffd23a':'#7fd05a','center',800);
  if(left&&Math.sin(t*4)>0)circ(56,by-16,6,'#e8562e',1.5);ctx.restore();
  if(!MQ.open)return;const k=Math.min(1,MQ.t*5);ctx.save();ctx.fillStyle=`rgba(20,13,8,${.55*k})`;ctx.fillRect(0,0,W,H);ctx.translate(0,(1-k)*60);ctx.globalAlpha=k;
  card(W/2-330,40,660,H-80,C.paper,4,12);txt('MISIONES DEL CARTERO',W/2,74,28,C.rust,C.ink);mailman(W/2-250,80,t);btxt('«¡Correo para ti! Cumple estos encargos y te pago bien.» — Don Sobre',W/2+20,104,12,C.ink,'center',700);
  Q.forEach((q,i)=>{const y=134+i*(H-200)/Q.length,done=s.d[q.id],p=Math.min(q.goal,s.p[q.id]||0);rr(W/2-300,y-14,600,40,8,done?'rgba(127,208,90,.25)':'#efe4c8',2);
    btxt((done?'✔ ':'')+q.t,W/2-288,y-1,13,C.ink,'left',800);const bw=150,bx=W/2+70;rr(bx,y+8,bw,8,4,'rgba(20,13,8,.2)',0);rr(bx,y+8,bw*p/q.goal,8,4,done?'#7fd05a':C.brass,0);btxt(p+'/'+q.goal,bx+bw+22,y+12,11,C.ink,'center',800);
    btxt('+'+q.coins+(q.skin?' 🪙 + skin':' 🪙'),W/2+262,y-1,13,C.rust,'center',900);});
  btxt('N / Esc / Enter: cerrar',W/2,H-52,12,C.ink,'center',700);ctx.restore();};
})();
