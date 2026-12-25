// Manuels : le sommaire suit la lecture. Sur petit écran il se replie après un choix.
(() => {
  const plis = document.querySelector('.sommaire details'), liens = [...document.querySelectorAll('.sommaire a')];
  if (!plis) return;
  const large = matchMedia('(min-width:960px)'), cibles = liens.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const ouvrir = () => { plis.open = large.matches; };
  let trame = 0;
  const suivre = () => {
    trame = 0;
    const seuil = 90, bas = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let i = -1;
    cibles.forEach((c, k) => { if (c && c.getBoundingClientRect().top <= seuil) i = k; });
    if (bas && scrollY > 0) i = cibles.length - 1;
    liens.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const partie = i < 0 ? null : liens[i].closest('.sommaire > details > ol > li');
    document.querySelectorAll('.sommaire > details > ol > li').forEach((l) => l.classList.toggle('ouverte', l === partie));
    if (i >= 0 && large.matches) liens[i].scrollIntoView({ block: 'nearest' });
  };
  ouvrir();
  large.addEventListener('change', ouvrir);
  plis.addEventListener('click', (e) => { if (e.target.closest('a') && !large.matches) plis.open = false; });
  addEventListener('scroll', () => { trame = trame || requestAnimationFrame(suivre); }, { passive: true });
  suivre();
})();
