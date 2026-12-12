/* v2_jefes.js — v2.0 phase transitions that change the battlefield.
   When a boss changes phase: a short freeze, a camera kick, an ink burst and a roar ("¡GRRR!"), and from the
   second phase on the stage itself changes, different for each boss:
   - VIENTO: a steady wind pushes you (arrows on screen show which way); it flips direction every few seconds.
   - GRIETAS: the floor cracks in 2-3 places; every few seconds a crack glows and then bursts with rocks.
   The final phase of a boss gets both. Simulation only uses dt and the game's own state, so online stays in sync. */
(function(){
const SKIP=/^(rascacielos|topo|canica|bolos|diana|caja|globo|tombola|sombra|tutorial)/;
const NOCRACK=new Set(['polilla']);
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h);};
function mods(B,i){const d=B.def;if(i<1||d.parryOnly||SKIP.test(d.id)||d.kind==='plane')return[];const n=d.phases.length;
  if(i>=n-1&&n>=3)return NOCRACK.has(d.id)?['viento']:['viento','grietas'];const m=['viento','grietas'][(hash(d.id)+i)%2];return m==='grietas'&&NOCRACK.has(d.id)?['viento']:[m];}
const _sp=setPhase;setPhase=function(L,B,i,first){_sp(L,B,i,first);if(first||!L||!B)return;
  L.freeze=Math.max(L.freeze||0,.05);const c=B.center?B.center():{x:B.x,y:B.y};if(window.V2_FX){V2_FX.kick(L,0,1,12);V2_FX.ink(L,c.x,c.y,14);}L._roar={x:c.x,y:c.y-90,t:1.1};
  const m=mods(B,i);L.v2={wind:m.includes('viento')?{dir:(hash(B.def.id)%2?1:-1),t:5.5,force:40}:null,cracks:null};
  if(m.includes('grietas')){const xs=[];const k=2+(i>=2?1:0);for(let j=0;j<k;j++)xs.push(160+((hash(B.def.id)*(j+3)+j*311)%(W-320)));L.v2.cracks={xs,t:3,warn:0,next:0};}};
const _bu=bossUpdate;bossUpdate=function(L,B,dt){_bu(L,B,dt);const V=L.v2;if(!V||B.dead||L.state!=='play')return;
  if(V.wind){const w=V.wind;w.t-=dt;if(w.t<=0){w.t=5.5;w.dir*=-1;}const live=w.t<4.8;if(live)for(const p of L.Ps){if(p.dead||p.type==='plane')continue;p.x=clamp(p.x+w.dir*w.force*dt,20,W-20);}}
  if(V.cracks){const c=V.cracks;c.t-=dt;if(c.t<=0){if(!c.warn){c.warn=1;c.t=.9;c.next=(c.next+1)%c.xs.length;sfx('crumble');}
      else{c.warn=0;c.t=3.6;const x=c.xs[c.next];shake(L,6);for(let j=0;j<5;j++)spawnEB(L,{x:x+(j-2)*14,y:GROUND-6,vx:(j-2)*60,vy:-560-j%3*80,r:10,spr:'coal',k:'grav',g:900,rot:0,life:2.2});}}}};
/* drawing: roar text, wind arrows, floor cracks with their warning glow */
const _dl=drawLevel;drawLevel=function(L){_dl.apply(this,arguments);if(!L||scene!=='level')return;const V=L.v2,R=L._roar;if(!V&&!(R&&R.t>0))return;
  ctx.save();if(typeof DPR!=='undefined')ctx.setTransform(DPR,0,0,DPR,0,0);
  if(R&&R.t>0){R.t-=1/60;const k=1-R.t/1.1;ctx.globalAlpha=Math.min(1,R.t*2);btxt('¡GRRR!',R.x+Math.sin(k*40)*4*(1-k),R.y-k*30,34+k*14,'#e8562e','center',900);ctx.globalAlpha=1;}
  if(V&&V.wind&&L.state==='play'){const w=V.wind,live=w.t<4.8;ctx.globalAlpha=live?.35:.6*Math.abs(Math.sin(L.t*10));ctx.strokeStyle='#fbf6ea';ctx.lineWidth=2;
    for(let i=0;i<8;i++){const y=90+i*48,x=((L.t*260*w.dir+i*170)%(W+200)+W+200)%(W+200)-100;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-w.dir*60,y);ctx.stroke();}
    if(!live){ctx.globalAlpha=.9;btxt(w.dir>0?'VIENTO ➜':'⬅ VIENTO',W/2,70,20,'#fbf6ea','center',900);}ctx.globalAlpha=1;}
  if(V&&V.cracks){const c=V.cracks;for(let j=0;j<c.xs.length;j++){const x=c.xs[j],hot=c.warn&&j===c.next;ctx.lineWidth=3;ctx.strokeStyle=hot?'#ff7a3a':'rgba(20,13,8,.8)';
      ctx.beginPath();ctx.moveTo(x-34,GROUND-2);ctx.lineTo(x-14,GROUND-6);ctx.lineTo(x-4,GROUND);ctx.lineTo(x+10,GROUND-7);ctx.lineTo(x+32,GROUND-1);ctx.stroke();
      if(hot){ctx.globalAlpha=.4+.4*Math.sin(L.t*30);ell(x,GROUND-4,40,10,'#ffb35a',0);ctx.globalAlpha=1;}}}
  ctx.restore();};
})();
