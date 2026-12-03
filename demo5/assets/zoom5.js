/* 데모 5 대체: CSS 스크롤 연동이 없는 브라우저에서 그림 층을 직접 움직임 (style.css 키프레임과 같은 계산) */
(function () {
  if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var L = [].slice.call(document.querySelectorAll('.zl')), seal = document.querySelector('.zseal');
  var K = 5, SEG = [[8, 30], [38, 60], [68, 90]];
  function sm(t) { return t * t * (3 - 2 * t); }
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function layer(i, P) {
    var s = 1, o = 1, a, t;
    if (i > 0) { a = SEG[i - 1]; if (P < a[0]) return [1 / K, 0]; if (P < a[1]) { t = sm((P - a[0]) / (a[1] - a[0])); s = Math.pow(K, t - 1); o = cl((t - .55) / .3); } }
    if (i < 3) { a = SEG[i]; if (P >= a[1]) return [K, 0]; if (P > a[0]) { t = sm((P - a[0]) / (a[1] - a[0])); s = Math.pow(K, t); o = cl((1 - t) / .2); } }
    return [s, o];
  }
  window.onZoom = function (p) {
    var P = p * 100;
    L.forEach(function (el, i) { var r = layer(i, P); el.style.transform = 'scale(' + r[0].toFixed(4) + ')'; el.style.opacity = r[1]; });
    var k = cl((P - 91) / 5);
    seal.style.opacity = k > 0 ? Math.min(1, k / .7) : 0;
    seal.style.transform = 'scale(' + (1.9 - .9 * k) + ') rotate(' + (-24 + 14 * k) + 'deg)';
  };
})();
