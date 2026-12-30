// A small bilingual tagger trained for this page: hashed sub-word embeddings -> 4 dilated conv layers -> a concept and a role for every word.
class NLU{
  constructor(j){this.j=j;const b=s=>{const r=atob(s),u=new Int8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i)<<24>>24;return u};this.w={};for(const k in j.w){const{s,q,d}=j.w[k],a=b(d),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]*q;this.w[k]={s,f}}
    this.enc=new TextEncoder();this.pad=[this.h('PAD')]}
  h(s){let x=2166136261;for(const c of this.enc.encode(s))x=Math.imul(x^c,16777619)>>>0;return x%this.j.B}
  strip(s){return s.replace(/đ/g,'d').normalize('NFD').replace(/\p{Mn}/gu,'')}
  toks(s){return s.normalize('NFC').toLowerCase().replaceAll("n't",' not').replace(/[’']/g,' ').match(/[\p{L}\p{N}]+|[,.;:!?+&/]/gu)||[]}
  feats(w){const b='<'+this.strip(w)+'>',c=[...b],o=new Set([this.h('w<'+w+'>'),this.h('s'+b)]);if([...w].length>3)for(const n of[3,4])for(let i=0;i+n<=c.length;i++)o.add(this.h('g'+c.slice(i,i+n).join('')));return[...o]}
  conv(x,L,k,dil){                                                                     // x: L×in, weights out×in×k, 'same' padding
    const{s:[O,I,K],f}=this.w[k+'.weight'],b=this.w[k+'.bias'].f,y=new Float32Array(L*O),p=(K-1)/2;
    for(let t=0;t<L;t++)for(let o=0;o<O;o++){let v=b[o];for(let q=0;q<K;q++){const u=t+(q-p)*dil;if(u<0||u>=L)continue;const a=u*I;let z=(o*I)*K+q;for(let i=0;i<I;i++,z+=K)v+=f[z]*x[a+i]}y[t*O+o]=v}return y}
  lin(x,L,k){const{s:[O,I],f}=this.w[k+'.weight'],b=this.w[k+'.bias'].f,y=[];for(let t=0;t<L;t++){const r=[];let m=-1e9;for(let o=0;o<O;o++){let v=b[o];for(let i=0;i<I;i++)v+=f[o*I+i]*x[t*I+i];r.push(v);m=Math.max(m,v)}let s=0;for(let o=0;o<O;o++)s+=r[o]=Math.exp(r[o]-m);y.push(r.map(v=>v/s))}return y}
  parse(text){
    const j=this.j,t=this.toks(text).slice(0,160),L=t.length,o={H:new Set,N:new Set,W:new Set,X:new Set,P:new Set};if(!L)return o;
    const D=j.D,E=this.w['e.weight'].f;let x=new Float32Array(L*D);t.forEach((w,i)=>{const f=this.feats(w);for(const h of f)for(let d=0;d<D;d++)x[i*D+d]+=E[h*D+d]/f.length});
    x=this.conv(x,L,'i',1).map(v=>v>0?v:0);[1,2,4,1].forEach((d,n)=>{const y=this.conv(x,L,'c.'+n,d);for(let i=0;i<x.length;i++)x[i]+=y[i]>0?y[i]:0});
    const a=this.lin(x,L,'a'),r=this.lin(x,L,'r'),z=a.map(v=>v.indexOf(Math.max(...v)));
    const M=[];
    for(let i=0;i<L;){if(!z[i]){i++;continue}let e=i;while(e<L&&z[e]===z[i])e++;
      const sc=[0,0,0,0];let c=0;for(let q=i;q<e;q++){for(let k=1;k<4;k++)sc[k]+=r[q][k];c=Math.max(c,a[q][z[i]])}
      if(c>.4)M.push({n:j.con[z[i]],r:sc.indexOf(Math.max(...sc.slice(1)),1),i,e});i=e}
    // the network sometimes lets a "no" run on into the next clause; end it at a positive cue, or when equipment gives way to a body part
    const NEG=/^(no|not|skip|avoid|without|except|hate|minus|khong|ko|k|hok|hong|bo|khoi|dung|tranh|nghi|tru|thieu|dont)$/,POS=/^(use|have|has|with|got|only|just|do|train|hit|want|today|now|then|so|co|con|chi|nay|gio|muon|mun|tap|cho)$/;
    let was=false;M.forEach((m,q)=>{const p=M[q-1],g=k=>j.gear.includes(k);let f=false;
      if(m.r===2&&p){const b=t.slice(p.e,m.i).map(w=>w==='đừng'?'khong':w==='dùng'?'use':this.strip(w)),neg=b.some(w=>NEG.test(w)),post=t.slice(m.e,m.e+3).some(w=>/^(hỏng|hư|broken|broke|taken|hết)$/.test(w));
        if(!neg&&!post&&(p.r===2||was))f=b.some(w=>POS.test(w))||g(p.n)&&!g(m.n)||was&&g(p.n)===g(m.n)&&b.length<3;if(f)m.r=1}
      was=f});
    for(const{n,r}of M){if(j.joint.includes(n)||r===3&&j.part.includes(n))o.P.add(n);else if(j.gear.includes(n))o[r===2?'N':'H'].add(n);else o[r===2?'X':'W'].add(n)}
    return o}
}
