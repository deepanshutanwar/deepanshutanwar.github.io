// A simplified simulation of findCrow. The noise is made up; the method is the real one:
// Bluetooth picks the room with the strongest signal, UWB trilaterates from three distances.
{
  const svg = document.querySelector('#plan'), $ = s => svg.querySelector(s);
  const out = document.querySelector('#readout'), M = 100; // 100 units = 1 metre
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rooms = {
    'living room': { x: 20, y: 20, w: 440, h: 460, node: [120, 110] },
    'bedroom': { x: 460, y: 20, w: 320, h: 230, node: [710, 80] },
    'washbasin': { x: 460, y: 250, w: 320, h: 230, node: [710, 420] }
  };
  const anchors = [[400, 45], [55, 445], [745, 445]];
  const key = { x: 250, y: 300 };
  let mode = 'ble', auto = !calm, t = 0, hist = [[], [], []], est = null, trail = [], guess = 'living room', last = 0, lastBle = -9999;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / M;
  const roomOf = p => p.x < 460 ? 'living room' : p.y < 250 ? 'bedroom' : 'washbasin';
  const median = a => [...a].sort((x, y) => x - y)[a.length >> 1];

  function ble() {
    let best = -999;
    const here = roomOf(key);
    for (const name in rooms) {
      let sum = 0;
      for (let i = 0; i < 4; i++) sum += -48 - 24 * Math.log10(dist([key.x, key.y], rooms[name].node) + 0.4) - (name === here ? 0 : 7) + gauss() * 7;
      const rssi = Math.round(sum / 4);
      $(`[data-rssi="${name}"]`).textContent = rssi + ' dBm';
      if (rssi > best) { best = rssi; guess = name; }
    }
    for (const r of svg.querySelectorAll('[data-room]')) r.classList.toggle('on', r.dataset.room === guess);
    out.textContent = `Bluetooth says: ${guess}. ` + (guess === here ? 'Right room, but no idea where in it.' : `Wrong. The keys are in the ${here}.`);
  }
  function uwb() {
    const d = anchors.map((a, i) => {
      hist[i].push(dist([key.x, key.y], a) + gauss() * 0.09);
      if (hist[i].length > 5) hist[i].shift();
      return median(hist[i]);
    });
    const [[x1, y1], [x2, y2], [x3, y3]] = anchors.map(a => a.map(v => v / M));
    const a = 2 * (x2 - x1), b = 2 * (y2 - y1), c = 2 * (x3 - x1), e = 2 * (y3 - y1);
    const p = d[0] ** 2 - d[1] ** 2 - x1 ** 2 + x2 ** 2 - y1 ** 2 + y2 ** 2;
    const q = d[0] ** 2 - d[2] ** 2 - x1 ** 2 + x3 ** 2 - y1 ** 2 + y3 ** 2;
    const det = a * e - b * c, x = (p * e - b * q) / det * M, y = (a * q - p * c) / det * M;
    est = est ? { x: est.x + (x - est.x) * 0.35, y: est.y + (y - est.y) * 0.35 } : { x, y };
    trail.push(est); if (trail.length > 70) trail.shift();
    d.forEach((r, i) => $(`#ring${i}`).setAttribute('r', r * M));
    $('#est').setAttribute('cx', est.x); $('#est').setAttribute('cy', est.y);
    $('#trail').setAttribute('points', trail.map(s => s.x.toFixed(1) + ',' + s.y.toFixed(1)).join(' '));
    out.textContent = `UWB says: x ${(est.x / M).toFixed(1)} m, y ${(est.y / M).toFixed(1)} m. That is ${Math.round(Math.hypot(est.x - key.x, est.y - key.y))} cm off.`;
  }
  const place = () => $('#key').setAttribute('transform', `translate(${key.x} ${key.y})`);
  function setMode(m) {
    mode = m; svg.dataset.mode = m; est = null; trail = []; hist = [[], [], []]; lastBle = -9999;
    for (const b of document.querySelectorAll('[data-set]')) b.setAttribute('aria-pressed', b.dataset.set === m);
    m === 'ble' ? ble() : uwb();
  }
  let visible = true;
  new IntersectionObserver(l => visible = l[0].isIntersecting).observe(svg);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || now - last < 60) return;
    last = now;
    if (auto) { t += 0.009; key.x = 400 + 300 * Math.sin(t); key.y = 250 + 165 * Math.sin(2 * t + 0.5); place(); }
    if (calm && !moved) return;
    if (mode === 'uwb') uwb(); else if (now - lastBle > 900) { lastBle = now; ble(); }
    moved = false;
  }
  let moved = true, drag = false;
  const move = (x, y) => { auto = false; moved = true; key.x = Math.max(40, Math.min(760, x)); key.y = Math.max(40, Math.min(460, y)); place(); };
  const at = e => { const r = svg.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 800, (e.clientY - r.top) / r.height * 500); };
  const k = $('#key');
  k.addEventListener('pointerdown', e => { drag = true; k.setPointerCapture(e.pointerId); at(e); e.preventDefault(); });
  k.addEventListener('pointermove', e => drag && at(e));
  for (const n of ['pointerup', 'pointercancel']) k.addEventListener(n, () => drag = false);
  svg.addEventListener('click', at);
  k.addEventListener('keydown', e => {
    const s = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (s) { e.preventDefault(); move(key.x + s[0], key.y + s[1]); }
  });
  for (const b of document.querySelectorAll('[data-set]')) b.addEventListener('click', () => { moved = true; setMode(b.dataset.set); });
  place(); setMode('ble'); requestAnimationFrame(frame);
}
