// All motion timings, in milliseconds. Change them here only.
const MOTION={press:120,menu:150,agent:300,open:1200,finish:1200,think:1500,fade:150};

// Calm mode: on when the phone asks for less motion, or when you choose Calm.
const calm={mq:matchMedia('(prefers-reduced-motion: reduce)'),chosen:false,list:[],
 get matches(){return this.mq.matches||this.chosen},
 onchange(f){this.list.push(f)},
 set(on){this.chosen=on;this.tell()},
 tell(){document.documentElement.classList.toggle('calm',this.matches);this.list.forEach(f=>f())}};
document.documentElement.classList.toggle('calm',calm.matches);calm.mq.addEventListener('change',()=>calm.tell());

const fade=e=>e.animate([{opacity:0},{opacity:1}],{duration:MOTION.fade});
// Move an element from one place on the screen to its own place (or the other way round).
function fly(e,from,to){const k=from.width/to.width,x=from.left-to.left,y=from.top-to.top;
 return e.animate([{transform:`translate(${x}px,${y}px) scale(${k})`},{transform:'none'}],{duration:MOTION.agent,easing:'cubic-bezier(.25,1.12,.45,1)'})}
