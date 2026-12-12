/* v2_fx.js — v2.0 "game juice", built to stay cheap (a few drawImage calls and ~30 tiny particles a frame).
   1) Celluloid filter: the "Grano de película" option now works at every quality level and looks like old film:
      animated grain, drifting scratches, dust specks, a soft flicker and the dark vignette. Drawing only
      (Math.random, never the game's rand), so it no longer has to be switched off online.
   2) Hitstop: a 40-60 ms freeze plus a directional camera kick and ink splashes when a Súper starts, when a boss
      changes phase and on a boss's final blow (the parry already had its own freeze).
   3) Squash & stretch in the air: you stretch going up and squash a little coming down (dash, landing and
      the spin jump already had theirs).
   4) More parallax and weather: a drifting cloud layer behind every stage, a dark foreground layer in the
      run & guns, and weather by place — bubbles under the sea, sparkles in the casino, ash near fire,
      fog on island 3, snow on islands 4-5, floating dust on island 1. */
(function(){
const LOW=()=>typeof PERF!=='undefined'&&PERF.level>=2;
/* ---------- 1) celluloid ---------- */
const scratches=[0,1,2].map(i=>({x:Math.random()*W,v:(Math.random()-.5)*30,life:Math.random()*3}));
filmLayer=(function(prev){return function(t){if(typeof VIG!=='undefined'&&!LOW())ctx.drawImage(VIG,0,0,W,H);if(!cfg.grain)return;
  ctx.save();ctx.globalAlpha=LOW()?.07:.12;ctx.fillStyle=GRAIN[Math.floor(t*24)%3];const ox=Math.floor(Math.random()*180),oy=Math.floor(Math.random()*180);ctx.translate(-ox,-oy);ctx.fillRect(0,0,W+180,H+180);ctx.restore();
  ctx.strokeStyle='rgba(30,18,8,.28)';ctx.lineWidth=1;for(const s of scratches){s.life-=1/60;s.x+=s.v/60;if(s.life<0||s.x<0||s.x>W){s.x=Math.random()*W;s.v=(Math.random()-.5)*30;s.life=1+Math.random()*3;}
    if(Math.random()<.8){ctx.beginPath();ctx.moveTo(s.x,0);ctx.lineTo(s.x+Math.sin(t*3+s.v)*3,H);ctx.stroke();}}
  if(Math.random()<.35){ctx.fillStyle='rgba(20,12,6,.45)';const x=Math.random()*W,y=Math.random()*H;ctx.beginPath();ctx.arc(x,y,1+Math.random()*2.5,0,TAU);ctx.fill();}
  const fl=.025+Math.random()*.03;ctx.fillStyle=`rgba(80,45,10,${fl})`;ctx.fillRect(0,0,W,H);};})(filmLayer);

/* ---------- 2) hitstop + directional kick + ink ---------- */
function ink(L,x,y,n,col){for(let i=0;i<n;i++){const a=i/n*TAU+(i%3)*.4,s=200+(i*53)%160;L.fx.push({k:'puff',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:.35,max:.35,r:5+(i%4)*2,col:col||C.ink});}}
function kick(L,dx,dy,amt){L._kick={x:dx*amt,y:dy*amt,t:.16};}
const _ss=startSuper;startSuper=function(L,p){const r=_ss(L,p);if(L&&L.state==='play'){L.freeze=Math.max(L.freeze||0,.05);kick(L,p.face||1,0,10);ink(L,p.x,p.y-40,10,'#ffe27a');}return r;};
const _bd=bossDown;bossDown=function(L,B){const was=B&&B.dead;_bd(L,B);if(!was&&L&&B){L.freeze=Math.max(L.freeze||0,.06);const c=B.center?B.center():{x:B.x,y:B.y};const p=L.Ps&&L.Ps[0];kick(L,p&&p.x<c.x?1:-1,-.3,16);ink(L,c.x,c.y,18);ink(L,c.x,c.y,8,'#ffe27a');}};
const _dl=drawLevel;drawLevel=function(L){const k=L&&L._kick;if(k&&k.t>0&&cfg.shake!==false){const a=k.t/.16;k.t-=1/60;ctx.save();ctx.translate(k.x*a*Math.cos((1-a)*12),k.y*a);try{_dl.apply(this,arguments);}finally{ctx.restore();}}else _dl.apply(this,arguments);
  if(L&&scene==='level')try{weather(L);}catch(e){}};
window.V2_FX={ink,kick};

/* ---------- 3) squash & stretch in the air ---------- */
const _dh=drawHero;drawHero=function(o){if(!o||o.scale||!o.air||o.dash||o.ball!=null||!(typeof o.vy==='number')||scene!=='level'){_dh(o);return;}
  const k=clamp(-o.vy/900,-.6,1),sy=1+(k>0?.12*k:.06*k),sx=1/sy;ctx.save();ctx.translate(o.x,o.y);ctx.scale(sx,sy);ctx.translate(-o.x,-o.y);try{_dh(o);}finally{ctx.restore();}};

/* ---------- 4) parallax layers + weather ---------- */
let CLOUDS=null,FORE=null;
function clouds(){if(CLOUDS)return CLOUDS;const c=document.createElement('canvas');c.width=1400;c.height=Math.round(H*.45);const g=c.getContext('2d');g.fillStyle='rgba(255,250,235,.28)';
  for(let i=0;i<7;i++){const x=i*200+40,y=40+(i*61)%(c.height-90),s=.7+(i%3)*.25;for(const [dx,dy,r] of [[0,0,34],[30,-12,28],[60,0,32],[28,10,30]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,TAU);g.fill();}}return CLOUDS=c;}
function fore(){if(FORE)return FORE;const c=document.createElement('canvas');c.width=1600;c.height=110;const g=c.getContext('2d');g.fillStyle='rgba(20,13,8,.55)';
  for(let x=0;x<1600;x+=14){const h=20+((x*37)%41);g.beginPath();g.moveTo(x,110);g.quadraticCurveTo(x+4,110-h,x+10+((x*7)%9),110-h*.9);g.lineTo(x+14,110);g.fill();}
  for(let x=120;x<1600;x+=380){g.fillRect(x,30,10,80);g.fillRect(x-30,48,90,7);}return FORE=c;}
function decorate(L,id){const d=LEVELS[id];if(!d||!L||/^tutorial/.test(id))return;const run=d.kind==='run';L._wx=weatherKind(id,d);
  if(L.drawBG){const bg=L.drawBG;L.drawBG=function(){bg.apply(this,arguments);if(LOW())return;const cl=clouds(),off=-(((L.camX||0)*.08+(L.t||0)*7)%1400);ctx.save();ctx.globalAlpha=.9;ctx.drawImage(cl,off,20);ctx.drawImage(cl,off+1400,20);ctx.restore();};}
  if(run&&L.drawWorld){const dw=L.drawWorld;L.drawWorld=function(){dw.apply(this,arguments);if(LOW())return;const f=fore(),off=-(((L.camX||0)*1.25)%1600);ctx.save();ctx.translate(L.camX||0,0);ctx.drawImage(f,off,H-100);ctx.drawImage(f,off+1600,H-100);ctx.restore();};}}
function weatherKind(id,d){if(/^(topo|canica|bolos|diana|caja|globo|tombola|sota|reina|rey|as|casino)/.test(id))return'spark';
  if(/arrecife|buzo|pulpo|ballena|pez|cangrejo|muelle/.test(id))return'bubble';if(/volcana|fundicion|caldera|dragon|hollin|tostada|cocina|mina/.test(id))return'ash';
  const i=d.isl||1;return i===3?'fog':i>=4?'snow':'dust';}
function weather(L){const w=L._wx;if(!w||L.state==='results')return;const n=LOW()?10:28,t=L.t||0;ctx.save();if(typeof DPR!=='undefined')ctx.setTransform(DPR,0,0,DPR,0,0);
  if(w==='fog'){for(let i=0;i<3;i++){const x=((t*(12+i*6)+i*400)%(W+600))-300;ctx.globalAlpha=.10;ell(x,H*.62+i*40,320,46,'#e8eef4',0);}ctx.restore();return;}
  for(let i=0;i<n;i++){const s=(i*0.6180339)%1,ph=(i*0.3819)%1;let x,y,r;
    if(w==='bubble'){y=H-((t*(40+s*60)+ph*H)%(H+40));x=(s*W+Math.sin(t*2+i)*14)%W;r=2+s*4;ctx.globalAlpha=.45;ctx.strokeStyle='rgba(220,250,255,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();continue;}
    if(w==='spark'){x=s*W;y=ph*H*.8;const a=Math.max(0,Math.sin(t*3+i*1.7));if(a<.6)continue;ctx.globalAlpha=(a-.6)*2;ctx.fillStyle='#ffe27a';ctx.beginPath();const R=3+s*3;for(let k=0;k<8;k++){const an=k/8*TAU,rr=k%2?R*.35:R;ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}ctx.fill();continue;}
    if(w==='ash'){y=(t*(30+s*40)+ph*H)%H;x=(s*W+Math.sin(t+i)*30)%W;ctx.globalAlpha=.5;ctx.fillStyle=i%5===0?'#ff9a5a':'#5a4a44';ctx.fillRect(x,y,2+s*2,2+s*2);continue;}
    if(w==='snow'){y=(t*(40+s*50)+ph*H)%H;x=(s*W+Math.sin(t*1.3+i)*24)%W;ctx.globalAlpha=.7;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,1.5+s*2,0,TAU);ctx.fill();continue;}
    /* dust motes */ x=(s*W+t*(8+s*10))%W;y=(ph*H*.8+Math.sin(t*.8+i)*20);ctx.globalAlpha=.35*Math.max(0,Math.sin(t*1.5+i));ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(x,y,1.5+s*1.5,0,TAU);ctx.fill();}
  ctx.restore();}
for(const id of Object.keys(LEVELS)){const d=LEVELS[id];if(!d||typeof d.create!=='function')continue;const c=d.create;d.create=function(){const L=c.apply(this,arguments);try{decorate(L,id);}catch(e){}return L;};}
})();
