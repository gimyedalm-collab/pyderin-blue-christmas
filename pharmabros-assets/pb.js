// 봉인: 로고 속 알약 두 알이 홈을 따라 갈라진 뒤 봉투가 열림. 로고 자체는 변형하지 않음.
(() => {
  const openEnvelope = window.openPostcard, seal = document.querySelector('.seal');
  let busy = false;
  window.openPostcard = async () => {
    if (busy) return; busy = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return openEnvelope();
    document.getElementById('hint').style.opacity = 0;
    seal.querySelectorAll('.glow').forEach(g => g.remove());
    const ease = 'cubic-bezier(.2,.7,.3,1)';
    const runs = [...seal.querySelectorAll('.half')].map((h, i) => {
      const s = i % 2 ? 1 : -1, turn = i < 2 ? 1 : -1;
      return h.animate([
        {transform:'translate(0,0) rotate(0)', opacity:1},
        {transform:`translate(0,${s*5}px) rotate(${s*3}deg)`, opacity:1, offset:.22},
        {transform:`translate(0,${s*6}px) rotate(${s*4}deg)`, opacity:1, offset:.42},
        {transform:`translate(${turn*s*26}px,${s*62}px) rotate(${s*turn*64}deg)`, opacity:0}
      ], {duration:980, delay:i < 2 ? 0 : 130, easing:ease, fill:'forwards'}).finished;
    });
    seal.querySelector('.mark').animate([{opacity:1},{opacity:0}], {duration:360, delay:620, fill:'forwards'});
    await Promise.all(runs);
    seal.style.display = 'none';
    openEnvelope();
  };
})();
