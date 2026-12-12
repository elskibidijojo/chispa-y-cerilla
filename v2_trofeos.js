/* v2_trofeos.js — v2.0 Bestiary / Trophy Hall (main menu → "Trofeos").
   Every boss with its island, best rank, best time, wins and defeats; filter by island with ← →, scroll with ↑ ↓.
   Bosses you never beat show as "???". Stats are new save fields (old saves keep working, they just start at 0;
   ranks already earned are read from the existing save). */
(function(){
const TR={sel:0,top:0,isl:0,t:0,back:'title'};
const ISL=['Todas','Isla 1','Isla 2','Isla 3','Isla 4','Isla 5'];
function bosses(){return Object.keys(LEVELS).filter(k=>{const d=LEVELS[k];return d.phases&&!/^tutorial/.test(k)&&d.name;}).sort((a,b)=>(LEVELS[a].isl||9)-(LEVELS[b].isl||9));}
function list(){const all=bosses();return TR.isl?all.filter(k=>LEVELS[k].isl===TR.isl):all;}
const ST=()=>{if(!save.v2stats)save.v2stats={};return save.v2stats;};
function stat(id){const s=ST();return s[id]||(s[id]={w:0,d:0,best:0});}
/* tracking */
const _fi=finish;finish=function(L){const t=L&&L.t||0;_fi(L);try{if(L&&L.boss&&L.state==='results'&&typeof save!=='undefined'&&save){const s=stat(L.id);s.w++;if(t>0&&(!s.best||t<s.best))s.best=Math.round(t*10)/10;persist();}}catch(e){}};
const _dl=drawLevel;drawLevel=function(L){_dl.apply(this,arguments);try{if(L&&L.boss&&L.state==='dead'&&!L._v2d&&typeof save!=='undefined'&&save){L._v2d=true;stat(L.id).d++;}}catch(e){}};
/* screen */
window.openTrofeos=function(back){TR.back=back||'title';TR.sel=0;TR.top=0;TR.t=0;scene='trofeos';sfx('card');};
window.updTrofeos=function(dt,IN){const I=IN.M,ls=list(),n=ls.length;TR.t+=dt;
  if(I.left){TR.isl=(TR.isl+ISL.length-1)%ISL.length;TR.sel=0;TR.top=0;sfx('move');}if(I.right){TR.isl=(TR.isl+1)%ISL.length;TR.sel=0;TR.top=0;sfx('move');}
  if(I.up&&n){TR.sel=(TR.sel+n-1)%n;sfx('move');}if(I.down&&n){TR.sel=(TR.sel+1)%n;sfx('move');}
  if(I.no||I.pause||I.ok){sfx('back');scene=TR.back==='map'?'map':'title';}
  const vis=9;if(TR.sel<TR.top)TR.top=TR.sel;if(TR.sel>=TR.top+vis)TR.top=TR.sel-vis+1;};
const GC={S:'#ffd23a',P:'#ff7ac8','A+':'#7fd05a',A:'#7fd05a','A-':'#9fd07a',B:'#5aa8e8',C:'#c8a060',D:'#a08070'};
window.drawTrofeos=function(){ctx.fillStyle='#2b1d14';ctx.fillRect(0,0,W,H);const all=bosses(),done=save.done||{};
  const sN=Object.values(done).filter(g=>g==='S').length,pN=Object.values(done).filter(g=>g==='P').length,beat=all.filter(k=>save.cleared&&save.cleared[k]).length;
  txt('SALÓN DE TROFEOS',W/2,32,32,C.brass,C.ink);btxt(`Jefes vencidos ${beat}/${all.length}  ·  Rangos S: ${sN}  ·  Rangos P: ${pN}`,W/2,60,14,C.paper,'center',800);
  ISL.forEach((s,i)=>{const x=W/2+(i-(ISL.length-1)/2)*96,on=i===TR.isl;rr(x-42,76,84,22,8,on?C.brass:'rgba(239,224,191,.12)',on?2.5:1.5);btxt(s,x,87,12,on?C.ink:C.paper,'center',800);});
  const ls=list(),vis=9,x0=W/2-330;btxt('JEFE',x0+60,116,12,C.brass,'left',900);btxt('RANGO',x0+380,116,12,C.brass,'center',900);btxt('MEJOR TIEMPO',x0+470,116,12,C.brass,'center',900);btxt('VICTORIAS',x0+560,116,12,C.brass,'center',900);btxt('DERROTAS',x0+640,116,12,C.brass,'center',900);
  for(let r=0;r<vis;r++){const i=TR.top+r;if(i>=ls.length)break;const id=ls[i],d=LEVELS[id],y=140+r*40,on=i===TR.sel,beaten=save.cleared&&save.cleared[id],s=(save.v2stats||{})[id]||{w:0,d:0,best:0},g=done[id];
    rr(x0,y-16,660,34,8,on?'rgba(217,164,65,.55)':'rgba(239,224,191,.08)',on?2.5:1);
    circ(x0+28,y,12,beaten?'#efe0bf':'#5a4a3a',2);btxt(String(d.isl||'?'),x0+28,y+1,12,C.ink,'center',900);
    btxt(beaten?d.name:'???',x0+60,y-4,15,beaten?C.paper:'#8a7a6a','left',800);btxt(beaten?(d.sub||'').slice(0,46):'Aún no lo vences',x0+60,y+11,10,'rgba(239,224,191,.6)','left',600);
    if(g){circ(x0+380,y,14,GC[g]||C.paper,2.5);btxt(g,x0+380,y+1,g.length>1?11:15,C.ink,'center',900);}else btxt('—',x0+380,y,15,'#8a7a6a','center',800);
    btxt(s.best?(Math.floor(s.best/60)+':'+String(Math.floor(s.best%60)).padStart(2,'0')):'—',x0+470,y,14,C.paper,'center',800);btxt(String(s.w||0),x0+560,y,14,C.paper,'center',800);btxt(String(s.d||0),x0+640,y,14,C.paper,'center',800);}
  if(ls.length>vis){const sx=x0+672,hh=360*vis/ls.length;rr(sx,124,6,360,3,'rgba(239,224,191,.15)',0);rr(sx,124+(360-hh)*(TR.top/(ls.length-vis)),6,hh,3,C.brass,0);}
  btxt('← → isla · ↑ ↓ moverse · Enter / Esc volver',W/2,H-16,13,'rgba(239,224,191,.75)','center',700);};
})();
