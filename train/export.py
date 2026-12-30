from train import *
m=M();m.load_state_dict(torch.load('m.pt'));w={}
for k,v in m.state_dict().items():
    v=v.numpy();q=float(np.abs(v).max()/127);a=np.round(v/q).astype(np.int8);w[k]=dict(s=list(v.shape),q=q,d=base64.b64encode(a.tobytes()).decode());m.state_dict()[k].copy_(torch.tensor(a*q))
json.dump(dict(B=B,D=D,con=CON,gear=list(G),part=list(Pt),joint=list(Jn),w=w),open('../web/nlu.json','w'))
import os;print(os.path.getsize('../web/nlu.json')//1024,'KB')
if len(sys.argv)>1:
    for f in ('dev.txt','test.txt','test2.txt','test3.txt'):ev(m,f,f==sys.argv[1])
json.dump({f:[[s,{k:sorted(v) for k,v in g.items()},{k:sorted(v) for k,v in pred(m,s).items()}] for s,g in load(f)] for f in('dev.txt','test.txt','test2.txt','test3.txt')},open('exp.json','w'))
