// 데모 6 이미지 시퀀스 촬영: 데모 7의 3D 장면을 ?cap 으로 열고 진행도별로 캔버스를 저장
// 사용: 저장소 폴더에서 python3 -m http.server 8765 를 켠 뒤
//   node demo6/src/render-frames.js d 1280 720 96 0.55   (PC용)
//   node demo6/src/render-frames.js m 540 960 96 0.55    (휴대폰용)
const { chromium } = require('playwright');
const fs = require('fs');
const [set, w, h, N, q] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5], +process.argv[6]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.goto('http://localhost:8765/demo7/index.html?cap');
  await pg.waitForFunction(() => window.__cap && document.documentElement.dataset.sceneReady, null, { timeout: 90000 });
  await pg.evaluate(() => { const s = document.querySelector('[data-zoom]'); window.scrollTo(0, s.offsetTop + 10); });
  await pg.waitForTimeout(800);
  const dir = require('path').join(__dirname, '../assets/seq/', set) + '/'; fs.mkdirSync(dir, { recursive: true });
  let total = 0;
  for (let i = 0; i < N; i++) {
    await pg.evaluate(p => { window.zoomP = p; }, i / (N - 1));
    await pg.waitForTimeout(450);
    const data = await pg.evaluate(q => document.querySelector('[data-scene] canvas').toDataURL('image/webp', q), q);
    const buf = Buffer.from(data.split(',')[1], 'base64'); total += buf.length;
    fs.writeFileSync(dir + String(i).padStart(3, '0') + '.webp', buf);
  }
  console.log(set, 'frames', N, 'total KB', total / 1024 | 0);
  await b.close();
})();
