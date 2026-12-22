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
// "Why hire me?" panel
{
  const d = document.querySelector('.why'), open = document.querySelector('.why-open');
  open.addEventListener('click', () => { d.showModal(); d.scrollTop = 0; });
  d.querySelector('.why-close').addEventListener('click', () => d.close());
  d.querySelector('.why-go').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}
// Contact form
{
  const f = document.querySelector('#msg');
  f?.addEventListener('submit', async e => {
    e.preventDefault();
    const b = f.querySelector('button'), out = f.querySelector('.status');
    b.disabled = true; b.textContent = 'Sending'; out.textContent = ''; out.className = 'status';
    try {
      const r = await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(f) });
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(j.message);
      f.reset();
      out.textContent = "Sent. Thank you, I'll reply by email.";
    } catch {
      out.classList.add('bad');
      out.textContent = "That didn't send. Your message is still here, so try again, or message me on LinkedIn.";
    }
    b.disabled = false; b.textContent = 'Send message';
  });
}
