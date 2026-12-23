(()=>{
let on=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const head=document.querySelector('header'),box=head.querySelector('.wrap'),photo=head.querySelector('.photo');
const scenes=[...document.querySelectorAll('main section')];
const c=v=>Math.min(1,Math.max(0,v));
function draw(){
  const h=innerHeight,p=c(scrollY/head.offsetHeight);
  box.style.transform=on?`perspective(900px) translateZ(${-800*p}px) rotateX(${60*p}deg) rotateZ(${-10*p}deg)`:'';
  box.style.opacity=on?1-p*.9:1;
  scenes.forEach((s,i)=>{
    const top=s.offsetTop-scrollY;
    const a=c((top-h*.25)/(h*.7)),b=c((h*.5-top-s.offsetHeight)/(h*.5)),d=i%2?-1:1;
    s.style.transformOrigin=a>b?'50% 0':'50% 100%';
    s.style.transform=on?`perspective(900px) translate3d(${45*d*a}%,0,${-600*(a+b)}px) rotateX(${60*b}deg) rotateY(${-75*d*a}deg) rotateZ(${8*d*a}deg)`:'';
    s.style.opacity=on?1-.9*Math.max(a,b):1;
  });
}
let wait;
const ask=()=>{wait||(wait=requestAnimationFrame(()=>{wait=0;draw()}))};
addEventListener('scroll',ask,{passive:true});
addEventListener('resize',ask);
head.addEventListener('pointermove',e=>{
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
  photo.style.transform=`perspective(700px) rotateY(${x*30}deg) rotateX(${-y*20}deg)`;
});
const cv=document.createElement('canvas');cv.id='warp';
const gate=document.createElement('div');gate.id='gate';gate.innerHTML='<i></i>'.repeat(6);
[...gate.children].forEach((x,i)=>x.style.transitionDelay=i*.04+'s');
const btn=document.createElement('button');btn.id='fx';
document.body.append(cv,gate,btn);
const g=cv.getContext('2d');
const rnd=()=>Math.random()*2-1;
const stars=Array.from({length:130},()=>({x:rnd(),y:rnd(),z:Math.random()+.05}));
let last=scrollY,speed=0,run=0;
function warp(){
  const w=innerWidth,h=innerHeight;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  g.clearRect(0,0,w,h);g.strokeStyle='#f06a9b';
  speed+=(Math.min(Math.abs(scrollY-last)/1500,.04)-speed)*.15;last=scrollY;
  stars.forEach(s=>{
    const z=s.z;s.z-=.002+speed;
    if(s.z<=.05){s.x=rnd();s.y=rnd();s.z=1;return}
    g.lineWidth=Math.max(.5,(1-s.z)*3);g.beginPath();
    g.moveTo(w/2+s.x*w/4/z,h/2+s.y*h/4/z);
    g.lineTo(w/2+s.x*w/4/s.z+1,h/2+s.y*h/4/s.z);g.stroke();
  });
  run=requestAnimationFrame(warp);
}
document.querySelectorAll('a[href^="#"]').forEach(l=>l.addEventListener('click',e=>{
  if(!on)return;
  e.preventDefault();
  const t=document.getElementById(l.getAttribute('href').slice(1));
  gate.className='shut';
  setTimeout(()=>{
    scrollTo({top:t?t.offsetTop-52:0,behavior:'instant'});
    draw();gate.className='open';
  },680);
}));
function set(v){
  on=v;document.documentElement.classList.toggle('fx',v);
  btn.textContent=v?'Tắt hiệu ứng':'Bật hiệu ứng 5D';
  cv.hidden=!v;cancelAnimationFrame(run);if(v)warp();draw();
}
btn.onclick=()=>set(!on);
set(on);
})();