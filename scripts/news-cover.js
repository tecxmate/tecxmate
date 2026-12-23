// Makes TECXMATE News covers (light, dark) at 2400x1350 JPEG.
// usage: node scripts/news-cover.js covers.json
// covers.json: [{"file":"ai-x","pill":"Use case · Sales","title":"Line one<br>line two","accent":"#2563eb"},
//               {"file":"ai-x-zh","pill":"實例 · 業務","title":"中文<br>標題","accent":"#2563eb"}]
// Writes public/news/<file>-light.jpg and -dark.jpg. Chinese titles: keep 3 short lines.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = path.join(__dirname, '..', 'public', 'news');
const themes = {
  light: { bg: 'radial-gradient(circle at 78% 22%, ACC22 0%, #f7f6fb 55%, #eeecf5 100%)', fg: '#16132b', sub: '#5b5873', pill: 'ACC18', pillfg: 'ACC' },
  dark: { bg: 'radial-gradient(circle at 78% 22%, ACC55 0%, #14122a 55%, #0b0a18 100%)', fg: '#f5f4ff', sub: '#a9a6c4', pill: 'ACC33', pillfg: '#e9e6ff' },
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
  for (const c of list) for (const [mode, t] of Object.entries(themes)) {
    const a = s => s.replace(/ACC/g, c.accent);
    const zh = /[\u4e00-\u9fff]/.test(c.title);
    await p.setContent(`<body style="margin:0;width:1600px;height:900px;background:${a(t.bg)};font-family:Inter,'Noto Sans CJK TC','Noto Sans TC','PingFang TC',sans-serif;position:relative;overflow:hidden">
 <div style="position:absolute;left:140px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center">
  <div style="align-self:flex-start;background:${a(t.pill)};color:${a(t.pillfg)};font-size:34px;font-weight:600;letter-spacing:.5px;padding:14px 30px;border-radius:999px;margin-bottom:56px">${c.pill}</div>
  <div style="color:${t.fg};font-size:112px;font-weight:700;letter-spacing:${zh ? '0' : '-3.5px'};line-height:${zh ? 1.18 : 1.04}">${c.title}</div>
  <div style="width:120px;height:10px;border-radius:5px;background:${c.accent};margin-top:64px"></div>
 </div>
 <div style="position:absolute;right:120px;bottom:90px;color:${t.sub};font-size:30px;font-weight:600;letter-spacing:4px">TECXMATE</div></body>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `${c.file}-${mode}.jpg`), type: 'jpeg', quality: 88 });
  }
  await b.close();
})();
