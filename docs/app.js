// Animasi halaman Symdig OS. Tanpa skrip ini semua isi tetap terbaca.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seen = (els, fn, opt) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); fn(e.target); } }), opt); els.forEach(e => o.observe(e)); };

// Logo SDT dari piksel: berjatuhan lalu menyusun diri, dan menyingkir dari kursor
{
  const rows = '0007fffff87ff9e03fffffff 003ffffff0fff9fc1ffffffe 00fffffff1fffdff0ffffffc 01ffffffe3fffdff87fffffc 03ffffffc3fffdffc3fffff8 07ffffff87fffdffe1fffff0 0fffffff8ffffdfff1fffff0 0fffffff1ffffdfff8ffffe0 1ffc000000000000003fe000 1ff8000000000000003fc000 1ff0000000000000003fc000 3fe000001ffff9c3fe3fc000 3fe000001ffff9f3fe3fc000 3fe000001fff9df1fe3fc000 3fe000001fff8df9fe3fc000 3fe000001ffff9f9ff3fc000 1ff000001ffff9f9ff3fc000 1ff000001ffff9f9ff3fc000 1ffc00001fe00001ff3fc000 0ffffffc0fe00001ff3fc000 0fffffff87fff9f9ff3fc000 07ffffffc3fff9f9ff3fc000 03fffffff1fff9f9ff3fc000 01fffffff8fff9f9ff3fc000 00fffffff8fff9f9ff3fc000 003ffffffc7ff9f9ff3fc000 000ffffffc3ff9f9ff3fc000 0000000ffe0001f9ff3fc000 00000003fe0001f9ff3fc000 00000001fe3ff9f9ff3fc000 00000001ff3ffdf9ff3fc000 00000001ff3f9df9ff3fc000 00000001ff3f9df1fe3fc000 00000001ff3ffdf3fe3fc000 00000001ff3ffde3fe3fc000 00000003fe3ff807fe7fc000 00000003fe3c000ffc7fc000 0000000ffe3c003ffc7fc000 03fffffffc7ffffff8ff8000 07fffffffc7ffffff1ff8000 0ffffffff8ffffffe1ff0000 1ffffffff0ffffffc3ff0000 1fffffffe1ffffff87fe0000 3fffffffc3ffffff0ffc0000 7fffffff07fffffc1ff00000 fffffff80fffffe03f800000'.split(' '), cols = 96, cv = $('#logo'), cx = cv.getContext('2d');
  const cells = [];
  rows.forEach((r, y) => [...r].map(h => parseInt(h, 16).toString(2).padStart(4, '0')).join('').split('').forEach((b, x) => {
    if (b === '1') cells.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0, wait: x * 7 + Math.random() * 500, from: 30 + Math.random() * 50, tw: Math.random() * 6.3 });
  }));
  const shade = rows.map((_, y) => { const t = y / rows.length, m = (a, b) => Math.round(a + (b - a) * t); return `rgb(${m(124, 30)},${m(255, 165)},${m(168, 84)})`; });
  let s = 1, px = -99, py = -99, start = 0, raf = 0, visible = true;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth; cv.width = w * d; cv.height = w * (rows.length + 4) / cols * d; s = cv.width / cols; wake(); };
  const draw = now => {
    raf = 0; if (!start) start = now;
    const t = now - start; let busy = false;
    cx.clearRect(0, 0, cv.width, cv.height);
    let last = '';
    for (const c of cells) {
      const p = calm ? 1 : clamp((t - c.wait) / 1100);
      if (p < 1) busy = true;
      if (p === 0) continue;
      const e = 1 - (1 - p) ** 4;
      const ox = c.x - px, oy = c.y - py, d = ox * ox + oy * oy;
      if (d < 90 && !calm) { const f = (1 - d / 90) * .5, l = Math.sqrt(d) || 1; c.vx += ox / l * f; c.vy += oy / l * f; }
      c.vx = (c.vx - c.dx * .06) * .86; c.vy = (c.vy - c.dy * .06) * .86; c.dx += c.vx; c.dy += c.vy;
      if (Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.dx) + Math.abs(c.dy) > .02) busy = true;
      if (shade[c.y] !== last) cx.fillStyle = last = shade[c.y];
      cx.globalAlpha = p;
      cx.fillRect((c.x + c.dx) * s, (c.y + 2 + c.dy - c.from * (1 - e)) * s, s * .84, s * .84);
    }
    cx.globalAlpha = 1;
    if (busy && visible) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); px = (e.clientX - b.left) / b.width * cols; py = (e.clientY - b.top) / b.height * (rows.length + 4) - 2; wake(); });
  cv.addEventListener('pointerleave', () => { px = py = -99; wake(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(cv);
  new ResizeObserver(size).observe(cv);
}

// Muncul saat digulir
seen($$('[data-r]'), e => e.classList.add('in'), { rootMargin: '0px 0px -12% 0px' });

// Angka menghitung naik
if (!calm) seen($$('[data-n]'), e => {
  const end = +e.dataset.n, text = e.textContent, comma = text.includes(','), t0 = performance.now();
  const f = now => { const p = clamp((now - t0) / 1200), v = (end * (1 - (1 - p) ** 3)).toFixed(1); e.textContent = p < 1 ? (comma ? v.replace('.', ',') : v) : text; if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
});

// Gerak yang mengikuti guliran: layar hero menegak, garis langkah memanjang, tur berganti gambar
{
  const screen = $('#screen'), list = $('#langkah'), items = [...list.children], steps = [...$('#steps').children], shots = $$('#stage > img'), dots = $$('.dots i'), nav = $('#nav');
  let tick = 0, now = -1;
  const run = () => {
    tick = 0; const vh = innerHeight;
    nav.classList.toggle('stuck', scrollY > 20);
    if (!calm) { const top = screen.parentElement.getBoundingClientRect().top; screen.style.setProperty('--t', clamp((top - vh * .12) / (vh * .7)).toFixed(3)); }
    const b = list.getBoundingClientRect(); list.style.setProperty('--p', clamp((vh * .65 - b.top) / b.height).toFixed(3));
    items.forEach(i => i.classList.toggle('done', i.getBoundingClientRect().top < vh * .65));
    let k = 0; const mark = innerWidth > 900 ? .5 : .56;
    steps.forEach((a, i) => { if (a.getBoundingClientRect().top < vh * mark) k = i; });
    if (k !== now) { now = k; [steps, shots, dots].forEach(g => g.forEach((e, i) => e.classList.toggle('on', i === k))); }
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(run); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); run();
  // Gambar tur dimuat lebih awal supaya pergantiannya mulus
  seen([$('#tur')], () => shots.forEach(i => i.loading = 'eager'), { rootMargin: '600px' });
}

// Pembanding terang dan gelap: menyapu sekali, lalu milik pengunjung
{
  const box = $('#compare'), input = $('#geser'); let own = false;
  const set = v => box.style.setProperty('--p', v + '%');
  input.addEventListener('input', () => { own = true; set(input.value); });
  input.addEventListener('pointerdown', () => { own = true; });
  if (!calm) seen([box], () => { const t0 = performance.now(); const f = n => { if (own) return; const p = clamp((n - t0) / 2600), v = 50 + Math.sin(p * Math.PI * 2) * 38 * (1 - p * .3); set(v); input.value = v; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .5 });
}

// Tab aplikasi
{
  const tabs = $$('#tabs button'), panels = $$('.panel');
  const pick = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; }); if (focus) tabs[i].focus(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } });
  });
  pick(0);
}

// Terminal: mengetik perintah, lalu menampilkan hasilnya
{
  const btns = $$('#cmds button'), res = $$('#out .res'), text = $('#ketik'), out = $('#out'); let timer = 0;
  const show = k => res.forEach((r, i) => r.classList.toggle('on', i === k));
  const type = k => {
    clearTimeout(timer); const cmd = btns[k].textContent;
    btns.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    if (calm) { text.textContent = cmd; show(k); return; }
    show(-1); let n = 0;
    const next = () => { text.textContent = cmd.slice(0, n); if (n++ < cmd.length) timer = setTimeout(next, 45); else timer = setTimeout(show, 260, k); };
    next();
  };
  btns.forEach((b, i) => b.addEventListener('click', () => type(i)));
  if (!calm) seen([out], () => type(0), { threshold: .4 });
}

// Deretan wallpaper: digandakan supaya berputar tanpa putus
{
  const belt = $('#belt'), btn = $('#jeda');
  if (calm) btn.hidden = true;
  else {
    const copy = belt.firstElementChild.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); belt.append(copy); belt.classList.add('go');
    const o = new IntersectionObserver(([e]) => belt.classList.toggle('off', !e.isIntersecting)); o.observe(belt);
    btn.addEventListener('click', () => { const p = document.documentElement.classList.toggle('pause'); btn.setAttribute('aria-pressed', p); btn.textContent = p ? 'Lanjutkan gerakan' : 'Jeda gerakan'; });
  }
}

// Salin checksum
$('#salin').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText($('#sha').textContent); e.target.textContent = 'Tersalin'; }
  catch { getSelection().selectAllChildren($('#sha')); e.target.textContent = 'Tekan Ctrl+C'; }
  setTimeout(() => { e.target.textContent = 'Salin'; }, 2000);
});
}
