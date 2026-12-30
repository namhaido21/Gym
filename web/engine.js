// Rig + renderer. Units: mm. Rest pose = anatomical position, facing +z.
// Everything lateral is solved in "right space" (outward = -x) and mirrored in the shader for the left side.
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion(), D2R=Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const AX=V(1,0,0), AY=V(0,1,0), AZ=V(0,0,1);
const rot=(ax,deg)=>Q().setFromAxisAngle(ax,deg*D2R);
const euler=(x=0,y=0,z=0)=>Q().setFromEuler(new THREE.Euler(x*D2R,y*D2R,z*D2R,'YXZ'));
const N=v=>v.clone().normalize(), X=(a,b)=>a.clone().cross(b);
const orth=(v,n)=>v.clone().addScaledVector(n,-v.dot(n)).normalize();
const basis=(a,b)=>{const m=new THREE.Matrix4();m.makeBasis(a,b,X(a,b));return Q().setFromRotationMatrix(m)};
const frame=(a,b,a0,b0)=>basis(a,b).multiply(basis(a0,b0).invert());
const J={};for(const k in BODY.J)J[k]=V(...BODY.J[k]);
const BI={};BODY.bones.forEach((b,i)=>BI[b]=i);
const GI={};BODY.groups.forEach((g,i)=>GI[g]=i);
const PIV=V(0,820,93), FLOOR=-14;
const R0={
 u:N(J.elbow.clone().sub(J.gh)), f:N(J.wrist.clone().sub(J.elbow)),
 th:N(J.hip.clone().sub(J.knee)).negate(), sh:N(J.ankle.clone().sub(J.knee)),
 La:J.gh.distanceTo(J.elbow), Lf:J.elbow.distanceTo(J.wrist), Lt:J.hip.distanceTo(J.knee), Ls:J.knee.distanceTo(J.ankle)};
R0.ah=orth(V(-1,0,0),R0.u);R0.fh=orth(R0.ah,R0.f);
R0.k=N(J.mc0.clone().sub(J.mc3));                       // little -> index, toward the thumb
R0.md=orth(J.mc1.clone().sub(J.wrist),R0.k);
R0.fk=orth(R0.k,R0.f);
R0.lh=orth(V(-1,0,0),R0.th);R0.shh=orth(V(-1,0,0),R0.sh);
const GRIP_L=88, GRIP_P=24;

class Rig{
  constructor(){this.uR=Array.from({length:38},()=>new THREE.Vector4(0,0,0,1));this.uL=Array.from({length:38},()=>new THREE.Vector4(0,0,0,1));this.b=[{},{}];this.info=[{},{}]}
  set(side,name,q,rest,pos){this.b[side][name]={q,rest,pos}}
  at(side,name,p){const b=this.b[side][name];return p.clone().sub(b.rest).applyQuaternion(b.q).add(b.pos)}
  solve(P){
    // P.pel [x,y,z] pelvis pivot; P.rot [pitch,yaw,roll]; lum/cht/nk/hd = extra flexion degrees (number or [x,y,z])
    const e=v=>Array.isArray(v)?euler(...v):euler(v||0);
    const pq=e(P.rot),lq=pq.clone().multiply(e(P.lum)),cq=lq.clone().multiply(e(P.cht)),nq=cq.clone().multiply(e(P.nk)),hq=nq.clone().multiply(e(P.hd));
    const pp=V(...P.pel);
    const mid=[['pel',pq,PIV,pp]];const at=(m,p)=>p.clone().sub(m[2]).applyQuaternion(m[1]).add(m[3]);
    mid.push(['lum',lq,J.lum,at(mid[0],J.lum)]);mid.push(['cht',cq,J.tho,at(mid[1],J.tho)]);
    mid.push(['nk',nq,J.nk,at(mid[2],J.nk)]);mid.push(['hd',hq,J.hd,at(mid[3],J.hd)]);
    for(let s=0;s<2;s++){                               // 0 right, 1 left (mirrored into right space)
      const mq=q=>s?new THREE.Quaternion(q.x,-q.y,-q.z,q.w):q.clone(), mp=p=>s?V(-p.x,p.y,p.z):p.clone();
      for(const [n,q,r,p] of mid)this.set(s,n,mq(q),r,mp(p));
      this.arm(s,{...P.arm,...(s?P.armL:P.armR)});this.leg(s,{...P.leg,...(s?P.legL:P.legR)});
    }
    this.upload();
  }
  arm(s,A){
    const C=this.b[s].cht,ci=C.q.clone().invert(),out=v=>V(-v[0],v[1],v[2]);  // authored with outward = +x
    const fk=!!A.u;if(A.loc)A={...A,hand:(p=>[-p.x,p.y,p.z])(this.at(s,A.loc[0],V(-A.loc[1],A.loc[2],A.loc[3])))};
    const G=fk?V():out(A.hand),pole=N(out(A.pole||[.3,-.2,-1])),th=N(out(A.thumb||[-1,0,0]));
    let shr=A.shr||0,ret=A.ret||0,E=V(),W=V(),S=V(),u,f,md=V(0,-1,0),pal=V(),h;
    // first guess of the arm direction decides the shoulder girdle
    let dir=fk?N(out(A.u)):N(G.clone().sub(this.at(s,'cht',J.gh)));
    for(let it=0;it<5;it++){
      const ld=dir.clone().applyQuaternion(ci);
      const el=Math.acos(clamp(-ld.y,-1,1))/D2R, fwd=ld.z*Math.sin(el*D2R), over=Math.max(0,el-35);
      const cE=Math.min(26,over*.2)+shr, cP=fwd*10-ret;
      const cq=C.q.clone().multiply(rot(AY,-cP*-1)).multiply(rot(AZ,-cE));
      this.set(s,'clav',cq,J.sc,this.at(s,'cht',J.sc));
      const sq=C.q.clone().multiply(rot(AY,cP*1.1)).multiply(rot(AZ,-Math.min(58,over*.42)));
      this.set(s,'scap',sq,J.ac,this.at(s,'clav',J.ac));
      S=this.at(s,'scap',J.gh);
      if(fk){u=dir;f=N(out(A.f));h=X(u,f);h.addScaledVector(orth(X(u,pole.clone().negate()),u),Math.max(0,.3-h.length())).normalize();E=S.clone().addScaledVector(u,R0.La);W=E.clone().addScaledVector(f,R0.Lf);md=orth(f,th);pal=X(th,md);continue}
      if(!it)f=dir.clone();
      md=orth(f,th);pal=X(th,md);
      if(A.md){md=orth(out(A.md),th);pal=X(th,md)}
      W=G.clone().addScaledVector(md,-GRIP_L).addScaledVector(pal,-GRIP_P);
      if(A.wrist){W=out(A.wrist)}
      const v=W.clone().sub(S);let d=v.length();const v1=v.clone().normalize();
      const mx=(R0.La+R0.Lf)*.998,mn=95;const dd=clamp(d,mn,mx);
      const a=(R0.La**2-R0.Lf**2+dd*dd)/(2*dd),hh=Math.sqrt(Math.max(0,R0.La**2-a*a));
      const pp=orth(pole,v1);E=S.clone().addScaledVector(v1,a).addScaledVector(pp,hh);
      W=S.clone().addScaledVector(v1,dd);this.info[s].over=d-dd;
      u=N(E.clone().sub(S));f=N(W.clone().sub(E));h=N(X(v1,pp.clone().negate()));dir=u;
    }
    this.set(s,'hum',frame(u,orth(h,u),R0.u,R0.ah),J.gh,S);
    const fq=frame(f,orth(h,f),R0.f,R0.fh);this.set(s,'fa',fq,J.elbow,E);
    const k1=R0.fk.clone().applyQuaternion(fq),k2=orth(th,f);
    let a=Math.atan2(X(k1,k2).dot(f),k1.dot(k2))/D2R;if(a>95)a-=360;
    this.set(s,'fw',rot(f,a).multiply(fq),J.elbow,E);
    const hq=frame(md,th,R0.md,orth(R0.k,R0.md));this.set(s,'hand',hq,J.wrist,W);
    const c=A.curl===undefined?1:A.curl;let q=hq.clone(),par='hand';const k=orth(R0.k,R0.md);
    [['f0',58],['f1',62],['f2',34]].forEach(([n,g])=>{const p=this.at(s,par,J[n]);q=q.clone().multiply(rot(k,g*c));this.set(s,n,q,J[n],p);par=n});
    const tq=hq.clone().multiply(rot(N(V(-.25,-1,.1)),-38*c)).multiply(rot(V(-1,0,0),22*c));
    this.set(s,'th',tq,J.th0,this.at(s,'hand',J.th0));
    const I=this.info[s],m=v=>s?V(-v.x,v.y,v.z):v.clone();
    I.grip=m(W.clone().addScaledVector(md,GRIP_L).addScaledVector(pal,GRIP_P));I.thumb=m(th);I.md=m(md);I.elbow=m(E);I.wrist=m(W);I.sh=m(S);I.fore=m(f);I.pro=a;
  }
  leg(s,L){
    const out=v=>V(-v[0],v[1],v[2]);const H=this.at(s,'pel',J.hip),pole=N(out(L.pole||[.15,0,1]));
    const A=L.u?H.clone().addScaledVector(N(out(L.u)),R0.Lt).addScaledVector(N(out(L.f)),R0.Ls):out(L.foot);
    const v=A.clone().sub(H),d=v.length(),v1=v.clone().normalize(),dd=clamp(d,140,(R0.Lt+R0.Ls)*.9985);
    const a=(R0.Lt**2-R0.Ls**2+dd*dd)/(2*dd),hh=Math.sqrt(Math.max(0,R0.Lt**2-a*a)),pp=orth(pole,v1);
    const K=H.clone().addScaledVector(v1,a).addScaledVector(pp,hh),An=H.clone().addScaledVector(v1,dd);
    const u=N(K.clone().sub(H)),f=N(An.clone().sub(K)),h=N(X(v1,pp));this.info[s].legOver=d-dd;
    this.set(s,'fem',frame(u,orth(h,u),R0.th,R0.lh),J.hip,H);
    this.set(s,'tib',frame(f,orth(h,f),R0.sh,R0.shh),J.knee,K);
    // foot: fo = toes out, fp = toes up (world), te = toe extension
    const fp=L.free!==undefined?Math.atan2(f.z,-f.y)/D2R+L.free:(L.fp||0);this.info[s].fp=fp;
    const fq=rot(AY,-(L.fo===undefined?12:L.fo)+8).multiply(rot(AX,-fp));this.set(s,'foot',fq,J.ankle,An);
    this.set(s,'toe',fq.clone().multiply(rot(AX,-(L.te||0))),J.toe,this.at(s,'foot',J.toe));
    const m=v=>s?V(-v.x,v.y,v.z):v.clone();Object.assign(this.info[s],{knee:m(K),ankle:m(An),hip:m(H),shin:m(f),thigh:m(u)});
  }
  upload(){
    [this.uR,this.uL].forEach((U,s)=>BODY.bones.forEach((n,i)=>{
      const {q,rest,pos}=this.b[s][n],t=pos.clone().sub(rest.clone().applyQuaternion(q));
      U[i*2].set(q.x,q.y,q.z,q.w);const d=new THREE.Quaternion(t.x,t.y,t.z,0).multiply(q);U[i*2+1].set(d.x*.5,d.y*.5,d.z*.5,d.w*.5)}));
  }
}

const SKIN_PARS=`
attribute vec4 si;attribute vec4 sw;attribute vec4 at;attribute float fib;
uniform vec4 uDQ[38];uniform vec2 uAct[${BODY.groups.length}];uniform float uFlip;
varying vec4 vAt;varying float vFib;varying vec2 vAct;varying vec3 vRest;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void dq(out vec4 r,out vec4 d){ivec4 b=ivec4(si+.5)*2;r=uDQ[b.x];vec4 r0=r;d=uDQ[b.x+1]*sw.x;r*=sw.x;
 float s;s=dot(r0,uDQ[b.y])<0.?-sw.y:sw.y;r+=uDQ[b.y]*s;d+=uDQ[b.y+1]*s;
 s=dot(r0,uDQ[b.z])<0.?-sw.z:sw.z;r+=uDQ[b.z]*s;d+=uDQ[b.z+1]*s;
 s=dot(r0,uDQ[b.w])<0.?-sw.w:sw.w;r+=uDQ[b.w]*s;d+=uDQ[b.w+1]*s;
 float l=1./length(r);r*=l;d*=l;}
`;
const NORM=`vec4 dqr,dqd;dq(dqr,dqd);vAt=at;vFib=fib;vAct=uAct[int(at.y+.5)];vRest=position;
vec3 objectNormal=qr(dqr,normal);objectNormal.x*=uFlip;objectNormal*=uFlip;`;
const NORM_D=`vec4 dqr,dqd;dq(dqr,dqd);`;
const POS=`vec3 rp=position+normal*uAct[int(at.y+.5)].y*(1.-at.x)*5.;
vec3 transformed=qr(dqr,rp)+2.*(dqr.w*dqd.xyz-dqd.w*dqr.xyz+cross(dqr.xyz,dqd.xyz));transformed.x*=uFlip;`;
const FRAG_PARS=`varying vec4 vAt;varying float vFib;varying vec2 vAct;varying vec3 vRest;uniform vec3 uPal[6];uniform float uSel;
float h1(float n){return fract(sin(n*127.1)*43758.5);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}`;
const FRAG=`
float g=floor(vAt.y+.5);vec3 col;float isM=step(g,${GI.icost}.5);
if(g>${GI.skin}.-.5)col=uPal[3];
else if(g>${GI.bone}.-.5)col=uPal[2];
else{
 float w=n1(vRest.y*.06+g)*1.5;
 float st=n1(vFib*.55+w)*.6+n1(vFib*1.4+w)*.4;
 vec3 base=mix(uPal[0]*.86,uPal[0]*1.1,st);
 vec3 hot=mix(uPal[4],uPal[5],smoothstep(.0,1.,vAct.x));
 float a=smoothstep(.0,.3,vAct.x);
 base=mix(base,hot*mix(.74,1.12,st),a);
 col=mix(base,mix(uPal[1],hot,a*.25),clamp(vAt.x,0.,1.)*.85);
 if(abs(g-uSel)<.5)col=mix(col,vec3(1.),.28);
}
float ao=vAt.z;col*=mix(vec3(.34,.27,.26),vec3(1.),smoothstep(.05,.95,ao));
diffuseColor.rgb=col;`;

function b64(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
function geom(P){
  const g=new THREE.BufferGeometry(),p=b64(P.p,Int16Array),n=P.n,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=p[i*3]/20;pos[i*3+1]=p[i*3+1]/20+800;pos[i*3+2]=p[i*3+2]/20}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(b64(P.i,P.u32?Uint32Array:Uint16Array),1));
  g.computeVertexNormals();
  const t=b64(P.t,Uint8Array),gr=b64(P.g,Uint8Array),ao=b64(P.ao,Uint8Array),at=new Float32Array(n*4),s=b64(P.s,Int16Array),fb=new Float32Array(n);
  for(let i=0;i<n;i++){at[i*4]=t[i]/255;at[i*4+1]=gr[i];at[i*4+2]=ao[i]/255;fb[i]=s[i]/50}
  g.setAttribute('at',new THREE.BufferAttribute(at,4));g.setAttribute('fib',new THREE.BufferAttribute(fb,1));
  g.setAttribute('si',new THREE.BufferAttribute(b64(P.si,Uint8Array),4));g.setAttribute('sw',new THREE.BufferAttribute(b64(P.sw,Uint8Array),4,true));
  return g;
}
class Body extends THREE.Group{
  constructor(rig){
    super();this.act=[0,1].map(()=>Array.from({length:BODY.groups.length},()=>new THREE.Vector2()));
    this.sel={value:-1};
    this.pal={value:['#a08a82','#d9cbb8','#cfc2aa','#85807c','#f09a6c','#e8231c'].map(c=>new THREE.Color(c).convertSRGBToLinear())};
    const S=geom(BODY.S),C=geom(BODY.C);this.pick=[];
    const mk=(g,u,flip)=>{
      const U={uDQ:{value:u},uAct:{value:this.act[flip<0?1:0]},uFlip:{value:flip},uPal:this.pal,uSel:this.sel};
      const m=new THREE.MeshStandardMaterial({roughness:.62,metalness:0,side:flip<0?THREE.BackSide:THREE.FrontSide});
      m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
        s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+SKIN_PARS).replace('#include <beginnormal_vertex>',NORM).replace('#include <begin_vertex>',POS);
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+FRAG_PARS).replace('#include <color_fragment>',FRAG); };
      m.customProgramCacheKey=()=>'body'+flip;
      const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
      d.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+SKIN_PARS).replace('#include <begin_vertex>',NORM_D+POS)};
      const p=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:SKIN_PARS+'void main(){'+NORM_D+'vAt=at;'+POS+'gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}',
        fragmentShader:'varying vec4 vAt;void main(){gl_FragColor=vec4((floor(vAt.y+.5)+1.)/255.,0.,0.,1.);}'});
      const o=new THREE.Mesh(g,m);o.customDepthMaterial=d;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.userData={m,p};this.add(o);this.pick.push(o)};
    mk(S,rig.uR,1);mk(S,rig.uL,-1);mk(C,rig.uR,1);
  }
}
