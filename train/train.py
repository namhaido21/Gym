import torch,torch.nn as nn,torch.nn.functional as F,random,sys,json,base64,numpy as np,time
from gen import *
sys.stdout.reconfigure(encoding='utf-8');torch.set_num_threads(max(2,__import__('os').cpu_count()//2));random.seed(7);torch.manual_seed(7)
B=4096;D=40;W=80
def h(s):
    x=2166136261
    for ch in s.encode('utf-8'): x=((x^ch)*16777619)&0xffffffff
    return x%B
CA={}
def feats(w):
    if w in CA:return CA[w]
    a='<'+w+'>';b='<'+strip(w)+'>';o={h('w'+a),h('s'+b)}
    if len(w)>3: o|={h('g'+b[i:i+n]) for n in(3,4) for i in range(len(b)-n+1)}
    CA[w]=sorted(o);return CA[w]
class M(nn.Module):
    def __init__(s):
        super().__init__();s.e=nn.EmbeddingBag(B,D,mode='mean');s.i=nn.Conv1d(D,W,1)
        s.c=nn.ModuleList([nn.Conv1d(W,W,3,padding=d,dilation=d) for d in(1,2,4,1)]);s.a=nn.Linear(W,len(CON));s.r=nn.Linear(W,len(ROLE));s.d=nn.Dropout(.12)
    def forward(s,fl,off,n,L):
        x=s.e(fl,off).view(n,L,D).transpose(1,2);x=F.relu(s.i(s.d(x)))
        for c in s.c:x=x+F.relu(c(s.d(x)))
        x=x.transpose(1,2);return s.a(x),s.r(x)
def batch(ex):
    L=max(len(t) for t,_,_ in ex);fl=[];off=[];a=torch.full((len(ex),L),-1);r=a.clone()
    for i,(t,x,y) in enumerate(ex):
        for j in range(L):
            off.append(len(fl))
            if j<len(t):fl+=feats(t[j]);a[i,j]=x[j];r[i,j]=y[j]
            else:fl.append(h('PAD'))
    return torch.tensor(fl),torch.tensor(off),len(ex),L,a,r
KEY={'H':'YES','N':'NO','W':'YES','X':'NO','P':'PAIN'}
def decode(t,a,r):                               # contiguous same-concept tokens -> one mention, role by summed score
    o={k:set() for k in 'HNWXP'};i=0;ap=a.softmax(-1);rp=r.softmax(-1);z=ap.argmax(-1).tolist()
    while i<len(t):
        if not z[i]:i+=1;continue
        j=i
        while j<len(t) and z[j]==z[i]:j+=1
        ro=int(rp[i:j,1:].sum(0).argmax())+1;cn=CON[z[i]];con=float(ap[i:j,z[i]].max())
        if con>.4:
            if cn in Jn or (ro==3 and cn in Pt):o['P'].add(cn)
            elif cn in G:o['N' if ro==2 else 'H'].add(cn)
            else:o['X' if ro==2 else 'W'].add(cn)
        i=j
    return o
def load(f):
    o=[]
    for l in open(f,encoding='utf-8'):
        s,g=l.rstrip('\n').split(' | ');e={k:set() for k in 'HNWXP'}
        for p in g.split():k,v=p.split(':');e[k]=set(v.split(','))
        o.append((s,e))
    return o
def pred(m,s):
    m.eval();t=toks(s)
    with torch.no_grad():
        fl,off,n,L,_,_=batch([(t,[0]*len(t),[0]*len(t))]);a,r=m(fl,off,n,L)
    return decode(t,a[0],r[0])
def ev(m,f,show=0):
    tp=fp=fn=ex=0;D_=load(f)
    for s,g in D_:
        p=pred(m,s);ok=p==g;ex+=ok
        for k in 'HNWXP':tp+=len(p[k]&g[k]);fp+=len(p[k]-g[k]);fn+=len(g[k]-p[k])
        if show and not ok:print('  ✗',s,'\n     got',{k:sorted(v) for k,v in p.items() if v},'\n     exp',{k:sorted(v) for k,v in g.items() if v})
    print(f'{f}: exact {ex}/{len(D_)}  P {tp/(tp+fp):.3f} R {tp/(tp+fn):.3f} F1 {2*tp/(2*tp+fp+fn):.3f}')
if __name__=='__main__':
    N=int(sys.argv[1]);m=M();op=torch.optim.AdamW(m.parameters(),2.5e-3,weight_decay=.01);sch=torch.optim.lr_scheduler.OneCycleLR(op,4e-3,N);t0=time.time();EM={k:v.clone() for k,v in m.state_dict().items()}
    for i in range(N):
        m.train();fl,off,n,L,a,r=batch([gen() for _ in range(64)]);x,y=m(fl,off,n,L)
        l=F.cross_entropy(x.flatten(0,1),a.flatten(),ignore_index=-1)+F.cross_entropy(y.flatten(0,1),r.flatten(),ignore_index=-1);op.zero_grad();l.backward();nn.utils.clip_grad_norm_(m.parameters(),1);op.step();sch.step()
        with torch.no_grad():
            for k,v in m.state_dict().items():EM[k].mul_(.995).add_(v,alpha=.005)
        if i%500==0:print(i,round(l.item(),3),round(time.time()-t0));sys.stdout.flush()
    m.load_state_dict(EM);torch.save(m.state_dict(),'m.pt');ev(m,'dev.txt',1)
