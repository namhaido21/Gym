// Advisor: gear the gym has + body parts to train -> a session. nlu.js reads free text into these choices; the rules here pick the exercises.
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const GEAR={'Tạ tự do':{db:'Tạ đơn',bench:'Ghế chỉnh dốc',bb:'Tạ đòn',rack:'Khung rack',bDec:'Ghế dốc xuống',abB:'Ghế gập bụng',chair:'Xà kép / ghế nâng chân'},
 'Cáp và xà':{cable:'Cáp chỉnh độ cao',mPull:'Máy kéo xô',cRow:'Chèo cáp ngồi',bar:'Xà đơn'},
 'Máy thân trên':{mChest:'Máy đẩy ngực',mInc:'Máy đẩy ngực dốc lên',mPec:'Máy ép ngực / vai sau',mRow:'Máy chèo tì ngực',mSh:'Máy đẩy vai',mLat:'Máy dang vai',mSmith:'Máy smith',mDual:'Smith đôi đa góc',mPre:'Máy cuốn tay (preacher)',mCurl:'Máy cuốn tay ngồi',mTri:'Máy duỗi tay sau',hyper:'Ghế ưỡn lưng 45°',mBack:'Máy duỗi lưng dưới',mCrunch:'Máy gập bụng',mTorso:'Máy xoay thân'},
 'Máy thân dưới':{mLP:'Đạp đùi 45°',mLPh:'Đạp đùi ngồi',mHack:'Hack squat',mSquat:'Máy squat đứng',mLE:'Đá đùi trước',mSC:'Móc đùi ngồi',mLC:'Móc đùi nằm',mStand:'Móc đùi đứng',mAb:'Dạng hông',mAd:'Khép đùi',mGl:'Máy đạp mông',mCS:'Nhón gót đứng',mCSe:'Nhón gót ngồi'}};
const VIG=Object.assign({},...Object.values(GEAR)),GN={...VIG},ALL=Object.keys(GN),FULL=ALL.filter(k=>k!=='mDual');                                  // a rare machine: never assumed
const PRE={'Đầy đủ':FULL,'Tạ đơn và ghế':['db','bench'],'Cáp và tạ đơn':['db','bench','cable'],'Bỏ hết':[]};
const NEED={'incline-machine':'mInc','bb-incline':'bb rack bench','bb-decline':'bb bDec','smith-bench':'mSmith bench',dips:'chair','back-machine':'mBack','bb-press':'bb rack bench','lateral-machine':'mLat','curl-machine':'mCurl','tri-machine':'mTri','hack-squat':'mHack','squat-machine':'mSquat','smith-squat':'mSmith','leg-press-h':'mLPh','standing-curl':'mStand',adduction:'mAd','glute-push':'mGl','ab-machine':'mCrunch','rotary-torso':'mTorso','decline-crunch':'abB','knee-raise':'chair','smith-dec':'mDual','smith-flat':'mDual','smith-inc':'mDual','smith-sh':'mDual','db-bench':'db bench','incline-db':'db bench','bb-bench':'bb rack bench','chest-press':'mChest','pec-deck':'mPec','cable-fly-low':'cable','cable-fly':'cable','cable-fly-high':'cable',pulldown:'mPull','pull-up':'bar','cable-row':'cRow','row-machine':'mRow','db-row':'db bench','straight-arm':'cable','back-ext':'hyper','db-press':'db bench',lateral:'db','cable-lateral':'cable','shoulder-machine':'mSh','rear-delt':'mPec','face-pull':'cable',shrug:'db','incline-curl':'db bench',preacher:'mPre','cable-curl':'cable',hammer:'db','overhead-ext':'cable',pushdown:'cable','db-skull':'db bench',squat:'bb rack','leg-press':'mLP','leg-ext':'mLE','split-squat':'db bench','seated-curl':'mSC','lying-curl':'mLC',rdl:'bb','hip-thrust':'bb bench',kickback:'cable',abduction:'mAb','calf-stand':'mCS','calf-seat':'mCSe','cable-crunch':'cable','leg-raise':'bar'};
for(const k in NEED)NEED[k]=NEED[k].split(' ');
const ALT={rdl:['db'],'hip-thrust':['db','bench'],'calf-stand':['db']};                  // same movement holding dumbbells
const PART={'Ngực':{cU:['Ngực trên','pecU'],cM:['Ngực giữa','pecM'],cL:['Ngực dưới','pecL']},'Lưng':{lat:['Xô','lat tmaj'],mid:['Lưng giữa','trapM rhom'],low:['Lưng dưới','erec'],trap:['Cầu vai','trapU']},
 'Vai':{dA:['Vai trước','dA'],dL:['Vai giữa','dL'],dP:['Vai sau','dP']},'Tay':{bi:['Tay trước','biL biS brach'],tri:['Tay sau','triLong triLat triMed']},
 'Chân':{quad:['Đùi trước','vl vm vi rf'],ham:['Đùi sau','bfl st sm bfs'],glute:['Mông','gmax gmed'],inn:['Đùi trong','add grac'],calf:['Bắp chân','gasM gasL sol']},'Bụng':{abs:['Bụng','abs oblE']}};
const P=Object.assign({},...Object.values(PART));for(const k in P)P[k]={n:P[k][0],m:P[k][1].split(' ')};
const NM={VI:null,EN:{gear:{db:'Dumbbells',bench:'Adjustable bench',bb:'Barbell',rack:'Squat rack',bDec:'Decline bench',abB:'Sit-up bench',chair:'Dip bars / knee-raise chair',cable:'Adjustable cable',mPull:'Lat pulldown',cRow:'Seated cable row',bar:'Pull-up bar',mChest:'Chest press machine',mInc:'Incline press machine',mLat:'Lateral raise machine',mSmith:'Smith machine',mCurl:'Seated arm curl',mTri:'Triceps extension',mBack:'Back extension machine',mCrunch:'Ab crunch machine',mTorso:'Rotary torso',mLPh:'Seated leg press',mHack:'Hack squat',mSquat:'Standing squat machine',mStand:'Standing leg curl',mAd:'Hip adduction',mGl:'Glute kickback machine',mPec:'Pec deck / rear delt',mRow:'Chest-supported row',mSh:'Shoulder press machine',mDual:'Dual multi-angle smith',mPre:'Preacher curl',hyper:'45° back extension',mLP:'45° leg press',mLE:'Leg extension',mSC:'Seated leg curl',mLC:'Lying leg curl',mAb:'Hip abduction',mCS:'Standing calf raise',mCSe:'Seated calf raise'},
 part:{cU:'Upper chest',cM:'Mid chest',cL:'Lower chest',lat:'Lats',mid:'Mid back',low:'Lower back',trap:'Traps',dA:'Front delts',dL:'Side delts',dP:'Rear delts',bi:'Biceps',tri:'Triceps',quad:'Quads',ham:'Hamstrings',glute:'Glutes',inn:'Inner thighs',calf:'Calves',abs:'Abs'},
 av:{shoulder:'Shoulder pain',low:'Lower back pain',knee:'Knee pain',elbow:'Elbow pain'},
 h:{'Tạ tự do':'Free weights','Cáp và xà':'Cables and bar','Máy thân trên':'Upper-body machines','Máy thân dưới':'Lower-body machines','Ngực':'Chest','Lưng':'Back','Vai':'Shoulders','Tay':'Arms','Chân':'Legs','Bụng':'Abs','Đầy đủ':'Full gym','Tạ đơn và ghế':'Dumbbells and bench','Cáp và tạ đơn':'Cables and dumbbells','Bỏ hết':'Clear all'}}};
const hd=s=>LANG==='en'?NM.EN.h[s]:s;
const AV={shoulder:['Đau vai','bb-bench db-press shoulder-machine smith-sh bb-press dips overhead-ext pull-up leg-raise'],low:['Đau lưng dưới','squat rdl back-ext db-row hip-thrust smith-squat squat-machine back-machine rotary-torso'],knee:['Đau gối','squat leg-press leg-ext split-squat hack-squat squat-machine smith-squat leg-press-h'],elbow:['Đau khuỷu','db-skull overhead-ext preacher pull-up dips tri-machine']};
for(const k in AV)AV[k]={n:AV[k][0],x:AV[k][1].split(' ')};
const VIP=Object.fromEntries(Object.keys(P).map(k=>[k,P[k].n])),VIA=Object.fromEntries(Object.keys(AV).map(k=>[k,AV[k].n]));
function names_(){const e=LANG==='en'?NM.EN:{gear:VIG,part:VIP,av:VIA};Object.assign(GN,e.gear);for(const k in P)P[k].n=e.part[k];for(const k in AV)AV[k].n=e.av[k]}
names_();
// preference when two exercises are otherwise close: direct comparison studies, stability, range
const Q={'overhead-ext':.12,'seated-curl':.12,'calf-stand':.12,'incline-curl':.05,'incline-db':.05,'db-bench':.04,rdl:.05,pulldown:.04,'cable-row':.03,'hip-thrust':.03,'leg-press':.02,squat:.04,'calf-seat':-.1,shrug:-.02};
const byId=id=>EX.find(e=>e.id===id);
let S={gear:[...FULL],part:['cU','cM','tri'],av:[],n:5},plan=[],tried={},heard='';
try{const o=JSON.parse(localStorage.getItem('tuvan')||'0');if(o&&Array.isArray(o.gear)){S={gear:o.gear.filter(k=>GN[k]),part:o.part.filter(k=>P[k]),av:o.av.filter(k=>AV[k]),n:clamp(o.n|0,2,9)}}}catch{}
const save=()=>{try{localStorage.setItem('tuvan',JSON.stringify(S))}catch{}};
const all=(l,g)=>l&&l.every(k=>g.includes(k)),hasG=(id,g=S.gear)=>all(NEED[id],g)||!!all(ALT[id],g),alt=id=>!all(NEED[id],S.gear)&&all(ALT[id],S.gear),req=id=>alt(id)?ALT[id]:NEED[id],ok=(id,s=S)=>hasG(id,s.gear)&&!s.av.some(a=>AV[a].x.includes(id));
const lvl=(e,k)=>{const m=P[k].m.map(x=>e.act[x]||0);return m.reduce((a,b)=>a+b,0)/m.length};        // how hard e trains part k
const f=x=>1-Math.exp(-1.15*x);
const cover=l=>Object.fromEntries(S.part.map(k=>[k,l.reduce((s,id)=>s+lvl(byId(id),k)**1.4,0)]));
function gain(e,l,only){
  const c=cover(l);let g=0;for(const k of only?[only]:S.part)g+=f(c[k]+lvl(e,k)**1.4)-f(c[k]);
  const tg=new Set(S.part.flatMap(k=>P[k].m));let w=0;for(const m in e.act)if(!tg.has(m)&&e.act[m]>=.6)w+=.025;
  return g*(1+(Q[e.id]||0))-w-(l.some(id=>same(byId(id),e))?.13:0);
}
const same=(a,b)=>{let d=0,x=0,y=0;for(const m in ML){const p=a.act[m]||0,q=b.act[m]||0;d+=p*q;x+=p*p;y+=q*q}return a!==b&&d/Math.sqrt(x*y)>.93};
function build(){
  const c=EX.filter(e=>ok(e.id)&&S.part.some(k=>lvl(e,k)>=.6)),l=[],miss=[];
  const strong=(e,k)=>lvl(e,k)>=.62||P[k].m.length===1&&lvl(e,k)>=.8;
  // hardest-to-cover part first, so each requested part gets a real exercise
  const need=[...S.part].sort((a,b)=>c.filter(e=>strong(e,a)).length-c.filter(e=>strong(e,b)).length);
  for(const k of need){const s=c.filter(e=>strong(e,k));if(!s.length){miss.push(k);continue}if(l.length>=S.n||l.some(id=>strong(byId(id),k)))continue;l.push(s.sort((a,b)=>gain(b,l)+.4*lvl(b,k)-gain(a,l)-.4*lvl(a,k))[0].id)}
  while(l.length<S.n){const s=c.filter(e=>!l.includes(e.id)).map(e=>[gain(e,l),e.id]).sort((a,b)=>b[0]-a[0])[0];if(!s||s[0]<.04)break;l.push(s[1])}
  plan=order(l);tried={};return miss;
}
const size=id=>{const e=byId(id);return Object.values(e.act).filter(a=>a>=.5).length+(e.eq==='bb'?3:0)};
const order=l=>[...l].sort((a,b)=>size(b)-size(a));
function swap(i){                                                                     // next best exercise for the same part
  const cur=byId(plan[i]),k=[...S.part].sort((a,b)=>lvl(cur,b)-lvl(cur,a))[0],rest=plan.filter((_,j)=>j!==i);
  const c=EX.filter(e=>e!==cur&&ok(e.id)&&!rest.includes(e.id)&&lvl(e,k)>=.5).sort((a,b)=>lvl(b,k)-lvl(a,k)||gain(b,rest)-gain(a,rest));
  if(!c.length)return false;const T=tried[i]||(tried[i]=new Set());T.add(cur.id);let n=c.find(e=>!T.has(e.id));if(!n){T.clear();T.add(cur.id);n=c[0]}plan[i]=n.id;return true;
}
const names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+(LANG==='en'?' and ':' và ')+l[l.length-1];
function why(e){
  const k=S.part.filter(k=>lvl(e,k)>=.6).map(k=>P[k].n.toLowerCase()),s=S.part.filter(k=>lvl(e,k)>=.35&&lvl(e,k)<.6).map(k=>P[k].n.toLowerCase());
  return (k.length?tr('mainf',{x:names(k)}):tr('supf',{x:names(s.length?s:[tr('yours')])}))+(k.length&&s.length?tr('plus',{x:names(s)}):'')+'. '+e.why;
}
function missing(k){                                                                  // what one more machine would unlock
  const e=EX.filter(e=>lvl(e,k)>=.62&&!S.av.some(a=>AV[a].x.includes(e.id))).sort((a,b)=>NEED[a.id].filter(g=>!S.gear.includes(g)).length-NEED[b.id].filter(g=>!S.gear.includes(g)).length||lvl(b,k)-lvl(a,k))[0];
  return e?tr('miss',{p:P[k].n,g:names(NEED[e.id].filter(g=>!S.gear.includes(g)).map(g=>GN[g].toLowerCase())),e:e.n.toLowerCase()}):tr('missA',{p:P[k].n});
}
const chip=(t,k,n,on)=>`<button class="chip" data-${t}="${k}" aria-pressed="${on}">${n}</button>`;
function form(){
  $('ag').innerHTML=Object.entries(GEAR).map(([h,o])=>`<h4>${hd(h)}</h4><div class="wrap">${Object.keys(o).map(k=>chip('g',k,GN[k],S.gear.includes(k))).join('')}</div>`).join('');
  $('ap').innerHTML=Object.entries(PART).map(([h,o])=>`<h4>${hd(h)}</h4><div class="wrap">${Object.keys(o).map(k=>chip('p',k,P[k].n,S.part.includes(k))).join('')}</div>`).join('');
  $('av').innerHTML=Object.keys(AV).map(k=>chip('a',k,AV[k].n,S.av.includes(k))).join('');$('an').textContent=S.n;$('apre').innerHTML=Object.keys(PRE).map(k=>`<button class="chip" data-pre="${k}">${hd(k)}</button>`).join('');
  $('ago').disabled=!S.gear.length||!S.part.length;$('ago').textContent=tr(!S.gear.length?'g0':!S.part.length?'p0':'go');save();
}
function result(miss=[],note=''){
  const c=cover(plan),r=$('ar');r.hidden=false;
  r.innerHTML=`<h3>${plan.length?tr('sess',{n:plan.length}):tr('zero')}</h3>${note}
  ${plan.length?`<ul class="cov">${S.part.map(k=>`<li><span>${P[k].n}</span><i><b style="width:${Math.round(f(c[k])*100/.9>100?100:f(c[k])*100/.9)}%"></b></i></li>`).join('')}</ul>`:''}
  ${miss.length?`<ul class="miss">${miss.map(k=>`<li>${missing(k)}</li>`).join('')}</ul>`:''}
  <ol>${plan.map((id,i)=>{const e=byId(id);return `<li><div><h4>${e.n}</h4><p class="s">${repsOf(e)}, ${names(req(id).map(g=>GN[g].toLowerCase()))}</p>${alt(id)?'<p class="s">'+tr('altn')+'</p>':''}<p>${esc(why(e))}</p></div><div class="act"><button class="chip go" data-o="${id}">${tr('see')}</button><button class="chip" data-s="${i}">${tr('swap')}</button></div></li>`}).join('')}</ol>
  ${S.av.length?`<p class="s">${tr('care')}</p>`:''}`;
  window.PLAN=plan;__sim.list();
}
const D=$('adv'),go=()=>{heard='';const m=build();result(m);$('ar').scrollIntoView({behavior:'smooth',block:'start'})};
$('advb').onclick=()=>{form();D.showModal()};$('advx').onclick=()=>D.close();D.addEventListener('click',e=>{if(e.target===D)D.close()});
const tog=(l,k)=>l.includes(k)?l.filter(x=>x!==k):[...l,k];
D.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.g){S.gear=tog(S.gear,d.g);form()}else if(d.p){S.part=tog(S.part,d.p);form()}else if(d.a){S.av=tog(S.av,d.a);form()}
  else if(d.pre){S.gear=[...PRE[d.pre]];form()}else if(d.n){S.n=clamp(S.n+ +d.n,2,9);form()}
  else if(d.o){D.close();__sim.open(d.o)}
  else if(d.s){if(swap(+d.s)){const y=D.scrollTop;result(gaps(),heard);D.scrollTop=y}else{b.textContent=tr('noswap');b.disabled=true}}});
$('ago').onclick=go;

const gaps=()=>S.part.filter(k=>!EX.some(x=>ok(x.id)&&lvl(x,k)>=.62));
// free text -> nlu.js -> the same choices as the form
const XG={gall:FULL,tatudo:['db','bb'],legcurl:['mSC','mLC'],calfm:['mCS','mCSe']};
const XP={chest:['cU','cM','cL'],back:['lat','mid'],sh:['dA','dL','dP'],arm:['bi','tri'],leg:['quad','ham','glute','calf'],push:['cU','cM','dL','tri'],pull:['lat','mid','dP','bi'],upper:['cU','cM','lat','mid','dL','bi','tri'],full:['cM','lat','quad','ham','dL','abs']};
const XV={sh:'shoulder',dA:'shoulder',dL:'shoulder',dP:'shoulder',trap:'shoulder',low:'low',back:'low',knee:'knee',elbow:'elbow'};
const flat=(s,m)=>[...new Set([...s].flatMap(k=>m[k]||[k]))];
function count(t){                                                                    // numbers are plain patterns, not the model
  t=t.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/\p{Mn}/gu,'');let m;
  if(m=t.match(/(\d+)\s*(bai|exercise)/))return clamp(+m[1],2,9);
  let k=0;if(m=t.match(/(\d+(?:[.,]\d)?)\s*(?:h\b|gio|tieng|hour|hr)/))k=parseFloat(m[1].replace(',','.'))*60;else if(/\ban hour\b|\bmot tieng\b/.test(t))k=60;if(k&&/ruoi|and a half/.test(t))k+=30;
  if(m=t.match(/(\d+)\s*(?:p\b|phut|min)/))k+=+m[1];return k?clamp(Math.round(k/9),2,9):0}
let net=null;const say=t=>{$('ais').textContent=t;$('ais').hidden=!t};
const ready=()=>net||(net=fetch('nlu.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>new NLU(j)).catch(e=>{net=null;throw e}));
function understand(m,q){
  const o=m.parse(q),ds=/(không|khong|ko|no|without)?\s*(?:có |co |a )?(?:máy |may )?(?:smith (?:đôi|doi|kép|đa góc|da goc|multi)|dual smith|(?:power )?smith (?:machine )?(?:dual|multi)|smith panatta|panatta)/i.exec(q),H=flat(o.H,XG),no=flat(o.N,XG),W=flat(o.W,XP),X=flat(o.X,XP),pain=[...o.P],av=[...new Set(pain.map(k=>XV[k]).filter(Boolean))],n=count(q);if(ds){const l=ds[1]?no:H;if(!l.includes('mDual'))l.push('mDual')}
  const any=H.length||no.length||W.length||X.length||pain.length;if(!any)return null;
  if(H.length)S.gear=H.filter(k=>!no.includes(k)||o.H.has(k));else if(no.length)S.gear=S.gear.filter(k=>!no.includes(k));
  const sore=flat(new Set(pain.filter(k=>!XV[k]&&(P[k]||XP[k]))),XP),drop=k=>X.includes(k)&&!o.W.has(k)||sore.includes(k)&&!o.W.has(k);
  const base=W.length?W:S.part,w=base.filter(k=>P[k]&&!drop(k));if(w.length)S.part=w;S.av=av;if(n)S.n=n;else if(W.length)S.n=clamp(Math.max(3,Math.ceil(S.part.length*1.3)),3,7);
  const J={knee:VIA.knee,elbow:VIA.elbow},pn=k=>AV[XV[k]]?.n||P[k]?.n||(k==='wrist'?(LANG==='en'?'Wrist':'Cổ tay'):XP[k]?names(XP[k].map(x=>P[x].n)):k),row=(k,l)=>l.length?`<dt>${tr(k)}</dt><dd>${esc(l.join(', '))}</dd>`:'';
  return `<div class="note heard"><b>${tr('heard')}</b><dl>${row('hG',FULL.every(k=>S.gear.includes(k))&&H.length?[hd('Đầy đủ')]:S.gear.length&&H.length?S.gear.map(k=>GN[k]):[])}${row('hN',no.map(k=>GN[k]))}${row('hW',W.length?S.part.map(k=>P[k].n):[])}${row('hX',X.filter(k=>P[k]).map(k=>P[k].n))}${row('hP',[...new Set(pain.map(pn))])}${row('hT',[S.n+''])}</dl><p>${W.length?'':tr('needP')+' '}${o.P.has('wrist')?tr('wrist')+' ':''}${tr('fix')}</p></div>`;
}
$('aib').onclick=async()=>{const q=$('ait').value.trim();if(!q){$('ait').focus();return}let m;try{m=await ready()}catch{say(tr('nolo'));return}
  const h=understand(m,q);if(!h){say(tr('huh'));return}say('');heard=h;const miss=build();form();result(miss,h);$('ar').scrollIntoView({behavior:'smooth',block:'start'})};
$('ait').addEventListener('focus',()=>ready().catch(()=>{}),{once:true});
addEventListener('lang',()=>{names_();say('');heard='';form();if(plan.length)result(gaps())});
window.__adv={S,GEAR,GN,ALT,hd,form,FULL,set(o){Object.assign(S,o);const m=build();return{plan,miss:m,cover:cover(plan)}},NEED,P,ok,swap,ready,understand};
}
