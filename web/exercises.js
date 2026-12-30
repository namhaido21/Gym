// Exercises: pose(t) with t=0 stretched, t=1 contracted. Lateral coordinates are authored outward-positive, mm.
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],t)):lerp(a,b,t);
const mixD=(a,b,t)=>{a=V(...a).normalize();b=V(...b).normalize();const w=Math.acos(clamp(a.dot(b),-1,1));if(w<1e-3)return b.toArray();return a.multiplyScalar(Math.sin((1-t)*w)/Math.sin(w)).addScaledVector(b,Math.sin(t*w)/Math.sin(w)).toArray()};
const loc=(pel,pitch,p)=>V(...p).applyQuaternion(rot(AX,pitch)).add(V(...pel)).toArray();      // point in the pelvis frame
const GH=(pel,pitch)=>loc(pel,pitch,[163,506,-21]);
const off=(a,x,y,z)=>[x,a[1]+y,a[2]+z];
const neut=f=>[0,f[2],-f[1]];                                                     // thumb axis for a neutral grip
const dirA=a=>[0,-Math.cos(a*D2R),Math.sin(a*D2R)];                                // 0 = down, 90 = forward
const LT=395,LS=373,STAND={foot:[100,51,67]};
const wx=(s,v)=>[(s?1:-1)*v[0],v[1],v[2]];

const MAT={};
function mats(){const m=(c,r,k=0)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r,metalness:k});
  Object.assign(MAT,{frame:m('#5f666d',.5,.25),steel:m('#c9ced2',.32,.55),pad:m('#33383d',.75),plate:m('#1f2226',.55,.1),edge:m('#596067',.5,.2),cable:m('#dfe3e6',.4),rub:m('#24272a',.9)})}
class Kit{
  constructor(){this.g=new THREE.Group()}
  add(geo,m){const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;this.g.add(o);return o}
  box(s,p,rx=0,m=MAT.frame){const o=this.add(new THREE.BoxGeometry(...s),m);o.position.set(...p);o.rotation.x=rx*D2R;return o}
  pad(s,p,rx=0,m=MAT.pad){                                                        // rounded upholstery
    const r=Math.min(22,...s.map(v=>v*.45)),sh=new THREE.Shape(),w=s[0]/2-r,h=s[2]/2-r,c=Math.min(38,w,h);
    sh.moveTo(-w+c,-h);sh.lineTo(w-c,-h);sh.quadraticCurveTo(w,-h,w,-h+c);sh.lineTo(w,h-c);sh.quadraticCurveTo(w,h,w-c,h);sh.lineTo(-w+c,h);sh.quadraticCurveTo(-w,h,-w,h-c);sh.lineTo(-w,-h+c);sh.quadraticCurveTo(-w,-h,-w+c,-h);
    const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(2,s[1]-2*r),bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:6});g.center();g.rotateX(Math.PI/2);
    const o=this.add(g,m);o.position.set(...p);o.rotation.x=rx*D2R;return o}
  rod(a,b,r=22,m=MAT.frame){const f=this.drod(r,m);f(a,b);return f.o}
  drod(r=22,m=MAT.frame){const o=this.add(new THREE.CylinderGeometry(r,r,1,18),m);const f=(a,b)=>{const A=a.isVector3?a:V(...a),B=b.isVector3?b:V(...b),d=B.clone().sub(A),l=d.length();o.scale.set(1,l,1);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(AY,d.normalize())};f.o=o;return f}
  sym(f){[-1,1].forEach(f)}
  group(b){const G=new THREE.Group(),k=new Kit();k.g=G;b(k);this.g.add(G);return G}
  db(){const G=this.group(k=>{const c=(r,h,y,m)=>{const o=k.add(new THREE.CylinderGeometry(r,r,h,28),m);o.position.y=y};c(15,130,0,MAT.steel);[-1,1].forEach(s=>{c(56,62,s*100,MAT.plate);c(48,6,s*134,MAT.edge);c(30,8,s*66,MAT.edge)})});
    return I=>{G.position.copy(I.grip);G.quaternion.setFromUnitVectors(AY,I.thumb)}}
  bar(len=2000,plates=[[225,40],[225,40]],r=14){const G=this.group(k=>{const c=(r,h,y,m)=>{const o=k.add(new THREE.CylinderGeometry(r,r,h,36),m);o.position.y=y};c(r,len,0,MAT.steel);
      if(plates.length)[-1,1].forEach(s=>{c(26,plates.length*50+60,s*(len/2-plates.length*25-30),MAT.steel);plates.forEach(([R,h],i)=>{const y=s*(len/2-plates.length*46-40+i*46);c(R,h,y,MAT.plate);c(R*.62,h+5,y,MAT.edge);c(R*.55,h+7,y,MAT.plate)})})});G.rotation.z=Math.PI/2;
    return p=>G.position.copy(p.isVector3?p:V(...p))}
  mid(I){return I[0].grip.clone().add(I[1].grip).multiplyScalar(.5)}
  handle(l=130,r=15){const f=this.drod(r,MAT.rub);return I=>f(I.grip.clone().addScaledVector(I.thumb,-l/2),I.grip.clone().addScaledVector(I.thumb,l/2))}
  stack(x,z,dir=1,h=2150){                                                        // cable tower with weight stack
    this.box([420,40,420],[x,FLOOR+20,z]);this.box([340,60,120],[x,h,z]);
    [-150,150].forEach(d=>this.rod([x+d,FLOOR,z],[x+d,h,z],26));[-70,70].forEach(d=>this.rod([x+d,40,z],[x+d,h-20,z],9,MAT.steel));
    for(let i=0;i<8;i++)this.box([210,34,110],[x,70+i*40,z],0,MAT.plate);
    const mv=this.group(k=>{for(let i=0;i<5;i++)k.box([210,34,110],[x,0+i*40,z],0,MAT.plate);k.box([30,900,10],[x,600,z],0,MAT.steel)});
    return t=>mv.position.y=390+t*330}
  pulley(p){const o=this.add(new THREE.CylinderGeometry(52,52,26,28),MAT.edge);o.rotation.z=Math.PI/2;o.position.set(...p);const c=this.add(new THREE.CylinderGeometry(16,16,40,16),MAT.steel);c.rotation.z=Math.PI/2;c.position.set(...p)}
  bench(z0,z1,y=425,w=300){this.pad([w,75,z1-z0],[0,y-37,(z0+z1)/2]);const a=z0+110,b=z1-110;this.box([70,50,z1-z0-120],[0,y-100,(z0+z1)/2]);[a,b].forEach(z=>{this.box([60,y-110,60],[0,(y-110)/2+FLOOR/2,z]);this.box([w+140,45,60],[0,FLOOR+22,z])})}
  seat(pel,back,o={}){                                                            // seat + back pad following the torso angle
    const y=pel[1]-84;this.pad([o.w||400,75,o.d||400],[0,y-37,pel[2]+(o.dz===undefined?70:o.dz)]);
    if(back!==null){const c=loc(pel,back,[0,(o.len||720)/2-20,-168]);this.pad([o.bw||300,75,o.len||720],c,back+90);const e=loc(pel,back,[0,330,-215]);if(!o.free)this.rod(e,[0,FLOOR+20,e[2]-(o.leg===undefined?140:o.leg)],28)}
    this.box([80,y-70,80],[0,(y-70)/2+FLOOR/2,pel[2]+40]);this.box([440,40,70],[0,FLOOR+20,pel[2]+170]);this.box([90,40,620],[0,FLOOR+20,pel[2]-60]);this.box([440,40,70],[0,FLOOR+20,pel[2]-340])}
}

const seatFeet=(pel,x=170,dz=470)=>({foot:[x,51,pel[2]+dz],pole:[.25,1,.6]});
const lev=(k,piv)=>{if(typeof LEV!=='undefined'&&LEV)return LEV(k,piv);const a=[k.drod(24),k.drod(24)],h=[k.handle(),k.handle()];k.sym(s=>k.rod([s*(piv[0]-60),piv[1],piv[2]],[s*(piv[0]+60),piv[1],piv[2]],40,MAT.edge));return I=>I.forEach((i,s)=>{a[s](wx(s,piv),i.grip.clone().add(V((s?1:-1)*70,0,0)));h[s]({grip:i.grip,thumb:V(1,0,0)})})};
const cableTo=(k,p)=>{k.pulley(p);const c=k.drod(5,MAT.cable);return q=>c(p,q)};
const rope=(k,p)=>{const c=cableTo(k,p),r=[k.drod(13,MAT.cable),k.drod(13,MAT.cable)];return I=>{const m=k.mid(I),d=N(V(...p).sub(m));const kn=m.clone().addScaledVector(d,150);c(kn);I.forEach((i,s)=>r[s](kn,i.grip.clone().addScaledVector(i.thumb,-75)))}};
const dbs=k=>{const d=[k.db(),k.db()];return(t,I)=>I.forEach((i,s)=>d[s](i))};
const pecLevers=(k,z,y=1620)=>{k.box([700,70,90],[0,y+60,z-60]);k.box([110,y,90],[0,y/2,z-210]);const a=[k.drod(24),k.drod(24)],b=[k.drod(20),k.drod(20)];k.sym(s=>k.rod([s*175,y-30,z],[s*175,y+80,z],42,MAT.edge));
  return I=>I.forEach((i,s)=>{const top=[i.grip.x,y,i.grip.z];a[s](wx(s,[175,y,z]),top);b[s](top,[i.grip.x,i.grip.y-90,i.grip.z])})};

// cable fly at any pulley height: U,F,H = [open, closed] directions of upper arm, forearm, thumb
const fly=(y,rot,U,F,H)=>({
 pose:t=>({pel:[0,795,0],rot,nk:-rot*.6,arm:{u:mixD(...U,t),f:mixD(...F,t),thumb:mixD(...H,t),ret:12*(1-t)},legR:{foot:[95,51,240]},legL:{foot:[95,75,-250],fp:-22,te:22}}),
 build:k=>{const S=[k.stack(-1250,-60),k.stack(1250,-60)],c=[-1,1].map(s=>cableTo(k,[s*1080,y,-60])),h=[k.handle(),k.handle()];k.sym(s=>k.box([190,50,60],[s*1160,y,-60]));return(t,I)=>{S.forEach(f=>f(t));I.forEach((i,s)=>{c[s](i.grip);h[s](i)})}}});

// Dual converging smith (two independent carriages on leaning rails, multi-angle bench). Hands travel in the plane z=0.
const DS=y=>733-.24*y;                                                                // rail: half-width at height y
const dualSmith=(rot,py,hy,hz,inset,o={})=>{                                          // hy = [bottom, top] hand height, hz = hands ahead of the shoulder
  const g=GH([0,py,0],rot),p=[0,py,-g[2]-hz],hx=y=>DS(y)-inset,dec=rot<-95,leg=o.leg||{foot:[250,51,p[2]+(dec?0:330)],pole:[.4,1,.45],fo:20};
  return{pose:t=>{const y=lerp(...hy,t);return{pel:p,rot,lum:-5,cht:-7,nk:rot<-60?12:3,arm:{hand:[hx(y),y,0],pole:mixD(...(o.pole||[[1,-1,.45],[1,-.7,.45]]),t),thumb:[-1,0,.1],ret:10*(1-t)},leg}},
  build:k=>{
    const at=(s,y,z,d=0)=>[s*(DS(y)+d),y,z];
    k.sym(s=>{[-250,250].forEach(z=>k.rod(at(s,FLOOR,z,40),at(s,1930,z*.86,40),34));k.box([90,46,760],[s*773,FLOOR+23,0]);k.rod(at(s,1930,-215,40),at(s,1930,215,40),32);[-48,48].forEach(z=>k.rod(at(s,60,z),at(s,1900,z),13,MAT.steel));k.rod(at(s,60,-215),at(s,60,215),24);
      [[330,205],[700,180],[1040,150]].forEach(([y,r])=>{const c=at(s,y,-232,40);k.rod(c,[c[0]+s*190,y,-232],14,MAT.steel);[78,124].forEach(d=>{const q=k.add(new THREE.CylinderGeometry(r,r,40,36),MAT.plate);q.rotation.z=Math.PI/2;q.position.set(c[0]+s*d,y,-232)})})});
    k.rod([-310,1930,-190],[310,1930,-190],30);k.rod([-310,1930,190],[310,1930,190],30);k.box([330,170,24],[0,1960,215],-22,MAT.plate);k.box([1500,46,80],[0,FLOOR+23,-330]);
    k.rod([-90,30,-700],[-90,30,p[2]+420],20,MAT.steel);k.rod([90,30,-700],[90,30,p[2]+420],20,MAT.steel);                       // bench track
    const pad=(y,l,w,z=-168)=>k.pad([w,75,l],loc(p,rot,[0,y,z]),rot+90);
    if(rot<-80){pad(300,860,300);pad(-55,230,330);[60,560].forEach(y=>{const c=loc(p,rot,[0,y,-215]);k.rod(c,[0,40,c[2]],30);k.box([330,40,70],[0,FLOOR+34,c[2]])})}
    else{pad(355,760,300);k.pad([360,75,360],[0,py-121,p[2]+75],-6);k.box([80,py-160,80],[0,(py-160)/2,p[2]+50]);const c=loc(p,rot,[0,330,-215]);k.rod(c,[0,40,c[2]-(rot>-30?150:-40)],28);k.box([330,40,70],[0,FLOOR+34,p[2]+50])}
    const ry=dec?py+22:300,rz=dec?p[2]+392:p[2]+640;                                  // leg rollers, folded down when not needed
    k.rod([0,FLOOR+30,rz+90],[0,ry+30,rz+75],24);k.rod([0,FLOOR+30,p[2]+250],[0,FLOOR+30,rz+90],26);k.rod([0,ry-60,rz+75],[0,ry-75,rz-45],18);k.rod([0,ry+30,rz+75],[0,ry-95,rz+95],18);
    [[-75,-62],[-150,98]].forEach(([y,z])=>{k.rod([-215,ry+y,rz+z],[215,ry+y,rz+z],16,MAT.steel);k.sym(s=>k.rod([s*55,ry+y,rz+z],[s*205,ry+y,rz+z],54,MAT.pad))});
    const C=[1,-1].map(q=>{const s=-q;return k.group(c=>{c.box([84,170,190],[0,0,0],0,MAT.edge);c.rod([s*30,0,0],[s*250,0,0],24,MAT.steel);[96,142].forEach(d=>{const w=c.add(new THREE.CylinderGeometry(170,170,42,36),MAT.plate);w.rotation.z=Math.PI/2;w.position.set(s*d,0,0)})})}),h=[k.drod(17,MAT.steel),k.drod(17,MAT.steel)];
    return(t,I)=>I.forEach((i,s)=>{const q=s?1:-1,y=i.grip.y;C[s].position.set(q*DS(y),y,0);h[s]([q*DS(y),y,0],i.grip.clone().add(V(-q*75,0,0)))})}}};

const latTower=k=>{k.seat([0,540,0],null,{d:380});k.sym(s=>k.rod([s*40,700,330],[s*230,700,330],62,MAT.pad));k.rod([0,300,330],[0,700,330],24);const S=k.stack(0,760,1,2280);k.box([80,70,560],[0,2280,480]);const c=cableTo(k,[0,2210,190]);return(t,p)=>{S(t);c(p)}};
const G_={chest:'Ngực',back:'Lưng',sh:'Vai',bi:'Tay trước',tri:'Tay sau',quad:'Đùi trước',ham:'Đùi sau',glute:'Mông & đùi trong',calf:'Bắp chân',abs:'Bụng & lõi'};
const EQ={db:'Tạ đơn',cable:'Cáp',mc:'Máy',bb:'Tạ đòn',bw:'Không tạ'};
const PRESS={pecM:1,pecL:.9,pecU:.7,dA:.5,triLat:.5,triMed:.5,triLong:.3,serr:.25},ROW={lat:1,rhom:.9,trapM:.9,tmaj:.8,trapL:.7,dP:.6,infra:.4,tmin:.4,brach:.5,biL:.5,biS:.5,brrad:.4,erec:.25};
const PULL={lat:1,tmaj:.9,trapL:.6,rhom:.5,brach:.5,biL:.5,biS:.5,brrad:.4,dP:.3,infra:.25};
// --- shared parts for the machines below ---
const Lx=(s,x)=>(s?1:-1)*x;                                                           // side 0 is the body's right (-x)
const elbowLev=k=>{const d=[0,1].map(()=>k.add(new THREE.CylinderGeometry(95,95,40,32),MAT.plate)),a=[k.drod(20),k.drod(20)],h=[k.handle(110),k.handle(110)];d.forEach(o=>o.rotation.z=Math.PI/2);
  return I=>I.forEach((i,s)=>{const e=[i.elbow.x+Lx(s,105),i.elbow.y,i.elbow.z];d[s].position.set(e[0]+Lx(s,18),e[1],e[2]);a[s](e,[e[0],i.grip.y,i.grip.z]);h[s]({grip:i.grip.clone().add(V(Lx(s,40),0,0)),thumb:V(1,0,0)})})};
const armPads=(k,I0)=>k.sym(s=>k.pad([110,60,230],I0(s),I0.rx||0));
const posts=(k,z,h,w=560)=>{k.sym(s=>{k.rod([s*w,FLOOR,z],[s*w,h,z],30);k.box([90,40,460],[s*w,FLOOR+20,z]);k.box([50,30,110],[s*w,h-130,z+50])});k.rod([-w,260,z],[w,260,z],24)};
const smithKit=k=>{k.sym(s=>{[-190,190].forEach(z=>k.box([64,2140,64],[s*600,1056,z]));k.box([70,60,900],[s*600,FLOOR+30,0]);k.box([64,60,440],[s*600,2110,0]);k.rod([s*560,60,0],[s*560,2090,0],15,MAT.steel);k.rod([s*600,620,-190],[s*600,620,190],18)});k.box([1200,60,60],[0,2110,-190]);k.box([1200,60,60],[0,2110,190]);
  const b=k.bar(1720,[[190,42],[190,42]]),c=[-1,1].map(()=>k.box([70,120,90],[0,0,0],0,MAT.edge));return y=>{b([0,y,0]);c.forEach((o,q)=>o.position.set((q*2-1)*560,y,0))}};
const decBench=(k,p,rot)=>{[[300,860,300],[-55,230,330]].forEach(([y,l,w])=>k.pad([w,75,l],loc(p,rot,[0,y,-168]),rot+90));[60,560].forEach(y=>{const c=loc(p,rot,[0,y,-215]);k.rod(c,[0,40,c[2]],30);k.box([440,40,70],[0,FLOOR+20,c[2]])});
  const ry=p[1]+22,rz=p[2]+392;k.rod([0,FLOOR+30,rz+90],[0,ry+30,rz+75],24);k.box([90,40,900],[0,FLOOR+20,p[2]+30]);k.rod([0,ry-60,rz+75],[0,ry-75,rz-45],18);k.rod([0,ry+30,rz+75],[0,ry-95,rz+95],18);
  [[-75,-62],[-150,98]].forEach(([y,z])=>{k.rod([-215,ry+y,rz+z],[215,ry+y,rz+z],16,MAT.steel);k.sym(s=>k.rod([s*55,ry+y,rz+z],[s*205,ry+y,rz+z],54,MAT.pad))})};
const DLEG={u:[.13,.1,1],f:[.02,-1,.1],free:0,pole:[0,1,.2]};
const bodyDir=(I,p)=>{const m=I[0].sh.clone().add(I[1].sh).multiplyScalar(.5),d=N(m.clone().sub(V(...p)));return{m,d,b:V(0,d.z,-d.y)}};    // shoulder midpoint, spine direction, backward normal
const HACK={A:[140,215,500],d:[0,.788,-.616],n:[0,-.616,-.788]};
const hackP=t=>{const l=mix(385,722,t);return[0,1,2].map(i=>i?HACK.A[i]+HACK.d[i]*l+HACK.n[i]*60:0)};

const EX=[
{id:'db-bench',n:'Đẩy ngực tạ đơn',en:'Dumbbell bench press',g:'chest',eq:'db',act:PRESS,
 pose:t=>({pel:[0,550,150],rot:-90,lum:-6,cht:-8,nk:12,arm:{hand:mix([375,655,-300],[190,1090,-345],t),pole:[1,-1,.45],thumb:[-1,0,.3],ret:10*(1-t)},leg:{foot:[265,51,470],pole:[.4,1,.4],fo:22}}),
 build:k=>{k.bench(-740,210);return dbs(k)},
 why:'Hai tay đi độc lập nên hạ sâu và khép vào được nhiều hơn thanh đòn; ngực giữa và dưới chịu tải chính.',cue:['Khép bả vai, ép lưng trên xuống ghế','Hạ tới ngang ngực, khuỷu lệch thân khoảng 45–60°','Đẩy lên và hơi khép vào, không đập hai tạ'],err:['Khuỷu bè ngang vai 90°','Nhấc mông khỏi ghế'],s:'3–4 × 6–10'},
{id:'incline-db',n:'Đẩy ngực dốc lên tạ đơn',en:'Incline dumbbell press',g:'chest',eq:'db',act:{pecU:1,pecM:.8,dA:.7,triLat:.5,triMed:.5,triLong:.3,serr:.25},
 pose:t=>{const p=[0,535,60],h=GH(p,-58);return{pel:p,rot:-58,lum:-6,cht:-6,nk:12,arm:{hand:mix(off(h,375,110,60),off(h,190,570,30),t),pole:[1,-1,.3],thumb:[-1,0,.25],ret:8*(1-t)},leg:seatFeet(p,230,430)}},
 build:k=>{k.seat([0,535,60],-58,{len:800,leg:-60});return dbs(k)},
 why:'Ghế dốc khoảng 30° chuyển trọng tâm lên ngực trên mà vai trước chưa lấn hết phần việc.',cue:['Đặt ghế 30°, tối đa 45°','Hạ tạ ngang phần trên của ngực','Cẳng tay luôn thẳng đứng'],err:['Dựng ghế quá cao thành đẩy vai','Ưỡn lưng để biến thành ghế phẳng'],s:'3 × 8–12'},
{id:'bb-bench',n:'Đẩy ngực thanh đòn',en:'Barbell bench press',g:'chest',eq:'bb',act:PRESS,
 pose:t=>({pel:[0,550,150],rot:-90,lum:-8,cht:-10,nk:12,arm:{hand:mix([385,690,-270],[385,992,-335],t),pole:[.8,-1,.6],thumb:[-1,0,0],ret:10},leg:{foot:[265,51,430],pole:[.4,1,.4],fo:22}}),
 build:k=>{k.bench(-740,210);k.sym(s=>{k.rod([s*560,FLOOR,-520],[s*560,1130,-520],30);k.box([90,40,420],[s*560,FLOOR+20,-520]);k.box([50,30,110],[s*560,1010,-470])});k.rod([-560,260,-520],[560,260,-520],24);const b=k.bar(2050);return(t,I)=>b(k.mid(I))},
 why:'Bài đẩy nặng dễ tăng tạ đều đặn nhất cho ngực.',cue:['Tay rộng hơn vai một chút','Thanh chạm ngực dưới, đẩy chéo về phía vai','Có người đỡ hoặc dùng rack an toàn'],err:['Nảy thanh trên ngực','Cổ tay gập ra sau'],s:'3–4 × 5–8'},
{id:'chest-press',n:'Máy đẩy ngực',en:'Machine chest press',g:'chest',eq:'mc',act:PRESS,
 pose:t=>{const p=[0,540,0],h=GH(p,-8);return{pel:p,rot:-8,cht:-6,arm:{hand:mix(off(h,350,-70,95),off(h,260,-40,540),t),pole:[1,-.45,-.4],thumb:[-1,0,0],ret:12*(1-t)},leg:seatFeet(p)}},
 build:k=>{const p=[0,540,0];k.seat(p,-8,{len:760});k.box([1020,70,80],[0,1610,-260]);k.box([110,1620,90],[0,800,-330]);const l=lev(k,[430,1560,-200]);k.sym(s=>k.rod([s*430,1610,-260],[s*430,1560,-200],26));return(t,I)=>l(I)},
 why:'Quỹ đạo cố định, không phải giữ thăng bằng, nên đẩy sát ngưỡng thất bại an toàn hơn.',cue:['Chỉnh ghế để tay cầm ngang giữa ngực','Giữ bả vai ép vào đệm','Kiểm soát chiều về 2–3 giây'],err:['Nhún vai lên tai','Khoá khuỷu mạnh'],s:'3 × 8–12'},
{id:'smith-dec',n:'Smith đôi: ngực dưới',en:'Dual smith decline press',g:'chest',eq:'mc',act:{pecL:1,pecM:.95,pecU:.35,dA:.35,triLat:.5,triMed:.5,triLong:.35,serr:.2},
 ...dualSmith(-110,640,[545,965],95,175,{leg:{u:[.13,.1,1],f:[.02,-1,.1],free:0,pole:[0,1,.2]}}),
 why:'Ghế dốc xuống khoảng 20° nên tải nghiêng về ngực dưới. Hai cần chạy riêng và chụm vào khi đẩy lên, giống tạ đơn mà không phải giữ thăng bằng.',cue:['Kẹp cẳng chân giữa hai cặp con lăn trước khi nằm xuống','Tay cầm ngang ngực dưới','Đẩy đều hai bên, chốt an toàn khi xong'],err:['Tháo chốt khi chưa vào tư thế','Ở lâu trong tư thế dốc đầu khi thấy choáng'],s:'3 × 8–12'},
{id:'smith-flat',n:'Smith đôi: ngực giữa',en:'Dual smith flat press',g:'chest',eq:'mc',act:PRESS,
 ...dualSmith(-90,550,[655,1072],60,150),
 why:'Ghế phẳng, hai cần độc lập chụm vào trong nên hạ sâu và khép ngực được nhiều hơn smith thường.',cue:['Trượt ghế để tay cầm ngang giữa ngực','Khép bả vai, bàn chân bám sàn','Hạ 2–3 giây, đẩy đều hai bên'],err:['Bên mạnh đẩy trước bên yếu','Khuỷu bè ngang vai 90°'],s:'3–4 × 6–10'},
{id:'smith-inc',n:'Smith đôi: ngực trên',en:'Dual smith incline press',g:'chest',eq:'mc',act:{pecU:1,pecM:.75,dA:.75,triLat:.5,triMed:.5,triLong:.3,serr:.25},
 ...dualSmith(-45,520,[955,1440],85,175,{pole:[[1,-1,.35],[1,-.5,.5]]}),
 why:'Ghế dốc 45° đưa tải lên ngực trên, vai trước cũng làm việc nhiều.',cue:['Dựng lưng ghế nấc 45°','Tay cầm ngang phần trên của ngực','Cẳng tay thẳng đứng suốt động tác'],err:['Ưỡn lưng để thành ghế phẳng','Nhún vai ở đỉnh'],s:'3 × 8–12'},
{id:'pec-deck',n:'Máy ép ngực',en:'Pec deck fly',g:'chest',eq:'mc',act:{pecM:1,pecU:.8,pecL:.8,dA:.4,serr:.2,biS:.2},
 pose:t=>({pel:[0,540,0],rot:-6,cht:-6,arm:{u:mixD([.98,-.16,-.12],[.22,-.12,1],t),f:mixD([.85,-.1,.5],[-.28,-.02,1],t),thumb:[0,1,0],ret:12*(1-t)},leg:seatFeet([0,540,0])}),
 build:k=>{k.seat([0,540,0],-6,{len:760,free:1});const l=pecLevers(k,-20);return(t,I)=>l(I)},
 why:'Cô lập động tác khép tay của ngực, căng rõ ở cuối tầm mở.',cue:['Khuỷu hơi gập và giữ nguyên góc','Mở tới khi ngực căng, vai vẫn thoải mái','Dừng 1 giây khi khép'],err:['Gập duỗi khuỷu thành đẩy','Mở quá sâu gây đau vai'],s:'3 × 10–15'},
{id:'cable-fly-low',n:'Ép ngực cáp: ngực trên',en:'Low-to-high cable fly',g:'chest',eq:'cable',act:{pecU:1,pecM:.65,dA:.55,pecL:.3,serr:.3,biS:.2,abs:.15},
 ...fly(130,6,[[.74,-.66,-.14],[.13,.12,1]],[[.68,-.58,.36],[-.26,.36,.9]],[[.68,.72,0],[.5,.85,-.3]]),
 why:'Ròng rọc thấp, tay đi từ dưới lên theo hướng thớ của bó ngực đòn, nên tải nghiêng về ngực trên.',cue:['Ròng rọc ở nấc thấp nhất','Khép tay từ ngang hông lên ngang tầm mặt','Ngực ưỡn, vai hạ, khuỷu hơi cong cố định'],err:['Nhấc bằng vai trước, nhún vai lên','Gập khuỷu thành cuốn tay trước'],s:'3 × 12–15'},
{id:'cable-fly',n:'Ép ngực cáp: ngực giữa',en:'Mid cable fly',g:'chest',eq:'cable',act:{pecM:1,pecU:.7,pecL:.7,dA:.4,serr:.25,abs:.15},
 ...fly(1330,10,[[.98,-.08,-.16],[.2,-.12,1]],[[.9,-.04,.42],[-.28,0,1]],[[0,1,0],[0,1,.1]]),
 why:'Ròng rọc ngang vai, tay khép theo phương ngang; bó ức đòn sườn ở giữa ngực chịu tải chính.',cue:['Ròng rọc ngang vai','Bước lên một chân, thân hơi nghiêng trước','Khép tay theo vòng cung như ôm thân cây, dừng 1 giây'],err:['Chọn tạ quá nặng nên thành đẩy','Thân lắc theo tạ'],s:'3 × 10–15'},
{id:'cable-fly-high',n:'Ép ngực cáp: ngực dưới',en:'High-to-low cable fly',g:'chest',eq:'cable',act:{pecL:1,pecM:.85,pecU:.25,dA:.25,lat:.2,serr:.2,abs:.2},
 ...fly(2060,16,[[.9,.24,-.1],[.2,-.92,.5]],[[.82,.38,.42],[-.26,-.84,.55]],[[-.35,.94,0],[0,.6,.8]]),
 why:'Ròng rọc cao, tay kéo xuống về phía hông, nên tải nghiêng về phần ngực dưới.',cue:['Ròng rọc cao hơn đầu','Kéo chếch xuống, hai tay gặp nhau trước hông','Thân nghiêng trước khoảng 15° và giữ nguyên'],err:['Ép xuống bằng tay sau','Chồm người lấy đà'],s:'3 × 10–15'},

{id:'incline-machine',n:'Máy đẩy ngực dốc lên',en:'Machine incline press',g:'chest',eq:'mc',act:{pecU:1,pecM:.8,dA:.7,triLat:.5,triMed:.5,triLong:.3,serr:.25},
 pose:t=>{const p=[0,540,0],h=GH(p,-38);return{pel:p,rot:-38,cht:-6,nk:6,arm:{hand:mix(off(h,350,45,85),off(h,250,400,385),t),pole:[1,-1,.1],thumb:[-1,0,.1],ret:12*(1-t)},leg:seatFeet(p,200,440)}},
 build:k=>{k.seat([0,540,0],-38,{len:780,leg:-20});k.box([1080,70,80],[0,1640,-620]);k.box([110,1640,90],[0,810,-640]);const l=lev(k,[450,1580,-580]);k.sym(s=>{k.rod([s*450,1640,-620],[s*450,1580,-580],26);const o=k.add(new THREE.CylinderGeometry(180,180,45,32),MAT.plate);o.rotation.z=Math.PI/2;o.position.set(s*560,1580,-580)});return(t,I)=>l(I)},
 why:'Đẩy chếch lên theo quỹ đạo cố định, nhắm vào ngực trên mà không phải giữ tạ.',cue:['Chỉnh ghế để tay cầm ngang phần trên của ngực','Bả vai ép vào đệm','Đẩy chếch lên, về chậm 2–3 giây'],err:['Ghế quá cao làm tải dồn sang vai','Nhấc lưng khỏi đệm'],s:'3 × 8–12'},
{id:'bb-incline',n:'Đẩy ngực dốc lên thanh đòn',en:'Incline barbell press',g:'chest',eq:'bb',act:{pecU:1,pecM:.8,dA:.7,triLat:.5,triMed:.5,triLong:.3,serr:.25},
 pose:t=>{const p=[0,535,60],h=GH(p,-58);return{pel:p,rot:-58,lum:-6,cht:-8,nk:12,arm:{hand:mix(off(h,385,115,85),off(h,385,503,20),t),pole:[1,-1,.35],thumb:[-1,0,0],ret:9},leg:seatFeet(p,230,430)}},
 build:k=>{k.seat([0,535,60],-58,{len:800,leg:-60});posts(k,-560,1380);const b=k.bar(2050);return(t,I)=>b(k.mid(I))},
 why:'Bản nặng nhất cho ngực trên, dễ tăng tạ từng chút.',cue:['Ghế 30°, tay rộng hơn vai một chút','Hạ thanh xuống ngay dưới xương đòn','Có người đỡ khi tập nặng'],err:['Hạ thanh quá thấp','Mông trượt khỏi ghế'],s:'3 × 6–10'},
{id:'bb-decline',n:'Đẩy ngực dốc xuống thanh đòn',en:'Decline barbell press',g:'chest',eq:'bb',act:{pecL:1,pecM:.95,pecU:.35,dA:.35,triLat:.5,triMed:.5,triLong:.35,serr:.2},
 pose:t=>{const p=[0,640,373],h=GH(p,-108);return{pel:p,rot:-108,lum:-5,cht:-7,nk:12,arm:{hand:mix(off(h,390,110,95),off(h,385,482,75),t),pole:[1,-1,.45],thumb:[-1,0,0],ret:9},leg:DLEG}},
 build:k=>{decBench(k,[0,640,373],-108);posts(k,-330,1090);const b=k.bar(2050);return(t,I)=>b(k.mid(I))},
 why:'Đầu thấp hơn hông nên thanh đi về phần ngực dưới, vai trước nhẹ việc hơn.',cue:['Khoá chân vào con lăn trước khi nằm','Thanh chạm ngực dưới','Nên có người đỡ và đưa thanh'],err:['Tập nặng một mình','Nín thở lâu khi dốc đầu'],s:'3 × 6–10'},
{id:'smith-bench',n:'Smith: đẩy ngực dốc lên',en:'Smith incline press',g:'chest',eq:'mc',act:{pecU:1,pecM:.8,dA:.7,triLat:.5,triMed:.5,triLong:.3,serr:.25},
 pose:t=>{const g=GH([0,535,0],-55),p=[0,535,-g[2]-80];return{pel:p,rot:-55,lum:-6,cht:-7,nk:12,arm:{hand:[385,lerp(g[1]+112,g[1]+496,t),0],pole:[1,-1,.35],thumb:[-1,0,0],ret:9},leg:seatFeet(p,230,430)}},
 build:k=>{const g=GH([0,535,0],-55);k.seat([0,535,-g[2]-80],-55,{len:800,leg:-50});const b=smithKit(k);return(t,I)=>b(k.mid(I).y)},
 why:'Thanh chạy thẳng trên ray và có móc khoá, nên một mình vẫn đẩy nặng được.',cue:['Đặt ghế để thanh hạ đúng ngực trên','Xoay cổ tay mở móc, khoá lại khi xong','Đặt chốt an toàn ngay trên ngực'],err:['Ghế lệch làm thanh rơi về cổ','Quên đặt chốt an toàn'],s:'3 × 8–12'},
{id:'dips',n:'Chống xà kép',en:'Dips',g:'chest',eq:'bw',act:{pecL:1,triLat:.9,triMed:.9,triLong:.7,pecM:.7,dA:.6,trapL:.3,lat:.2},
 pose:t=>({pel:[0,mix(948,1196,t),mix(-85,-58,t)],rot:mix(20,10,t),nk:-8,arm:{hand:[268,1120,0],pole:mixD([.5,.1,-1],[.35,0,-1],t),thumb:[0,0,1],shr:mix(5,-6,t)},leg:{u:[.05,-1,.12],f:[0,-.7,-.72],free:-25}}),
 build:k=>{k.sym(s=>{k.rod([s*268,1120,-330],[s*268,1120,260],19,MAT.steel);k.rod([s*268,1120,-330],[s*330,FLOOR,-430],32);k.box([90,40,900],[s*330,FLOOR+20,-160])});k.rod([-330,60,-430],[330,60,-430],28);k.rod([-275,820,-370],[275,820,-370],26);return()=>{}},
 why:'Đẩy cả thân người nên ngực dưới và tay sau đều chịu tải nặng.',cue:['Nghiêng thân trước để vào ngực, giữ thẳng để vào tay sau','Hạ tới khi cánh tay ngang sàn','Bả vai hạ xuống suốt động tác'],err:['Hạ quá sâu gây đau vai trước','Nhún vai lên tai'],s:'3 × 6–12'},
{id:'pulldown',n:'Kéo xô cáp',en:'Lat pulldown',g:'back',eq:'cable',act:PULL,
 pose:t=>{const p=[0,540,0],r=mix(-6,-16,t),h=GH(p,r);return{pel:p,rot:r,cht:-6*t,nk:-4,arm:{hand:mix([400,1620,h[2]+110],[410,h[1]+35,h[2]+215],t),pole:mixD([.8,-.2,.5],[.45,-1,-.25],t),thumb:[-1,0,0],shr:mix(10,-7,t),ret:10*t},leg:{foot:[150,51,400],pole:[.25,1,.6]}}},
 build:k=>{const T=latTower(k),b=k.bar(1050,[]);return(t,I)=>{const m=k.mid(I);b(m);T(t,m)}},
 why:'Kéo dọc: cơ xô chạy từ duỗi hết qua đầu tới co hết, chỉnh tạ từng nấc nên hợp mọi trình độ.',cue:['Bắt đầu bằng hạ bả vai, rồi mới gập khuỷu','Kéo khuỷu xuống về túi quần, thanh tới ngực trên','Trả lên hết để xô được kéo giãn'],err:['Ngả người ra sau quá nhiều','Kéo thanh sau gáy'],s:'3–4 × 8–12'},
{id:'pull-up',n:'Hít xà',en:'Pull-up',g:'back',eq:'bw',act:{...PULL,abs:.3},
 pose:t=>{const p=[0,mix(1052,1500,t),mix(20,-30,t)];return{pel:p,rot:mix(0,-12,t),cht:-6*t,nk:-8*t,arm:{hand:[360,2150,90],pole:mixD([.8,-.2,.5],[.6,-1,-.1],t),thumb:[-1,0,0],shr:mix(12,-6,t),ret:8*t},leg:{u:[.06,-1,.12],f:[.0,-1,-.45],free:-30}}},
 build:k=>{k.sym(s=>{k.rod([s*720,FLOOR,90],[s*720,2180,90],34);k.box([90,40,900],[s*720,FLOOR+20,90])});k.rod([-720,2150,90],[720,2150,90],15,MAT.steel);k.rod([-720,2180,90],[-720,2180,91],34);return()=>{}},
 why:'Kéo cả thân người: xô, tròn lớn và lõi cùng làm việc.',cue:['Treo hết tay, siết bả vai xuống rồi mới kéo','Đưa ngực lên phía xà','Chưa đủ sức thì dùng dây trợ lực hoặc máy hỗ trợ'],err:['Đung đưa lấy đà','Chỉ làm nửa tầm trên'],s:'3 × 5–10'},
{id:'cable-row',n:'Chèo cáp ngồi',en:'Seated cable row',g:'back',eq:'cable',act:ROW,
 pose:t=>{const p=[0,350,0],r=mix(16,-6,t),h=GH(p,r);return{pel:p,rot:r,cht:mix(8,-8,t),nk:-8,arm:{hand:mix([55,h[1]-110,h[2]+500],[75,630,205],t),pole:[.3,-.35,-1],thumb:[0,1,.1],ret:mix(-10,20,t),shr:-4*t},leg:{foot:[130,300,630],fp:78,pole:[.2,1,.2],fo:8}}},
 build:k=>{k.pad([330,75,520],[0,229,-20]);k.box([80,200,80],[0,90,-20]);k.box([90,40,1500],[0,FLOOR+20,520]);k.box([560,330,30],[0,300,715],-12);const S=k.stack(0,1240);const c=cableTo(k,[0,640,1080]);k.box([60,680,60],[0,320,1110]);const h=[k.handle(),k.handle()],r=[k.drod(9,MAT.steel),k.drod(9,MAT.steel)];return(t,I)=>{S(t);const a=k.mid(I).add(V(0,0,130));c(a);I.forEach((i,s)=>{h[s](i);r[s](i.grip,a)})}},
 why:'Kéo ngang: xô cùng nhóm giữa lưng (trám, thang giữa) siết bả vai.',cue:['Với tay ra trước để lưng giãn, thân chỉ nghiêng nhẹ','Kéo khuỷu sát hông, tay cầm về rốn','Siết hai bả vai 1 giây'],err:['Giật thân ra sau lấy đà','Vai chồm và nhún lên'],s:'3–4 × 8–12'},
{id:'row-machine',n:'Máy chèo tì ngực',en:'Chest-supported row',g:'back',eq:'mc',act:{...ROW,erec:0,dP:.7},
 pose:t=>{const p=[0,560,-60],h=GH(p,20);return{pel:p,rot:20,nk:-10,hd:-6,arm:{hand:mix(off(h,250,-150,540),off(h,300,-190,70),t),pole:[.55,.05,-1],thumb:[-1,0,0],ret:mix(-12,20,t)},leg:{foot:[230,51,330],pole:[.5,1,.6],fo:20}}},
 build:k=>{const p=[0,560,-60];k.pad([300,75,330],[0,440,-75]);k.box([80,400,80],[0,200,-60]);k.box([90,40,1500],[0,FLOOR+20,350]);k.pad([260,70,430],loc(p,20,[0,395,165]),110);k.rod(loc(p,20,[0,380,205]),[0,260,560],30);k.rod([0,260,560],[0,FLOOR,560],34);k.box([900,60,70],[0,280,900]);k.box([90,290,90],[0,130,900]);const l=lev(k,[340,300,880]);k.sym(s=>{const o=k.add(new THREE.CylinderGeometry(190,190,45,32),MAT.plate);o.rotation.z=Math.PI/2;o.position.set(s*500,300,880)});return(t,I)=>l(I)},
 why:'Đệm đỡ ngực loại bỏ lưng dưới khỏi bài, dồn hết sức cho lưng giữa và xô.',cue:['Ngực luôn chạm đệm','Kéo khuỷu ra sau, khép bả vai','Thả ra hết cho bả vai trượt về trước'],err:['Rời ngực khỏi đệm để giật','Chỉ gập tay mà bả vai đứng yên'],s:'3 × 8–12'},
{id:'db-row',n:'Chèo tạ đơn một tay',en:'One-arm dumbbell row',g:'back',eq:'db',act:{...ROW,abs:.2},one:1,
 pose:t=>{const p=[0,755,-60],h=GH(p,64);return{pel:p,rot:[64,0,mix(0,0,t)],lum:-4,cht:[-4,0,0],nk:-14,hd:-8,armR:{hand:mix(off(h,190,-545,20),[215,770,170],t),pole:[.2,.5,-1],thumb:[0,0,1],ret:mix(-10,18,t)},armL:{hand:[175,497,430],md:[.1,0,1],thumb:[-1,0,0],curl:.05,pole:[.5,0,-1]},legR:{foot:[130,51,-150]},legL:{foot:[130,51,60]}}},
 build:k=>{k.g.add((()=>{const q=new Kit();q.bench(180,1100,475);q.g.position.x=170;return q.g})());const d=k.db();return(t,I)=>d(I[0])},
 why:'Một tay tì ghế nên lưng dưới nhẹ việc, tay kéo có tầm vận động dài.',cue:['Lưng phẳng, hông vuông với sàn','Kéo khuỷu về phía hông, không kéo thẳng lên vai','Hạ tạ hết tầm cho xô giãn'],err:['Xoay thân để nhấc tạ','Gù lưng'],s:'3 × 8–12 mỗi bên'},
{id:'straight-arm',n:'Duỗi tay kéo cáp',en:'Straight-arm pulldown',g:'back',eq:'cable',act:{lat:1,tmaj:.9,triLong:.5,trapL:.4,dP:.35,abs:.35,pecL:.25},
 pose:t=>({pel:[0,790,-60],rot:mix(30,16,t),nk:-10,arm:{u:mixD([.12,.35,1],[.16,-1,.12],t),f:mixD([.02,.62,1],[.05,-.96,.32],t),pole:mixD([.9,-.5,.3],[.2,.1,-1],t),thumb:[-1,0,0],shr:mix(6,-6,t)},leg:{foot:[120,51,20],pole:[.15,0,1]}}),
 build:k=>{const S=k.stack(0,1000,1,2200);k.box([70,60,260],[0,2150,880]);const c=cableTo(k,[0,2080,760]),b=k.bar(620,[]);return(t,I)=>{S(t);const m=k.mid(I);b(m);c(m)}},
 why:'Tách cơ xô khỏi tay trước vì khuỷu gần như không gập.',cue:['Khuỷu hơi cong, giữ cố định','Vẽ vòng cung từ ngang trán về đùi','Siết xô ở dưới'],err:['Gập khuỷu thành ép tay sau','Tạ quá nặng làm thân đổ theo'],s:'3 × 10–15'},
{id:'back-ext',n:'Ưỡn lưng ghế 45°',en:'45° back extension',g:'back',eq:'bw',act:{erec:1,gmax:.8,bfl:.6,st:.6,sm:.6,add:.2},
 pose:t=>({pel:[0,880,0],rot:mix(112,44,t),lum:mix(8,0,t),cht:mix(8,-2,t),nk:-6,arm:{loc:['cht',30,1250,225],pole:[1,-.4,.3],thumb:[0,1,0],md:[-1,.1,.2],curl:.15},leg:{foot:[95,340,-530],free:0,pole:[0,.7,1]}}),
 build:k=>{k.pad([330,80,250],[0,728,62],45);k.rod([0,690,30],[0,FLOOR,30],34);k.box([90,40,1250],[0,FLOOR+20,-240]);k.box([460,30,300],[0,270,-590],-45);k.rod([0,250,-560],[0,FLOOR,-560],30);k.rod([-190,375,-590],[190,375,-590],45,MAT.pad);k.rod([0,430,-560],[0,690,20],26);k.box([500,40,70],[0,FLOOR+20,330]);return()=>{}},
 why:'Tập nhóm dựng sống cùng mông và đùi sau, tạ nhẹ vẫn đủ kích thích.',cue:['Đệm nằm dưới nếp gấp hông','Gập tại hông, lưng giữ dài','Lên tới khi thân thẳng hàng'],err:['Ưỡn quá mức ở đỉnh','Thả rơi tự do'],s:'3 × 10–15'},

{id:'back-machine',n:'Máy duỗi lưng dưới',en:'Back extension machine',g:'back',eq:'mc',act:{erec:1,gmax:.5,bfl:.3,st:.3,sm:.3},
 pose:t=>({pel:[0,540,0],rot:mix(34,-14,t),lum:mix(14,-4,t),cht:mix(12,-3,t),nk:mix(-6,4,t),arm:{loc:['cht',30,1250,225],pole:[1,-.4,.3],thumb:[0,1,0],md:[-1,.1,.2],curl:.15},leg:{foot:[130,110,430],pole:[.2,1,.6],fp:15}}),
 build:k=>{const p=[0,540,0];k.seat(p,null,{d:360,dz:60});k.pad([340,190,70],[0,560,-165]);k.box([460,30,260],[0,28,480],-15);k.sym(s=>k.box([60,40,560],[s*200,FLOOR+20,300]));const a=[k.drod(24),k.drod(24)],r=k.drod(66,MAT.pad);k.sym(s=>k.rod([s*290,560,0],[s*350,560,0],58,MAT.edge));k.stack(-620,-60,1,1350);return(t,I)=>{const{m,d,b}=bodyDir(I,p),c=m.clone().addScaledVector(b,165).addScaledVector(d,-60);r([-230,c.y,c.z],[230,c.y,c.z]);a.forEach((f,q)=>f([Lx(q,320),560,0],[Lx(q,320),c.y,c.z]));}},
 why:'Ngồi duỗi lưng với tải chỉnh được từng nấc, dễ kiểm soát hơn deadlift.',cue:['Con lăn ngang bả vai','Duỗi chậm từ thắt lưng lên','Dừng khi thân hơi ngả sau'],err:['Ngả quá xa về sau','Giật mạnh ở đầu tầm'],s:'3 × 12–15'},
{id:'db-press',n:'Đẩy vai tạ đơn',en:'Seated dumbbell press',g:'sh',eq:'db',act:{dA:1,dL:.8,triLat:.6,triMed:.6,triLong:.4,trapU:.4,serr:.5,supra:.4,pecU:.3},
 pose:t=>{const p=[0,535,0],h=GH(p,-12);return{pel:p,rot:-12,cht:-4,nk:4,arm:{hand:mix(off(h,360,75,45),off(h,190,600,45),t),pole:mixD([.75,-1,.3],[.8,-.2,.6],t),thumb:[-1,0,.15]},leg:seatFeet(p,210,440)}},
 build:k=>{k.seat([0,535,0],-12,{len:760});return dbs(k)},
 why:'Bài đẩy chính cho vai trước và vai giữa, ghế tựa giúp giữ lưng ổn định.',cue:['Ghế dựng khoảng 75–80°','Hạ tạ ngang tai, cẳng tay thẳng đứng','Đẩy lên hơi khép vào'],err:['Ưỡn lưng khi nặng','Hạ quá nông'],s:'3 × 6–10'},
{id:'lateral',n:'Dang tay tạ đơn',en:'Dumbbell lateral raise',g:'sh',eq:'db',act:{dL:1,supra:.6,dA:.4,dP:.35,trapU:.35,serr:.25},
 pose:t=>({pel:[0,815,80],rot:6,nk:-4,arm:{u:mixD([.2,-1,.08],[1,-.08,.28],t),f:mixD([.16,-1,.28],[1,-.1,.5],t),thumb:[-.05,0,1]},leg:STAND}),build:dbs,
 why:'Vai giữa quyết định bề ngang của vai; dang tay cô lập đúng phần này.',cue:['Dang hơi chếch trước thân 20–30°','Dẫn bằng khuỷu, lên tới ngang vai','Hạ chậm 2–3 giây'],err:['Nhún cầu vai để vung','Lên cao hơn vai bằng đà'],s:'3–4 × 12–20'},
{id:'cable-lateral',n:'Dang tay cáp một bên',en:'Cable lateral raise',g:'sh',eq:'cable',act:{dL:1,supra:.6,dA:.35,dP:.4,trapU:.3,serr:.25},one:1,
 pose:t=>({pel:[0,815,80],rot:3,armR:{u:mixD([-.05,-1,.22],[1,-.08,.22],t),f:mixD([-.25,-1,.35],[1,-.05,.35],t),thumb:mix([.2,0,1],[0,0,1],t)},armL:{hand:[470,1130,140],pole:[.4,-.6,-1],thumb:[0,1,0]},leg:STAND}),
 build:k=>{const S=k.stack(760,100);const c=cableTo(k,[590,130,120]),h=k.handle();k.rod([470,1010,140],[470,1260,140],15,MAT.steel);k.box([160,30,30],[540,1250,140]);k.box([160,30,30],[540,1020,140]);return(t,I)=>{S(t);h(I[0]);c(I[0].grip)}},
 why:'Cáp tạo lực ngay từ đầu tầm, chỗ mà tạ đơn gần như không có tải.',cue:['Ròng rọc thấp, dây vắt trước người','Tay kia vịn máy cho chắc','Dừng khi cánh tay ngang vai'],err:['Nghiêng người kéo hộ','Xoay cổ tay dốc xuống quá mức'],s:'3 × 12–15 mỗi bên'},
{id:'shoulder-machine',n:'Máy đẩy vai',en:'Machine shoulder press',g:'sh',eq:'mc',act:{dA:1,dL:.8,triLat:.6,triMed:.6,triLong:.4,trapU:.4,serr:.5,pecU:.3},
 pose:t=>{const p=[0,540,0],h=GH(p,-10);return{pel:p,rot:-10,cht:-4,arm:{hand:mix(off(h,350,60,80),off(h,280,560,60),t),pole:mixD([.7,-1,.3],[.8,-.2,.6],t),thumb:[-1,0,0]},leg:seatFeet(p)}},
 build:k=>{k.seat([0,540,0],-10,{len:760});k.box([1020,70,80],[0,960,-560]);k.box([100,980,90],[0,470,-560]);const l=lev(k,[440,960,-560]);return(t,I)=>l(I)},
 why:'Đẩy vai theo quỹ đạo cố định, dễ tập sát ngưỡng thất bại mà không lo rơi tạ.',cue:['Chỉnh ghế để tay cầm ngang cằm hoặc vai','Lưng áp đệm','Không khoá cứng khuỷu'],err:['Ghế quá thấp làm vai bị ép','Nhún vai'],s:'3 × 8–12'},
{id:'smith-sh',n:'Smith đôi: đẩy vai',en:'Dual smith shoulder press',g:'sh',eq:'mc',act:{dA:1,dL:.8,pecU:.4,triLat:.6,triMed:.6,triLong:.4,trapU:.4,serr:.5},
 ...dualSmith(-10,540,[1110,1625],55,210,{pole:[[.75,-1,.3],[.8,-.2,.6]]}),
 why:'Lưng ghế gần đứng (80°), hai cần chụm dần lên trên theo đúng đường tay tự nhiên khi đẩy vai.',cue:['Dựng lưng ghế nấc 80°, lưng áp đệm','Hạ tay cầm ngang tai hoặc cằm','Đẩy lên, không khoá cứng khuỷu'],err:['Trượt ghế sai làm tay cầm nằm sau đầu','Ưỡn lưng dưới khi nặng'],s:'3 × 8–12'},
{id:'rear-delt',n:'Máy ép vai sau',en:'Reverse pec deck',g:'sh',eq:'mc',act:{dP:1,rhom:.6,trapM:.7,infra:.5,tmin:.5,trapL:.35},
 pose:t=>({pel:[0,540,-30],rot:8,nk:-6,arm:{u:mixD([.2,-.12,1],[1,-.12,-.2],t),f:mixD([.02,-.08,1],[1,-.08,.15],t),thumb:[0,1,0],ret:mix(-8,8,t)},leg:{foot:[230,51,260],pole:[.6,1,.6],fo:20}}),
 build:k=>{const p=[0,540,-30];k.pad([330,75,330],[0,418,-45]);k.box([80,380,80],[0,190,-30]);k.box([90,40,1000],[0,FLOOR+20,150]);k.pad([260,70,480],loc(p,8,[0,370,168]),98);k.box([80,1650,80],[0,810,330]);k.rod(loc(p,8,[0,370,200]),[0,890,330],26);k.box([700,70,90],[0,1680,250]);k.box([90,70,330],[0,1680,160]);const y=1620,z=30,a=[k.drod(24),k.drod(24)],b=[k.drod(20),k.drod(20)];k.sym(s=>{k.rod([s*175,y-30,z],[s*175,y+80,z],42,MAT.edge);k.rod([s*175,1680,z],[s*175,1680,250],26)});return(t,I)=>I.forEach((i,s)=>{const top=[i.grip.x,y,i.grip.z];a[s](wx(s,[175,y,z]),top);b[s](top,[i.grip.x,i.grip.y-90,i.grip.z])})},
 why:'Vai sau hay bị bỏ quên khi tập nhiều bài đẩy; máy đỡ ngực nên không gian lận được.',cue:['Ngực áp đệm, tay cầm ngang vai','Mở tay ra ngoài, không kéo ra sau','Giữ khuỷu gần thẳng'],err:['Siết bả vai quá sớm thành bài lưng','Tạ quá nặng'],s:'3 × 12–20'},
{id:'face-pull',n:'Kéo cáp về mặt',en:'Face pull',g:'sh',eq:'cable',act:{dP:1,infra:.8,tmin:.7,trapM:.8,rhom:.6,trapL:.5,dL:.3},
 pose:t=>({pel:[0,805,-80],rot:mix(4,-6,t),arm:{hand:mix([60,1430,500],[270,1500,70],t),pole:mixD([.8,-.7,-.1],[1,-.35,-.4],t),thumb:mixD([-.1,1,.1],[-.2,.35,-1],t),ret:mix(-10,18,t)},legR:{foot:[110,51,60]},legL:{foot:[110,51,-90]}}),
 build:k=>{const S=k.stack(0,1150);k.box([70,60,200],[0,1600,1060]);const r=rope(k,[0,1590,960]);return(t,I)=>{S(t);r(I)}},
 why:'Kết hợp vai sau với nhóm xoay ngoài và thang giữa, tốt cho tư thế vai.',cue:['Ròng rọc ngang mặt hoặc cao hơn','Kéo dây về hai bên tai, tách hai đầu dây','Cuối tầm ngửa nắm tay ra sau'],err:['Ngả người kéo bằng lưng','Khuỷu rơi thấp dưới vai'],s:'3 × 12–20'},
{id:'shrug',n:'Nhún vai tạ đơn',en:'Dumbbell shrug',g:'sh',eq:'db',act:{trapU:1,lev:.8,trapM:.4,rhom:.25,fflex:.35},
 pose:t=>({pel:[0,815,80],rot:4,arm:{u:[.17,-1,.03],f:[.1,-1,.2],thumb:[0,0,1],shr:mix(-5,17,t)},leg:STAND}),build:dbs,
 why:'Thang trên nâng đai vai, tầm vận động ngắn nên cần dừng ở đỉnh.',cue:['Nhún thẳng lên phía tai','Dừng 1 giây ở đỉnh','Hạ hết cỡ'],err:['Xoay tròn vai','Đưa đầu ra trước'],s:'3 × 10–15'},

{id:'bb-press',n:'Đẩy vai thanh đòn ngồi',en:'Seated barbell press',g:'sh',eq:'bb',act:{dA:1,dL:.7,triLat:.6,triMed:.6,triLong:.4,trapU:.4,serr:.5,supra:.35,pecU:.35},
 pose:t=>{const p=[0,535,0],h=GH(p,-10);return{pel:p,rot:-10,cht:-5,nk:mix(-6,2,t),arm:{hand:mix(off(h,335,30,150),off(h,335,540,45),t),pole:mixD([.7,-1,.35],[.9,-.2,.6],t),thumb:[-1,0,0]},leg:seatFeet(p,210,440)}},
 build:k=>{k.seat([0,535,0],-10,{len:760});posts(k,-330,1640,600);const b=k.bar(2050);return(t,I)=>b(k.mid(I))},
 why:'Hai tay cùng một thanh nên đẩy được nặng hơn tạ đơn, vai trước là chính.',cue:['Tay rộng hơn vai một chút','Hạ thanh trước mặt tới ngang cằm','Đẩy thẳng lên, đầu đưa nhẹ về trước khi thanh qua trán'],err:['Hạ thanh sau gáy','Ưỡn lưng dưới'],s:'3 × 6–10'},
{id:'lateral-machine',n:'Máy dang vai',en:'Lateral raise machine',g:'sh',eq:'mc',act:{dL:1,supra:.6,dA:.3,dP:.35,trapU:.3,serr:.25},
 pose:t=>({pel:[0,540,0],rot:-4,arm:{u:mixD([.24,-1,.1],[1,-.03,.12],t),f:mixD([.05,-.12,1],[.12,.02,1],t),thumb:mix([0,1,0],[-.95,.25,0],t)},leg:seatFeet([0,540,0])}),
 build:k=>{const p=[0,540,0];k.seat(p,-4,{len:740});k.stack(0,-520,1,1500);const y=GH(p,-4)[1],a=[k.drod(22),k.drod(22)],r=[k.drod(58,MAT.pad),k.drod(58,MAT.pad)],h=[k.handle(110),k.handle(110)];k.sym(s=>{k.rod([s*170,y,-230],[s*170,y,-300],60,MAT.edge);k.rod([s*170,y,-290],[0,y-60,-430],24)});
   return(t,I)=>I.forEach((i,s)=>{const u=N(i.elbow.clone().sub(i.sh)),n=V(-u.y*Lx(s,1),Math.abs(u.x),0),c=i.elbow.clone().addScaledVector(n,100).addScaledVector(u,-20);r[s](c.clone().add(V(0,0,-70)),c.clone().add(V(0,0,130)));a[s]([Lx(s,170),y,-230],c.clone().add(V(0,0,-70)));h[s](i)})},
 why:'Con lăn đẩy vào cánh tay nên cẳng tay không phải giữ tạ, vai giữa chịu tải đều suốt tầm.',cue:['Khớp vai thẳng hàng với trục máy','Đẩy bằng khuỷu, không đẩy bằng bàn tay','Lên ngang vai rồi hạ chậm'],err:['Nhún cầu vai','Giật để lấy đà'],s:'3–4 × 12–20'},
{id:'incline-curl',n:'Cuốn tạ đơn ghế dốc',en:'Incline dumbbell curl',g:'bi',eq:'db',act:{biL:1,biS:.9,brach:.6,brrad:.4,fflex:.25},
 pose:t=>({pel:[0,535,40],rot:-38,nk:12,arm:{u:[.1,-1,mix(-.12,-.02,t)],f:mixD([.16,-1,.06],[.1,.72,.72],t),thumb:[1,0,.05]},leg:seatFeet([0,535,40],200,430)}),
 build:k=>{k.seat([0,535,40],-38,{len:790,leg:-20});return dbs(k)},
 why:'Cánh tay nằm sau thân kéo giãn đầu dài của cơ nhị đầu ngay từ đầu tầm.',cue:['Ghế 45–60°, tay buông thẳng','Khuỷu đứng yên, chỉ cẳng tay di chuyển','Hạ hết cỡ mỗi lần'],err:['Đưa khuỷu ra trước để đỡ nặng','Vung vai'],s:'3 × 8–12'},
{id:'preacher',n:'Máy cuốn tay (preacher)',en:'Preacher curl machine',g:'bi',eq:'mc',act:{biS:1,biL:.9,brach:.8,brrad:.4,fflex:.25},
 pose:t=>({pel:[0,560,-120],rot:14,nk:4,arm:{u:[.02,-.62,.78],f:mixD([.05,-.52,.86],[.02,.95,.05],t),thumb:[1,0,0],ret:-10},leg:{foot:[200,51,260],pole:[.4,1,.6]}}),
 build:k=>{const p=[0,560,-120];k.pad([330,75,330],[0,438,-135]);k.box([80,400,80],[0,190,-120]);k.box([90,40,1150],[0,FLOOR+20,130]);const h=GH(p,14);k.pad([560,70,330],[0,h[1]-195,h[2]+80],52);k.box([70,h[1]-230,70],[0,(h[1]-230)/2,h[2]+130]);const e=[0,h[1]-165,h[2]+230],a=[k.drod(20),k.drod(20)],b=k.bar(620,[]);k.sym(s=>k.rod([s*330,e[1],e[2]],[s*390,e[1],e[2]],46,MAT.edge));k.rod([-360,e[1],e[2]+0],[-360,FLOOR,e[2]],24);k.rod([360,e[1],e[2]],[360,FLOOR,e[2]],24);k.rod([-360,FLOOR+20,e[2]],[360,FLOOR+20,e[2]],24);return(t,I)=>{const m=k.mid(I);b(m);a.forEach((f,s)=>f([(s?1:-1)*300,m.y,m.z],[(s?1:-1)*345,e[1],e[2]]))}},
 why:'Đệm khoá cánh tay nên không thể vung; tải nặng ở nửa dưới, lúc cơ đang giãn.',cue:['Nách sát mép đệm','Duỗi gần hết, giữ căng','Cuốn tới khi cẳng tay gần thẳng đứng'],err:['Thả rơi ở đáy, dễ đau khuỷu','Nhấc khuỷu khỏi đệm'],s:'3 × 8–12'},
{id:'cable-curl',n:'Cuốn tay cáp',en:'Cable curl',g:'bi',eq:'cable',act:{biL:1,biS:1,brach:.6,brrad:.4,fflex:.25,dA:.15},
 pose:t=>({pel:[0,812,30],rot:2,arm:{u:[.1,-1,mix(.02,.1,t)],f:mixD([.1,-1,.22],[.06,.86,.5],t),thumb:[1,0,0]},leg:{foot:[130,51,10]}}),
 build:k=>{const S=k.stack(0,900);const c=cableTo(k,[0,90,720]),b=k.bar(560,[]);k.box([60,50,150],[0,90,790]);return(t,I)=>{S(t);const m=k.mid(I);b(m);c(m)}},
 why:'Lực căng đều suốt tầm, dễ giảm tạ liên tục để tăng khối lượng.',cue:['Đứng cách máy một bước','Khuỷu ép sát sườn','Siết ở đỉnh, hạ chậm'],err:['Ngả lưng ra sau','Đẩy khuỷu ra trước'],s:'3 × 10–15'},
{id:'hammer',n:'Cuốn búa',en:'Hammer curl',g:'bi',eq:'db',act:{brach:1,brrad:1,biL:.7,biS:.5,fext:.35},
 pose:t=>{const f=mixD([.08,-1,.2],[.04,.82,.6],t);return{pel:[0,815,80],rot:2,arm:{u:[.12,-1,mix(0,.08,t)],f,thumb:neut(f)},leg:STAND}},build:dbs,
 why:'Nắm trung tính chuyển tải sang cơ cánh tay và cánh tay quay, làm bắp tay dày hơn.',cue:['Lòng bàn tay hướng vào nhau','Khuỷu cố định cạnh thân','Không xoay cổ tay'],err:['Vung người','Rút ngắn tầm dưới'],s:'3 × 8–12'},

{id:'curl-machine',n:'Máy cuốn tay ngồi',en:'Seated arm curl machine',g:'bi',eq:'mc',act:{biL:1,biS:1,brach:.7,brrad:.4,fflex:.25},
 pose:t=>({pel:[0,540,0],rot:-8,arm:{u:[.22,-.95,.28],f:mixD([.18,-.98,.3],[.1,.72,.7],t),thumb:[1,0,0]},leg:seatFeet([0,540,0])}),
 build:k=>{const p=[0,540,0];k.seat(p,-8,{len:760});k.stack(0,-560,1,1500);const h=GH(p,-8);k.sym(s=>{k.pad([95,60,210],[s*250,h[1]-215,h[2]-35],72);k.rod([s*250,h[1]-240,h[2]-80],[0,h[1]-260,-230],22)});const l=elbowLev(k);return(t,I)=>l(I)},
 why:'Lưng tựa và cánh tay có đệm đỡ nên không vung được, hai tay tập riêng hoặc cùng lúc.',cue:['Khuỷu thẳng hàng với trục máy','Cuốn hết tầm, siết 1 giây','Hạ chậm tới gần duỗi thẳng'],err:['Nhấc khuỷu khỏi đệm','Chồm vai về trước'],s:'3 × 10–15'},
{id:'overhead-ext',n:'Duỗi tay cáp qua đầu',en:'Overhead cable extension',g:'tri',eq:'cable',act:{triLong:1,triLat:.9,triMed:.9,abs:.2,dA:.2},
 ev:['Nghiên cứu 12 tuần: duỗi qua đầu tăng cơ tam đầu nhiều hơn rõ rệt so với duỗi khi tay để xuôi, nhất là đầu dài.','https://pubmed.ncbi.nlm.nih.gov/35819335/'],
 pose:t=>{const f=mixD([-.06,-.5,-.85],[-.05,1,.4],t);return{pel:[0,790,0],rot:16,lum:-3,nk:-4,arm:{u:[.1,1,.5],f,thumb:neut(f),pole:[.1,0,1]},legR:{foot:[95,51,250]},legL:{foot:[95,75,-250],fp:-22,te:22}}},
 build:k=>{const S=k.stack(0,-1100);k.box([70,60,220],[0,1180,-990]);const r=rope(k,[0,1180,-880]);return(t,I)=>{S(t);r(I)}},
 why:'Tay giơ qua đầu kéo giãn đầu dài, phần lớn nhất của tam đầu.',cue:['Quay lưng về máy, bước lên một chân','Khuỷu chỉ về trước, giữ yên','Để cẳng tay hạ sâu sau gáy rồi duỗi hết'],err:['Khuỷu bè ra hai bên','Ưỡn lưng dưới'],s:'3 × 10–15'},
{id:'pushdown',n:'Ép cáp tay sau',en:'Triceps pushdown',g:'tri',eq:'cable',act:{triLat:1,triMed:1,triLong:.7,fext:.2,abs:.15},
 pose:t=>{const f=mixD([-.06,.5,.88],[.14,-1,.24],t);return{pel:[0,805,-40],rot:10,nk:-4,arm:{u:[.1,-1,mix(.12,.02,t)],f,thumb:neut(f)},leg:{foot:[110,51,-10]}}},
 build:k=>{const S=k.stack(0,800,1,2200);k.box([70,60,260],[0,2150,680]);const r=rope(k,[0,2080,560]);return(t,I)=>{S(t);r(I)}},
 why:'Dễ học, khớp khuỷu thoải mái; nhấn vào đầu ngoài và đầu trong.',cue:['Khuỷu ép sườn','Duỗi hết và tách dây ở cuối','Lên tới khi cẳng tay cao hơn ngang'],err:['Dùng vai đẩy xuống','Khuỷu chạy ra trước'],s:'3 × 10–15'},
{id:'db-skull',n:'Duỗi tay sau nằm tạ đơn',en:'Lying dumbbell extension',g:'tri',eq:'db',act:{triLong:1,triLat:.9,triMed:.9,fflex:.2},
 pose:t=>{const f=mixD([0,-.45,-.9],[.02,1,-.18],t);return{pel:[0,550,150],rot:-90,lum:-4,cht:-4,nk:10,arm:{u:[.05,1,-.3],f,thumb:neut(f),pole:[0,.2,1]},leg:{foot:[250,51,470],pole:[.4,1,.4],fo:20}}},
 build:k=>{k.bench(-740,210);return dbs(k)},
 why:'Chỉ cần ghế và tạ đơn, cánh tay hơi ngả sau đầu giữ căng cho đầu dài.',cue:['Cánh tay ngả về phía đầu khoảng 15–20°','Hạ tạ cạnh tai','Chỉ gập duỗi khuỷu'],err:['Khuỷu mở rộng','Biến thành đẩy ngực'],s:'3 × 8–12'},

{id:'tri-machine',n:'Máy duỗi tay sau',en:'Triceps extension machine',g:'tri',eq:'mc',act:{triLat:1,triMed:1,triLong:.8,fext:.2},
 pose:t=>{const f=mixD([.02,.62,.78],[.13,-.74,.68],t);return{pel:[0,540,0],rot:-6,nk:4,arm:{u:[.16,-.8,.6],f,thumb:neut(f)},leg:seatFeet([0,540,0])}},
 build:k=>{const p=[0,540,0];k.seat(p,-6,{len:760});k.stack(0,-560,1,1500);const h=GH(p,-6);k.sym(s=>{k.pad([95,60,220],[s*205,h[1]-225,h[2]+95],52);k.rod([s*230,h[1]-250,h[2]+60],[s*230,h[1]-270,-200],22);k.rod([s*230,h[1]-270,-200],[0,h[1]-270,-240],22)});const l=elbowLev(k);return(t,I)=>l(I)},
 why:'Cánh tay tì đệm nên chỉ có khớp khuỷu chuyển động, dễ tập sát ngưỡng thất bại.',cue:['Khuỷu thẳng hàng với trục máy','Duỗi hết và siết 1 giây','Gập sâu ở chiều về'],err:['Nhấc cánh tay khỏi đệm','Dùng vai ấn xuống'],s:'3 × 10–15'},
{id:'squat',n:'Squat thanh đòn',en:'Barbell back squat',g:'quad',eq:'bb',act:{vl:1,vm:1,vi:1,gmax:.9,add:.7,rf:.45,erec:.5,bfl:.25,st:.25,sm:.25,sol:.3,abs:.25},
 pose:t=>{const p=mix([0,455,-165],[0,806,100],t),r=mix(40,9,t),b=loc(p,r,[0,553,-140]);return{pel:p,rot:r,lum:mix(2,-2,t),cht:-7,nk:mix(-16,-2,t),arm:{hand:[390,b[1],b[2]],pole:[.25,-1,-.35],thumb:[-1,0,0],ret:16},leg:{foot:[195,51,35],fo:22,pole:[.5,0,1]}}},
 build:k=>{k.sym(s=>{[-420,520].forEach(z=>k.box([70,2150,70],[s*620,1060,z]));k.box([70,60,1000],[s*620,2110,50]);k.box([70,50,1000],[s*620,FLOOR+25,50]);k.box([50,50,900],[s*620,620,50],0,MAT.edge)});k.box([1240,60,60],[0,2110,-420]);const b=k.bar(2150,[[225,42],[225,42]]);return(t,I)=>b(k.mid(I))},
 why:'Bài nền cho toàn bộ chân: đùi trước, mông và cơ khép cùng chịu tải nặng.',cue:['Hít sâu, gồng bụng trước khi xuống','Hông và gối gập cùng lúc, gối theo hướng mũi chân','Xuống tới khi đùi ngang sàn hoặc sâu hơn'],err:['Gối chụm vào trong','Gót nhấc khỏi sàn'],s:'3–4 × 5–8'},
{id:'leg-press',n:'Đạp đùi 45°',en:'45° leg press',g:'quad',eq:'mc',act:{vl:1,vm:1,vi:1,gmax:.7,add:.6,rf:.4,bfl:.2},
 pose:t=>{const d=mix(405,745,t),q=.7071;return{pel:[0,400,0],rot:mix(-52,-48,t),nk:14,arm:{hand:[330,390,-10],pole:[.6,.2,-1],thumb:[0,0,1]},leg:{foot:[150,400+d*q+15,d*q-15],fp:135,fo:14,pole:[.42,1,-.8]}}},
 build:k=>{const p=[0,400,0];k.pad([430,80,400],[0,322,60],-18);k.pad([430,80,820],loc(p,-52,[0,390,-170]),38);k.box([110,50,1900],[0,FLOOR+25,300]);k.sym(s=>{k.rod([s*430,120,40],[s*430,1330,1250],26,MAT.steel);k.rod([s*430,1330,1250],[s*430,FLOOR,1250],30);k.rod([s*330,300,-10],[s*330,430,-10],14,MAT.steel);k.rod([s*330,330,-10],[s*200,300,-10],16)});k.box([860,60,60],[0,1330,1250]);k.rod(loc(p,-52,[0,560,-210]),[0,FLOOR,-560],30);k.rod([-430,FLOOR+20,1250],[430,FLOOR+20,1250],26);
   const G=k.group(q=>{q.box([620,460,34],[0,0,84]);q.box([1080,50,50],[0,60,190]);q.sym(s=>[0,46].forEach(d=>{const o=q.add(new THREE.CylinderGeometry(170,170,42,36),MAT.plate);o.rotation.z=Math.PI/2;o.position.set(s*(500+d),60,190)}))});G.rotation.x=-45*D2R;return(t,I)=>G.position.set(0,I[0].ankle.y+20,I[0].ankle.z-20)},
 why:'Tải nặng cho đùi trước mà lưng gần như được nghỉ, dễ tập sát ngưỡng thất bại.',cue:['Chân rộng bằng vai, đặt giữa bàn đạp','Hạ sâu tới khi mông sắp nhấc','Đẩy bằng cả bàn chân'],err:['Mông cuộn khỏi đệm ở đáy','Khoá cứng gối'],s:'3–4 × 8–12'},
{id:'leg-ext',n:'Máy đá đùi trước',en:'Leg extension',g:'quad',eq:'mc',act:{rf:1,vl:1,vm:1,vi:1,ta:.15},
 pose:t=>{const p=[0,620,0],a=mix(-22,84,t);return{pel:p,rot:-18,nk:6,arm:{hand:[270,530,-20],pole:[.4,0,-1],thumb:[0,0,1]},leg:{u:[.08,-.04,1],f:dirA(a),free:4,pole:[0,1,0]}}},
 build:k=>{const p=[0,620,0];k.seat(p,-18,{d:430,dz:130,len:740});k.sym(s=>{k.rod([s*230,530,-20],[s*330,530,-20],14,MAT.steel);k.rod([s*235,470,-20],[s*235,540,-20],16)});const y=604,z=395;k.rod([-250,y,z],[-200,y,z],60,MAT.edge);k.rod([-225,y,z],[-225,FLOOR,z-60],28);const l=k.drod(24),r=k.drod(48,MAT.pad),S=k.stack(-520,60,1,1350);return(t,I)=>{S(t);const f=I[0].shin,q=orth(V(0,f.z,-f.y),V(1,0,0));const c=I[0].ankle.clone().addScaledVector(f,-55).addScaledVector(q,92);l([-225,y,z],[-225,c.y,c.z]);r([-235,c.y,c.z],[190,c.y,c.z])}},
 why:'Bài cô lập duy nhất tập trọn cơ thẳng đùi, phần mà squat kích thích ít.',cue:['Gối thẳng hàng với trục máy','Ngả lưng ra sau một chút','Dừng 1 giây khi duỗi hết'],err:['Đá bật tạ','Nhấc mông khỏi ghế'],s:'3 × 10–15'},
{id:'split-squat',n:'Bulgarian split squat',en:'Bulgarian split squat',g:'quad',eq:'db',act:{vl:1,vm:1,vi:.9,gmax:.9,add:.6,gmed:.6,rf:.4,bfl:.25},one:1,
 pose:t=>{const p=mix([0,445,-60],[0,770,20],t),r=mix(20,10,t),h=GH(p,r);return{pel:p,rot:r,nk:-6,arm:{hand:off(h,255,-560,20),pole:[.3,0,-1],thumb:[0,0,1]},legR:{foot:[85,51,190],fo:8,pole:[.1,0,1]},legL:{foot:[85,478,-560],fp:-155,fo:4,pole:[0,-1,.6]}}},
 build:k=>{const q=new Kit();q.bench(-450,450,425);q.g.rotation.y=Math.PI/2;q.g.position.z=-640;k.g.add(q.g);return dbs(k)},
 why:'Tập từng chân nên sửa được lệch hai bên, tạ nhẹ mà đùi và mông vẫn nặng.',cue:['Chân trước đủ xa để gót không nhấc','Hạ thẳng xuống, gối sau gần chạm sàn','Dồn lực vào chân trước'],err:['Đẩy bằng chân sau','Đứng quá sát ghế'],s:'3 × 8–12 mỗi chân'},

{id:'hack-squat',n:'Hack squat',en:'Hack squat',g:'quad',eq:'mc',act:{vl:1,vm:1,vi:1,gmax:.75,add:.6,rf:.45,bfl:.2,sol:.25},
 pose:t=>({pel:hackP(t),rot:-38,cht:-3,nk:16,arm:{loc:['cht',225,1405,150],pole:[.8,-1,.2],thumb:[-.2,0,-1]},leg:{foot:HACK.A,fp:24,fo:14,pole:[.4,.5,1]}}),
 build:k=>{const a=-38;k.box([620,30,460],[0,HACK.A[1]-66,HACK.A[2]+45],-24,MAT.edge);k.rod([0,HACK.A[1]-80,HACK.A[2]+90],[0,FLOOR,HACK.A[2]+90],30);k.box([110,46,1900],[0,FLOOR+23,-250]);k.box([700,46,80],[0,FLOOR+23,560]);k.box([800,46,80],[0,FLOOR+23,-1150]);
   k.sym(s=>{const q=l=>[0,1,2].map(i=>i?HACK.A[i]+HACK.d[i]*l+HACK.n[i]*300:s*230);k.rod(q(-60),q(1330),20,MAT.steel);k.rod(q(1330),[s*230,FLOOR,-1150],30);k.rod(q(-60),[s*230,FLOOR,q(-60)[2]],26)});
   const G=k.group(q=>{q.pad([320,75,760],loc([0,0,0],a,[0,300,-168]),a+90);q.sym(s=>{q.pad([110,70,250],loc([0,0,0],a,[s*150,568,-20]),a);q.rod(loc([0,0,0],a,[s*150,600,-120]),loc([0,0,0],a,[s*150,500,-220]),22);q.rod(loc([0,0,0],a,[s*225,590,20]),loc([0,0,0],a,[s*225,560,140]),15,MAT.steel);q.rod(loc([0,0,0],a,[s*150,590,10]),loc([0,0,0],a,[s*225,590,20]),15);const o=q.add(new THREE.CylinderGeometry(190,190,48,36),MAT.plate);o.rotation.z=Math.PI/2;o.position.set(...loc([0,0,0],a,[s*400,120,-240]))});q.rod(loc([0,0,0],a,[-430,120,-240]),loc([0,0,0],a,[430,120,-240]),18,MAT.steel);q.box([420,40,620],loc([0,0,0],a,[0,280,-225]),a+90)});
   return t=>G.position.set(...hackP(t))},
 why:'Squat có đệm lưng và ray dẫn, đùi trước chịu tải nặng mà lưng dưới nhẹ việc.',cue:['Lưng và mông áp đệm suốt động tác','Hạ tới khi đùi song song bàn đạp hoặc sâu hơn','Mở chốt an toàn, khoá lại khi xong'],err:['Gối chụm vào','Nhấc gót khỏi bàn đạp'],s:'3–4 × 8–12'},
{id:'squat-machine',n:'Máy squat đứng',en:'Standing squat machine',g:'quad',eq:'mc',act:{vl:1,vm:1,vi:1,gmax:.85,add:.6,rf:.4,erec:.3,bfl:.25,sol:.3},
 pose:t=>({pel:mix([0,500,-150],[0,838,66],t),rot:mix(28,6,t),lum:-2,cht:-4,nk:mix(-14,-2,t),arm:{loc:['cht',235,1330,300],pole:[.6,-1,.1],thumb:[0,1,.2]},leg:{foot:[185,81,30],fo:20,pole:[.45,0,1]}}),
 build:k=>{k.box([760,30,700],[0,FLOOR+15,60],0,MAT.rub);k.box([120,60,1000],[0,FLOOR+30,850]);k.box([760,50,90],[0,FLOOR+25,1330]);k.sym(s=>{k.rod([s*170,FLOOR+40,1100],[s*170,1130,980],36);k.rod([s*250,1130,980],[s*330,1130,980],60,MAT.edge)});k.rod([-330,1130,980],[330,1130,980],30);
   const a=[k.drod(28),k.drod(28)],b=[k.drod(24),k.drod(24)],h=[k.drod(15,MAT.steel),k.drod(15,MAT.steel)],P=[0,1].map(()=>k.pad([125,75,300],[0,0,0])),W=[0,1].map(()=>{const o=k.add(new THREE.CylinderGeometry(180,180,48,36),MAT.plate);o.rotation.z=Math.PI/2;return o});
   return(t,I)=>I.forEach((i,s)=>{const c=[Lx(s,140),i.sh.y+52,i.sh.z+15];P[s].position.set(...c);const f=[Lx(s,140),c[1]+10,c[2]+330];b[s](c,f);a[s](f,[Lx(s,290),1130,980]);h[s](f,i.grip.clone().add(V(0,-60,0)));W[s].position.set(Lx(s,400),(f[1]+1130)/2,(f[2]+980)/2)})},
 why:'Đệm vai và cần đòn dẫn đường nên không phải giữ thăng bằng, xuống sâu dễ hơn squat tự do.',cue:['Vai ép chắc dưới đệm','Hông ra sau và xuống, gối theo mũi chân','Đẩy qua giữa bàn chân'],err:['Gù lưng ở đáy','Bật nảy ở đáy'],s:'3–4 × 8–12'},
{id:'smith-squat',n:'Smith: squat',en:'Smith squat',g:'quad',eq:'mc',act:{vl:1,vm:1,vi:1,gmax:.9,add:.7,rf:.45,erec:.4,bfl:.25,st:.25,sm:.25,sol:.3,abs:.2},
 pose:t=>{const q=mix(30,6,t),b=loc([0,mix(462,808,t),0],q,[0,553,-140]),p=[0,mix(462,808,t),-b[2]];return{pel:p,rot:q,lum:-1,cht:-6,nk:mix(-14,-2,t),arm:{hand:[390,b[1],0],pole:[.25,-1,-.35],thumb:[-1,0,0],ret:16},leg:{foot:[185,51,95],fo:20,pole:[.45,0,1]}}},
 build:k=>{const b=smithKit(k);return(t,I)=>b(k.mid(I).y)},
 why:'Thanh đi thẳng trên ray nên đặt chân ra trước được, thân đứng hơn và đùi trước làm nhiều hơn.',cue:['Chân đặt trước thanh khoảng nửa bàn chân','Đặt chốt an toàn dưới điểm thấp nhất','Xuống tới khi đùi ngang sàn'],err:['Chân quá xa phía trước làm lưng dưới cong','Quên khoá móc khi xong'],s:'3 × 8–12'},
{id:'leg-press-h',n:'Máy đạp đùi ngồi',en:'Seated leg press',g:'quad',eq:'mc',act:{vl:1,vm:1,vi:1,gmax:.65,add:.5,rf:.4,bfl:.2},
 pose:t=>({pel:[0,470,0],rot:-24,nk:10,arm:{hand:[290,415,-30],pole:[.5,0,-1],thumb:[0,0,1]},leg:{foot:mix([145,600,440],[145,560,742],t),fp:90,fo:10,pole:[.4,1,-.2]}}),
 build:k=>{const p=[0,470,0];k.seat(p,-24,{len:760,dz:30,d:420});k.sym(s=>{k.rod([s*290,415,-110],[s*290,415,60],15,MAT.steel);k.rod([s*290,415,0],[s*200,370,0],16);k.rod([s*330,190,-250],[s*330,190,1050],24,MAT.steel);k.rod([s*330,190,1050],[s*330,FLOOR,1050],30)});k.rod([-330,190,1050],[330,190,1050],24);k.stack(-640,150,1,1500);
   const G=k.group(q=>{q.box([560,520,34],[0,0,0],0,MAT.edge);q.sym(s=>{q.rod([s*200,-200,20],[s*330,-390,130],24);q.box([70,70,160],[s*330,-390,130],0,MAT.edge)})});return(t,I)=>G.position.set(0,580,I[0].ankle.z+84)},
 why:'Ngồi đạp ngang, dễ vào máy và nhẹ cho lưng, hợp người mới hoặc ngày tập nhẹ.',cue:['Chỉnh ghế để gối gập khoảng 90° lúc bắt đầu','Đẩy cả bàn chân','Dừng trước khi khoá gối'],err:['Ghế quá xa làm tầm ngắn','Mông trượt lên'],s:'3 × 10–15'},
{id:'seated-curl',n:'Móc đùi ngồi',en:'Seated leg curl',g:'ham',eq:'mc',act:{bfl:1,st:1,sm:1,bfs:.9,gasM:.4,gasL:.4,sart:.3,grac:.4},
 ev:['Sau 12 tuần, đùi sau tăng 14% khi móc ngồi so với 9% khi móc nằm sấp.','https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179'],
 pose:t=>{const p=[0,620,0],a=mix(80,-22,t);return{pel:p,rot:-8,nk:4,arm:{hand:[230,790,300],pole:[.6,-.3,-1],thumb:[-.3,1,0]},leg:{u:[.08,-.04,1],f:dirA(a),free:4,pole:[0,1,0]}}},
 build:k=>{const p=[0,620,0];k.seat(p,-8,{d:430,dz:130,len:740});const y=604,z=395;k.rod([-250,y,z],[-200,y,z],60,MAT.edge);k.rod([-225,y,z],[-225,FLOOR,z-60],28);k.rod([-210,735,330],[210,735,330],58,MAT.pad);k.rod([-225,735,330],[-225,y,z],20);k.sym(s=>k.rod([s*228,735,300],[s*228,880,300],14,MAT.steel));k.rod([-228,735,300],[228,735,300],14,MAT.steel);const l=k.drod(24),r=k.drod(48,MAT.pad),S=k.stack(-520,60,1,1350);return(t,I)=>{S(t);const f=I[0].shin,q=orth(V(0,f.z,-f.y),V(1,0,0));const c=I[0].ankle.clone().addScaledVector(f,-70).addScaledVector(q,-88);l([-225,y,z],[-225,c.y,c.z]);r([-235,c.y,c.z],[190,c.y,c.z])}},
 why:'Hông gập khiến đùi sau được kéo giãn sẵn trước khi gập gối.',cue:['Đệm đùi ép chặt','Gối thẳng hàng với trục máy','Trả về chậm tới khi gần duỗi hết'],err:['Nhấc đùi khỏi ghế','Giật ở đầu tầm'],s:'3–4 × 8–12'},
{id:'lying-curl',n:'Móc đùi nằm sấp',en:'Lying leg curl',g:'ham',eq:'mc',act:{bfl:.9,st:.9,sm:.9,bfs:1,gasM:.45,gasL:.45,gmax:.2},
 pose:t=>{const a=mix(-84,-200,t);return{pel:[0,640,0],rot:94,lum:-3,nk:-20,hd:-10,arm:{hand:[215,470,560],pole:[1,-.2,-.3],thumb:[-.4,1,0]},leg:{u:[.06,-.06,-1],f:dirA(a),free:4,pole:[0,-1,0]}}},
 build:k=>{k.pad([400,80,520],[0,478,-140],4);k.pad([400,80,620],[0,470,420],-2);k.box([80,60,1500],[0,400,150]);[-260,640].forEach(z=>{k.box([70,410,70],[0,190,z]);k.box([520,40,80],[0,FLOOR+20,z])});k.sym(s=>k.rod([s*215,400,560],[s*215,560,575],15,MAT.steel));k.rod([-215,400,560],[215,400,560],15,MAT.steel);const y=615,z=-395;k.rod([-250,y,z],[-200,y,z],60,MAT.edge);k.rod([-225,y,z],[-225,FLOOR,z+60],28);k.rod([-225,FLOOR+20,z+60],[0,FLOOR+20,-260],24);const l=k.drod(24),r=k.drod(48,MAT.pad),S=k.stack(-560,-250,1,1350);return(t,I)=>{S(t);const f=I[0].shin,q=orth(V(0,f.z,-f.y),V(1,0,0));const c=I[0].ankle.clone().addScaledVector(f,-65).addScaledVector(q,-88);l([-225,y,z],[-225,c.y,c.z]);r([-235,c.y,c.z],[190,c.y,c.z])}},
 why:'Lựa chọn thay thế khi phòng tập không có máy ngồi; đầu ngắn vẫn được tập như nhau.',cue:['Hông ép xuống đệm','Gập tới khi con lăn gần chạm mông','Hạ chậm 3 giây'],err:['Nhổm mông','Thả rơi tạ'],s:'3 × 8–12'},
{id:'rdl',n:'Romanian deadlift',en:'Romanian deadlift',g:'ham',eq:'bb',act:{bfl:1,st:1,sm:1,gmax:.9,erec:.7,add:.6,lat:.3,trapM:.25,fflex:.35},
 pose:t=>{const p=mix([0,768,-190],[0,812,60],t),r=mix(74,5,t),h=GH(p,r);return{pel:p,rot:r,lum:-3,cht:-4,nk:mix(-12,0,t),arm:{hand:mix([245,h[1]-555,175],[245,h[1]-560,205],t),pole:[.3,0,-1],thumb:[-1,0,0],ret:4},leg:{foot:[115,51,45]}}},
 build:k=>{const b=k.bar(2050,[[225,42],[170,34]]);return(t,I)=>b(k.mid(I))},
 why:'Đùi sau chịu tải nặng đúng lúc dài nhất, kèm mông và nhóm dựng sống.',cue:['Đẩy hông ra sau, gối chỉ hơi gập','Thanh trượt sát đùi và ống chân','Dừng khi đùi sau căng hết, lưng vẫn phẳng'],err:['Gù lưng dưới','Gập gối nhiều thành squat'],s:'3 × 6–10'},

{id:'standing-curl',n:'Móc đùi đứng một chân',en:'Standing leg curl',g:'ham',eq:'mc',act:{bfl:1,st:1,sm:1,bfs:1,gasM:.45,gasL:.45,gmax:.25},one:1,
 pose:t=>({pel:[0,808,0],rot:24,nk:-12,arm:{u:[.16,-.55,.85],f:[-.02,.25,1],thumb:[0,1,-.2]},legR:{u:[.05,-1,.1],f:dirA(mix(-6,-112,t)),free:4,pole:[0,0,1]},legL:{foot:[85,51,20]}}),
 build:k=>{const h=GH([0,808,0],24);k.sym(s=>{k.pad([110,60,250],[s*190,h[1]-190,h[2]+370],-14);k.pad([120,190,70],[s*88,560,135])});k.rod([0,h[1]-240,h[2]+400],[0,FLOOR,h[2]+440],36);k.rod([-190,h[1]-235,h[2]+390],[190,h[1]-235,h[2]+390],24);k.rod([-90,560,185],[90,560,185],20);k.rod([0,560,185],[0,560,h[2]+430],24);k.box([620,46,90],[0,FLOOR+23,h[2]+430]);k.box([110,46,760],[0,FLOOR+23,h[2]+120]);
   const S=k.stack(560,120,1,1500),l=k.drod(24),r=k.drod(48,MAT.pad);k.rod([-250,428,30],[-190,428,30],58,MAT.edge);k.rod([-230,428,30],[-230,428,185],22);k.rod([-230,428,185],[0,428,185],22);k.rod([0,428,185],[0,560,185],22);return(t,I)=>{S(t);const f=I[0].shin,q=orth(V(0,f.z,-f.y),V(1,0,0)),c=I[0].ankle.clone().addScaledVector(f,-70).addScaledVector(q,-88);l([-220,428,30],[-220,c.y,c.z]);r([-230,c.y,c.z],[-25,c.y,c.z])}},
 why:'Tập từng chân nên lộ ra bên yếu, hông gần thẳng khi gập gối.',cue:['Đùi áp đệm, thân nghiêng trước cố định','Gập gót về phía mông, siết 1 giây','Hạ chậm 3 giây'],err:['Đưa đùi ra sau để gian lận','Võng lưng dưới'],s:'3 × 10–12 mỗi chân'},
{id:'hip-thrust',n:'Đẩy hông thanh đòn',en:'Barbell hip thrust',g:'glute',eq:'bb',act:{gmax:1,gmed:.5,gmin:.4,bfl:.4,st:.4,sm:.4,add:.5,vl:.35,vm:.35,abs:.2},
 pose:t=>{const p=mix([0,285,-40],[0,540,-40],t),r=mix(-50,-88,t);const b=loc(p,r,[0,5,122]);return{pel:p,rot:r,nk:mix(8,30,t),hd:mix(0,14,t),arm:{hand:[330,b[1],b[2]],pole:[1,-.1,-.4],thumb:[-1,0,0]},leg:{foot:[180,51,385],fo:18,pole:[.35,1,.3]}}},
 build:k=>{const q=new Kit();q.bench(-500,500,425);q.g.rotation.y=Math.PI/2;q.g.position.z=-545;k.g.add(q.g);const b=k.bar(2050),w=k.drod(48,MAT.pad);return(t,I)=>{const m=k.mid(I);b(m);w([-200,m.y,m.z],[200,m.y,m.z])}},
 why:'Tải nặng nhất khi hông duỗi hết, đúng chức năng chính của mông lớn.',cue:['Mép ghế ngay dưới bả vai','Cẳng chân thẳng đứng ở đỉnh','Siết mông, cằm hơi thu'],err:['Ưỡn lưng dưới thay vì duỗi hông','Đẩy bằng mũi chân'],s:'3–4 × 8–12'},
{id:'kickback',n:'Đá mông cáp',en:'Cable kickback',g:'glute',eq:'cable',act:{gmax:1,gmed:.4,bfl:.5,st:.5,sm:.5,erec:.25},one:1,
 pose:t=>({pel:[0,808,0],rot:26,nk:-10,arm:{hand:[190,1110,520],pole:[.6,-.8,-.3],thumb:[-1,0,0]},legR:{u:mixD([.02,-1,.4],[.06,-.86,-.5],t),f:mixD([.02,-1,.05],[.06,-.8,-.78],t),free:6,fo:10},legL:{foot:[85,51,10]}}),
 build:k=>{const S=k.stack(0,900);k.rod([-300,1110,520],[300,1110,520],15,MAT.steel);k.sym(s=>k.rod([s*150,1110,520],[s*150,1110,900],15));const c=k.drod(5,MAT.cable),p=[-60,110,740];k.pulley(p);k.box([60,50,160],[-60,110,810]);const w=k.drod(56,MAT.rub);return(t,I)=>{S(t);const f=I[0].shin,a=I[0].ankle.clone().addScaledVector(f,-60);c(p,a);w(a.clone().addScaledVector(f,-28),a.clone().addScaledVector(f,28))}},
 why:'Tập duỗi hông từng bên với tải nhẹ, hợp làm bài kết thúc.',cue:['Vịn chắc, thân nghiêng trước cố định','Đá ra sau tới khi mông siết','Về chậm, không để tạ chạm'],err:['Ưỡn lưng để đá cao hơn','Xoay hông'],s:'3 × 12–15 mỗi bên'},
{id:'abduction',n:'Máy dạng hông',en:'Hip abduction machine',g:'glute',eq:'mc',act:{gmed:1,gmin:1,tfl:.7,gmax:.6},
 pose:t=>{const a=mix(6,44,t)*D2R;return{pel:[0,540,0],rot:-10,arm:{hand:[270,470,-10],pole:[.4,0,-1],thumb:[0,0,1]},leg:{u:[Math.sin(a),-.05,Math.cos(a)],f:[Math.sin(a)*.12,-1,.12],free:0,fo:mix(8,44,t),pole:[0,1,0]}}},
 build:k=>{k.seat([0,540,0],-10,{d:420,dz:110,len:760,w:360});k.sym(s=>{k.rod([s*200,470,-10],[s*330,470,-10],14,MAT.steel);k.rod([s*205,410,-10],[s*205,480,-10],16)});const l=[k.drod(26),k.drod(26)],P=[0,1].map(()=>k.pad([60,190,230],[0,0,0])),F=[0,1].map(()=>k.box([150,26,330],[0,0,0]));return(t,I)=>I.forEach((i,s)=>{const d=i.thigh,o=N(V((s?1:-1)*d.z,0,-(s?1:-1)*d.x)),c=i.knee.clone().addScaledVector(d,-70).addScaledVector(o,108);P[s].position.copy(c);P[s].rotation.y=Math.atan2(d.x,d.z);l[s]([(s?1:-1)*90,330,20],[c.x,330,c.z]);F[s].position.set(i.ankle.x,i.ankle.y-78,i.ankle.z+45);F[s].rotation.y=Math.atan2(d.x,d.z)*.8})},
 why:'Mông nhỡ và mông bé giữ khung chậu ổn định và tạo phần trên của mông.',cue:['Lưng áp đệm hoặc hơi chồm trước','Mở hết tầm, dừng 1 giây','Khép lại chậm'],err:['Nảy ở cuối tầm','Tạ quá nặng làm người bật lên'],s:'3 × 12–20'},

{id:'adduction',n:'Máy khép đùi',en:'Hip adduction machine',g:'glute',eq:'mc',act:{add:1,grac:.9,gmax:.2},
 pose:t=>{const a=mix(44,5,t)*D2R;return{pel:[0,540,0],rot:-10,arm:{hand:[270,470,-10],pole:[.4,0,-1],thumb:[0,0,1]},leg:{u:[Math.sin(a),-.05,Math.cos(a)],f:[Math.sin(a)*.12,-1,.12],free:0,fo:mix(44,8,t),pole:[0,1,0]}}},
 build:k=>{k.seat([0,540,0],-10,{d:420,dz:110,len:760,w:360});k.stack(0,-560,1,1500);k.sym(s=>{k.rod([s*200,470,-10],[s*330,470,-10],14,MAT.steel);k.rod([s*205,410,-10],[s*205,480,-10],16)});const l=[k.drod(24),k.drod(24)],P=[0,1].map(()=>k.pad([50,170,200],[0,0,0])),F=[0,1].map(()=>k.box([150,26,330],[0,0,0]));return(t,I)=>I.forEach((i,s)=>{const d=i.thigh,o=N(V(Lx(s,1)*d.z,0,-Lx(s,1)*d.x)),c=i.knee.clone().addScaledVector(d,-75).addScaledVector(o,-92);if(Lx(s,1)*c.x<28)c.x=Lx(s,28);P[s].position.copy(c);P[s].rotation.y=Math.atan2(d.x,d.z);l[s]([Lx(s,40),200,60],[c.x,c.y-80,c.z]);F[s].position.set(i.ankle.x,i.ankle.y-78,i.ankle.z+45);F[s].rotation.y=Math.atan2(d.x,d.z)*.8})},
 why:'Nhóm khép dày và khoẻ, góp nhiều vào kích thước đùi và giữ gối ổn định khi squat.',cue:['Mở tới khi đùi trong căng vừa phải','Khép chậm, siết 1 giây','Lưng áp đệm'],err:['Mở quá rộng ngay từ đầu','Để tạ kéo bật ra'],s:'3 × 12–15'},
{id:'glute-push',n:'Máy đạp mông',en:'Glute kickback machine',g:'glute',eq:'mc',act:{gmax:1,gmed:.4,bfl:.5,st:.5,sm:.5,vl:.4,vm:.4,add:.4,erec:.25},one:1,
 pose:t=>({pel:[0,630,0],rot:80,lum:-3,nk:-24,hd:-10,arm:{u:[.12,-1,.1],f:[-.02,.08,1],thumb:[0,1,0]},legR:{u:mixD([.05,-.62,.78],[.05,.06,-1],t),f:mixD([.02,-.5,-.86],[.02,.1,-1],t),free:0,pole:[0,-1,.4]},legL:{u:[.04,-1,.12],f:[.02,-.06,-1],free:-60,pole:[0,-1,1]}}),
 build:k=>{const h=GH([0,630,0],80);k.pad([360,75,620],[0,142,-120]);k.box([80,110,520],[0,50,-120]);k.sym(s=>k.pad([120,60,260],[s*190,h[1]-345,h[2]+130]));k.rod([-190,h[1]-385,h[2]+130],[190,h[1]-385,h[2]+130],24);k.rod([0,h[1]-385,h[2]+130],[0,FLOOR,h[2]+130],34);k.box([110,46,1900],[0,FLOOR+23,-120]);k.box([640,46,80],[0,FLOOR+23,h[2]+230]);k.box([640,46,80],[0,FLOOR+23,-1050]);const S=k.stack(560,-200,1,1500),P=k.box([330,34,300],[0,0,0],0,MAT.edge),a=k.drod(26),b=k.drod(26);k.rod([200,FLOOR,-560],[200,1150,-560],34);k.rod([200,1150,-560],[-330,1150,-560],26);
   return(t,I)=>{S(t);const f=I[0].shin,c=I[0].ankle.clone().addScaledVector(f,84);P.position.copy(c).add(V(0,40,0));P.quaternion.setFromUnitVectors(V(0,-1,0),f);a([-260,1150,-560],[-260,c.y+40,c.z]);b([-260,c.y+40,c.z],[c.x,c.y+40,c.z])}},
 why:'Tì khuỷu và gối nên lưng được đỡ, mông đẩy từng chân với tải nặng hơn đá cáp.',cue:['Cẳng tay và gối tì chắc trên đệm','Đạp ra sau bằng gót tới khi hông duỗi hết','Về chậm, gối lại gần ngực'],err:['Võng lưng ở cuối tầm','Xoay hông sang bên'],s:'3 × 10–12 mỗi bên'},
{id:'calf-stand',n:'Nhón gót đứng',en:'Standing calf raise',g:'calf',eq:'mc',act:{gasM:1,gasL:1,sol:.8,fib:.25,deepc:.3},
 ev:['Nhón đứng tăng bụng chân ngoài 12,4% và trong 9,2%; nhón ngồi chỉ 1,7% và 0,6%.','https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835'],
 pose:t=>{const fp=mix(22,-38,t),b=[12,-43,105],r=fp*D2R,a=[95,142-(b[1]*Math.cos(r)+b[2]*Math.sin(r)),130-(b[2]*Math.cos(r)-b[1]*Math.sin(r))];return{pel:[0,a[1]+757,a[2]+26],rot:3,arm:{hand:[250,a[1]+1230,a[2]+230],pole:[.4,-1,-.2],thumb:[-.3,0,-1]},leg:{foot:a,fp,te:-fp,fo:8}}},
 build:k=>{k.box([560,130,170],[0,FLOOR+66,185],0,MAT.edge);k.box([700,40,1000],[0,FLOOR+20,300]);k.box([260,2100,90],[0,1050,650]);const S=k.stack(0,760,1,2050);const G=k.group(q=>{q.sym(s=>{q.pad([130,80,230],[s*135,36,-10]);q.rod([s*135,75,60],[s*135,75,560],24);q.rod([s*135,70,170],[s*250,-60,215],15,MAT.steel);q.rod([s*250,-60,130],[s*250,-60,320],15,MAT.steel)});q.box([400,60,90],[0,75,560])});return(t,I)=>{S(t);G.position.set(0,I[0].sh.y+46,I[0].ankle.z+20)}},
 why:'Gối thẳng giữ cơ bụng chân ở độ dài lớn, đây là khác biệt so với nhón ngồi.',cue:['Mũi chân trên bục, gối gần thẳng','Hạ gót hết cỡ, dừng 1 giây','Nhón cao nhất có thể'],err:['Nảy nhanh ở đáy','Khuỵu gối lấy đà'],s:'4 × 8–15'},
{id:'calf-seat',n:'Nhón gót ngồi',en:'Seated calf raise',g:'calf',eq:'mc',act:{sol:1,gasM:.3,gasL:.3,deepc:.35,fib:.25},
 pose:t=>{const fp=mix(20,-32,t),b=[12,-43,105],r=fp*D2R,a=[95,142-(b[1]*Math.cos(r)+b[2]*Math.sin(r)),470-(b[2]*Math.cos(r)-b[1]*Math.sin(r))];return{pel:[0,540,0],rot:6,arm:{hand:[165,640,330],pole:[.6,-.3,-1],thumb:[-1,0,.2]},leg:{foot:a,fp,te:-fp,fo:6,pole:[.05,1,.3]}}},
 build:k=>{k.pad([400,75,360],[0,418,0]);k.box([80,390,80],[0,190,0]);k.box([90,40,1000],[0,FLOOR+20,330]);k.box([560,130,170],[0,FLOOR+66,525],0,MAT.edge);const P=k.pad([430,80,170],[0,0,0]),l=k.drod(26),h=k.drod(15,MAT.steel);k.rod([0,250,860],[0,FLOOR,860],34);const pl=[-1,1].map(s=>{const o=k.add(new THREE.CylinderGeometry(150,150,45,32),MAT.plate);o.rotation.z=Math.PI/2;return o});return(t,I)=>{const y=I[0].knee.y+84,z=I[0].knee.z-50;P.position.set(0,y,z);l([0,250,860],[0,y+20,z]);h([-240,I[0].grip.y,I[0].grip.z],[240,I[0].grip.y,I[0].grip.z]);pl.forEach((o,s)=>o.position.set((s?1:-1)*70,(y+250)/2+30,(z+860)/2))}},
 why:'Gập gối làm chùng bụng chân nên cơ dép gánh gần hết; dùng bổ sung, không thay nhón đứng.',cue:['Đệm đặt ngay trên gối','Hạ gót sâu','Giữ nhịp chậm'],err:['Biên độ quá ngắn','Dùng tay kéo hộ'],s:'3 × 12–20'},

{id:'cable-crunch',n:'Gập bụng cáp',en:'Kneeling cable crunch',g:'abs',eq:'cable',act:{abs:1,oblE:.6,oblI:.5,hipf:.2},
 pose:t=>({pel:[0,425,-40],rot:mix(16,24,t),lum:mix(-4,34,t),cht:mix(-4,44,t),nk:mix(0,16,t),hd:mix(0,10,t),arm:{loc:['hd',95,1560,185],pole:[.5,-1,.35],thumb:[0,.9,-.5],curl:1},leg:{foot:[105,62,-392],fp:-150,te:20,fo:6,pole:[.1,-.3,1]}}),
 build:k=>{const S=k.stack(0,760,1,2200);k.box([70,60,260],[0,2150,640]);const r=rope(k,[0,2080,520]);k.pad([600,45,760],[0,FLOOR+12,-170]);return(t,I)=>{S(t);r(I)}},
 why:'Tăng tạ được như các nhóm cơ khác, nên bụng cũng dày lên theo thời gian.',cue:['Hông đứng yên, chỉ cuộn cột sống','Kéo xương ức về phía xương mu','Trả lên chậm tới khi bụng giãn'],err:['Ngồi lùi về gót','Kéo bằng tay'],s:'3 × 10–15'},
{id:'leg-raise',n:'Treo xà nâng gối',en:'Hanging knee raise',g:'abs',eq:'bw',act:{abs:1,hipf:1,oblE:.6,oblI:.5,rf:.4,tfl:.4,fflex:.35,lat:.2},
 pose:t=>({pel:[0,1052,mix(20,110,t)],rot:mix(4,-34,t),lum:mix(-4,22,t),cht:mix(0,14,t),nk:8*t,arm:{hand:[300,2150,90],pole:[.8,-.2,.5],thumb:[-1,0,0],shr:8},leg:{u:mixD([.06,-1,.05],[.08,.42,.9],t),f:mixD([.02,-1,-.12],[.02,-1,.05],t),free:-16}}),
 build:k=>{k.sym(s=>{k.rod([s*720,FLOOR,90],[s*720,2180,90],34);k.box([90,40,900],[s*720,FLOOR+20,90])});k.rod([-720,2150,90],[720,2150,90],15,MAT.steel);return()=>{}},
 why:'Cuộn khung chậu lên là phần bụng dưới làm việc thật sự; chỉ nâng đùi thì chủ yếu là cơ gập hông.',cue:['Siết vai, không đung đưa','Nâng gối và cuộn mông về trước','Hạ có kiểm soát'],err:['Vung chân lấy đà','Dừng khi đùi mới ngang sàn'],s:'3 × 8–15'},
{id:'ab-machine',n:'Máy gập bụng',en:'Ab crunch machine',g:'abs',eq:'mc',act:{abs:1,oblE:.55,oblI:.5,hipf:.3},
 pose:t=>({pel:[0,540,0],rot:mix(-8,2,t),lum:mix(-4,24,t),cht:mix(-4,28,t),nk:mix(0,6,t),arm:{loc:['cht',165,1395,215],pole:[.5,-1,.5],thumb:[0,.8,-.6]},leg:{foot:[125,130,330],pole:[.15,1,.6],fp:-20}}),
 build:k=>{const p=[0,540,0];k.seat(p,null,{d:380});k.pad([300,230,70],[0,640,-165]);k.rod([-190,215,395],[190,215,395],50,MAT.pad);k.rod([0,215,395],[0,60,200],22);const S=k.stack(-640,-60,1,1500);k.rod([-330,700,-120],[-520,700,-60],26);const a=[k.drod(24),k.drod(24)],b=[k.drod(20),k.drod(20)],P=[k.drod(46,MAT.pad),k.drod(46,MAT.pad)],h=[k.handle(110),k.handle(110)];k.rod([-330,700,-120],[330,700,-120],26);k.rod([0,700,-120],[0,420,-120],30);
   return(t,I)=>{S(t);const{d,b:n}=bodyDir(I,p);I.forEach((i,s)=>{const c=i.sh.clone().addScaledVector(d,75);c.x=Lx(s,150);const q=c.clone().addScaledVector(n,150);P[s](c.clone().addScaledVector(n,70),c.clone().addScaledVector(n,-80));a[s]([Lx(s,330),700,-120],[Lx(s,330),q.y,q.z]);b[s]([Lx(s,330),q.y,q.z],q);h[s](i)})}},
 why:'Gập bụng có tải chỉnh được, thân được đỡ nên dễ tập trung cuộn cột sống.',cue:['Cuộn từ xương ức về phía rốn','Thở ra khi gập','Trả về chậm, không để tạ chạm'],err:['Kéo bằng tay','Gập ở hông thay vì cuộn lưng'],s:'3 × 10–15'},
{id:'rotary-torso',n:'Máy xoay thân',en:'Rotary torso',g:'abs',eq:'mc',act:{oblE:1,oblI:1,abs:.35,erec:.35},
 pose:t=>{const w=mix(-34,34,t);return{pel:[0,540,0],rot:4,lum:[0,w*.4,0],cht:[0,w*.6,0],nk:[0,-w*.35,0],arm:{loc:['cht',300,1290,300],pole:[1,-.6,.1],thumb:[0,1,0]},leg:{foot:[185,51,330],pole:[.5,1,.6],fo:18}}},
 build:k=>{const p=[0,540,0];k.seat(p,null,{d:380});k.sym(s=>k.pad([60,170,170],[s*62,520,300]));const S=k.stack(0,-640,1,1500);k.rod([0,1500,-560],[0,1500,-31],30);k.rod([0,1500,-31],[0,1440,-31],56,MAT.edge);const G=k.group(q=>{q.rod([-330,1440,0],[330,1440,0],26);q.sym(s=>{q.rod([s*330,1440,0],[s*330,1040,40],24);q.rod([s*330,1040,40],[s*330,1040,300],22);q.pad([110,60,240],[s*300,985,190]);q.rod([s*330,1040,300],[s*330,1170,300],15,MAT.steel)});q.pad([300,210,60],[0,925,178]);q.rod([0,1440,30],[0,1440,235],20);q.rod([0,1440,235],[0,925,235],20)});G.position.set(0,0,-31);return t=>{S(Math.abs(t-.5)*2);G.rotation.y=mix(-34,34,t)*D2R}},
 why:'Tập hai bên cơ chéo bụng bằng động tác xoay có kiểm soát.',cue:['Hông và gối giữ yên, chỉ xoay phần thân trên','Xoay chậm, dừng 1 giây ở cuối tầm','Tạ nhẹ tới vừa'],err:['Vặn nhanh lấy đà','Xoay quá tầm khi lưng dưới đang đau'],s:'3 × 12–15 mỗi bên'},
{id:'decline-crunch',n:'Gập bụng ghế dốc',en:'Decline crunch',g:'abs',eq:'bw',act:{abs:1,oblE:.55,oblI:.45,hipf:.35,rf:.2},
 pose:t=>({pel:[0,640,373],rot:-108,lum:mix(-3,30,t),cht:mix(-3,40,t),nk:mix(4,22,t),arm:{loc:['cht',30,1255,228],pole:[1,-.4,.3],thumb:[0,1,0],md:[-1,.1,.2],curl:.15},leg:DLEG}),
 build:k=>{decBench(k,[0,640,373],-108);return()=>{}},
 why:'Ghế dốc làm bụng phải nâng thân lên ngược trọng lực, khó hơn gập trên sàn.',cue:['Khoá chân vào con lăn','Cuộn từng đốt lưng lên','Hạ chậm, không nằm nghỉ ở đáy'],err:['Kéo cổ bằng tay','Bật dậy bằng cơ hông'],s:'3 × 10–20'},
{id:'knee-raise',n:'Nâng gối ghế tì tay',en:"Captain's chair knee raise",g:'abs',eq:'bw',act:{abs:1,hipf:1,oblE:.6,oblI:.5,rf:.4,tfl:.4},
 pose:t=>({pel:[0,900,mix(0,45,t)],rot:mix(0,-22,t),lum:mix(-3,18,t),cht:mix(0,12,t),nk:6*t,arm:{u:[.22,-1,mix(.02,-.06,t)],f:[.08,.04,1],thumb:[0,1,0],shr:4},leg:{u:mixD([.06,-1,.05],[.08,.4,.92],t),f:mixD([.02,-1,-.1],[.02,-1,.05],t),free:-14}}),
 build:k=>{k.pad([300,75,620],[0,1090,-172],90);k.sym(s=>{k.pad([110,60,330],[s*262,1066,130]);k.rod([s*262,1030,-40],[s*262,1030,290],20);k.rod([s*262,1030,275],[s*262,1190,275],15,MAT.steel);k.rod([s*262,1030,-40],[s*262,1030,-260],24);k.rod([s*262,FLOOR,-330],[s*262,1500,-240],34);k.box([90,40,900],[s*262,FLOOR+20,-60])});k.rod([-262,1030,-260],[262,1030,-260],26);k.rod([0,1030,-260],[0,1200,-225],26);k.rod([-262,40,-330],[262,40,-330],26);return()=>{}},
 why:'Cẳng tay tì đệm nên không mỏi tay như treo xà, dồn sức cho bụng.',cue:['Ấn vai xuống, lưng áp đệm','Nâng gối rồi cuộn mông lên','Hạ chậm, không đung đưa'],err:['Chỉ nâng đùi mà không cuộn hông','Nhún vai lên tai'],s:'3 × 10–15'},
];
const ML={pecU:'Ngực trên',pecM:'Ngực giữa',pecL:'Ngực dưới',dA:'Vai trước',dL:'Vai giữa',dP:'Vai sau',trapU:'Thang trên',trapM:'Thang giữa',trapL:'Thang dưới',lat:'Xô',tmaj:'Tròn lớn',tmin:'Tròn bé',infra:'Dưới gai',supra:'Trên gai',rhom:'Trám',lev:'Nâng vai',serr:'Răng trước',pmin:'Ngực bé',subs:'Dưới vai',biL:'Nhị đầu, đầu dài',biS:'Nhị đầu, đầu ngắn',brach:'Cánh tay trước',brrad:'Cánh tay quay',corac:'Quạ cánh tay',triLong:'Tam đầu, đầu dài',triLat:'Tam đầu, đầu ngoài',triMed:'Tam đầu, đầu trong',fflex:'Gập cổ tay',fext:'Duỗi cổ tay',abs:'Thẳng bụng',oblE:'Chéo ngoài',oblI:'Chéo trong',erec:'Dựng sống',neck:'Cơ cổ',gmax:'Mông lớn',gmed:'Mông nhỡ',gmin:'Mông bé',tfl:'Căng mạc đùi',itb:'Dải chậu chày',hipf:'Thắt lưng chậu',rf:'Thẳng đùi',vl:'Rộng ngoài',vm:'Rộng trong',vi:'Rộng giữa',sart:'Cơ may',grac:'Cơ thon',add:'Nhóm khép',bfl:'Nhị đầu đùi, đầu dài',bfs:'Nhị đầu đùi, đầu ngắn',st:'Bán gân',sm:'Bán màng',gasM:'Bụng chân trong',gasL:'Bụng chân ngoài',sol:'Cơ dép',ach:'Gân gót',ta:'Chày trước',fib:'Nhóm mác',deepc:'Cẳng chân sâu',icost:'Liên sườn'};
const THIN=new Set(['lat','trapU','trapM','trapL','rhom','oblE','oblI','abs','erec','serr','infra','tmin','vl','sart','grac','itb','gmed','gmin','hipf','vi','supra']);

// default camera: [azimuth, elevation]
const CAM={'incline-machine':[42,14],'bb-incline':[40,18],'bb-decline':[36,32],'smith-bench':[24,14],dips:[36,8],'back-machine':[128,14],'bb-press':[34,8],'lateral-machine':[26,10],'curl-machine':[36,8],'tri-machine':[40,8],'hack-squat':[62,14],'squat-machine':[-130,14],'smith-squat':[20,10],'leg-press-h':[58,20],'standing-curl':[-122,12],adduction:[24,20],'glute-push':[-112,16],'ab-machine':[46,12],'rotary-torso':[22,14],'decline-crunch':[52,20],'knee-raise':[34,6],'smith-dec':[34,36],'smith-flat':[32,32],'smith-inc':[26,14],'smith-sh':[24,8],'db-bench':[55,32],'incline-db':[42,18],'bb-bench':[50,34],'chest-press':[40,12],'pec-deck':[28,10],'cable-fly-low':[25,10],'cable-fly':[25,10],'cable-fly-high':[25,10],pulldown:[-150,12],'pull-up':[-155,4],'cable-row':[-128,18],'row-machine':[-135,16],'db-row':[-125,22],'straight-arm':[-135,12],'back-ext':[-128,16],'db-press':[38,10],lateral:[25,10],'cable-lateral':[-22,10],'shoulder-machine':[38,10],'rear-delt':[-150,16],'face-pull':[-145,16],shrug:[-155,10],'incline-curl':[48,12],preacher:[52,16],'cable-curl':[42,8],hammer:[38,8],'overhead-ext':[-128,12],pushdown:[-118,10],'db-skull':[60,26],squat:[14,12],'leg-press':[-122,24],'leg-ext':[42,18],'split-squat':[-38,12],'seated-curl':[118,-2],'lying-curl':[140,30],rdl:[-122,12],'hip-thrust':[62,14],kickback:[-125,10],abduction:[80,22],'calf-stand':[-150,8],'calf-seat':[-118,6],'cable-crunch':[48,12],'leg-raise':[34,4]};
