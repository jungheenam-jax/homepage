/* 데모 6: 미리 그려 둔 3D 장면 이미지(가로용 d, 세로용 m)를 스크롤 위치에 맞춰 캔버스에 한 장씩 그림 */
(function () {
  var box = document.querySelector('[data-seq]');
  if (!box) return;
  var N = +box.dataset.frames, cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  var set = innerWidth / innerHeight < 1 ? 'm' : 'd';
  var save = navigator.connection && navigator.connection.saveData;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var imgs = new Array(N), shown = -1, cur = 0;
  var src = function (i) { return 'assets/seq/' + set + '/' + ('00' + i).slice(-3) + '.webp'; };
  function load(i) {
    if (imgs[i]) return;
    var im = new Image(); im.decoding = 'async'; im.src = src(i); imgs[i] = im;
    im.onload = function () { im.ok = true; shown = -1; };
  }
  // 불러오는 순서: 처음, 끝, 그다음 8장 간격, 4장 간격 ... 마지막에 나머지 (어디로 스크롤해도 비슷한 장면이 먼저 생김)
  var order = [0, N - 1];
  [16, 8, 4, 2, 1].forEach(function (s) { for (var i = 0; i < N; i += s) if (order.indexOf(i) < 0) order.push(i); });
  if (reduce || save) order = [N - 1]; // 움직임 줄이기, 데이터 절약: 마지막 장면 한 장만
  var q = [], busy = 0, gen = 0;
  function fill() {
    while (busy < 6 && q.length) {
      var i = q.shift(), g = gen; if (imgs[i]) continue; busy++; load(i);
      var fin = function () { if (g === gen) { busy--; fill(); } };
      imgs[i].addEventListener('load', fin); imgs[i].addEventListener('error', fin);
    }
  }
  function restart() { gen++; imgs = new Array(N); q = order.slice(); busy = 0; shown = -1; fill(); }
  restart();
  function nearest(i) { for (var d = 0; d < N; d++) { if (imgs[i - d] && imgs[i - d].ok) return i - d; if (imgs[i + d] && imgs[i + d].ok) return i + d; } return -1; }
  function size() { var r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; shown = -1; }
  function draw(i) {
    var im = imgs[i], W = cv.width, H = cv.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }
  function tick() {
    var target = (reduce || save ? 1 : (window.zoomP || 0)) * (N - 1);
    cur += (target - cur) * .25; if (Math.abs(target - cur) < .01) cur = target; // 살짝 늦게 따라가 부드럽게
    var i = nearest(Math.round(cur));
    if (i >= 0 && i !== shown) { draw(i); shown = i; box.classList.add('ready'); }
    requestAnimationFrame(tick);
  }
  size(); addEventListener('resize', function () { var s2 = innerWidth / innerHeight < 1 ? 'm' : 'd'; size(); if (s2 !== set) { set = s2; restart(); } });
  tick();
})();
