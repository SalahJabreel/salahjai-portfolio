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

/* ---------- hero wall ----------
   Portrait windows on both sides of the photo. Their places are measured from the photo itself, so on every
   screen they keep a clear gap from the head and the shoulders, never overlap and always show whole content.
   Sides take turns: one side closes in order, then opens its next arrangement in order. */
(() => {
  const wall = $('.wall'), pic = $('.pic'); if (!wall) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seq = (list, f) => list.map(f).join(''), upTo = n => [...Array(Math.max(0, Math.floor(n))).keys()];
  const arrow = '<svg class="ptr" viewBox="0 0 20 24"><path d="M2 2v17l4.500-4 3 7 3.500-1.500-3-7H16z"/></svg>';
  const face = '<svg viewBox="0 0 40 36"><circle cx="20" cy="12" r="8"/><path d="M4 36q2-14 16-14t16 14z"/></svg>';
  const bar = t => `<div class="bar"><i></i><i></i><i></i>${t ? `<span>${t}</span>` : ''}</div>`;
  const LINES = [
    ['&lt;<em>header</em>&gt;', ' &lt;<em>h1</em>&gt;مشروعك&lt;/<em>h1</em>&gt;', ' &lt;<em>a</em> id=<q>"go"</q>&gt;', '  اطلب الآن', ' &lt;/<em>a</em>&gt;', '&lt;/<em>header</em>&gt;', '&lt;<em>main</em>&gt;', ' &lt;<em>section</em>&gt;', '  &lt;<em>img</em>&gt;', '  &lt;<em>p</em>&gt;...&lt;/<em>p</em>&gt;', ' &lt;/<em>section</em>&gt;', '&lt;/<em>main</em>&gt;', '&lt;<em>footer</em>&gt;', ' &lt;<em>nav</em>&gt;', '&lt;/<em>footer</em>&gt;'],
    ['<em>const</em> order = {', '  name,', '  service,', '};', '', '<em>function</em> send() {', '  save(order);', '  notify();', '}', '', 'form.<em>on</em>(', '  <q>"submit"</q>,', '  send', ');', '<em>export</em> { send };']];
  const code = (tabs, set) => (w, h, tiny) => `<div class="bar" dir="ltr">${tiny ? '<i></i><i></i><i></i>' : seq(tabs, (t, i) => `<span class="tab${i ? '' : ' a'}">${t}</span>`)}</div><div class="in">${tiny
    ? (n => seq(upTo(n), i => `<div style="--i:${i};--all:${n}"><u class="c${i % 3}" style="width:${[44, 78, 58, 70, 36, 82, 50][i % 7]}%;margin-left:${[0, 10, 10, 20, 10, 0, 10][i % 7]}%"></u></div>`))(Math.min(10, (h - 28) / 12))
    : (L => seq(L, (l, i) => `<div style="--i:${i};--all:${L.length}"><span>${l || '&nbsp;'}</span></div>`))(LINES[set].slice(0, Math.floor((h - 48) / 21)))}</div>`;
  const TASKS = ['اجتماع العميل', 'خطة العمل', 'تصميم الواجهة', 'كتابة المحتوى', 'بناء النظام', 'الاختبار', 'النشر', 'المتابعة'];
  const TALK = ['هل لديكم موعد غدًا؟', 'نعم، العاشرة صباحًا', 'ممتاز، احجزه لي', 'تم الحجز ✓', 'شكرًا لكم', 'على الرحب والسعة'];
  const shot = (n, phone, more = '') => () => `${phone ? '' : bar('')}<div class="shot"><img src="assets/wall/${n}.webp" alt="">${more}${arrow}<s></s></div>`;
  // name: [class, content, fixed height/width ratio if the content has one, smallest width in px]
  const KIND = {
    meet: ['w-meet', (w, h) => { const rows = Math.max(2, Math.min(4, Math.round((h - 30) / (w * .46)))); return bar(w > 120 ? 'اجتماع' : '') + `<div class="in" style="--rows:${rows}">${seq(upTo(rows * 2), i => `<b style="--i:${i};--all:${rows * 2}">${face}<s><u></u><u></u><u></u></s></b>`)}</div>`; }],
    tasks: ['w-tasks', (w, h, tiny) => (n => bar(w > 120 ? 'المهام' : '') + `<div class="in" style="--n:${n}">${seq(TASKS.slice(0, n), (t, i) => `<p style="--i:${i}"><u></u>${tiny ? `<b style="width:${[62, 48, 70, 54, 64][i % 5]}%"></b>` : `<span>${t}</span>`}</p>`)}${arrow}</div>`)(Math.max(3, Math.min(8, Math.floor((h - 44) / (tiny ? 19 : 33)))))],
    // a client following his project: drawn in code, everything sized from the window's width
    client: ['w-app phone', (w, h, tiny) => `<div class="app${tiny ? ' mini' : ''}"><header><b>متابعة مشروعك</b><i></i></header>
      <section class="lead"><div><p>متجرك الإلكتروني</p><small>المرحلة 3 من 4</small></div><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24"/><circle cx="30" cy="30" r="24" pathLength="100"/><path d="M21 31l6 6 12-13"/></svg></section>
      <ol>${seq(['الفكرة', 'التصميم', 'البناء', 'الإطلاق'], (t, i) => `<li style="--i:${i}"><u></u><span>${t}</span><small>${['تمّت', 'تمّ', 'جارٍ الآن', 'قريبًا'][i]}</small></li>`)}</ol>
      <section class="meet"><b>10</b><div><p>الاجتماع القادم</p><small>الأحد، صباحًا</small></div></section>
      <p class="go">راسلني</p><nav><i></i><i></i><i></i><i></i></nav></div>`, 2.05, 0],
    code1: ['w-code', code(['index.html', 'app.js'], 0)],
    cal: ['w-cal', (w, h) => (rows => bar(w > 120 ? 'التقويم' : '') + `<div class="in" style="--rows:${rows}">${seq(upTo(rows * 5), i => { const k = [1, 4, 7, 11, 12, 18, 21].indexOf(i); return k < 0 ? '<b></b>' : `<b class="e${k === 2 ? ' go' : ''}" style="--i:${k}"></b>`; })}</div>`)(Math.max(5, Math.min(8, Math.round((h - 34) / (w * .2)))))],
    chat: ['w-chat', (w, h, tiny) => (n => bar(w > 150 ? 'مساعد العملاء' : '') + `<div class="in">${seq(TALK.slice(0, n), (t, i) => `<p style="--i:${i}">${tiny ? `<b style="width:${[46, 34, 40, 26, 38, 30][i]}px"></b>` : `<span>${t}</span>`}<s><u></u><u></u><u></u></s></p>`)}</div>`)(Math.max(3, Math.min(6, Math.floor((h - 44) / (tiny ? 22 : 40)))))],
    ics: ['w-proj', shot('ics', 0), 0, 0, 1.414],
    bars: ['w-bars', w => bar(w > 120 ? 'المبيعات' : '') + `<div class="in">${seq(w > 150 ? [32, 45, 40, 58, 70, 92] : [36, 50, 66, 92], (h, i) => `<b style="--h:${h}%;--i:${i}"></b>`)}</div>`],
    term: ['w-term', (w, h, tiny) => (L => bar('') + `<div class="in">${seq(L, (l, i) => `<div style="--i:${i};--all:${L.length}">${l === 0 ? '<s><u></u></s>' : tiny ? `<u class="c${i % 3}" style="width:${[70, 50, 62, 40, 74][i % 5]}%"></u>` : `<span>${l}</span>`}</div>`)}</div>`)(['$ npm install', 0, '<em>✓</em> ready', '$ npm test', '<em>✓</em> 24 passed', '$ npm run build', 0, '<em>✓</em> built', '$ git push', '<em>✓</em> deployed'].slice(0, Math.max(5, Math.floor((h - 40) / (tiny ? 13 : 23)))))],
    rxh: ['w-proj phone', shot('rxh', 1), 2.16, 0],
    board: ['w-board', (w, h) => (n => bar(w > 120 ? 'خطة المشروع' : '') + `<div class="in">${seq([[0, 1, 0], [1, 0], [0]], (c, x) => `<div>${seq(c, (o, y) => `<b class="${o ? 'o' : ''}${x === 0 && y === 1 ? ' go' : ''}"></b>`)}</div>`)}</div>`)()],
    time: ['w-time', w => bar(w > 120 ? 'تركيز' : '') + `<div class="in"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="42"/><text x="50" y="57" data-clock>25:00</text></svg><div>${seq([0, 1, 2, 3], i => `<b style="--i:${i}"></b>`)}</div></div>`],
    code2: ['w-code', code(['app.js', 'api.js'], 1)],
    lara: ['w-proj', shot('laratask', 0, '<div class="rest-of"><b></b><b></b><b></b><b></b><b></b></div>')],
    book: ['w-proj phone', shot('safha-book', 1), 2.16, 0],
    line: ['w-line', w => bar(w > 120 ? 'الزيارات' : '') + '<div class="in"><p>↗</p><div><svg viewBox="0 0 120 50" preserveAspectRatio="none"><path pathLength="1" vector-effect="non-scaling-stroke" d="M2 44 22 34 42 38 62 22 82 26 118 5"/><path vector-effect="non-scaling-stroke" d="M0 49H120M0 33H120M0 17H120"/></svg><s></s></div><ul><li></li><li></li><li></li></ul></div>']
  };
  let queue = Object.keys(KIND), open = [[], []], turn = [0, 0], timers = [], held = null, seen = true, spot = 0;
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  /* free room beside the photo, in px from the outer edge: the full-height strip next to the shoulder, and the wider one above it */
  const room = () => {
    const W = wall.clientWidth, H = wall.clientHeight, box = wall.getBoundingClientRect(), p = pic.getBoundingClientRect(), slim = W < 700;
    const top = slim ? 66 : 84, edge = slim ? 8 : 24, gap = slim ? 11 : 34, half = p.width / 2;
    return { top, edge, slim, g: slim ? 10 : 20, outer: W / 2 - half - gap - edge, inner: W / 2 - half * .42 - gap - edge, full: H - top - (slim ? 8 : 22), upper: Math.min(H - 8, p.top - box.top + p.height * .57) - (slim ? 8 : 26) - top };
  };
  /* an upright rectangle that fits w × h: height is 1.28 to 1.7 times the width */
  const upright = (w, h, r = 1.7) => { let hh = Math.min(h, w * r); return hh < w * 1.28 ? [hh / 1.28, hh] : [w, hh]; };
  const arrange = (r, n) => {
    const list = [], add = (x, y, [w, h]) => w >= 58 && h >= 80 && list.push({ x: r.edge + x, y: r.top + y, w, h });
    if (r.outer < 120) { // phones: one tall window, or two smaller ones when there is height for them
      const w = r.inner, h = r.upper;
      if (n % 3 === 2 && (h - r.g) / 2 >= w * 1.2) { const a = upright(w * .86, (h - r.g) / 2), b = upright(w, h - r.g - a[1], 1.5); add(0, a[1] + r.g, b); add(0, 0, a); }
      else { const s = upright(n % 3 ? w : w * .92, h, n % 3 ? 1.55 : 1.95); add(0, n % 3 ? (h - s[1]) : (h - s[1]) * .25, s); }
      return list;
    }
    const kind = n % 3, stack = r.full > 430;
    if (kind === 0) { // one large, one small and high
      const a = upright(Math.min(r.outer, r.inner * .56), r.full, 1.62), b = upright(r.inner - a[0] - r.g, r.upper * .86, 1.5);
      add(0, (r.full - a[1]) * .5, a); add(a[0] + r.g + (r.inner - a[0] - r.g - b[0]) / 2, 0, b);
    } else if (kind === 1) { // small outside and high, larger inside and lower
      const b = upright(r.inner * .55, r.upper, 1.5), a = upright(Math.min(r.outer, r.inner - b[0] - r.g), r.full * .8, 1.7);
      add(0, 0, a); add(a[0] + r.g + (r.inner - a[0] - r.g - b[0]) / 2, r.upper - b[1], b);
    } else { // two stacked outside, one inside
      const w = Math.min(r.outer, r.inner * .5), a = upright(w, stack ? (r.full - r.g) * .56 : r.full, 1.5), b = upright(w * .86, r.full - r.g - a[1], 1.5), used = a[0];
      const c = upright(r.inner - used - r.g, r.upper, 1.65);
      add(0, r.full - a[1], a); if (stack) add((a[0] - b[0]) / 2, 0, b); add(used + r.g + (r.inner - used - r.g - c[0]) / 2, (r.upper - c[1]) / 2, c);
    }
    return list;
  };
  const pick = () => { const busy = open.flat().map(o => o.kind), k = queue.find(k => !busy.includes(k)); queue = queue.filter(x => x !== k).concat(k); return k; };
  const live = el => $$('.win', wall).forEach(x => x.classList.toggle('live', x === el));
  /* a window lives about 5 s, so its story is told once inside that time: steps come quicker, the end holds until it leaves */
  const pace = el => {
    const all = el.getAnimations({ subtree: true }).filter(a => a.animationName && a.timeline === document.timeline), T = a => a.effect.getTiming();
    const f = Math.max(1.7, ...all.map(a => T(a).delay / 2500));
    all.forEach(a => {
      const { delay, duration: d, iterations } = T(a), n = a.animationName, loop = iterations === Infinity;
      if (n === 'talk' || n === 'voice') a.effect.updateTiming({ delay: delay / 1.8, duration: d / 1.8 });
      else if (n === 'down') a.effect.updateTiming({ delay: delay / f, duration: d / f, iterations: 1 });
      else a.effect.updateTiming({ delay: delay / f, duration: loop && d >= 4500 ? 6200 : d / (loop ? 1.4 : 1.8) });
    });
  };
  const show = (side, s) => {
    const kind = pick(), [cls, html, ratio, , img] = KIND[kind]; let { x, y, w, h } = s;
    if (ratio) { const hh = Math.min(h, w * ratio), ww = hh / ratio; x += (w - ww) / 2; y += (h - hh) / 2; w = ww; h = hh; }
    if (img) { const hh = Math.min(h, w * img + 25), ww = (hh - 25) / img; x += (w - ww) / 2; y += (h - hh) / 2; w = ww; h = hh; }
    const el = document.createElement('div'), tiny = w < 150;
    el.className = `win ${cls}${tiny ? ' tiny' : ''}`;
    el.style.cssText = `${side ? 'left' : 'right'}:${x}px;top:${y}px;width:${w}px;height:${h}px;--w0:${w}px`;
    el.innerHTML = html(w, h, tiny); wall.append(el); el.offsetWidth; el.classList.add('on');
    if (!calm && !held) live(el);
    open[side].push({ el, kind });
    pace(el);
  };
  const change = side => {
    const old = open[side]; open[side] = [];
    old.forEach((o, i) => later(() => { o.el.classList.remove('live'); o.el.classList.add('off'); later(() => o.el.remove(), 260); }, i * 80));
    const list = arrange(room(), turn[side] + side); turn[side]++;
    const wait = old.length ? old.length * 80 + 180 : 0;
    list.forEach((s, i) => calm ? show(side, s) : later(() => show(side, s), wait + i * 150));
  };
  const start = () => { timers.forEach(clearTimeout); timers = []; wall.replaceChildren(); open = [[], []]; turn = [0, 0]; held = null; change(0); calm ? change(1) : later(() => change(1), 500); };
  start();
  let size = [innerWidth, innerHeight], wait;
  addEventListener('resize', () => { if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 90) return; clearTimeout(wait); wait = setTimeout(() => { size = [innerWidth, innerHeight]; start(); }, 250); });

  /* the pointer wakes a window: it turns live, tells its story from the start and stays while it is watched */
  wall.addEventListener('pointerover', e => { const el = e.target.closest('.win.on:not(.off)'); if (!el || el === held) return; held = el; el.classList.add('held'); if (!calm) { live(el); const b = el.lastElementChild; b.replaceWith(b.cloneNode(true)); pace(el); } });
  wall.addEventListener('pointerout', e => { const el = e.target.closest('.win'); if (el && !el.contains(e.relatedTarget)) { el.classList.remove('held'); if (held === el) held = null; } });
  if (calm) return;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; $('.intro-pic').classList.toggle('rest', !seen); }).observe($('.intro-pic'));
  /* the two sides take turns: one changes every 2.7 s, so a window stays about 5 s; between changes the light moves on */
  let beat = 0, side = 0;
  setInterval(() => {
    if (!seen || document.hidden || held) return;
    if (++beat % 2 === 0) { if (beat > 2) { change(side); side = 1 - side; } return; }
    const all = open.flat(); if (all.length) live(all[spot++ % all.length].el);
  }, 1350);
  let left = 1500; setInterval(() => { left = left > 1 ? left - 1 : 1500; $$('[data-clock]').forEach(x => (x.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`)); }, 1000);
})();
