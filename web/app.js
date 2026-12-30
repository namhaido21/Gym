{
const $=i=>document.getElementById(i),cv=$('cv'),stage=$('stage');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
const small=matchMedia('(max-width:700px)').matches,BG=new THREE.Color('#24272a').convertSRGBToLinear();
R.setPixelRatio(Math.min(devicePixelRatio,small?1.75:2));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene();R.setClearColor(0x24272a,1);
sc.add(new THREE.HemisphereLight('#e4e8ea','#5b4c46',.75));
const rig=new Rig(),body=new Body(rig);sc.add(body);mats();
// lights follow the camera so the working muscles are never in the dark
const key=new THREE.DirectionalLight('#fff4e8',2.2),rim=new THREE.DirectionalLight('#c3d2e6',1);key.castShadow=true;key.shadow.mapSize.setScalar(small?1024:2048);
Object.assign(key.shadow.camera,{left:-1500,right:1500,top:1700,bottom:-1500,near:200,far:7000});key.shadow.normalBias=4;key.shadow.radius=3;sc.add(key,key.target,rim,rim.target);
const floorMat=new THREE.ShaderMaterial({transparent:true,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float a=smoothstep(1.,.25,length(v));gl_FragColor=vec4(.265,.29,.31,a);}'});
const fl=new THREE.Mesh(new THREE.CircleGeometry(2400,64),floorMat);fl.rotation.x=-Math.PI/2;fl.position.y=FLOOR-2;sc.add(fl);
const sh=new THREE.Mesh(new THREE.CircleGeometry(2400,64),new THREE.ShadowMaterial({opacity:.42}));sh.rotation.x=-Math.PI/2;sh.position.y=FLOOR;sh.receiveShadow=true;sc.add(sh);

const cam=new THREE.PerspectiveCamera(28,1,50,20000);
let ex,vr,gi=0,kit,upd,t=0,clock=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,spd=1,dirty=true,showEq=true,muscle=null,gF='all',eF='all',hover=-1,picked=null;
const C={az:30,el:10,d:4000,c:V(0,800,0),taz:30,tel:10,td:4000,tc:V(0,800,0),z:1};
const T=[1.3,.45,2.4,.35],TT=T.reduce((a,b)=>a+b);
const ease=x=>x*x*(3-2*x);
function phase(c){c%=TT;if(c<T[0])return[ease(c/T[0]),1];c-=T[0];if(c<T[1])return[1,1];c-=T[1];if(c<T[2])return[1-ease(c/T[2]),.62];return[0,.62]}
let effort=1;
function pose(){
  rig.solve(vr.pose(t));upd(t,rig.info);
  for(let s=0;s<2;s++){const off=s&&ex.one?.22:1;body.act[s].forEach(a=>a.set(0,0));
    for(const g in vr.act){const a=vr.act[g],v=a*off;body.act[s][GI[g]].set(v*(.72+.28*effort*(.6+.4*t)),THIN.has(g)?0:v*t*.9)}}
}
function frameEx(){                                                                  // fit both ends of the movement
  const b=new THREE.Box3();for(const k of[0,.5,1]){rig.solve(vr.pose(k));rig.info.forEach(i=>[i.grip,i.ankle,i.knee,i.elbow,i.sh].forEach(p=>b.expandByPoint(p)));b.expandByPoint(rig.at(0,'hd',V(0,1640,90)))}
  b.expandByScalar(70);b.getCenter(C.tc);C.box=b.getSize(V());fit();
}
function fit(){const a=cam.aspect,s=C.box,az=C.taz*D2R,w=Math.abs(Math.cos(az))*s.x+Math.abs(Math.sin(az))*s.z,h=s.y+.35*Math.min(s.x,s.z),f=Math.tan(cam.fov*D2R/2);C.td=Math.max(h/2/f/.8,w/2/f/a/.88)+Math.max(s.x,s.z)*.3;C.z=1}
const icon=()=>$('play').innerHTML=playing?'<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M5 2l13 8-13 8z"/></svg>';
function use(k){                                                                      // k: handle index
  gi=k;const G=GRIPS[ex.id];vr=G?{...ex,...G[k],n:ex.n}:ex;
  if(kit){sc.remove(kit.g);kit.g.traverse(o=>o.geometry&&o.geometry.dispose())}
  kit=new Kit();rig.solve(vr.pose(0));upd=vr.build(kit);kit.g.visible=showEq;sc.add(kit.g);dirty=true}
const hashOf=()=>'#'+ex.id+(gi?'--'+GRIPS[ex.id][gi].k:'');
function load(id,push){
  if(id==='pulldown-narrow')id='pulldown--v';const[b,g]=id.split('--');
  ex=EX.find(e=>e.id===b)||EX[0];use(Math.max(0,(GRIPS[ex.id]||[]).findIndex(v=>v.k===g)));
  clock=0;t=playing?0:t;[C.taz,C.tel]=CAM[ex.id]||[30,10];frameEx();setView(0);hover=-1;picked=null;$('tag').hidden=true;
  info();list();dirty=true;if(push)try{history.replaceState(null,'',hashOf())}catch{}
}
function info(){
  const G=GRIPS[ex.id],l=LANG==='en'?1:0,nt=GNOTE[ex.id],df=(g,a)=>{const d=a-(ex.act[g]||0);return!gi||Math.abs(d)<.09?'':` <em class="${d>0?'up':''}">${tr(d>0?'more':'less')}</em>`};
  const m=Object.entries(vr.act).filter(a=>a[1]>=.3).sort((a,b)=>b[1]-a[1]);
  $('info').innerHTML=`<h2>${ex.n}</h2><p class="en">${ex.sub}, ${EQ[ex.eq].toLowerCase()}</p><p class="sets">${ex.s}<span>${tr('sets')}</span></p>
  ${G?`<section class="gp"><h3>${tr('grip')}</h3><div>${G.map((v,k)=>`<button data-g="${k}" aria-pressed="${k===gi}"><svg viewBox="0 0 44 20" aria-hidden="true"><path d="${GICON[v.i]}"/></svg>${v.n[l]}</button>`).join('')}</div><p>${G[gi].d[l]}</p>${nt?`<p class="q">${nt[l]} <a href="${nt[2]}">${tr('study')}</a></p>`:''}</section>`:''}
  <h3>${tr('works')}</h3><ul class="ms">${m.map(([g,a])=>`<li><button data-m="${g}" class="${a>=.8?'p':''}" aria-pressed="false"><span>${ML[g]}${df(g,a)}</span><i style="width:${a*100}%"></i></button></li>`).join('')}</ul>${gi?`<p class="q">${tr('vs',{x:G[0].n[l].toLowerCase()})}</p>`:''}
  <h3>${tr('whyh')}</h3><p>${ex.why}</p>${ex.ev?`<p class="ev">${ex.ev[0]} <a href="${ex.ev[1]}">${tr('study')}</a></p>`:''}
  <h3>${tr('tech')}</h3><ul>${ex.cue.map(c=>`<li class="c">${c}</li>`).join('')}</ul><h3>${tr('errs')}</h3><ul class="bad">${ex.err.map(c=>`<li class="c">${c}</li>`).join('')}</ul>`;$('info').scrollTop=0;
}
const match=e=>(gF==='all'||e.g===gF)&&(eF==='all'||e.eq===eF)&&(!muscle||(e.act[muscle]||0)>=.7);
function list(){
  let h='';if(muscle)h+=`<button class="chip" id="clr" aria-pressed="true">${ML[muscle]} ×</button>`;
  const item=e=>`<li><button data-e="${e.id}" ${e===ex?'aria-current="true"':''}><span>${e.n}</span><small>${EQ[e.eq]}</small></button></li>`;
  if(window.PLAN?.length)h+=`<h3>${tr('plan')}</h3><ul>${PLAN.map(id=>item(EX.find(e=>e.id===id))).join('')}</ul>`;
  const all=EX.filter(match);
  for(const g in G_){const l=all.filter(e=>e.g===g);if(l.length)h+=`<h3>${G_[g]}</h3><ul>${l.map(e=>`<li><button data-e="${e.id}" ${e===ex?'aria-current="true"':''}><span>${e.n}</span><small>${EQ[e.eq]}</small></button></li>`).join('')}</ul>`}
  if(!all.length)h+=`<p style="padding:14px 8px">${tr('none')}</p>`;
  $('ls').innerHTML=h;
}
const chips=(id,o,cur)=>$(id).innerHTML=Object.entries({all:tr('all'),...o}).map(([k,v])=>`<button class="chip" data-k="${k}" aria-pressed="${k===cur}">${v}</button>`).join('');
const filt=()=>{chips('grp',G_,gF);chips('eq',EQ,eF);const a=EX.filter(match);if(a.length&&!a.includes(ex))load(a[0].id,1);else list()};
$('grp').onclick=e=>{const b=e.target.closest('[data-k]');if(b){gF=b.dataset.k;muscle=null;if(!EX.some(match))eF='all';filt()}};
$('eq').onclick=e=>{const b=e.target.closest('[data-k]');if(b){eF=b.dataset.k;filt()}};
$('ls').onclick=e=>{if(e.target.id==='clr'){muscle=null;return list()}const b=e.target.closest('[data-e]');if(b){load(b.dataset.e,1);if(innerWidth<1080)stage.scrollIntoView({behavior:'smooth',block:'start'})}};
$('info').addEventListener('click',e=>{const h=e.target.closest('[data-g]');if(h){const y=$('info').scrollTop;use(+h.dataset.g);frameEx();info();$('info').scrollTop=y;$('info').querySelector(`[data-g="${gi}"]`).focus({preventScroll:true});try{history.replaceState(null,'',hashOf())}catch{}return}const b=e.target.closest('[data-m]');if(b)show(picked===b.dataset.m?null:b.dataset.m)});
$('info').addEventListener('pointerover',e=>{const b=e.target.closest('[data-m]');hover=b&&e.pointerType==='mouse'?GI[b.dataset.m]:-1;dirty=true});
$('info').addEventListener('pointerleave',()=>{hover=-1;dirty=true});
function show(g){picked=g;dirty=true;$('tag').hidden=!g;if(g){$('tag').firstElementChild.textContent=ML[g];$('tagb').hidden=!EX.some(e=>(e.act[g]||0)>=.7)}document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===g))}
$('tagb').onclick=()=>{muscle=picked;gF=eF='all';const m=muscle;filt();show(m);if(innerWidth<1080)$('list').scrollIntoView({behavior:'smooth'})};
let vi=0;
function setView(i){vi=i;$('views').innerHTML=[0,1,2,3].map(k=>`<button data-v="${k}" aria-pressed="${k===i}">${tr('v'+k)}</button>`).join('')+`<button data-v="eq" aria-pressed="${!showEq}">${tr('hide')}</button>`}
$('views').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;if(v==='eq'){showEq=!showEq;kit.g.visible=showEq;setView(vi);dirty=true;return}
  const n=+v,k=[CAM[ex.id]||[30,10],[0,8],[90,8],[180,8]][n];C.taz=k[0]+360*Math.round((C.az-k[0])/360);C.tel=k[1];fit();setView(n);dirty=true};
$('play').onclick=()=>{playing=!playing;if(playing)clock=t>.98?T[0]+T[1]:T[0]*t;icon();$('big').hidden=playing;dirty=true};
$('scrub').oninput=e=>{playing=false;icon();$('big').hidden=true;t=e.target.value/1000;effort=1;dirty=true};
$('spd').onclick=()=>{spd={1:.5,.5:.25,.25:1.5,1.5:1}[spd];$('spd').textContent=(''+spd).replace('.',',')+'×'};
addEventListener('keydown',e=>{if(e.target.matches('input,button,a'))return;if(e.code==='Space'){e.preventDefault();$('play').click()}});
// orbit, pinch, tap to identify a muscle
const P=new Map();let moved=0,pd=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1)moved=0;pd=0});
cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(P.size===1){C.taz-=dx*.45;C.tel=clamp(C.tel+dy*.3,-8,80);C.az=C.taz;C.el=C.tel;if(vi>=0&&moved>8)setView(-1)}
  else{const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)C.z=clamp(C.z*pd/d,.35,1.8);pd=d}dirty=true});
const up=e=>{if(!P.delete(e.pointerId))return;pd=0;if(e.type==='pointerup'&&moved<7&&!P.size)pick(e)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();C.z=clamp(C.z*Math.exp(e.deltaY*.001),.35,1.8);dirty=true},{passive:false});
const rt=new THREE.WebGLRenderTarget(1,1),px=new Uint8Array(4);
function pick(e){const r=cv.getBoundingClientRect(),hid=[];sc.children.forEach(o=>{if(o!==body&&o.isMesh||o===kit.g){hid.push([o,o.visible]);o.visible=false}});
  body.children.forEach(o=>o.material=o.userData.p);cam.setViewOffset(r.width,r.height,e.clientX-r.left,e.clientY-r.top,1,1);
  const cc=R.getClearColor(new THREE.Color());R.setClearColor(0,0);R.setRenderTarget(rt);R.shadowMap.enabled=false;R.render(sc,cam);R.readRenderTargetPixels(rt,0,0,1,1,px);R.setRenderTarget(null);R.shadowMap.enabled=true;R.setClearColor(cc,1);
  cam.clearViewOffset();body.children.forEach(o=>o.material=o.userData.m);hid.forEach(([o,v])=>o.visible=v);let g=BODY.groups[px[0]-1];if(g==='oblI')g='oblE';show(g&&ML[g]&&g!==picked?g:null)}
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const b=$('bar').offsetHeight;cam.updateProjectionMatrix();if(ex)fit();dirty=true}
const ro=new ResizeObserver(size);ro.observe(stage);
let last=0,vis=true;const io=new IntersectionObserver(a=>{vis=a[0].isIntersecting;dirty=true});io.observe(stage);
function draw(now){requestAnimationFrame(draw);const dt=Math.min(.05,(now-last)/1000);last=now;if(!vis)return;
  if(playing){clock+=dt*spd;[t,effort]=phase(clock);$('scrub').value=t*1000}
  const k=1-Math.exp(-dt*7),mv=Math.abs(C.taz-C.az)+Math.abs(C.tel-C.el)+Math.abs(C.td*C.z-C.d)*.02+C.c.distanceTo(C.tc)*.05;
  if(!playing&&!dirty&&mv<.02)return;dirty=false;
  C.az+=(C.taz-C.az)*k;C.el+=(C.tel-C.el)*k;C.d+=(C.td*C.z-C.d)*k;C.c.lerp(C.tc,k);
  pose();body.sel.value=picked?GI[picked]:hover;
  const a=C.az*D2R,e=C.el*D2R,q=C.c.clone();q.y-=C.d*.028;                          // leave room for the transport bar
  cam.position.set(q.x+Math.sin(a)*Math.cos(e)*C.d,Math.max(30,q.y+Math.sin(e)*C.d),q.z+Math.cos(a)*Math.cos(e)*C.d);cam.lookAt(q);
  const L=(o,da,h,r)=>{o.position.set(C.c.x+Math.sin(a+da)*r,C.c.y+h,C.c.z+Math.cos(a+da)*r);o.target.position.copy(C.c)};L(key,-.62,2700,2300);L(rim,2.5,1500,2300);
  R.render(sc,cam);
}
$('big').onclick=()=>$('play').click();setView(0);icon();$('big').hidden=playing;chips('grp',G_,gF);chips('eq',EQ,eF);load(location.hash.slice(1)||'db-bench');C.az=C.taz;C.el=C.tel;C.c.copy(C.tc);size();C.d=C.td;
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h&&'#'+h!==hashOf()&&(h==='pulldown-narrow'||EX.some(e=>e.id===h.split('--')[0])))load(h)});
$('load').hidden=true;requestAnimationFrame(draw);
$('lang').onclick=()=>{setLang(LANG==='en'?'vi':'en');info();list();setView(vi);chips('grp',G_,gF);chips('eq',EQ,eF);show(picked);dispatchEvent(new Event('lang'))};
window.__sim={get id(){return hashOf().slice(1)},list,open(id){load(id,1);if(!playing)$('play').click();if(innerWidth<1080)stage.scrollIntoView({block:'start'})},set(id,k){load(id);playing=false;icon();t=k;C.az=C.taz;C.el=C.tel;C.c.copy(C.tc);C.d=C.td;$('scrub').value=k*1000;dirty=true},pick,get picked(){return picked}};
}
