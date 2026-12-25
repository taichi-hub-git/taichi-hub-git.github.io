(() => {
  if (new URLSearchParams(location.search).has('clean')) document.documentElement.classList.add('clean');

  // 動画は、見えている間だけ流す。「視差効果を減らす」では最初の1枚のまま
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && !still.matches) target.play().catch(() => {});
      else target.pause();
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('video').forEach(v => seen.observe(v));

  // Pond: スクロールした分だけ潜る
  const pond = document.querySelector('.pond');
  const steps = [...document.querySelectorAll('.steps article')].map(el => ({
    el, depth: +el.dataset.depth, layer: el.dataset.layer, bg: el.dataset.bg.split(',').map(Number),
  }));
  const screens = document.querySelectorAll('.stage img');
  const depth = document.getElementById('depth');
  const layer = document.getElementById('layer');
  const smooth = t => t * t * (3 - 2 * t);
  let waiting = false;

  function dive() {
    waiting = false;
    const mid = innerHeight / 2;
    const centers = steps.map(({ el }) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
    let i = centers.findLastIndex(c => c <= mid);
    let t = 0;
    if (i < 0) i = 0;
    else if (i < steps.length - 1) t = smooth((mid - centers[i]) / (centers[i + 1] - centers[i]));
    const a = steps[i], b = steps[Math.min(i + 1, steps.length - 1)];
    const mix = (x, y) => Math.round(x + (y - x) * t);
    const now = t < 0.5 ? i : i + 1;
    pond.style.setProperty('--bg', a.bg.map((v, k) => mix(v, b.bg[k])).join(','));
    depth.textContent = mix(a.depth, b.depth);
    layer.textContent = steps[now].layer;
    screens.forEach((s, k) => s.classList.toggle('on', k === now));
  }
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(dive); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  dive();
})();
