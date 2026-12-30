import random,re,unicodedata
from lex import *
R=random
sp=lambda d:{k:(a.split('|'),b.split('|')) for k,(a,b) in d.items()}
G,Pt,Jn=sp(GEAR),sp(PART),sp(JOINT)
CON=['O']+list(G)+list(Pt)+list(Jn);CI={c:i for i,c in enumerate(CON)}
ROLE=['O','YES','NO','PAIN'];RI={r:i for i,r in enumerate(ROLE)}
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD',s.replace('đ','d').replace('Đ','D')) if unicodedata.category(c)!='Mn')
TOK=re.compile(r"[^\W_]+|[,.;:!?+&/]",re.U)
def toks(s): return TOK.findall(unicodedata.normalize('NFC',s).lower().replace("n't",' not').replace("’",' ').replace("'",' '))
ONE={' '.join(toks(p)) for D in(G,Pt,Jn) for ab in D.values() for l in ab for p in l}
BADW=[sorted({w for D in(G,Pt,Jn) for ab in D.values() for p in ab[l] for w in toks(p)}-ONE-{'machine','máy','cơ'}) for l in(0,1)]
def junk(l,T):                                   # words that only mean something inside a longer phrase, shown alone as nothing
    o=[]
    for _ in range(R.randint(1,2)):o+=R.choices(T['rnd'],k=R.randint(1,2))+[R.choice(BADW[l])]+R.choices(T['rnd'],k=R.randint(1,2))
    return ' '.join(o)
class S:
    def __init__(s): s.t=[];s.c=[];s.r=[]
    def o(s,x):
        for w in toks(x): s.t.append(w);s.c.append('O');s.r.append('O')
    def e(s,x,c,r):
        for w in toks(x): s.t.append(w);s.c.append(c);s.r.append(r)
c=R.choice
def many(s,ks,D,l,role,pre=('',)):
    J=[[', ',' , ',' với ',' và ',' + ',' vs ',' cùng ',' ',' & ',', cả '],[', ',' and ',' , ',' + ',' & ',' plus ',', and ',' with ']][l]
    for i,k in enumerate(ks):
        if i: s.o(c(J))
        s.o(c(pre));s.e(c(D[k][l]) if R.random()>.12 else c(D[k][1-l]),k,role)
VI=dict(
have=['phòng mình có','phòng có','phòng gym mình có','chỗ mình tập có','chỗ tui có','mình có','em có','nhà mình có','chỉ có','ở nhà chỉ có','phòng chỉ có mỗi','hiện có','tập ở nhà với','dùng','sẵn có','phòng tập có các máy','có','gym trường có','phòng gần nhà có','có mỗi','tập với','chỉ dùng','bên mình có','đang có','máy có','thiết bị gồm','dụng cụ :','phòng có những máy này :'],
hno=['không có','ko có','k có','thiếu','chưa có','phòng không có','mà không có','nhưng không có','không có máy','trừ','ngoại trừ','hư mất','bị hỏng','đang hỏng','ghét','hư','không dùng','mà thiếu','không dùng được','hết','khỏi dùng','không thích dùng','ngoài','mất cái'],
want=['muốn tập','mún tập','tập','hôm nay tập','cần tập','mình muốn lên','muốn cải thiện','tập trung','ưu tiên','cho mình bài','bài cho','bài tập cho','gợi ý bài','nay đánh','đánh','muốn to','muốn phát triển','tư vấn bài','hôm nay là ngày','tính tập','định tập','muốn nở','muốn đẹp','xin lịch','lên bài','yếu phần','thiếu phần','cần thêm','nên tập gì cho','buổi nay','muốn những phần này :','mục tiêu là'],
wno=['không tập','khỏi tập','bỏ','không cần','ko tập','đừng tập','tránh','hôm qua tập','vừa tập','hôm qua mới tập','nghỉ','không muốn tập','không đụng tới','trừ','hôm qua đánh','đã tập','khỏi','không cần tập','đừng cho bài','đừng cho','đừng đụng','miễn không đụng tới','không động vào','tránh bài','hôm trước tập','bữa trước tập'],
pain=['đau','bị đau','đang đau','hơi đau','nhức','đang bị đau','chấn thương','bị chấn thương','mỏi','viêm','yếu do chấn thương ở','khó chịu ở','bị trật','căng cơ','đau nhức','có vấn đề ở','mới mổ'],
painpost=['đau','bị đau','hơi đau','đang đau','nhức','không ổn','bị viêm','đang chấn thương','ê ê','kêu lục cục','hơi khó chịu','đang bị nhức','có vấn đề','yếu','đau nhẹ'],
nopost=['thì không có','bị hỏng','hỏng rồi','đang bảo trì','thì hết','không có','ko có','đang sửa','không dùng được','lúc nào cũng đông','hư rồi','hư','hỏng','thì không','bị hư','có người dùng rồi','hết chỗ'],
side=['','','',' trái',' phải'],
wpost=['hơi nhỏ','bị lép','yếu quá','của mình yếu','chưa lên','kém quá','được không','thì tập gì','kiểu gì','với gì','đi','nha','nhé','là chính','trước','cho dày','to ra','nhỏ xíu','bị lệch','mãi không to','thì sao','thôi','rõ hơn','cho săn','nào tốt','lên chậm','không thấy lên','không nở','ít phát triển'],
xpost=['rồi','hôm qua rồi','hôm trước rồi','hôm kia','tuần này đủ rồi','thì thôi','thì khỏi'],
only=['không có gì ngoài','chẳng có gì ngoài','không có máy nào ngoài','ngoài'],
hpost=['thôi','là hết','đều có','thì có','có sẵn','dùng được','thì đầy','có đủ'],
rnd='ngày mai nay sáng chiều tối tuần tháng lép ổn lắm quá hơi khá rất thật bạn anh chị em bè thầy cô nhà cửa xe đường nước ăn uống ngủ nghỉ làm học thi việc tiền giá rẻ đắt mới cũ xa gần nhanh chậm nóng lạnh vui buồn mệt khỏe biết nghe nói xem nhìn thấy hỏi trả lời giúp tìm chọn mua bán mở đóng vào ra lên xuống trước sau bên cạnh giữa khi nếu vì nên thì là của cho để theo cách kiểu loại số lượng hiệp lần kg phút giờ kỹ thuật form động tác hít thở khởi động giãn an toàn hiệu quả tốt nhất phù hợp người mới lâu năm nam nữ gầy béo mỡ cân đối dáng áo quần giày găng khăn pt hlv lịch buổi miễn dám sợ thích ghét chán đông vắng rộng hẹp tầng quận công viên trường'.split(),
time=['45 phút','30p','khoảng 1 tiếng','60 phút','1h','trong 40 phút','tầm 50p','1 tiếng rưỡi','có 35 phút','5 bài','4 bài thôi','khoảng 6 bài','7 bài'],
fil=['mình mới tập 5 tuần','cao 1m77 nặng 65kg','mình là người mới','tập được 2 năm rồi','giúp mình với','ad ơi','bạn ơi','cho hỏi','nên chọn bài nào','thì sao','được không','cảm ơn','mục tiêu tăng cơ','muốn giảm mỡ','tập 5 buổi 1 tuần','hôm nay hơi mệt','phòng khá đông','không dám squat','chỉ 3 bài','cho 3 bài','3 buổi 1 tuần','tập gì cũng được','còn gì nữa không','giờ muốn khác','tập buổi tối','không biết tập gì','chọn giúp','theo bạn nên tập sao','nhẹ nhàng thôi','ăn uống bình thường','tập một mình','mình 21 tuổi','cần bài dễ','không quá nặng','thấy hơi lười','tập cho khỏe','hôm nay trời mưa','mình là sinh viên','phòng nhỏ lắm','chưa tập bao giờ','ngủ ít','tư vấn cho mình','lên lịch giúp mình','không có nhiều thời gian','không có người đỡ','để đi biển','cho đẹp'],
link=[', ',' . ',' ',' , ',' nhưng ',' mà ',' ; ',' rồi ',' , với lại ','  '])
EN=dict(
have=['my gym has','i have','we have','i only have','there is','there are','at home i have','the gym has','only have access to','i have access to','using','with','i got','just','equipment :','available :','working out with','i can use','gym with','my place has','got'],
hno=['no','there is no','i do not have','do not have','without','except','but no','no access to','missing','i hate','hate','do not like','we lack','apart from','minus','not a fan of using','is out of order :','other than','cannot use'],
want=['i want to train','train','i want to work','want to hit','today is','working on','focus on','i want bigger','exercises for','i need to work on','build','grow','hit','looking to train','give me a workout for','what should i do for','suggest something for','let us do','planning to train','target','i want to improve','prioritize','help me with','need something for','workout for'],
wno=['not','skip','no','i do not want to train','avoid','i already did','yesterday i trained','not training','leave out','do not include','did','except','just trained','do not give me','nothing for','leave','i am not doing','no need for'],
pain=['i have pain in','sore','injured','my doctor told me to rest','hurt','i hurt','pain in','bad','achy','recovering from an injury to','i tweaked','tendonitis in','an old injury in','discomfort in','i strained','sprained'],
painpost=['hurts','is sore','is injured','pain','hurts a bit','is acting up','feels off','aches','is killing me','has been hurting','injury','is not great','feels tight and painful','are sore','hurt','is bothering me'],
nopost=['is broken','is out of order','is not available','are always taken','is missing','broken','is under repair','are broken','is taken','broke','are both taken','died'],
side=['','',' on my left side',' on the right side'],
wpost=['are lagging','is lagging','are weak','is small','need work','is my focus','please','today','first','is my weak point','are behind','only','mainly','so what now','with what','needs growth','are tiny','if possible','instead','is what i want','that is all'],
xpost=['yesterday','are already done','was two days ago','can rest','can wait','on monday already'],
only=['no equipment except','nothing but','nothing other than','no gear besides','nothing except'],
hpost=['available','only','is all i have','that is it','are free','at home','is there','works','in the garage','are all available'],
rnd='left right side day week month morning evening night friend coach wife kids house car road water food sleep rest work school exam job money price cheap new old far near fast slow hot cold happy tired know hear say see look ask answer find choose buy sell open close in out up down before after when if because so that of for to by way kind type number sets reps kg pounds minutes form technique movement breathing warm stretching safe effective best suitable beginner advanced man woman skinny fat lean shape shirt shoes gloves towel trainer schedule session afraid like hate bored crowded empty wide narrow floor park campus garage hotel last heavy light slowly together alone maybe really very quite much more less some any this it can could would should doing going make give good great something anything'.split(),
time=['45 minutes','30 min','an hour','60 min','about 40 minutes','1 hour','90 minutes','in 50 mins','5 exercises','4 exercises max','around 6 exercises'],
fil=['i am a beginner','i am 177 cm and 65 kg','been lifting for 2 years','please help','hey','what do you recommend','thanks','my goal is hypertrophy','i want to lose fat','i train 5 days a week','a bit tired today','the gym is crowded','when doing extensions','when i press','3 exercises','so nothing heavy','can you build me something','not sure what to do','pick for me','keep it light','i am 21','something simple','nothing too heavy','new here','any ideas','i do not have a spotter','not much time','i work out alone','college student','never trained before','slept badly','make me a plan','what exercises should i choose','for the beach','no idea where to start'],
link=[', ',' . ',' ',' , ',' but ',' ; ',' and ',' , also ',' so ',' , '])
def gen(l=None):
    l=int(R.random()<.45) if l is None else l;T=(VI,EN)[l];s=S();gk=[k for k in G if k!='gall'];pk=list(Pt);cl=[]
    used=set()
    def ks(D,n):
        x=[k for k in D if k not in used];R.shuffle(x);x=x[:n];used.update(x);return x
    if R.random()<.72:
        def g():
            n=R.choices([1,2,3,4,5,7],[3,5,5,4,3,1])[0]
            if R.random()<.17: 
                s.o(c(T['have']+['','','']));s.e(c(G['gall'][l]),'gall','YES')
                if R.random()<.35:s.o(c(['trừ','ngoại trừ','chỉ thiếu','nhưng không có','mỗi tội không có'] if l==0 else ['except','except the','but no','apart from the','other than the']));many(s,ks(gk,R.choice([1,1,2])),G,l,'NO')
            else:
                q=R.random();s.o(c(T['only'] if q<.12 else T['have']+['','']));many(s,ks(gk,n),G,l,'YES',('','','','','máy ','cái ') if l==0 else ('','','a ','some ','the '))
                if q>.72:s.o(c(T['hpost']))
        cl.append(g)
    if R.random()<.35:
        def gn():
            k=ks(gk,R.choices([1,2,3],[6,3,1])[0])
            if R.random()<.3: many(s,k[:1],G,l,'NO',('','cái ','máy ') if l==0 else ('','the '));s.o(c(T['nopost']))
            else: s.o(c(T['hno']));many(s,k,G,l,'NO',('',) if l==0 else ('','a ','any '))
        cl.append(gn)
    if R.random()<.82:
        def p():
            s.o(c(T['want'] if R.random()<.72 else ['']));many(s,ks(pk,R.choices([1,2,3,4],[5,6,3,1])[0]),Pt,l,'YES',('','','','phần ','cơ ','nhóm ') if l==0 else ('','','my ','some '))
            if R.random()<.4:s.o(c(T['wpost']))
        cl.append(p)
    if R.random()<.22:
        def pn():
            s.o(c(T['wno']));many(s,ks(pk,R.choices([1,2],[4,1])[0]),Pt,l,'NO',('','phần ','cơ ') if l==0 else ('','my '))
            if R.random()<.35:s.o(c(T['xpost']))
        cl.append(pn)
    if R.random()<.4:
        def pa():
            D={**{k:Pt[k] for k in ('sh','low','back','dA','bi','tri','ham','quad','calf','chest','abs','glute','trap')},**Jn}
            w=[k for k in D if k not in used] or ['knee'];ws=[{'sh':6,'low':6,'back':2,'knee':7,'elbow':5,'wrist':3}.get(k,.6) for k in w];x=[]
            for _ in range(1 if R.random()<.8 else 2):
                k=R.choices(w,ws)[0]
                if k not in x:x.append(k)
            used.update(x)
            if R.random()<.5: s.o(c(T['pain']));many(s,x,D,l,'PAIN',('','','phần ') if l==0 else ('','my '))
            else: many(s,x,D,l,'PAIN',('',) if l==0 else ('','my '));s.o(c(T['side']));s.o(c(T['painpost']))
        cl.append(pa)
    if R.random()<.4: cl.append(lambda:s.o(c(T['time'])))
    for _ in range(R.choices([0,1,2],[4,4,2])[0]): cl.append(lambda:s.o(junk(l,T) if R.random()<.35 else c(T['fil']) if R.random()<.6 else ' '.join(R.choices(T['rnd'],k=R.randint(2,7)))))
    if not cl: cl.append(lambda:s.o(c(T['fil'])))
    R.shuffle(cl)
    for i,f in enumerate(cl):
        if i:s.o(c(T['link']))
        f()
        if R.random()<.12:s.o(' '.join(R.choices(T['rnd'],k=R.randint(1,2))))
    return noise(s,l)
AB={'không':['ko','k','hok','khong','hong','kg'],'với':['vs','zới'],'và':['zà','&'],'được':['dc','đc'],'mình':['mik','mk'],'muốn':['mún'],'phòng':['phog'],'tập':['tâp'],'bài':['bài'],'without':['w/o'],'with':['w']}
def noise(s,l):
    nd=R.random()<(.38 if l==0 else 0);ty=R.random()<.25;o=[]
    np_=R.random()<.3;t,cc,r=[],[],[]
    if nd:                                    # 'ta don' without marks reads as dumbbells
        for i in range(len(s.t)-1):
            if s.c[i]=='bb' and s.t[i]=='tạ' and s.t[i+1]=='đòn': s.t[i]='thanh'
    for w,a,b in zip(s.t,s.c,s.r):
        if np_ and not w[0].isalnum(): continue
        if w in AB and R.random()<.18: w=c(AB[w])
        elif w in AB and nd: w=strip(w)
        if nd: w=strip(w)
        elif l==0 and R.random()<.03: w=strip(w)
        if ty and len(w)>4 and R.random()<.12:
            i=R.randrange(1,len(w)-1);w=c([w[:i]+w[i+1:],w[:i]+w[i+1]+w[i]+w[i+2:],w[:i]+w[i]+w[i:]])
        t.append(w);cc.append(CI[a]);r.append(RI[b])
    return t,cc,r
if __name__=='__main__':
    for _ in range(14):
        t,a,b=gen();print(' '.join(t));print('   ',[(w,CON[x],ROLE[y]) for w,x,y in zip(t,a,b) if x])
