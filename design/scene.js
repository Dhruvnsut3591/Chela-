// Home: the dot robot, the 3D orbit of agents and today's task.
(()=>{
$('agents').innerHTML=NAMES.map(k=>`<button data-a="${k}"><i></i><span>${k}</span></button>`).join('');

/* ---------- The robot head: our own shape, stored as dots in face.js ---------- */
const P=[],raw=Uint8Array.from(atob(window.CHELA_FACE||''),c=>c.charCodeAt(0)),D=new Int16Array(raw.buffer);
for(let i=0;i<D.length;i+=7)P.push({kind:D[i+6]&3,mini:D[i+6]>3,x3:D[i]/16e3,y3:D[i+1]/16e3,z3:D[i+2]/16e3,nx:D[i+3]/16e3,ny:D[i+4]/16e3,nz:D[i+5]/16e3});
// Loose dots: a tilted orbit while closed, flat orbits when open.
const HEAD=P.length;for(let i=0;i<240;i++)P.push({ring:1,a:i/240*TAU});
let far=0;P.forEach((p,i)=>{p.i=i;p.vx=p.vy=0;if(!p.mini){p.lane=far%3;p.b=far*2.399963;far++}});
const PER=[90,150,110],COUNTS=[0,0,0];P.forEach(p=>{if(!p.mini){const k=COUNTS[p.lane]++;p.show=k<PER[p.lane];p.b=k/PER[p.lane]*TAU}});
const MINI=P.filter(p=>p.mini);MINI.forEach((p,i)=>p.m=i);
// Each agent picture is measured once, one at a time after opening, so a tap never has to wait.
const ICONS={},STEPS=200;
function iconPoints(k,path=AGENTS[k][0]){if(ICONS[k])return ICONS[k];const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',path);const L=e.getTotalLength(),q=Array.from({length:STEPS},(_,i)=>e.getPointAtLength(L*i/STEPS));
 return ICONS[k]=MINI.map((_,i)=>{const a=q[i%STEPS];return[(a.x-12)*3.5+rnd(-.5,.5),(a.y-12)*3.5+rnd(-.5,.5),i%3*7-7]})}
NAMES.forEach((k,i)=>setTimeout(iconPoints,1400+i*150,k));setTimeout(iconPoints,2400,'tick',TICK);

/* ---------- Scene ---------- */
const cv=$('cv'),cx=cv.getContext('2d'),scene=$('scene'),hero=$('hero');
let W=0,H=0,state='face',agent=null,icon=null,ptr=null,spin=0,last=0,raf=0,seen=true,dark=true,ink='#fff',teal='#0ff',paper='#000',glad=0,openT=-9,tickT=-9,yaw=-.36,pitch=0,ty=-.36,tp=0,use=P.length,slow=0,frames=0,appear=0;
const TILT=-.24,S=()=>Math.min(1.12,H/400);
function orbit(a,k=1){const s=S(),X=Math.cos(a)*158*k*s,Y=Math.sin(a)*50*k*s;return[W/2+X*Math.cos(TILT)-Y*Math.sin(TILT),H/2+52*s+X*Math.sin(TILT)+Y*Math.cos(TILT),Math.sin(a)]}
const radii=()=>[Math.min(128,W/2-52),Math.min(138,H/2-56)];
// The open orbit is a real ring in 3D. Drag sideways to spin it, up or down to tilt it; the logos turn with your finger.
const PIC=Object.fromEntries(NAMES.map(k=>[k,new Path2D(AGENTS[k][0])])),REST=.42;
let Q=1,ang=0,angV=0,tilt=REST,turn=0,turnV=0,nod=0,drag=null,moved=false,openAt=-9,from=[],N=[];
const count=()=>state==='tools'?AGENTS[agent][1].length:6,back=u=>1+2.4*(u-1)**3+1.4*(u-1)**2;
function ring(a,k=1){const[r,q]=radii(),z=Math.sin(a)*r*k*Math.sin(tilt),f=1+z/520;return[W/2+Math.cos(a)*r*k*f,H/2-6+Math.sin(a)*q*k*Math.cos(tilt)*f,z,f]}
let Rr=1,Rq=1,Rz=0;const LANE=[.58,1,1.27],SPEED=[.16,-.06,.04],GLOW=[.6,.85,.36];
function nodes(){const n=count();N=Array.from({length:n},(_,i)=>{const p=ring(-Math.PI/2+i*TAU/n+ang),u=calm.matches?1:Math.max(0,Math.min(1,(spin-openAt-i*.035)/.42)),e=back(u),o=from[i]||[W/2,H/2];return{i,x:o[0]+(p[0]-o[0])*e,y:o[1]+(p[1]-o[1])*e,z:p[2],s:p[3]*(.14+.86*e),u}});
 const b=$(state).children;for(const p of N){const e=b[p.i];if(!e)continue;const t=`translate(${p.x.toFixed(1)}px,${(p.y+(p.s-1)*24).toFixed(1)}px)`;if(e.at!==t)e.style.transform=e.at=t;e.style.opacity=Math.min(1,p.u*1.6)}}
function settle(dt){const n=count(),step=TAU/n,k=Math.min(1,dt*7);if(!drag){ang+=angV*dt;angV*=Math.exp(-4*dt);const g=Math.round((ang+angV*.25)/step)*step;ang+=(g-ang)*k*Math.max(0,1-Math.abs(angV)/2);
  turn+=turnV*dt;turnV*=Math.exp(-3*dt);turn+=(Math.round(turn/TAU)*TAU-turn)*k*.7*Math.max(0,1-Math.abs(turnV)/4);nod-=nod*k;tilt+=(REST-tilt)*k*.7}}
const LOGO=(p)=>[turn+(calm.matches?0:Math.sin(spin*1.1+p*1.05)*.3),nod+(calm.matches?0:Math.cos(spin*.9+p*1.3)*.14)];
function plane(x,y,s,ry,rx,w){cx.setTransform(Q,0,0,Q,0,0);cx.transform(Math.cos(ry)*s,Math.sin(ry)*Math.sin(rx)*s,0,Math.cos(rx)*s,x+w*s*Math.sin(ry),y-w*s*Math.cos(ry)*Math.sin(rx))}
function logo(p){const[ry,rx]=LOGO(p.i),faced=Math.cos(ry)*Math.cos(rx)>=0,path=PIC[NAMES[p.i]],coin=w=>{plane(p.x,p.y,p.s,ry,rx,w);cx.lineWidth=1.6;cx.strokeStyle=teal;cx.beginPath();cx.arc(0,0,29,0,TAU);if(w>-7){cx.fillStyle=paper;cx.fill()}cx.stroke()},
  icon=()=>{const L=5;for(let j=0;j<L;j++){const q=faced?j:L-1-j,top=j===L-1;plane(p.x,p.y,p.s*1.22,ry,rx,1+q*1.6);cx.translate(-12,-12);cx.lineWidth=2;cx.strokeStyle=top?ink:teal;cx.stroke(path)}};
 cx.lineCap=cx.lineJoin='round';if(faced){coin(-8);coin(-4);icon()}else{icon();coin(-4);coin(-8)}cx.setTransform(Q,0,0,Q,0,0)}
function ball(p){const r=9.5*p.s;cx.fillStyle=paper;cx.beginPath();cx.arc(p.x,p.y,r+5,0,TAU);cx.fill();cx.fillStyle=teal;cx.beginPath();cx.arc(p.x,p.y,r,0,TAU);cx.fill();cx.fillStyle=dark?ink:paper;cx.beginPath();cx.arc(p.x-r*.32,p.y-r*.36,r*.24,0,TAU);cx.fill()}
const out={x:0,y:0,l:0,t:0};let cyw,syw,cp,sp,lid=1,lookX=0,lookY=0,blinkAt=3;
function target(p){const X=W/2,Y=H/2,s=S(),ticking=spin-tickT;
 if(p.i<HEAD&&state==='face'&&ticking>.1&&ticking<.74){ // finished a task: the dots make a tick inside a circle
  if(p.mini){const q=ICONS.tick[p.m];out.x=X+q[0]*1.5+q[2]*.5;out.y=Y-14+q[1]*1.5;out.l=1;out.t=q[2]>0?0:1}
  else{const a=p.b,k=(108+p.lane*8)*s;out.x=X+Math.cos(a)*k;out.y=Y-14+Math.sin(a)*k;out.l=p.show?.8:0;out.t=1}return}
 if(p.i<HEAD&&(state==='face'||(p.mini&&state==='agents'))){
  const k=state==='face'?122*s:43*s,px=p.kind===2?p.x3+lookX*.07:p.x3,x1=px*cyw+p.z3*syw,z1=p.z3*cyw-px*syw,py=p.kind===2?.07+(p.y3-.07)*lid+lookY*.05:p.y3,y1=py*cp-z1*sp,z2=z1*cp+py*sp;
  const nx=p.nx*cyw+p.nz*syw,n1=p.nz*cyw-p.nx*syw,ny=p.ny*cp-n1*sp,nz=n1*cp+p.ny*sp,f=1+z2*.09;
  out.x=X+x1*k*f;out.y=Y-(y1+.17)*k*f;
  if(nz<-.02){out.l=0;out.t=0;return}
  const L=Math.max(0,-nx*.42+ny*.42+nz*.62),low=p.y3<-1?Math.max(.12,1+(p.y3+1)*4):1;
  if(p.kind===2){out.l=1;out.t=0}
  else if(p.kind){out.l=Math.min(1,.45+L*.6)*low;out.t=p.kind===3?1:0}
  else if(dark){out.l=Math.min(1,.1+L*L*.95)*low;out.t=L<.5?1:0}
  else{out.l=Math.min(1,Math.max(.16,.95-L*.85))*low;out.t=L>.55?1:0}
  return}
 if(p.mini){const q=icon[p.m],z=q[2]*cyi-q[0]*syi;out.x=X+q[0]*cyi+q[2]*syi;out.y=Y-10+q[1]*cxi-z*sxi;out.l=1;out.t=q[2]>0?0:1;return}
 if(state==='face'){const o=orbit(p.a+spin*.12);out.x=o[0];out.y=o[1];const hid=o[2]<0&&Math.hypot((o[0]-X)/(92*s),(o[1]-Y+14*s)/(128*s))<1;out.l=hid?0:.35+.3*(o[2]+1)/2;out.t=0;return}
 const a=p.b+ang*.6+spin*SPEED[p.lane],k=LANE[p.lane],sn=Math.sin(a),z=sn*k*Rz,f=1+z/520;out.x=X+Math.cos(a)*k*Rr*f;out.y=Y-6+sn*k*Rq*f;out.l=p.show?Math.max(.12,GLOW[p.lane]*(1+z/190)):0;out.t=p.lane===0?1:0}
let cyi=1,syi=0,cxi=1,sxi=0;
function view(){const[a,b]=LOGO(0);cyi=Math.cos(a);syi=Math.sin(a);cxi=Math.cos(b);sxi=Math.sin(b);cyw=Math.cos(yaw);syw=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch)}
// The graphics chip draws every dot in one go. If it is not available, the plain drawing below takes over.
let gpu=null;const V=new Float32Array(P.length*5);let used=0;
try{const c=$('gl'),g=c.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});if(g){
 const sh=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);return o},pr=g.createProgram();
 g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 p;attribute vec3 q;uniform vec3 r;varying vec2 v;varying float d;void main(){gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);d=q.x*r.z;gl_PointSize=d+2.;v=q.yz;}'));
 g.attachShader(pr,sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;varying float d;uniform vec3 a;uniform vec3 b;void main(){float e=length(gl_PointCoord-.5)*(d+2.);float o=clamp(d*.5+.5-e,0.,1.)*v.x;gl_FragColor=vec4(mix(a,b,v.y)*o,o);}'));
 g.linkProgram(pr);if(g.getProgramParameter(pr,g.LINK_STATUS)){g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,V.byteLength,g.DYNAMIC_DRAW);
  const p=g.getAttribLocation(pr,'p'),q=g.getAttribLocation(pr,'q');g.enableVertexAttribArray(p);g.enableVertexAttribArray(q);g.vertexAttribPointer(p,2,g.FLOAT,false,20,0);g.vertexAttribPointer(q,3,g.FLOAT,false,20,8);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  gpu={g,c,u:k=>g.getUniformLocation(pr,k)};c.addEventListener('webglcontextlost',()=>{gpu=null;c.style.display='none'})}}}catch{gpu=null}
const rgb=c=>(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(x=>x/255);
function paintDots(){const{g,c,u}=gpu;if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}g.viewport(0,0,c.width,c.height);g.uniform3f(u('r'),W,H,Q);g.uniform3f(u('a'),...rgb(ink));g.uniform3f(u('b'),...rgb(teal));g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.bufferSubData(g.ARRAY_BUFFER,0,V.subarray(0,used*5));g.drawArrays(g.POINTS,0,used)}
let dots=[];
function stamp(){const q=Math.min(devicePixelRatio||1,2);dots=[ink,teal].map(c=>Array.from({length:9},(_,k)=>{const d=1.5+k*.13,n=Math.ceil(d*q)+2,e=document.createElement('canvas');e.width=e.height=n;const x=e.getContext('2d');x.globalAlpha=(k+1)/9;x.fillStyle=c;x.beginPath();x.arc(n/2,n/2,d*q/2,0,TAU);x.fill();return{e,w:n/q}}))}
const B=Array.from({length:18},()=>[]);
function run(dt,snap){
 spin+=dt;const idle=ptr?0:Math.sin(spin*.45)*.16,m=Math.min(1,dt*6);yaw+=(ty+idle-yaw)*m;pitch+=(tp-pitch)*m;view();lookX+=((ptr?ty*1.1:0)-lookX)*m;lookY+=((ptr?tp*2.5:0)-lookY)*m;
 if(spin>blinkAt+.18)blinkAt=spin+rnd(2.5,5.5);const e=spin-blinkAt;lid=spin-openT<.8?.08:glad>spin?.3:e>0&&e<.18?Math.max(.1,Math.abs(e/.09-1)):1;appear=Math.min(1,appear+dt*2);if(state!=='face'){settle(dt);nodes();const[r,q]=radii();Rr=r;Rq=q*Math.cos(tilt);Rz=r*Math.sin(tilt)}
 for(const b of B)b.length=0;used=0;const opening=spin-openT<1.2;const f=Math.exp(-13*dt),k=95*dt;
 for(let i=0;i<P.length;i++){const p=P[i];if(i<HEAD&&i>=use&&!p.mini)continue;if(state!=='face'&&!p.mini&&!p.show&&p.l<.03)continue;target(p);
  if(opening&&spin-openT<p.wait){p.l=0;if(i>=HEAD){p.x=out.x;p.y=out.y}continue}
  if(snap){p.x=out.x;p.y=out.y;p.l=out.l;p.vx=p.vy=0}else{
   let x=out.x,y=out.y;if(ptr&&state==='face'&&p.kind!==2){const dx=x-ptr.x,dy=y-ptr.y,d=Math.hypot(dx,dy)||1,R=62;if(d<R){const g=(1-d/R)*(p.kind?8:20);x+=(dx/d*.8-dy/d*.6)*g;y+=(dy/d*.8+dx/d*.6)*g}}
   p.vx=(p.vx+(x-p.x)*k)*f;p.vy=(p.vy+(y-p.y)*k)*f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l+=(out.l-p.l)*Math.min(1,dt*9)}
  const l=p.l*appear;if(l<=.03)continue;if(gpu){const o=used++*5;V[o]=p.x;V[o+1]=p.y;V[o+2]=1.35+l*1.3;V[o+3]=l;V[o+4]=out.t}else B[Math.min(8,l*9|0)+(out.t?9:0)].push(p)}}
function draw(){cx.clearRect(0,0,W,H);
 if(state!=='face'){cx.lineWidth=1.5;for(const p of N){const dx=p.x-W/2,dy=p.y-H/2,d=Math.hypot(dx,dy);if(d<96)continue;const a=56/d,b=1-36/d,o=Math.max(.2,.4+p.z/300);cx.globalAlpha=o;cx.strokeStyle=teal;cx.beginPath();cx.moveTo(W/2+dx*a,H/2+dy*a);cx.lineTo(W/2+dx*b,H/2+dy*b);cx.stroke();
   if(!calm.matches){const u=a+(b-a)*((spin*.55+p.i*.37)%1);cx.globalAlpha=1;cx.fillStyle=ink;cx.beginPath();cx.arc(W/2+dx*u,H/2+dy*u,2.8,0,TAU);cx.fill()}}}
 cx.globalAlpha=1;if(gpu)paintDots();else if(dots.length)for(let k=0;k<18;k++){const b=B[k];if(!b.length)continue;const{e,w}=dots[k/9|0][k%9],h=w/2;for(const p of b)cx.drawImage(e,p.x-h,p.y-h,w,w)}
 cx.globalAlpha=appear;if(state==='face'){const e=calm.matches?1:Math.min(1,(spin-openAt)/.3);for(let i=0;i<6;i++){if(spin-openT<.5+i*.07)continue;let[x,y,z]=orbit(i*TAU/6+spin*.12);if(z<0&&Math.hypot((x-W/2)/(92*S()),(y-H/2+14*S())/(128*S()))<1)continue;const o=from[i];if(o&&e<1){x=o[0]+(x-o[0])*e;y=o[1]+(y-o[1])*e}cx.fillStyle=teal;cx.beginPath();cx.arc(x,y,5+z*1.6+(o?(1-e)*8:0),0,TAU);cx.fill()}}
 else for(const p of[...N].sort((a,b)=>a.z-b.z)){cx.globalAlpha=Math.min(1,p.u*3);state==='agents'?logo(p):ball(p)}
 cx.globalAlpha=1}
function frame(t){raf=0;if(document.hidden||!seen)return;const ms=t-last;last=t;const dt=Math.min(.034,ms/1000||.016);
 if(ms<200){frames++;if(ms>24)slow++;if(frames===60){if(slow>20&&use>1800)use=Math.round(use*.7);frames=slow=0}} // fewer dots on a slow phone
 run(dt);draw();raf=requestAnimationFrame(frame)}
function wake(){if(!W)return;if(calm.matches){cancelAnimationFrame(raf);raf=0;yaw=ty;pitch=0;appear=1;run(0,true);draw()}else if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function size(){const w=scene.clientWidth,h=scene.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;const q=Q=Math.min(devicePixelRatio||1,2);cv.width=W*q;cv.height=H*q;cx.setTransform(q,0,0,q,0,0);view();run(0,true);wake()}
// App opening: the robot builds from the neck up, the orbit draws itself, then the eyes open. A tap skips it.
function open(){go('face');appear=1;if(calm.matches){fade(hero);return}
 openT=spin;for(const p of P){const a=rnd(0,TAU),q=rnd(80,240);p.x=W/2+Math.cos(a)*q;p.y=H/2+Math.sin(a)*q;p.vx=p.vy=p.l=0;p.wait=p.i<HEAD?.03+(p.y3+1.2)/2.2*.36:.4+p.a/TAU*.3}
 [...$('days').children].forEach((e,i)=>e.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.5)',offset:.6},{opacity:1,transform:'none'}],{duration:240,delay:450+i*16,fill:'backwards'}));wake()}
function skip(){if(spin-openT>1.2)return;openT=-9;$('days').getAnimations({subtree:true}).forEach(a=>a.finish());run(0,true);draw()}
addEventListener('pointerdown',skip,true);
function colours(){const s=getComputedStyle(document.body);ink=s.color;paper=s.backgroundColor;const e=document.createElement('i');e.style.color='var(--teal)';document.body.append(e);teal=getComputedStyle(e).color;e.remove();const r=document.documentElement.dataset.theme;stamp();dark=r?r==='dark':matchMedia('(prefers-color-scheme: dark)').matches;wake()}

/* ---------- Orbit: dots open into agents, agents open into smaller dots ---------- */
function go(next,name){const old=state,was=N;from=next==='agents'&&old==='face'?Array.from({length:6},(_,i)=>orbit(i*TAU/6+spin*.12)):next==='face'?was.map(p=>[p.x,p.y]):[];openAt=spin;ang=angV=turnV=nod=0;turn=0;drag=null;state=next;agent=name||null;
 hero.classList.toggle('open',next!=='face');hero.classList.toggle('tool',next==='tools');
 if(next==='tools'){icon=iconPoints(name);$('name').textContent=name;$('tools').innerHTML=AGENTS[name][1].map(t=>`<button><i></i><span>${t}</span></button>`).join('')}
 if(next!=='face')nodes();$('agents').classList.toggle('on',next==='agents');$('tools').classList.toggle('on',next==='tools');
 if(next==='agents'&&old==='face'&&!told){told=true;say('Drag the orbit to spin the logos in 3D.')}
 const l=next==='face'?'Open agents':next==='agents'?'Close':'Back to agents';$('open').lastElementChild.textContent=l;$('core').setAttribute('aria-label',l);ptr=null;ty=-.36;tp=0;wake()}
let told=false;
scene.addEventListener('pointerdown',e=>{moved=false;if(state!=='face'&&e.isPrimary)drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp}});
addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;if(!moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8)return;moved=true;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(8,e.timeStamp-drag.t)/1000;
 ang-=dx/120;turn+=dx*.016;nod=Math.max(-1,Math.min(1,nod-dy*.012));tilt=Math.max(-.72,Math.min(.72,tilt-dy*.007));angV=Math.max(-7,Math.min(7,angV*.6-dx/120/dt*.4));turnV=Math.max(-14,Math.min(14,turnV*.6+dx*.016/dt*.4));drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp;wake()});
function drop(){if(drag){drag=null;if(calm.matches){const s=TAU/count();ang=Math.round(ang/s)*s;turn=nod=0;tilt=REST;wake()}}}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
scene.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&state!=='face'){const s=TAU/count();ang=Math.round(ang/s-d)*s;turn+=calm.matches?0:d*.9;wake()}});
const toggle=()=>go(state==='agents'?'face':'agents');$('open').onclick=$('core').onclick=toggle;
$('agents').onclick=e=>{const b=e.target.closest('button');if(b)go('tools',b.dataset.a)};
$('tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;agent==='Study'?App.show('study'):say(`The ${agent} chat will look like the Study chat. This design shows only Study.`)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&state!=='face'&&seen&&!$('sheet').open)toggle()});

function touch(x,y){if(calm.matches)return;const r=cv.getBoundingClientRect();x-=r.left;y-=r.top;if(x<0||y<-20||x>W||y>H)return leave();ptr={x,y};ty=Math.max(-.85,Math.min(.85,(x-W/2)/(W/2)*.85));tp=Math.max(-.3,Math.min(.3,(H*.45-y)/H*.6))}
function leave(){ptr=null;ty=-.36;tp=0}
addEventListener('pointermove',e=>e.pointerType==='mouse'&&touch(e.clientX,e.clientY));document.documentElement.addEventListener('mouseleave',leave);
for(const n of['touchstart','touchmove'])addEventListener(n,e=>touch(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
for(const n of['touchend','touchcancel'])addEventListener(n,leave,{passive:true});

/* ---------- Task ---------- */
let done=false;
function mode(m){$('task').textContent=TASK[m];for(const i of['easy','free'])$(i).setAttribute('aria-pressed',i===m)}
$('easy').onclick=()=>mode('easy');$('free').onclick=()=>mode('free');mode('easy');
function days(){$('days').innerHTML=Array.from({length:30},(_,i)=>`<i class="${i<(done?9:8)?'y':i===8?'t':''}"></i>`).join('');$('count').textContent=`${done?9:8} of 30 days done`}days();
function finish(on=!done){done=on;App.done=8+done;days();$('done').textContent=done?'Undo':'Done';$('done').classList.toggle('un',done);if(!done){tickT=glad=-9;return wake()}
 iconPoints('tick',TICK);go('face');glad=spin+2;if(calm.matches){fade(hero);return}
 tickT=spin;$('days').children[8].animate([{transform:'scale(.3)'},{transform:'scale(2.6)',offset:.5},{transform:'none'}],{duration:420,easing:'ease-out'});
 for(const p of P){const dx=p.x-W/2,dy=p.y-H/2,d=Math.hypot(dx,dy)||1,v=rnd(300,2300);p.vx+=dx/d*v+rnd(-200,200);p.vy+=dy/d*v+rnd(-200,200)}wake()}
$('done').onclick=()=>finish();$('ask').onclick=()=>say('This will open the Assistant chat. This design shows only Study.');
new MutationObserver(colours).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',colours);calm.onchange(wake);
const h=new Date().getHours();$('hi').textContent=`Good ${h<12?'morning':h<17?'afternoon':'evening'}, Dhruv`;
colours();size();go('face');if(!location.hash||location.hash==='#home')open();new ResizeObserver(size).observe(scene);
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)wake()}).observe(scene);document.addEventListener('visibilitychange',wake);
window.Home={go,open,finish,middle(){const r=scene.getBoundingClientRect();return{left:r.left+r.width/2-42,top:r.top+r.height/2-52,width:84}}};
})();
