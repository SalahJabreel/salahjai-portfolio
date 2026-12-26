const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
$('#year').textContent = new Date().getFullYear();

/* nav colour follows whatever is underneath it */
const nav = $('.nav'), toned = $$('main [data-tone]');
const wa = $('.wa-float');
let lastY = scrollY, waOn = null;
const tone = () => {
  let t = 'light';
  for (const el of toned) { const r = el.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) t = el.dataset.tone; }
  nav.dataset.tone = t;
  const r = wa.getBoundingClientRect(), y = r.top + r.height / 2;
  const under = toned.findLast(el => { const b = el.getBoundingClientRect(); return b.top <= y && b.bottom > y; });
  if (under && under !== waOn) {
    waOn = under;
    const s = getComputedStyle(under);
    wa.style.color = s.getPropertyValue('--wa') || s.color;
    wa.style.setProperty('--halo', s.backgroundColor);
  }
  if (Math.abs(scrollY - lastY) > 6) { nav.classList.toggle('away', scrollY > lastY && scrollY > 80); lastY = scrollY; }
};
addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();
const menu = $('#menu');
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.hidePopover?.(); });

/* ---------- attention: hand-set links between words ---------- */
(() => {
  const p = $('#sentence'), svg = $('#attn svg'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text = p.textContent.trim().split(/\s+/);
  p.innerHTML = text.map((w, i) => `<span class="w" data-i="${i}">${w}</span>`).join(' ');
  const words = $$('.w', p), at = w => text.findIndex(t => t.startsWith(w));
  const links = {
    'عملك': { 'نظام': .95, 'حضور': .95, 'تدريب': .6 },
    'مهاراتك': { 'تدريب': .95, 'عملي': .6 },
    'نظام': { 'ذكي': .95, 'عملك': .6 },
    'حضور': { 'رقمي': .95, 'أقوى': .8, 'عملك': .6 },
    'أساعدك': { 'تحديد': .95, 'واختيار': .95, 'وتحويله': .95 },
    'الحل': { 'الأنسب': .95, 'نتائج': .8 },
    'نتائج': { 'ملموسة': .95, 'الحل': .6 },
  };
  const find = i => { const k = Object.keys(links).find(k => text[i].startsWith(k)); return k && links[k]; };
  function show(i) {
    words.forEach(w => { w.classList.remove('on', 'hi'); w.style.removeProperty('--a'); });
    svg.replaceChildren();
    if (i == null) return;
    let map = find(i) || (i > 0 ? { [text[i - 1]]: .7, ...(text[i + 1] ? { [text[i + 1]]: .6 } : {}) } : { [text[1]]: .8 });
    const box = svg.getBoundingClientRect(), A = words[i].getBoundingClientRect();
    words[i].classList.add('on');
    for (const [k, a] of Object.entries(map)) {
      const j = at(k); if (j < 0 || j === i) continue;
      const w = words[j], B = w.getBoundingClientRect();
      const hi = a > .72; w.style.setProperty('--a', hi ? .82 : a * .4); w.classList.toggle('hi', hi);
      const x1 = A.left + A.width / 2 - box.left, x2 = B.left + B.width / 2 - box.left, y1 = A.top - box.top, y2 = B.top - box.top;
      const lift = Math.min(90, 24 + Math.abs(x1 - x2) * .12), y = Math.min(y1, y2) - lift;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M${x1} ${y1}V${y}H${x2}V${y2}`);
      path.style.strokeWidth = 1.5 + a * 4; svg.append(path);
      if (!still) { const L = path.getTotalLength(); path.animate({ strokeDasharray: [`0 ${L}`, `${L} 0`] }, { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
    }
  }
  const tour = Object.keys(links).map(at).filter(i => i >= 0);
  let step = 0, held = false, visible = false;
  const pick = e => { const w = e.target.closest('.w'); if (w) { held = true; show(+w.dataset.i); } };
  p.addEventListener('pointerover', pick); p.addEventListener('pointerdown', pick);
  p.addEventListener('pointerleave', () => { held = false; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !held) show(tour[step]); }, { threshold: .4 }).observe(p);
  if (!still) setInterval(() => { if (visible && !held && !document.hidden) show(tour[step = (step + 1) % tour.length]); }, 2600);
  addEventListener('resize', () => show(null));
})();

/* ---------- contact sentence ---------- */
const say = $('#say');
const compose = b => {
  $$('.ask button').forEach(x => x.setAttribute('aria-pressed', x === b));
  say.textContent = b.dataset.say;
  $('#wa').href = 'https://wa.me/201211150340?text=' + encodeURIComponent(b.dataset.say);
  $('#mail').href = `mailto:salah.a.jabreel@gmail.com?subject=${encodeURIComponent(b.textContent)}&body=${encodeURIComponent(b.dataset.say)}`;
};
$$('.ask button').forEach(b => b.addEventListener('click', () => compose(b)));
compose($('.ask button'));

/* ---------- hero: the headline thins out near the pointer (the photo is never touched) ---------- */
if (matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  const parts = $$('.intro h1 span');
  $('.intro').addEventListener('pointermove', e => parts.forEach(p => {
    const r = p.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
    p.style.fontWeight = Math.round(330 + Math.min(1, Math.hypot(dx, dy) / (innerWidth * .28)) * 370);
  }), { passive: true });
  $('.intro').addEventListener('pointerleave', () => parts.forEach(p => (p.style.fontWeight = '')));
}

/* ---------- case study: the picture follows the step you are reading ---------- */
(() => {
  const shots = $$('.stage img');
  const seen = new IntersectionObserver(es => es.forEach(e => {
    const next = e.isIntersecting && shots.find(i => i.dataset.shot === e.target.dataset.shot);
    if (!next || next.classList.contains('on')) return;
    shots.forEach(i => { i.classList.toggle('was', i.classList.contains('on')); i.classList.remove('on'); });
    next.classList.add('on');
  }), { rootMargin: '-48% 0px -48% 0px' });
  $$('.steps li[data-shot]').forEach(li => seen.observe(li));
})();

/* ---------- courses: filter by who you are ---------- */
const rows = $$('.c-list li');
rows.forEach((li, i) => (li.style.viewTransitionName = 'course-' + i));
$$('.c-list a').forEach(a => (a.href = 'https://wa.me/201211150340?text=' + encodeURIComponent(`مرحبًا صلاح، أودّ أن أعرف أكثر عن دورة «${a.dataset.course}».`)));
$$('.who button').forEach(b => b.addEventListener('click', () => {
  const apply = () => {
    $$('.who button').forEach(x => x.setAttribute('aria-pressed', x === b));
    rows.forEach(li => (li.hidden = b.dataset.w !== 'all' && !li.dataset.for.split(' ').includes(b.dataset.w)));
  };
  document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(apply) : apply();
}));

/* ---------- explained topics ---------- */
$$('.topics button').forEach(b => {
  const pick = () => { $$('.topics button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#question').textContent = b.dataset.q; };
  b.addEventListener('click', pick);
});

/* ---------- requests: each service opens WhatsApp with its name; project and consultation links pick their sentence ---------- */
$$('.order').forEach(a => (a.href = 'https://wa.me/201211150340?text=' + encodeURIComponent(`مرحبًا صلاح، أريد خدمة «${a.dataset.service}». هذا ما أحتاجه: `)));
$$('[data-ask]').forEach(a => a.addEventListener('click', () => $(`.ask [data-id="${a.dataset.ask}"]`).click()));
