(() => {
'use strict';
// One viewport layer: flakes continue falling while the invitation scrolls underneath.
if(document.getElementById('invitationSnow'))return;
const canvas=document.createElement('canvas');canvas.id='invitationSnow';canvas.setAttribute('aria-hidden','true');document.body.appendChild(canvas);
const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!ctx)return;
let w=0,h=0,flakes=[],raf=0,last=0,elapsed=0,filmRect=null,readingRects=[],dirty=true,scrollYNow=scrollY;
const state=window.snowState={frames:0,paused:false,count:0,top:0,bottom:0};
const random=(min,max)=>min+Math.random()*(max-min);
function make(y){const depth=Math.random();return {x:random(0,w),y:y??random(-8,h),r:.48+depth*1.15,speed:12+depth*20,drift:random(-3,5),phase:random(0,Math.PI*2),alpha:.22+depth*.37}}
function resize(){const oldW=w||innerWidth,oldH=h||innerHeight;w=innerWidth;h=innerHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);flakes.forEach(f=>{f.x=f.x/oldW*w;f.y=f.y/oldH*h});const count=Math.round(Math.min(90,Math.max(32,w*h/7500)));while(flakes.length<count)flakes.push(make());flakes.length=count;state.count=count;dirty=true;draw(0)}
function measure(){const docRect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top+scrollY,bottom:r.bottom+scrollY}};const film=document.querySelector('.film-window');filmRect=film&&docRect(film);readingRects=[...document.querySelectorAll('.c2,.c3,.c4')].map(docRect);dirty=false}
function inside(x,y,r){return r&&x>r.left&&x<r.right&&y+scrollYNow>r.top&&y+scrollYNow<r.bottom}
function draw(dt){if(dirty)measure();ctx.clearRect(0,0,w,h);state.top=0;state.bottom=0;const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');for(const f of flakes){f.y+=f.speed*dt;f.x+=(f.drift+Math.sin(elapsed*.25+f.phase)*3)*dt;if(f.y>h+5){f.y=-5;f.x=random(0,w)}if(f.x<-5)f.x=w+5;if(f.x>w+5)f.x=-5;let alpha=f.alpha;if(inside(f.x,f.y,filmRect))alpha*=.28;if(readingRects.some(r=>inside(f.x,f.y,r)))alpha*=typing?.16:.48;ctx.fillStyle=`rgba(222,234,250,${alpha})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();if(f.r>1.3){ctx.fillStyle=`rgba(222,234,250,${alpha*.12})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r*1.8,0,Math.PI*2);ctx.fill()}if(f.y<100)state.top++;if(f.y>h-150)state.bottom++}state.firstY=flakes[0]?.y;state.frames++}
function tick(now){if(document.hidden||motion.matches){raf=0;state.paused=true;return}if(!last)last=now;const delta=now-last;if(delta>=32){const dt=Math.min(delta/1000,.06);elapsed+=dt;last=now;draw(dt)}raf=requestAnimationFrame(tick)}
function sync(){cancelAnimationFrame(raf);raf=0;last=0;state.paused=document.hidden||motion.matches;canvas.hidden=motion.matches;if(!state.paused)raf=requestAnimationFrame(tick)}
addEventListener('resize',resize,{passive:true});addEventListener('scroll',()=>{scrollYNow=scrollY},{passive:true});addEventListener('invitationopen',()=>{dirty=true});document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
new ResizeObserver(()=>{dirty=true}).observe(document.getElementById('stage'));resize();sync();
})();
