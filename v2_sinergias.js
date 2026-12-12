/* v2_sinergias.js — v2.0 hidden synergies between weapons and charms.
   Some weapon + charm pairs power each other up. Nobody tells you which: when one is active, a gold badge with
   its name appears on the HUD and the shots get a coloured glow. Applied when the shot is created (simulation,
   deterministic: the crit uses the game's own rand), so online play stays in sync. */
(function(){
/* bullet kind(s) + charm -> effect */
const SYN=[
  {ks:['abanico','conv'],c:'botas',name:'INCENDIARIO',col:'#ff7a3a',dmg:1.25},
  {ks:['bat'],c:'colmillo',name:'NOCHE VAMPIRA',col:'#c0302a',dmg:1.3,homing:2},
  {ks:['canica'],c:'imanmon',name:'CANICAS IMANTADAS',col:'#9fd0ff',homing:4,dmg:1.1},
  {ks:['rebote'],c:'espejo',name:'REBOTE INFINITO',col:'#bfe9ff',life:1.5,dmg:1.15},
  {ks:['bume'],c:'turbo',name:'BUMERÁN TURBO',col:'#ffd23a',spd:1.3,dmg:1.15},
  {ks:['luci'],c:'pluma',name:'VUELO DE LUCIÉRNAGAS',col:'#e8ff8a',spd:1.25,dmg:1.25},
  {ks:['varita'],c:'trebol',name:'ESTRELLA DE LA SUERTE',col:'#7fd05a',crit:.2},
  {ks:['shuri','tack'],c:'afilar',name:'FILO MORTAL',col:'#e8eef4',dmg:1.2,pierce:true},
  {ks:['agua'],c:'cafe',name:'CAFÉ EXPRESS',col:'#a0703a',dmg:1.2,spd:1.15},
  {ks:['petardo'],c:'espinas',name:'BOMBA ERIZO',col:'#7fd05a',dmg:1.3},
  {ks:['chispa'],c:'brujula',name:'GUÍA DORADA',col:'#ffd65a',homing:3},
  {ks:['cometon'],c:'relojlento',name:'COMETA PACIENTE',col:'#c08aff',dmg:1.2},
  {ks:['llama'],c:'corazonroto',name:'CORAZÓN EN LLAMAS',col:'#ff4a3a',dmg:1.15},
  {ks:['brasa'],c:'te',name:'BRASA DE TÉ',col:'#ff8a5a',dmg:1.12}];
const BYK={};for(const s of SYN)for(const k of s.ks)(BYK[k]=BYK[k]||[]).push(s);
window.V2_SYN=SYN;
const _B=B_;B_=function(L,p,b){if(p&&b&&b.k&&!b.noGain&&BYK[b.k]){for(const s of BYK[b.k]){if(!hasCharm(p,s.c))continue;
    if(s.dmg&&typeof b.dmg==='number')b.dmg*=s.dmg;if(s.crit&&typeof b.dmg==='number'&&rand()<s.crit){b.dmg*=2;b.crit=true;}
    if(s.homing)b.homing=Math.max(b.homing||0,s.homing);if(s.spd){b.vx*=s.spd;b.vy*=s.spd;}if(s.life&&b.life)b.life*=s.life;if(s.pierce)b.pierce=true;
    b.syn=s.col;p._syn=s;p._synT=3;break;}}return _B(L,p,b);};
const _pt=ptimers;ptimers=function(p,dt){_pt(p,dt);if(p&&p._synT>0)p._synT-=dt;};
/* glow behind synergy shots + HUD badge */
const _db=drawBullets;drawBullets=function(L){if(L&&L.bul&&L.bul.length){ctx.save();for(const b of L.bul)if(b.syn&&Number.isFinite(b.x)){ctx.globalAlpha=.35;circ(b.x,b.y,(b.r||7)+7,b.syn,0);}ctx.restore();}_db(L);};
const _hud=drawHUD;drawHUD=function(L){_hud(L);if(!L||!L.Ps)return;L.Ps.forEach((p,i)=>{if(!(p._synT>0)||!p._syn)return;const s=p._syn,a=Math.min(1,p._synT*2),x=W/2+(i-(L.Ps.length-1)/2)*230,y=H-30;
  ctx.save();ctx.globalAlpha=a;rr(x-100,y-14,200,28,10,'rgba(20,13,8,.75)',2);ctx.save();ctx.translate(x-84,y);ctx.rotate((L.t||0)*2);ctx.beginPath();for(let k=0;k<10;k++){const an=k/10*TAU,r=k%2?4:9;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r);}ctx.closePath();ctx.fillStyle='#ffd65a';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=C.ink;ctx.stroke();ctx.restore();
  btxt('SINERGIA · '+s.name,x+8,y+1,12,s.col,'center',900);ctx.restore();});};
})();
