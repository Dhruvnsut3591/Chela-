// Original art: agent logos, the 3D logo, planets and the rocket.
const $=i=>document.getElementById(i),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);

// Each agent: the logo path, then the small dots that open inside it.
const AGENTS={
Research:['M3 12l12-6 3 6-12 6zM15 6l3-1.500 3.500 6.500L18 12M10 16l-3 6M11 15.500l4 6.500',['Find sources','Compare','Short summary']],
Study:['M12 6C9 4 6 3.500 2.500 4v14c3.500-.5 6.500 0 9.500 2 3-2 6-2.500 9.500-2V4C18 3.500 15 4 12 6zM12 6v14',['Syllabus units','PDF upload','PYQ analysis','Revision plan']],
Coding:['M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',['Explain code','Fix an error','Practice']],
Planning:['M12 9a3 3 0 1 0 .01 0M12 3a9 9 0 1 0 6.500 2.800M18.500 3a1.800 1.800 0 1 0 .01 0',['Roadmap','Today','Missed days']],
Content:['M3 5h18v14H3zM10 9l5 3-5 3zM3 9h3M3 15h3M18 9h3M18 15h3',['Topic research','Scripts','Captions','Style study','Animation prompts']],
Assistant:['M4 4h16v12h-9l-5 4v-4H4zM8 8.500h8M8 12h5',['Ask anything','Pick an agent','My skills']]};
const NAMES=Object.keys(AGENTS),TICK='M3.500 13l6 6L21 5.500';

// A logo with real thickness: the same drawing stacked five times.
const logo3=k=>`<b>${[0,1,2,3,4].map(i=>`<svg viewBox="0 0 24 24" style="transform:translateZ(${i*1.5}px)"><path d="${AGENTS[k][0]}"/></svg>`).join('')}</b>`;

const ROCKET='<svg viewBox="0 0 24 42" stroke="none"><g fill="var(--teal)"><path d="M7 17L2 25v5l5-3zM17 17l5 8v5l-5-3z"/><circle cx="12" cy="31" r="2.400"/><circle cx="12" cy="36" r="1.700"/><circle cx="12" cy="40" r="1.100"/></g><path d="M12 1c5 5 6 13 5 26H7C6 14 7 6 12 1z" fill="var(--ink)"/><circle cx="12" cy="13" r="2.500" fill="var(--bg)"/></svg>';

// Planets made of neat rows of dots, like the robot.
function planet(c,kind,turn,ink,teal,bright){const night=+ink.match(/\d+/)[0]>128;const q=Math.min(devicePixelRatio||1,2),n=112;if(c.width!==n*q)c.width=c.height=n*q;const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,n,n);
 const R=[34,37,32,35,40][kind],m=n/2,tilt=-.3,dot=(a,b,r,l,t)=>{x.globalAlpha=Math.max(0,Math.min(1,l))*bright;x.fillStyle=t?teal:ink;x.beginPath();x.arc(m+a,m+b,r,0,TAU);x.fill()};
 const ring=front=>{for(let i=0;i<84;i++){const a=i/84*TAU,s=Math.sin(a);if(s>0!==front)continue;for(const k of[1.38,1.52]){const X=Math.cos(a)*R*k,Y=s*R*k*.28;if(!front&&Math.hypot(X,Y)<R)continue;dot(X*Math.cos(tilt)-Y*Math.sin(tilt),X*Math.sin(tilt)+Y*Math.cos(tilt),.95,.75,1)}}};
 if(kind===1||kind===4)ring(false);
 for(let r=0;r<17;r++){const lat=(r+.5)/17*Math.PI-Math.PI/2,k=Math.max(4,Math.round(40*Math.cos(lat)));for(let i=0;i<k;i++){const lon=i/k*TAU+turn,z=Math.cos(lat)*Math.cos(lon);if(z<.02)continue;const X=Math.cos(lat)*Math.sin(lon),Y=-Math.sin(lat),fixed=i/k*TAU;
  if(kind===2&&[[.35,2.2,.3],[-.35,2.9,.22],[.05,4.4,.34],[-.6,5.5,.24],[.6,.6,.24],[-.2,1.1,.2]].some(([a,b,s])=>Math.abs(Math.hypot(lat-a,(fixed-b)*Math.cos(lat))-s)<.09))continue;
  const L=Math.max(0,-X*.45-Y*.45+z*.6),band=kind===0?r%5===2:kind===3?r%4<2:kind===4?r===8:false;
  dot(X*R*Math.cos(tilt)-Y*R*Math.sin(tilt),X*R*Math.sin(tilt)+Y*R*Math.cos(tilt),.8+(night?L:1-L)*.5,night?.3+L*.8:.25+(1-L)*.7,band||(night?L<.28:L>.62))}}
 if(kind===1||kind===4)ring(true);
 if(kind===3){dot(44,-30,4,1,1)}x.globalAlpha=1}
