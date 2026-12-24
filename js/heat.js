/* Decorative heatmap band above the paper. Slow drift; still when off screen or when motion is reduced. */
(() => {
  const cv = document.getElementById('heat'); if (!cv) return;
  const ctx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stops = [[11, 13, 43], [42, 53, 255], [116, 48, 240], [224, 36, 127], [255, 91, 46], [255, 197, 46]];
  const spots = [[.12, .7, .16, .9], [.33, .25, .13, .75], [.55, .8, .2, 1.05], [.78, .3, .15, .95], [.95, .75, .12, .7]];
  let W, H, on = false, last = 0;
  const size = () => { const t = innerWidth < 700 ? 18 : 28; W = Math.ceil(cv.clientWidth / t); H = Math.ceil(cv.clientHeight / t); cv.width = W; cv.height = H; };
  function draw(t) {
    const px = ctx.createImageData(W, H), r = W / H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = 0;
      spots.forEach(([a, b, s, p], i) => {
        const cx = a + Math.sin(t / 5200 + i * 2) * .05, cy = b + Math.cos(t / 4100 + i) * .22;
        v += p * Math.exp(-(((x + .5) / W - cx) ** 2 + (((y + .5) / H - cy) / r * 1.6) ** 2) / (s * s * .22));
      });
      v = Math.min(.999, v) * 5; const i = v | 0, f = v - i, k = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) px.data[k + c] = stops[i][c] + (stops[i + 1][c] - stops[i][c]) * f;
      px.data[k + 3] = 255;
    }
    ctx.putImageData(px, 0, 0);
  }
  const loop = t => { if (!on) return; if (t - last > 60) { last = t; draw(t); } requestAnimationFrame(loop); };
  size(); draw(0);
  addEventListener('resize', () => { size(); draw(last); });
  if (!still) new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(cv);
})();
