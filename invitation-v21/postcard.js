(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),box=$('box'),hold=$('hold'),card=$('openingCard'),button=$('bow');let running=false;
window.openingState={style:'postcard-rear-lining',phase:'sealed',complete:false};
const animate=(el,frames,options)=>el.animate(frames,{fill:'forwards',...options});
async function open(){
 if(running||stage.classList.contains('show'))return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){enterInvitation();window.openingState.phase='complete';window.openingState.complete=true;return}
 running=true;button.disabled=true;document.body.classList.add('unwrapping');box.classList.add('opening');$('hint').style.opacity=0;
 const flap=document.querySelector('.env .flap'),rear=document.querySelector('.rear-flap'),shell=[...document.querySelectorAll('.env .back,.env .front,.env .addr')];
 window.openingState.phase='flap';
 // Uncover the paper without a perspective flip. The lining is a fixed upright triangle.
 const lid=animate(flap,[{clipPath:'inset(0 0 0 0)',opacity:1},{clipPath:'inset(0 0 100% 0)',opacity:0}],{duration:420,easing:'cubic-bezier(.35,0,.25,1)'});
 const lining=animate(rear,[{opacity:0,clipPath:'polygon(0 100%,50% 100%,100% 100%)'},{opacity:1,clipPath:'polygon(0 100%,50% 0,100% 100%)'}],{duration:520,easing:'cubic-bezier(.35,0,.25,1)'});
 await Promise.all([lid.finished,lining.finished]);
 flap.style.visibility='hidden';box.classList.add('mouth-open');window.openingState.phase='extract';
 // A small lift establishes the paper before the envelope gently recedes.
 const lift=animate(card,[{transform:'translateY(0)'},{transform:'translateY(-52px)'}],{duration:760,easing:'cubic-bezier(.25,.1,.25,1)'});
 for(const el of shell)animate(el,[{transform:'translateY(0)',opacity:1},{transform:'translateY(16px)',opacity:1,offset:.25},{transform:'translateY(86px)',opacity:0}],{duration:700,delay:110,easing:'cubic-bezier(.35,0,.25,1)'});
 animate(rear,[{opacity:1},{opacity:0}],{duration:280,delay:470,easing:'ease-out'});
 await lift.finished;
 const from=card.getBoundingClientRect(),print=card.querySelector('.postcard-print').getBoundingClientRect();stage.classList.add('revealing');const to=document.querySelector('.film-window').getBoundingClientRect();
 const flight=document.createElement('div');flight.className='postcard-flight';flight.innerHTML=card.innerHTML;Object.assign(flight.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});document.body.appendChild(flight);card.style.visibility='hidden';hold.style.opacity=0;
 // The original card is CSS-scaled on narrow screens; preserve its measured paper margins.
 const paperScale=from.width/302;flight.style.padding=(13*paperScale)+'px';flight.querySelector('.postcard-caption').style.fontSize=(8*paperScale)+'px';flight.querySelector('.postcard-caption').style.marginTop=(9*paperScale)+'px';
 const scale=to.width/print.width,dx=to.left-from.left-(print.left-from.left)*scale,dy=to.top-from.top-(print.top-from.top)*scale;
 window.openingState.phase='print-to-film';window.openingState.printAspect=print.width/print.height;window.openingState.targetAspect=to.width/to.height;
 animate(flight.querySelector('.postcard-caption'),[{opacity:1},{opacity:0}],{duration:420,delay:180});animate(flight.querySelector('.paper-edge'),[{opacity:1},{opacity:0}],{duration:420,delay:180});
 const grow=animate(flight,[{transform:'translate(0,0) scale(1)',boxShadow:'0 10px 22px #0005'},{transform:`translate(${dx}px,${dy}px) scale(${scale})`,boxShadow:'0 0 0 transparent'}],{duration:900,easing:'cubic-bezier(.35,0,.2,1)'});
 animate(flight,[{background:'#e0e7ed'},{background:'transparent'}],{duration:600,delay:220});await grow.finished;
 stage.classList.add('video-underlay');enterInvitation();await animate(flight,[{opacity:1},{opacity:0}],{duration:260,easing:'linear'}).finished;flight.remove();window.openingState.phase='complete';window.openingState.complete=true;running=false;
}
window.openPostcard=open;
})();
