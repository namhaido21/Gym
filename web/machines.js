// Machine tab: a picture grid of equipment -> the exercises that use it. Pictures are renders of this page's own 3D models, packed in imgs.json and fetched when the tab first opens.
{
const $=i=>document.getElementById(i),A=window.__adv,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Panatta model codes by machine type, for lookup
const CODE={mPull:'1FE001 1FE002 1SC001',cRow:'1FE003',mBack:'1FE005',mSh:'1FE024 1FE025 1FE025B 1HP525 1FE118A',mLat:'1FE026',mChest:'1FE033 1FE036 1FE036B 1HP536 1FE118A',mInc:'1FE034 1FE037B 1HP533 1HP535 1FE118A',mPec:'1FE035 1FE035B 1FE117 1SC117',
 mPre:'1FE051 1HP551 1FE208 1SC208',mCurl:'1FE056',mTri:'1FE053 1FE057',mCrunch:'1FE065 1FE067 1HP565',mTorso:'1FE066',mLE:'1FE081 1SC081 1HP581',mLC:'1FE082 1SC082 1HP582',mSC:'1FE083 1SC083',mStand:'1FE084 1FE088',mLPh:'1FE085 1FE095 1SC085 1SC085M',mLP:'1HP586',
 mAb:'1FE086 1FE093',mAd:'1FE087 1SC087 1FE093',mCS:'1FE089',mGl:'1FE094',cable:'1FE111 1FE114B 1FE122 1FE123 1FE125 1SC114 INSIDE',hyper:'1FE200 1FE220 1FE221 1SC221',bench:'1FE20 1HP201 1SC201 1FE202 1FE204',rack:'1FE230 1SC230 1PWL102 1PWL103 1FE203 1SC203 1HP203 1HP203B 1FE205 1SC205 1HP205 1FE207 1SC207 1HP233',
 bDec:'1FE206',abB:'1FE210',chair:'1FE211',bar:'1FE211 1FE111 1FE122 1FE123 1FE125',mSmith:'1HP120F',mHack:'1HP584',mSquat:'1HP591',mDual:'1HP121'};
let cur=null,q='',only=false;
const flat=s=>s.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/\p{Mn}/gu,'');
const uses=k=>{const o=EX.filter(e=>A.NEED[e.id].includes(k)).map(e=>({e,x:A.NEED[e.id].filter(g=>g!==k)}));return[...o.sort((a,b)=>a.x.length-b.x.length),...EX.filter(e=>!A.NEED[e.id].includes(k)&&A.ALT[e.id]?.includes(k)).map(e=>({e,x:A.ALT[e.id].filter(g=>g!==k),alt:1}))]};
const mains=k=>{const c={};uses(k).forEach(({e})=>{for(const p in A.P){const l=A.P[p].m.reduce((s,m)=>s+(e.act[m]||0),0)/A.P[p].m.length;if(l>=.75)c[p]=(c[p]||0)+l}});return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([p])=>A.P[p].n.toLowerCase())};
const cnt=n=>n===1?tr('mcount1'):tr('mcount',{n});
function grid(){
  const f=flat(q.trim()),ok=k=>(!only||A.S.gear.includes(k))&&(!f||flat(A.GN[k]).includes(f)||(CODE[k]||'').toLowerCase().split(' ').some(c=>c.startsWith(f.replace(/\s/g,'')))||uses(k).some(u=>flat(u.e.n).includes(f)));
  const h=Object.entries(A.GEAR).map(([g,o])=>{const l=Object.keys(o).filter(ok);return l.length?`<h2>${A.hd(g)}</h2><ul class="mg">${l.map(k=>`<li><button data-m="${k}"><img data-i="m-${k}" alt="" width="480" height="400"><b>${A.GN[k]}</b><small>${cnt(uses(k).length)}</small></button></li>`).join('')}</ul>`:''}).join('');
  $('mb').innerHTML=h||`<p class="no">${tr('mnone')}</p>`;
}
function detail(k){
  const u=uses(k),c=(CODE[k]||'').split(' ').filter(Boolean),m=mains(k),jn=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+(LANG==='en'?' and ':' và ')+l.at(-1);
  $('mb').innerHTML=`<button class="chip" id="mbk">← ${tr('mback')}</button><div class="md"><div class="mi"><img data-i="m-${k}" alt="" width="480" height="400"><h2>${A.GN[k]}</h2>${m.length&&u.length<9?`<p>${tr('mfor',{x:jn(m)})}.</p>`:''}
  <button class="chip" id="mh" aria-pressed="${A.S.gear.includes(k)}">${tr('mhave')}</button>${c.length?`<p class="s">${tr('mcodes')}: ${c.join(', ')}</p>`:''}</div>
  <div><h3>${tr('mlist')}</h3><ul class="me">${u.map(({e,x,alt})=>`<li><button data-x="${e.id}"><img data-i="e-${e.id}" alt="" width="240" height="200"><span><b>${e.n}</b><small>${Object.entries(e.act).filter(a=>a[1]>=.8).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>ML[a[0]]).join(', ')}</small><small>${repsOf(e)}${x.length?', '+tr('mplus',{x:jn(x.map(g=>A.GN[g].toLowerCase()))}):''}${alt?', '+tr('malt'):''}${GRIPS[e.id]?', '+tr('mgrip',{n:GRIPS[e.id].length}):''}</small></span></button></li>`).join('')}</ul></div></div>`;
}
function draw(){$('mt').hidden=!!cur;cur?detail(cur):grid();$('mq').placeholder=tr('mfind');$('mo').textContent=tr('monly');$('mo').setAttribute('aria-pressed',only);$('mn').textContent=tr('mnote')}
let pics=null;const url={};
const fill=async()=>{pics||(pics=fetch('imgs.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{pics=null;return{}}));const P=await pics;
  document.querySelectorAll('#mb img[data-i]:not([src])').forEach(i=>{const k=i.dataset.i;if(P[k])i.src=url[k]||(url[k]=URL.createObjectURL(new Blob([Uint8Array.from(atob(P[k]),c=>c.charCodeAt(0))],{type:'image/webp'})))})};
new MutationObserver(fill).observe($('mb'),{childList:true});
const on=()=>document.body.classList.contains('mc');
function tab(m,k=null,push=1){document.body.classList.toggle('mc',m);cur=k;document.querySelectorAll('#tabs [data-tab]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.tab==='m')===m));if(m)draw();if(push){const h=m?(k?'#may-'+k:'#may'):'#'+__sim.id;if(location.hash!==h)history.pushState(null,'',h)}}
const route=()=>{const h=location.hash.slice(1);if(h==='may')tab(true,null,0);else if(h.startsWith('may-')&&A.GN[h.slice(4)])tab(true,h.slice(4),0);else if(on())tab(false,null,0)};
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab(b.dataset.tab==='m');scrollTo(0,0);$('mc').scrollTop=0}};
let y=0;
$('mc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.m){y=$('mc').scrollTop||scrollY;tab(true,d.m);scrollTo(0,0);$('mc').scrollTop=0}
  else if(d.x){tab(false,null,0);__sim.open(d.x)}
  else if(b.id==='mbk'){tab(true);scrollTo(0,y);$('mc').scrollTop=y}
  else if(b.id==='mo'){only=!only;draw()}
  else if(b.id==='mh'){A.S.gear=A.S.gear.includes(cur)?A.S.gear.filter(x=>x!==cur):[...A.S.gear,cur];A.form();b.setAttribute('aria-pressed',A.S.gear.includes(cur))}};
$('mq').oninput=e=>{q=e.target.value;grid()};
addEventListener('hashchange',route);addEventListener('popstate',route);addEventListener('lang',()=>on()&&draw());
window.__mc={uses,CODE,GEAR:A.GEAR};route();
}
