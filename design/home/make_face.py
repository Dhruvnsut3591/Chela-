import numpy as np,base64
from scipy.interpolate import PchipInterpolator as PI
def C(t):t=np.array(sorted(t));return PI(t[:,0],t[:,1])
cap=lambda m,top,bot:C([[1,0],[.985,.17*m[0]],[.94,.34*m[0]],[.85,.53*m[0]],[.68,.74*m[0]],[.45,.90*m[0]],[.15,m[0]],[-.15,.985*m[0]],[-.45,m[1]],[-.68,m[2]],[-.85,m[3]],[-.94,m[4]],[-.985,m[5]],[-1,0]])
wide=cap((.74,.695,.60,.455,.305,.155),0,0);front=cap((.76,.725,.645,.50,.335,.17),0,0);back=cap((.84,.68,.52,.36,.235,.12),0,0)
def head(t,y,out=0):
    c,s=np.cos(t),np.sin(t);x=wide(y)*s;z=np.where(c>0,front(y)*np.sign(c)*np.abs(c)**.92,back(y)*c);return np.array([x,y,z],float)
def nrm(t,y,e=.004):
    a=head(t+e,y)-head(t-e,y);b=head(t,min(y+e,.999))-head(t,max(y-e,-.999));n=np.cross(a,b);return n/(np.linalg.norm(n)+1e-12)
VT,VY,VC=1.0,.265,.07
def visor(t,y,g=0):return (abs(t)/(VT+g))**3.6+(abs(y-VC)/(VY+g*.8))**3.6
out=[]  # x y z nx ny nz kind(0 shell,1 bright line,2 eye,3 teal line) rank
def add(p,n,k,rk):out.append([*p,*n,k,rk])
step=.0475
# rows at even distance along the surface, dots at even distance along each row
ys=np.linspace(.9995,-.9995,6000);pr=np.stack([front(ys),ys]).T;s=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))];rows=np.interp(np.arange(step*.6,s[-1],step),s,ys)
for r,y in enumerate(rows):
    T=np.linspace(-np.pi,np.pi,1500);q=np.array([head(t,y) for t in T]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];half=L[-1]/2
    m=max(3,int(round(L[-1]/step)));m+=m%2
    for j in range(m):
        t=np.interp(half+(j-m//2)*L[-1]/m,L,T)
        if visor(t,y,.045)<1 or abs(t)>2.62:continue
        p=head(t,y)
        if ((p[2]+.02)/.20)**2+((y-.05)/.20)**2<1 and abs(p[0])>.3:continue   # room for the ear discs
        add(p,nrm(t,y),0,1+(r%2)+2*(j%2))
def line(f,n,k,step=.026):
    U=np.linspace(0,1,2500);T=np.array([f(u) for u in U]);q=np.array([head(*v) for v in T]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
    for i,l in enumerate(np.arange(0,L[-1]-step*.5,L[-1]/round(L[-1]/step))):
        u=np.interp(l,L,U);v=f(u);add(head(*v)*1.004,nrm(*v),k,i%2+(1 if i%2 else 0))
se=lambda a,e:np.sign(a)*abs(a)**e
line(lambda u:(VT*se(np.cos(u*2*np.pi),2/3.6),VC+VY*se(np.sin(u*2*np.pi),2/3.6)),0,1)
# eyes: two soft upright pills with an exact round edge
for sd in(-1,1):
    def eye(a,b):
        t=sd*.37+a/.76;y=VC+b;add(head(t,y),nrm(t,y),2,0)
    R,h=.082,.05
    for c in(1,.72,.44,.16):
        rr=R*c;per=2*np.pi*rr+4*h;m=int(round(per/.0205))
        for i in range(m):
            l=per*i/m;g=np.pi*rr
            if l<g:eye(rr*np.cos(l/rr),h+rr*np.sin(l/rr))
            elif l<g+2*h:eye(-rr,h-(l-g))
            elif l<2*g+2*h:q=(l-g-2*h)/rr;eye(-rr*np.cos(q),-h-rr*np.sin(q))
            else:eye(rr,-h+(l-2*g-2*h))
# ears: short round pods, a wall and a flat face
for sd in(-1,1):
    for x in(.70,.735,.77):
        for i in range(38):
            a=2*np.pi*i/38;add([sd*x,.05+np.sin(a)*.17,-.02+np.cos(a)*.17],[sd*.25,np.sin(a)*.97,np.cos(a)*.97],0,1+i%2)
    for q,k in((.17,1),(.125,0),(.08,0),(.045,3),(.01,3)):
        m=max(3,int(2*np.pi*q/(.026 if k else .042)))
        for i in range(m):
            a=2*np.pi*i/m;add([sd*.80,.05+np.sin(a)*q,-.02+np.cos(a)*q],[sd,0,.05],k,0 if k else 1)
# neck: four clean rings
for r,y in enumerate((-1.02,-1.075,-1.13,-1.185)):
    m=34
    for i in range(m):
        a=2*np.pi*i/m;add([.25*np.sin(a),y,-.03+.25*np.cos(a)],[np.sin(a),0,np.cos(a)],0 if r else 3,1+i%2)
o=np.array(out);o=o[np.argsort(o[:,7],kind='stable')];print(len(o),{k:int((o[:,6]==k).sum()) for k in range(4)},{k:int((o[:,7]==k).sum()) for k in range(6)})
D=np.hstack([np.round(o[:,:3]*16000),np.round(o[:,3:6]*16000),o[:,6:7]+4*(o[:,7:8]<=1)]).astype('<i2')
open('face.js','w').write("// Dots of Chela's robot head, made from our own shape. Seven 16-bit numbers per dot:\n// x y z, the direction it faces, then its kind (0 shell, 1 bright line, 2 eye, 3 teal line; +4 = also used in the small head).\nwindow.CHELA_FACE='"+base64.b64encode(D.tobytes()).decode()+"';\n")
