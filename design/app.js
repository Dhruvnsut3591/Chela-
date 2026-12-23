// Moving between screens, the Study chat, the Roadmap and the motion panel.
const App=(()=>{
let now='home',sayT,spinT=0;const place={};
const say=t=>{$('say').textContent=t;$('say').classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>$('say').classList.remove('on'),2600)};
const esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const keep={get(k){try{return localStorage.getItem('chela-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('chela-'+k,v)}catch{}}};

/* ---------- Screens ---------- */
const MENU=[['home','Home','<circle cx="12" cy="12" r="8"/><path d="M12 12l3-4"/>'],['roadmap','Roadmap','<path d="M5 19c12 1 14-4 7-7s-4-8 6-7"/><circle cx="19.500" cy="5" r="1.500"/>'],['skills','Skills','<path d="M8 8V4h12v12h-4M4 8h12v12H4z"/>']];
document.querySelectorAll('nav').forEach(n=>{const own=n.closest('.screen').id.replace('-screen','');n.innerHTML=MENU.map(([k,t,d])=>`<button data-to="${k}"${k===own?' aria-current="page"':''}><svg width="24" height="24" viewBox="0 0 24 24">${d}</svg>${t}</button>`).join('');
 n.onclick=e=>{const k=e.target.closest('button')?.dataset.to;if(k==='skills')say('Skills comes in Stage 2.');else if(k)show(k)}});
function show(k){swap(k);try{if(location.hash.slice(1)!==k)location.hash=k}catch{}}
function swap(k){if(k===now||!$(k+'-screen'))return;const old=now,logo=$('logo').getBoundingClientRect(),mid=old==='home'&&Home.middle();place[old]=scrollY;
 $(old+'-screen').classList.remove('on');$(k+'-screen').classList.add('on');now=k;scrollTo(0,place[k]||0);
 $(k+'-screen').animate([{opacity:0},{opacity:1}],{duration:calm.matches?MOTION.fade:MOTION.menu});
 if(k==='roadmap')drawPath(place[k]==null);
 if(k==='study'){if(old==='home'&&!calm.matches)fly($('logo'),mid,$('logo').getBoundingClientRect())}
 if(old==='study'&&k==='home'&&!calm.matches){ // the logo shrinks back into the orbit
  const to=Home.middle(),e=document.createElement('span');e.className='logo3 fly';e.innerHTML=logo3('Study');Object.assign(e.style,{left:to.left+'px',top:to.top+'px',width:'84px',height:'84px'});document.body.append(e);
  e.animate([{transform:`translate(${logo.left-to.left}px,${logo.top-to.top}px) scale(${logo.width/84})`,opacity:1},{opacity:1,offset:.75},{transform:'none',opacity:0}],{duration:MOTION.agent,easing:'cubic-bezier(.3,0,.3,1)'}).onfinish=()=>e.remove()}}
addEventListener('hashchange',()=>swap(location.hash.slice(1)||'home'));
$('back').onclick=()=>show('home');

/* ---------- Study chat ---------- */
$('logo').innerHTML=logo3('Study');
const strip=ok=>`<div class="strip${ok?' ok':''}"><span>PDF</span><i><u></u></i><span>Topics</span><i><u></u></i><span>Revision plan</span></div>`;
const answer=(html,plan)=>`<div class="by"><span>Study agent, no model connected</span><span class="tag">Sample</span></div>${plan?strip(true):''}${html}`;
const add=(c,h)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;$('log').append(e);return e};
const tries=()=>{const e=add('try',Object.keys(EXAMPLES).map(t=>`<button>${t}</button>`).join(''));e.onclick=v=>{const b=v.target.closest('button');if(b)ask(b.textContent)}};
let pending=null;
function settle(){if(!pending)return;clearTimeout(pending.t);pending.e.className='it';pending.e.innerHTML=pending.html;pending=null}
function ask(text){settle();$('log').querySelector('.try')?.remove();add('me',esc(text));const plan=/plan/i.test(text),e=add('it',`${plan?strip():''}<div class="wait"><span class="logo3">${logo3('Study')}</span>Thinking...</div>`);
 if(plan&&!calm.matches)[...e.querySelectorAll('.strip i')].forEach((l,i)=>{const s=l.previousElementSibling;setTimeout(()=>s.classList.add('ok'),i*600+50);l.firstChild.animate([{transform:'translateX(-14px)'},{transform:`translateX(${l.clientWidth}px)`}],{duration:520,delay:i*600+100,easing:'ease-in-out'})});
 pending={e,html:answer(EXAMPLES[text]||(plan?FIRST.answer:REPLY),plan),t:setTimeout(()=>{settle();end()},MOTION.think)};end()}
const end=()=>scrollTo(0,document.documentElement.scrollHeight);
$('say-it').onsubmit=e=>{e.preventDefault();const t=$('msg').value.trim();if(!t)return;$('msg').value='';keep.set('msg','');ask(t)};
document.querySelector('.kit').onclick=e=>{const b=e.target.closest('button');if(b)say(`${b.dataset.kit}: not connected yet. It comes in Stage 2.`)};
add('me',FIRST.ask);add('it',answer(FIRST.answer,true));tries();

/* ---------- Roadmap ---------- */
let chosen=null;const spots=[];
function drawPath(jump){const box=$('path'),w=box.clientWidth,R=Math.min(130,w/2-46),top=46,mid=w/2,n=App.done,today=8,H=top*2+R*10;box.style.height=H+'px';
 const at=(d,k=R)=>{const s=Math.floor(d/6),a=((d-s*6+.5)*30-90)*Math.PI/180;return[mid+(s%2?-1:1)*Math.cos(a)*k,top+R+s*2*R+Math.sin(a)*k,s,a]};
 let dots='';for(let d=0;d<29;d++)for(const f of[.41,.47,.53,.59]){const g=d+f,s=Math.floor((g+.5)/6),v=(g+.5)-s*6,a=(v*30-90)*Math.PI/180,x=mid+(s%2?-1:1)*Math.cos(a)*R,y=top+R+s*2*R+Math.sin(a)*R;dots+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.900" class="${d<n?'t':'f'}"/>`}
 box.innerHTML=`<svg width="${w}" height="${H}">${dots}</svg>`+STAGES.map((t,s)=>{const x=mid+(s%2?22:-22),y=top+R+s*2*R;return`<canvas data-s="${s}" style="left:${x-56}px;top:${y-72}px"></canvas><h3 style="left:${x-60}px;top:${y+40}px">${t}</h3>`}).join('')
  +DAYS.map((t,d)=>{const[x,y]=at(d);spots[d]=y;return`<button class="day ${d===today?'t':d<n?'y':''}" data-d="${d}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="Day ${d+1}, ${t}${d===today?', today':d<n?', done':''}">${d+1}</button>`}).join('')+`<div id="rocket">${ROCKET}</div>`;
 const[x,y,s,a]=at(n,R-50),turn=(s%2?-1:1)*(a*180/Math.PI)+180;Object.assign($('rocket').style,{left:x+'px',top:y+'px',transform:`rotate(${turn}deg)`});
 $('sum').textContent=`Roadmap, ${n} of 30 days done`;pick(chosen??today);planets();if(jump)scrollTo(0,Math.max(0,box.offsetTop+spots[today]-innerHeight*.45))}
function pick(d){chosen=d;document.querySelectorAll('.day').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===d));$('when').textContent=`Day ${d+1}${d===8?', today':d<App.done?', done':''}`;$('what').textContent=DAYS[d]}
$('path').onclick=e=>{const b=e.target.closest('.day');if(b)pick(+b.dataset.d)};
$('new').onclick=()=>{scrollTo({top:0,behavior:calm.matches?'auto':'smooth'});$('goal').focus({preventScroll:true});$('goal').select()};
$('topic').onclick=()=>say('The topic page comes in Stage 2.');
$('plan').onsubmit=e=>{e.preventDefault();say('Making a new plan needs the real AI. It comes in Stage 3.')};
// Only the planet you are on turns, and only while you can see it.
function planets(){const s=getComputedStyle(document.body),ink=s.color,g=getComputedStyle($('path').querySelector('.t')).fill,here=Math.floor(8/6);document.querySelectorAll('#path canvas').forEach(c=>{const k=+c.dataset.s;planet(c,k,k===here?spinT:k,ink,g,k<=here?1:.55)});
 cancelAnimationFrame(planets.r);if(calm.matches)return;const c=document.querySelector(`#path canvas[data-s="${here}"]`);let last=performance.now();
 (function f(t){if(now!=='roadmap'||!c.isConnected)return;planets.r=requestAnimationFrame(f);if(t-last<33)return;spinT+=(t-last)/1000*.35;last=t;const r=c.getBoundingClientRect();if(!document.hidden&&r.bottom>0&&r.top<innerHeight)planet(c,here,spinT,ink,g,1)})(last)}

/* ---------- Motion and look panel ---------- */
const sheet=$('sheet'),wait=ms=>new Promise(r=>setTimeout(r,calm.matches?120:ms));
function marks(){const r=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===r));document.querySelectorAll('[data-motion]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.motion==='calm')===calm.matches))}
$('more').onclick=()=>{marks();sheet.showModal();if(!calm.matches)sheet.animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:MOTION.menu,easing:'ease-out'})};
$('shut').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{document.documentElement.dataset.theme=b.dataset.look;keep.set('look',b.dataset.look);marks()});
document.querySelectorAll('[data-motion]').forEach(b=>b.onclick=()=>{calm.set(b.dataset.motion==='calm');keep.set('motion',b.dataset.motion);marks();if(calm.mq.matches&&b.dataset.motion==='full')say('Your phone is set to less motion, so Calm stays on.')});
document.querySelectorAll('[data-play]').forEach(b=>b.onclick=async()=>{sheet.close();scrollTo(0,0);const k=b.dataset.play;await wait(200);
 if(k==='open')Home.open();if(k==='finish'){Home.finish(false);await wait(250);Home.finish(true)}
 if(k==='agent'){Home.go('agents');await wait(850);Home.go('tools','Study');await wait(850);show('study')}});

/* ---------- Things kept on this device ---------- */
for(const id of['msg','goal']){const v=keep.get(id);if(v)$(id).value=v;$(id).addEventListener('input',()=>keep.set(id,$(id).value))}
if(keep.get('look'))document.documentElement.dataset.theme=keep.get('look');if(keep.get('motion')==='calm')calm.set(true);
addEventListener('resize',()=>{if(now==='roadmap')drawPath()});new MutationObserver(()=>{if(now==='roadmap')planets()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
return{done:8,say,show,start(){swap(location.hash.slice(1)||'home')}}})();
const say=App.say;
