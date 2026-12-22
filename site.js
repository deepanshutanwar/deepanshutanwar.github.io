// Short looping clips: play only while visible, always pausable, still for reduced motion.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver(list => {
    for (const e of list) {
      const v = e.target;
      if (e.isIntersecting && !v.dataset.stopped) v.play().catch(() => {});
      else v.pause();
    }
  }, { threshold: 0.35 });
  for (const v of document.querySelectorAll('video.loop')) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pause';
    const label = () => { b.textContent = v.dataset.stopped ? 'Play' : 'Pause'; b.setAttribute('aria-label', b.textContent + ' clip: ' + v.getAttribute('aria-label')); };
    if (calm) v.dataset.stopped = '1';
    label();
    b.addEventListener('click', () => {
      if (v.dataset.stopped) { delete v.dataset.stopped; v.play().catch(() => {}); } else { v.dataset.stopped = '1'; v.pause(); }
      label();
    });
    v.parentElement.append(b);
    seen.observe(v);
  }
}
