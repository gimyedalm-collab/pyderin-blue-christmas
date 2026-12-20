(() => {
'use strict';
const q=new URLSearchParams(location.search),mode=q.get('entry')==='film'?'film':'postcard';
const arrival=document.getElementById('arrival'),idle=document.getElementById('idle'),control=document.getElementById('playControl');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let opened=false,manual=reduced,inView=true,active=arrival,loopReady=idle.readyState>=3;
window.mockupState={mode,venue:AT,opened:false,activeClip:'arrival',handoffCount:0,submissionCount:0,networkSubmission:Boolean(ENDPOINT)};
const words={ko:['영상 재생','영상 일시정지','초대장 읽기','파마브로스 약사님들을<br>피더린 블루 크리스마스에<br>초대합니다.'],en:['Play film','Pause film','Read invitation','You are invited to<br>Pyderin’s Blue Christmas.'],ja:['動画を再生','動画を一時停止','招待状を読む','ピデリンのブルークリスマスへ<br>ご招待いたします。'],zh:['播放视频','暂停视频','阅读邀请函','诚邀您参加<br>Pyderin 蓝色圣诞。'],tw:['播放影片','暫停影片','閱讀邀請函','誠邀您參加<br>Pyderin 藍色聖誕。']};
function labels(){const t=words[lang];control.textContent=active.paused?t[0]:t[1];document.querySelector('.continue-link').innerHTML=t[2]+' <span aria-hidden="true">↓</span>';document.getElementById('welcomeText').innerHTML=t[3];document.querySelectorAll('[data-tp]').forEach(e=>e.setAttribute('aria-label',e.placeholder));if(document.getElementById('dev'))document.getElementById('dev').textContent={ko:'목업',en:'Preview',ja:'プレビュー',zh:'预览',tw:'預覽'}[lang];}
async function play(){if(!opened||manual||!inView||document.hidden)return;try{await active.play()}catch(_){manual=true}labels()}
control.onclick=()=>{manual=!active.paused;if(manual)active.pause();else{manual=false;active.play().catch(()=>{manual=true})}labels()};
async function handoff(){if(active===idle)return;if(!loopReady){idle.addEventListener('canplay',handoff,{once:true});return}idle.currentTime=0;active=idle;window.mockupState.activeClip='idle';window.mockupState.handoffCount++;if(!manual&&inView&&!document.hidden){try{await idle.play()}catch(_){manual=true}}const show=()=>{idle.classList.add('active');arrival.classList.remove('active');labels()};if(!idle.paused&&idle.requestVideoFrameCallback)idle.requestVideoFrameCallback(show);else show()}
idle.addEventListener('canplay',()=>{loopReady=true});arrival.addEventListener('ended',handoff);
for(const v of [arrival,idle]){v.addEventListener('play',labels);v.addEventListener('pause',labels);v.addEventListener('error',()=>{manual=true;labels()})}
window.addEventListener('invitationlanguage',labels);
window.addEventListener('invitationopen',()=>{opened=true;window.mockupState.opened=true;play()});
new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(!inView)active.pause();else play()},{threshold:.08}).observe(document.querySelector('.film-stage'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)active.pause();else play()});
if(mode==='film')enterInvitation();labels();
})();
