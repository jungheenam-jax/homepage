/* 스크롤 줌 구간: 진행도(0–1)를 계산해 window.zoomP, --p, data-step 으로 넘김.
   CSS 스크롤 연동을 못 쓰는 브라우저에서는 이 값으로 같은 화면을 만듦. */
(function () {
  var sec = document.querySelector('[data-zoom]');
  if (!sec) return;
  var sda = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!sda) document.documentElement.classList.add('no-sda');
  var queued = false, last = -1;
  function update() {
    queued = false;
    var r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
    var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    if (p === last) return;
    last = p; window.zoomP = p;
    if (!sda) sec.style.setProperty('--p', p.toFixed(4));
    var step = p < .24 ? 1 : p < .54 ? 2 : p < .84 ? 3 : 4;
    if (sec.dataset.step != step) sec.dataset.step = step;
    if (window.onZoom) window.onZoom(p);
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
