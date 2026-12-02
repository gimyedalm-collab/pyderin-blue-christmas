(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),box=$('box'),hold=$('hold'),card=$('openingCard'),button=$('bow');let running=false;
window.openingState={style:'printed-postcard',phase:'sealed',complete:false};
const animate=(el,frames,options)=>el.animate(frames,{fill:'forwards',...options});
async function open(){
 if(running||stage.classList.contains('show'))return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){enterInvitation();window.openingState.phase='complete';window.openingState.complete=true;return}
 running=true;button.disabled=true;document.body.classList.add('unwrapping');box.classList.add('opening');$('hint').style.opacity=0;
 const flap=document.querySelector('.env .flap'),shell=[...document.querySelectorAll('.env .back,.env .front,.env .addr')];
 window.openingState.phase='flap';
 await animate(flap,[{transform:'rotateX(0deg)'},{transform:'rotateX(165deg)'}],{duration:560,easing:'cubic-bezier(.35,0,.2,1)'}).finished;
 flap.style.zIndex='0';box.classList.add('mouth-open');window.openingState.phase='extract';
 const lift=animate(card,[{transform:'translateY(0)'},{transform:'translateY(-118px)'}],{duration:1050,easing:'cubic-bezier(.3,.05,.2,1)'});
 for(const el of shell)animate(el,[{transform:'translateY(0)'},{transform:'translateY(330px)'}],{duration:850,delay:200,easing:'cubic-bezier(.4,0,.25,1)'});
 animate(flap,[{transform:'rotateX(165deg)',opacity:1},{transform:'translateY(330px) rotateX(165deg)',opacity:0}],{duration:850,delay:200,easing:'cubic-bezier(.4,0,.25,1)'});
 await lift.finished;
 window.openingState.phase='postcard-held';
 // Keep the postcard visible at its original size before transitioning to the film.
 for(const el of shell)animate(el,[{transform:'translateY(330px)',opacity:1},{transform:'translateY(510px)',opacity:0}],{duration:380,delay:200,easing:'ease-in'});
 await animate(card,[{transform:'translateY(-118px)'},{transform:'translateY(-118px)'}],{duration:520}).finished;
 const from=card.getBoundingClientRect(),print=card.querySelector('.postcard-print').getBoundingClientRect();stage.classList.add('revealing');const to=document.querySelector('.film-window').getBoundingClientRect();
 const flight=document.createElement('div');flight.className='postcard-flight';flight.innerHTML=card.innerHTML;Object.assign(flight.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});document.body.appendChild(flight);card.style.visibility='hidden';hold.style.opacity=0;
 // The original card is CSS-scaled on narrow screens; preserve its measured paper margins.
 const paperScale=from.width/302;flight.style.padding=(13*paperScale)+'px';flight.querySelector('.postcard-caption').style.fontSize=(8*paperScale)+'px';flight.querySelector('.postcard-caption').style.marginTop=(9*paperScale)+'px';
 const scale=to.width/print.width,dx=to.left-from.left-(print.left-from.left)*scale,dy=to.top-from.top-(print.top-from.top)*scale;
 window.openingState.phase='print-to-film';window.openingState.printAspect=print.width/print.height;window.openingState.targetAspect=to.width/to.height;
 animate(flight.querySelector('.postcard-caption'),[{opacity:1},{opacity:0}],{duration:240});animate(flight.querySelector('.paper-edge'),[{opacity:1},{opacity:0}],{duration:240});
 const grow=animate(flight,[{transform:'translate(0,0) scale(1)',boxShadow:'0 10px 22px #0005'},{transform:`translate(${dx}px,${dy}px) scale(${scale})`,boxShadow:'0 0 0 transparent'}],{duration:650,easing:'cubic-bezier(.22,.7,.25,1)'});
 animate(flight,[{background:'#e0e7ed'},{background:'transparent'}],{duration:350,delay:180});await grow.finished;
 stage.classList.add('video-underlay');enterInvitation();await animate(flight,[{opacity:1},{opacity:0}],{duration:180,easing:'linear'}).finished;flight.remove();window.openingState.phase='complete';window.openingState.complete=true;running=false;
}
window.openPostcard=open;
})();
