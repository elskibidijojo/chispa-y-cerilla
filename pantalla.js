'use strict';
/* ================= PANTALLA COMPLETA en el navegador =================
   Botón en la esquina del escenario, doble clic sobre el juego o Alt+Enter (la B no: está en el código BRASA).
   Solo el escenario se agranda (con franjas negras si la pantalla no es 16:9). En el celular sigue mandando
   el botón de pantalla completa de los controles táctiles. */
(function(){
  const st=document.querySelector('.stage'),cvs=document.getElementById('game');if(!st||!cvs)return;
  const css=document.createElement('style');
  css.textContent=`.stage:fullscreen,.stage:-webkit-full-screen{width:100vw;height:100vh;max-width:none;aspect-ratio:auto;border:0;outline:0;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center}
.stage:fullscreen canvas,.stage:-webkit-full-screen canvas{width:min(100vw,177.78vh);height:min(100vh,56.25vw)}
.fsbtn{position:absolute;top:8px;right:8px;z-index:5;font:700 13px var(--body);color:var(--paper);background:rgba(20,13,8,.72);border:2px solid var(--brass);border-radius:8px;padding:5px 9px;cursor:pointer;opacity:.35;transition:opacity .2s}
.stage:hover .fsbtn,.fsbtn:focus-visible{opacity:1}
.stage:fullscreen .fsbtn,.stage:-webkit-full-screen .fsbtn{opacity:0}.stage:fullscreen:hover .fsbtn{opacity:.6}
@media (pointer:coarse){.fsbtn{display:none}}`;
  document.head.appendChild(css);
  const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
  const b=document.createElement('button');b.className='fsbtn';b.type='button';st.appendChild(b);
  const label=()=>{const on=!!fsEl();b.textContent=on?'✕ Salir':'⛶ Pantalla completa';b.setAttribute('aria-label',on?'Salir de pantalla completa':'Pantalla completa');};
  window.toggleFull=function(){try{if(fsEl()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return;}
    const f=st.requestFullscreen||st.webkitRequestFullscreen;if(!f)return;const pr=f.call(st);if(pr&&pr.catch)pr.catch(()=>{});}catch(_){}};
  b.addEventListener('click',e=>{e.preventDefault();toggleFull();setTimeout(()=>cvs.focus(),50);});
  cvs.addEventListener('dblclick',e=>{if(typeof scene!=='undefined'&&['shop','slots','equip','options','controls'].includes(scene))return;e.preventDefault();toggleFull();});
  addEventListener('keydown',e=>{if(!e.altKey||(e.code!=='Enter'&&e.code!=='NumpadEnter')||e.repeat)return;e.preventDefault();e.stopPropagation();toggleFull();},true);
  /* in fullscreen at "Alta" quality, draw at the screen's own resolution so it isn't blurry */
  const base0=typeof PERF!=='undefined'?PERF.base:1;
  const res=()=>{label();try{if(typeof PERF==='undefined')return;const w=cvs.getBoundingClientRect().width*(window.devicePixelRatio||1);
    PERF.base=fsEl()?Math.min(2,Math.max(base0,w/W)):base0;perfApply(PERF.level);}catch(_){}};
  document.addEventListener('fullscreenchange',res);document.addEventListener('webkitfullscreenchange',res);label();
})();
