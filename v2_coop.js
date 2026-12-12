/* v2_coop.js — v2.0 quality of life.
   1) Quick emotes over your head in co-op (2-3 players): 1 ¡AYUDA! (revive me) · 2 ¡BIEN! · 3 ¡CUIDADO! · 4 ¡VAMOS!
      Local co-op: Player 1 uses 1-4, Player 2 uses 7-0, Player 3 uses Numpad 1-4. Online each player uses 1-4
      and it travels in the input that is already sent (no new network messages). Cosmetic only.
   2) Quick retry: on the "¡TE APAGARON!" screen press R (or hold the menu on REINTENTAR and press Enter
      right away) to restart instantly, without waiting for the card or the fade. Offline only; online the
      host's menu decides, as before. */
(function(){
const EMO=[['¡AYUDA!','#ff7a7a'],['¡BIEN!','#7fd05a'],['¡CUIDADO!','#ffd23a'],['¡VAMOS!','#9fd0ff']];
function setEmo(i,k){if(!LV||!LV.Ps||!LV.Ps[i])return;const p=LV.Ps[i];p._emo=k;p._emoT=2;}
addEventListener('keydown',e=>{if(scene!=='level'||!LV||(typeof NP!=='undefined'&&NP.on))return;
  const m={Digit1:[0,0],Digit2:[0,1],Digit3:[0,2],Digit4:[0,3],Digit7:[1,0],Digit8:[1,1],Digit9:[1,2],Digit0:[1,3],Numpad1:[2,0],Numpad2:[2,1],Numpad3:[2,2],Numpad4:[2,3]}[e.code];
  if(m&&LV.Ps.length>1&&LV.state==='play')setEmo(m[0],m[1]);
  if(e.code==='KeyR'&&LV.state==='dead'&&LV.stateT>.3){const id=LV.id;sfx('select');startLevel(id);}});
addEventListener('load',()=>{if(typeof npBuildIN==='function'){const prev=[0,0,0];const _b=npBuildIN;npBuildIN=function(ms,np){const r=_b(ms,np);try{for(let i=0;i<np&&i<3;i++){const m=(ms[i]|0)>>19&15,ed=m&~prev[i];prev[i]=m;for(let k=0;k<4;k++)if(ed&(1<<k)&&LV&&LV.Ps&&LV.Ps.length>1)setEmo(i,k);}}catch(e){}return r;};}});
const _dl=drawLevel;drawLevel=function(L){_dl.apply(this,arguments);if(!L||!L.Ps||scene!=='level')return;
  const any=L.Ps.some(p=>p._emoT>0)||L.state==='dead';if(!any)return;ctx.save();if(typeof DPR!=='undefined')ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.save();ctx.translate(-(L.camX||0),0);for(const p of L.Ps){if(!(p._emoT>0))continue;p._emoT-=1/60;const [t,c]=EMO[p._emo],a=Math.min(1,p._emoT*3),y=(p.dead&&p.ghost?p.ghost.y:p.y)-130-(1-Math.min(1,(2-p._emoT)*6))*-14;
    ctx.globalAlpha=a;const w=t.length*11+24;rr(p.x-w/2,y-16,w,30,12,'#fbf6ea',3);poly([[p.x-7,y+13],[p.x+7,y+13],[p.x,y+24]],'#fbf6ea',3);rr(p.x-w/2+3,y-13,w-6,24,10,'#fbf6ea',0);btxt(t,p.x,y,15,c==='#ffd23a'?'#b88a10':c,'center',900);}
  ctx.restore();
  if(L.state==='dead'&&L.stateT>1.6&&!(typeof NP!=='undefined'&&NP.on)){ctx.globalAlpha=.85;btxt('R = reintento rápido',W-110,H-14,13,'rgba(239,224,191,.9)','center',800);}
  ctx.restore();};
})();
