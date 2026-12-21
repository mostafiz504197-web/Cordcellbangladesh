// Renders each scene of the Short as a 1080x1920 PNG (Bangla text shaped by the browser).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(dir, 'assets', f)).toString('base64');
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(dir, '../../assets/img/logo-512.png')).toString('base64');
const FULL = img('scan-full.png'), ANGLE = img('scan-angle.png');

const pink = '#ff6fa8', blue = '#5ab8ff';
const diagram = `
<svg viewBox="0 0 900 900" width="900" height="900">
  <defs><marker id="a" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><circle cx="5" cy="5" r="4" fill="#fff"/></marker></defs>
  <!-- girl -->
  <text x="450" y="70" fill="${pink}" font-size="58" font-weight="700" text-anchor="middle">মেয়ের লক্ষণ</text>
  <line x1="120" y1="330" x2="780" y2="330" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
  <text x="780" y="390" fill="#ccc" font-size="38" text-anchor="end">মেরুদণ্ড</text>
  <line x1="200" y1="250" x2="520" y2="230" stroke="${pink}" stroke-width="34" stroke-linecap="round"/>
  <text x="600" y="215" fill="${pink}" font-size="56" font-weight="700">০°–৩০°</text>
  <text x="450" y="160" fill="#fff" font-size="40" text-anchor="middle">হরাইজন্টাল নাব: মেরুদণ্ডের সমান্তরাল</text>
  <!-- boy -->
  <text x="450" y="520" fill="${blue}" font-size="58" font-weight="700" text-anchor="middle">ছেলের লক্ষণ</text>
  <line x1="120" y1="830" x2="780" y2="830" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
  <text x="780" y="890" fill="#ccc" font-size="38" text-anchor="end">মেরুদণ্ড</text>
  <line x1="220" y1="760" x2="400" y2="635" stroke="${blue}" stroke-width="34" stroke-linecap="round"/>
  <line x1="220" y1="760" x2="480" y2="760" stroke="#fff" stroke-dasharray="14 12" stroke-width="5"/>
  <path d="M 380 760 A 160 160 0 0 0 347 663" fill="none" stroke="${blue}" stroke-width="6"/>
  <text x="470" y="700" fill="${blue}" font-size="56" font-weight="700">৩০°+</text>
  <text x="450" y="585" fill="#fff" font-size="40" text-anchor="middle">রাইজিং নাব: উপরের দিকে উঁচু</text>
</svg>`;

// Each scene: top headline, middle visual, bottom caption (what the narration says).
const scenes = [
  { top: `<span style="color:${pink}">মেয়ে</span> না <span style="color:${blue}">ছেলে</span>?`,
    sub: '১৩ সপ্তাহের আল্ট্রাসাউন্ডেই!', visual: `<img src="${ANGLE}" style="width:1000px">`,
    cap: 'এই ছোট্ট দাগটা দেখে নাকি ১৩ সপ্তাহেই বোঝা যায় ছেলে না মেয়ে! চলুন দেখি কীভাবে।' },
  { top: '১২–১৩ সপ্তাহের স্ক্যান', visual: `<img src="${FULL}" style="width:1060px">`,
    cap: 'এখানে মাথা (Head), এখানে মেরুদণ্ড (Spine), আর নিচের এই ছোট্ট অংশটার নাম <b style="color:#ffd166">নাব (Nub)</b>।' },
  { top: 'নাব কী?', visual: `<div style="position:relative"><img src="${FULL}" style="width:1060px;display:block">
      <div style="position:absolute;left:40px;top:170px;width:220px;height:110px;border:8px solid #ffd166;border-radius:50%"></div></div>`,
    cap: 'নাবের ডাক্তারি নাম <b style="color:#ffd166">জেনিটাল টিউবারকল</b>। এখান থেকেই পরে ছেলে বা মেয়ের অঙ্গ তৈরি হয়।' },
  { top: 'কোণটাই আসল', visual: `<img src="${ANGLE}" style="width:1000px">`,
    cap: 'একটা লাইন মেরুদণ্ডের নিচের দিক বরাবর, আরেকটা নাব বরাবর। এই স্ক্যানে কোণ প্রায় <b style="color:' + pink + '">০°</b>, মানে নাব শুয়ে আছে।' },
  { top: 'নিয়মটা সহজ', visual: diagram,
    cap: '৩০° এর কম, সোজা শুয়ে আছে: <b style="color:' + pink + '">মেয়ে</b>। ৩০° এর বেশি, উপরে উঁচু: <b style="color:' + blue + '">ছেলে</b>।' },
  { top: '⚠️ তবে মনে রাখুন', visual: `<div style="font-size:46px;line-height:1.7;text-align:left;width:940px;color:#fff">
      ✗ এটা নিশ্চিত উত্তর না<br>✗ ১২ সপ্তাহের আগে ভুল বেশি হয়<br>✗ পাশ থেকে স্ক্যান না হলে কোণ মাপা যায় না<br>
      <span style="color:#7be0a5">✓ নিশ্চিত হতে ১৮–২০ সপ্তাহের অ্যানাটমি স্ক্যান</span></div>`,
    cap: 'শুধু কৌতূহলের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়।' },
  { top: 'আপনার স্ক্যানে নাব কোন দিকে?', sub: 'কমেন্টে লিখুন 👇', visual: `<img src="${ANGLE}" style="width:900px;opacity:.85">`,
    cap: 'ছেলে হোক বা মেয়ে, সুস্থ বাচ্চাটাই আসল ❤️' },
  { top: '', end: true, visual: `<div style="text-align:center"><img src="${LOGO}" style="width:300px"><div style="font-size:84px;font-weight:700;margin-top:30px">Cordcell Bangladesh</div>
      <div style="font-size:52px;color:#7fd8e0;margin-top:30px">আরও সহজ বাংলা ভিডিওর জন্য ফলো করুন</div>
      <div style="font-size:48px;margin-top:60px;color:#ddd">🌐 it.cordcellbd.com</div></div>`,
    cap: 'ভিডিওটা কাজে লাগলে শেয়ার করুন 🙏' },
];

const page = (s) => `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;background:radial-gradient(circle at 50% 45%,#1f1530,#000 70%);
  font-family:'Noto Sans Bengali','Noto Color Emoji',sans-serif;color:#fff;display:flex;flex-direction:column;align-items:center}
  .top{margin-top:260px;font-size:92px;font-weight:700;text-align:center;padding:0 40px;line-height:1.3}
  .sub{font-size:58px;color:#ffd166;margin-top:14px;font-weight:700}
  .vis{flex:1;display:flex;align-items:center;justify-content:center;width:100%}
  .cap{margin-bottom:330px;background:rgba(40,28,60,.92);border:2px solid #6b4b8a;border-radius:36px;padding:34px 44px;
  font-size:54px;line-height:1.5;text-align:center;width:960px}
</style></head><body>${s.end ? '' : `<div style="position:absolute;top:120px;left:60px;display:flex;align-items:center;gap:16px;opacity:.85;font-size:36px;font-weight:700"><img src="${LOGO}" style="width:64px">Cordcell Bangladesh</div>`}<div class="top">${s.top}${s.sub ? `<div class="sub">${s.sub}</div>` : ''}</div>
<div class="vis">${s.visual}</div><div class="cap">${s.cap}</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < scenes.length; i++) {
    await p.setContent(page(scenes[i]), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(dir, 'frames', `s${i + 1}.png`) });
  }
  await b.close();
  console.log(scenes.length + ' scenes rendered');
})();
