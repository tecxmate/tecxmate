/**
 * The app at work, drawn in the browser (Niko, 2026-12-27: the films did not "look full resolution… better render it in
 * code?"). Text is sharp at any size and the demo can go at any speed. One demo is END seconds: the app listens (0.6 to 3.4), writes (3.4 to 4.75), the text is sent (5.9), and a
 * reply or a check mark follows. Everything is a function of the moment, so nothing can come apart.
 */
export type SkySceneKey = "mail" | "meet" | "offline" | "dev"
type Two = [string, string]
type Say = (a: Two) => string

export const SCREEN_W = 1440, SCREEN_H = 900
/** The email's window and the pill on the screen, and the room around the window when it stands by itself, all sides alike. */
export const MAIL = { x: 150, y: 166, w: 1140, h: 680, pill: 58, room: 160 }
/** The demo's length and the moment for a still picture, in seconds. */
export const END = 9, STILL_AT = 4.8

/** The five colours a person can give Sky in the app (tecxmate/voicetecx SkyView.swift, SkyColor): the pill, the face. */
export const SKIES = {
  purple: ["#cfc1ff", "#3b2a73"], blue: ["#b7d8fa", "#1f3f6b"], mint: ["#b9e3d8", "#1c4f4a"], peach: ["#ffcdb0", "#6e3320"], pink: ["#f5c6dc", "#66294f"],
} as const
export type SkyColour = keyof typeof SKIES
let mine: SkyColour = "blue"
/** Sky's colour as the person picked it. In the coding scene the other agents get two others, so all three differ. */
export const pickSky = (c: SkyColour) => { mine = c }
const others = () => (["peach", "mint", "blue"] as const).filter((c) => c !== mine)

const COLOUR: Record<SkySceneKey, Two> = { mail: ["#b9e3d8", "#1c4f4a"], meet: ["#cfc1ff", "#3b2a73"], offline: ["#ffcdb0", "#6e3320"], dev: ["#b7d8fa", "#1f3f6b"] }

const CSS = `
:host{display:block;position:absolute;left:0;top:0;width:1440px;height:900px;overflow:var(--clip,hidden);transform-origin:0 0;font-family:inherit;color:#1d1d1f;text-align:left;line-height:normal;letter-spacing:normal;-webkit-font-smoothing:antialiased;}
.bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 12% 8%,#d9ccff,transparent 70%),radial-gradient(900px 700px at 92% 18%,#bcd6ff,transparent 70%),radial-gradient(1000px 760px at 78% 104%,#ffd2b8,transparent 70%),radial-gradient(900px 700px at 8% 100%,#f3c6e8,transparent 70%),#e9e2ff;opacity:var(--bg,1);transition:opacity .5s}
*{box-sizing:border-box;margin:0;padding:0}
.menubar{position:relative;opacity:var(--bg,1);transition:opacity .5s;height:34px;background:rgba(255,255,255,.42);display:flex;align-items:center;padding:0 20px;font-size:16px;gap:24px}
.menubar b{font-weight:700}.menubar .r{margin-left:auto;display:flex;gap:18px;align-items:center}
.win{position:absolute;background:#fff;border-radius:20px;box-shadow:0 0 0 1px rgba(0,0,0,.07),0 40px 90px rgba(50,30,110,.28);overflow:hidden}
.bar{height:56px;display:flex;align-items:center;padding:0 22px;gap:10px;border-bottom:1px solid #ececf0;font-size:20px;font-weight:600}
.dot{width:15px;height:15px;border-radius:50%}.bar .ttl{margin-left:16px}
.pill{position:absolute;left:var(--cx,50%);top:var(--pt,58px);height:84px;border-radius:42px;background:var(--sky-pill,var(--b));color:var(--sky-face,var(--i));display:flex;align-items:center;gap:20px;padding:0 34px 0 26px;box-shadow:0 18px 44px rgba(60,40,130,.32),inset 0 0 0 1px rgba(59,42,115,.1);transform-origin:50% 0;white-space:nowrap}
.pill svg{height:37px;width:auto}.wave{display:flex;gap:6px;align-items:center;height:62px}.wave i{display:block;width:6px;border-radius:3px;background:currentColor}
.lab{font-size:27px;font-weight:650;font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:11px;min-width:104px}.rec{width:14px;height:14px;border-radius:50%;background:#ff3b30}
.caret{display:inline-block;width:3px;height:1.15em;background:#7c3aed;margin-left:3px;vertical-align:-.2em;border-radius:2px}
.new{color:#6d28d9}
.av{border-radius:50%;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}
/* chat */
.msgs{position:absolute;left:0;right:0;top:56px;bottom:104px;overflow:hidden;background:#f7f7fa}.msgs>div{padding:26px 30px;display:flex;flex-direction:column;gap:14px}
.in,.out{font-size:28px;line-height:1.4;padding:13px 22px;border-radius:26px;max-width:600px}.in{background:#e7e7ec;align-self:flex-start}.out{background:#8c52ff;color:#fff;align-self:flex-end}
.type{position:absolute;left:0;right:0;bottom:0;height:104px;border-top:1px solid #ececf0;padding:18px 24px;display:flex;align-items:center;background:#fff}
.type>div{flex:1;min-height:62px;border:2px solid #dedee4;border-radius:31px;padding:10px 24px;font-size:27px;line-height:1.4;display:flex;align-items:center}
/* mail */
.fld{display:flex;gap:16px;padding:17px 36px;border-bottom:1px solid #f0f0f3;font-size:27px}.fld b{color:#86868b;font-weight:500;min-width:96px}
.chip{background:#efe8ff;color:#5b21b6;border-radius:16px;padding:0 14px}.mb{padding:28px 36px;font-size:32px;line-height:1.6}
.send{margin-left:auto;background:#8c52ff;color:#fff;font-size:19px;font-weight:600;padding:8px 24px;border-radius:20px}
.toast{position:absolute;left:var(--cx,50%);top:var(--cy,50%);width:300px;margin-left:-150px;margin-top:-110px;height:230px;border-radius:34px;background:rgba(255,255,255,.92);box-shadow:0 30px 80px rgba(50,30,110,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-size:30px;font-weight:650}
/* social */
.url{margin-left:18px;flex:1;height:36px;border-radius:18px;background:#f2f2f5;font-size:17px;color:#86868b;display:flex;align-items:center;justify-content:center;font-weight:500}
.post{padding:20px 60px}.ph{display:flex;gap:14px;align-items:center;font-size:22px;font-weight:650}.ph span{display:block;font-size:17px;color:#86868b;font-weight:400}
.pt{font-size:25px;line-height:1.4;padding:12px 0}.pi{height:214px;border-radius:18px;background:linear-gradient(135deg,#ffe0b8,#fff3c9 45%,#d5f4d0);display:flex;align-items:center;justify-content:center;font-size:104px;gap:24px}
.lk{font-size:18px;color:#86868b;padding:12px 0}.cm{display:flex;gap:14px;align-items:flex-start}.cb{flex:1;background:#f2f2f5;border-radius:24px;padding:12px 22px;font-size:25px;line-height:1.4;min-height:60px}
/* dev */
.dev{background:color-mix(in srgb,var(--f) 42%,#08080c);color:#f2f0fa;box-shadow:0 0 0 3px var(--c),0 30px 70px rgba(20,10,60,.35)}.dev .bar{border-color:transparent;background:var(--c);color:var(--f);font-size:20px;font-weight:650}
.tb{position:absolute;left:0;right:0;top:56px;bottom:92px;overflow:hidden}.tb>div{padding:24px 34px;font:500 27px/1.55 "DejaVu Sans Mono","Noto Sans CJK TC",monospace;white-space:pre-wrap}
.tb .d{color:color-mix(in srgb,var(--c) 60%,#000)}.tb .a{color:var(--c)}.tb .g{color:#7ee2a0}.tb .y{color:#ffd36b}
.ti{position:absolute;left:0;right:0;bottom:0;min-height:92px;border-top:1px solid color-mix(in srgb,var(--c) 30%,transparent);background:color-mix(in srgb,var(--f) 42%,#08080c);padding:22px 34px;font-size:29px;line-height:1.6;color:#fff}.ti b{color:var(--c);margin-right:12px}.dev .new{color:var(--c)}.side .tb{bottom:0}.side .tb>div{font-size:25px;padding:18px 24px}.meet .bar{height:72px;font-size:30px;padding:0 30px}.soon{margin-left:18px;font-size:24px;font-weight:650;color:#6b3fcc;background:#efe8ff;border-radius:18px;padding:5px 18px}.tag{margin-left:auto;display:flex;align-items:center;gap:12px;font-size:27px;font-weight:600;color:#6e6e73}.call{position:absolute;left:0;top:72px;bottom:0;width:360px;background:#111018;padding:22px;display:flex;flex-direction:column;gap:20px}.tile{flex:1;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font-size:24px;font-weight:600}.tile .av{width:84px;height:84px;font-size:38px}.lines{position:absolute;left:360px;right:0;top:72px;padding:24px 34px;display:flex;flex-direction:column;gap:20px}.ln{display:flex;gap:22px;font-size:40px;line-height:1.3;font-weight:500}.ln .av{width:64px;height:64px;font-size:30px;margin-top:6px}.who{font-size:27px;font-weight:700}.who span{color:#a1a1a6;font-weight:500;margin-left:14px}.ok{position:absolute;left:50%;bottom:56px;display:flex;align-items:center;gap:18px;white-space:nowrap;background:#e3f4ea;color:#17613a;font-size:36px;font-weight:650;border-radius:28px;padding:20px 34px}.nonet{height:22px;width:auto}
.pill.two{background:var(--c);color:var(--f)}.dev .caret{background:var(--c)}
`

const face = (m: string, bl: number) => `<svg viewBox="110 372 804 280"><g fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${m=='happy'?'<path d="M150 545L235 440L320 545M704 545L789 440L874 545" fill="none" stroke-width="46"/>':`<g stroke="none" transform="translate(0 ${492*(1-bl)}) scale(1 ${bl})"><path d="M235.3 595.7 Q207.0 595.7 183.5 581.7 Q159.9 567.8 146.0 544.3 Q132.0 520.8 132.0 492.4 Q132.0 463.8 146.0 440.4 Q159.9 417.0 183.5 403.0 Q207.0 389.0 235.3 389.0 Q264.0 389.0 287.3 403.0 Q310.7 417.0 324.7 440.4 Q338.7 463.8 338.7 492.4 Q338.7 520.8 324.7 544.3 Q310.7 567.8 287.3 581.7 Q264.0 595.7 235.3 595.7 Z"/><path transform="translate(553.4 0)" d="M235.3 595.7 Q207.0 595.7 183.5 581.7 Q159.9 567.8 146.0 544.3 Q132.0 520.8 132.0 492.4 Q132.0 463.8 146.0 440.4 Q159.9 417.0 183.5 403.0 Q207.0 389.0 235.3 389.0 Q264.0 389.0 287.3 403.0 Q310.7 417.0 324.7 440.4 Q338.7 463.8 338.7 492.4 Q338.7 520.8 324.7 544.3 Q310.7 567.8 287.3 581.7 Q264.0 595.7 235.3 595.7 Z"/></g>`}${m=='write'?'<path d="M440 572H584" fill="none" stroke-width="34"/>':'<path stroke-width="12" d="M403.0 522.3 Q405.7 548.9 421.2 568.2 Q436.7 587.5 460.7 598.5 Q484.6 609.5 512.1 609.5 Q539.4 609.5 563.5 598.5 Q587.5 587.5 602.8 568.2 Q618.1 548.9 620.8 522.3 L640.7 522.3 Q638.3 557.8 620.6 582.1 Q602.8 606.4 572.5 620.7 Q542.3 635.0 512.1 635.0 Q481.7 635.0 451.3 620.7 Q421.0 606.4 403.2 582.0 Q385.5 557.6 383.3 522.3 Z"/>'}</g></svg>`;

const D: Record<SkySceneKey, { app: Two; say: Two }> = {mail:{app:['郵件','Mail'],say:['下週二的 meeting 可以改到週四下午嗎？我會先把 proposal 寄給您 review，謝謝！',"Could we move Tuesday's meeting to Thursday afternoon? I'll send you the proposal to review first. Thanks!"]},
meet:{app:['會議','Meeting'],say:['','']},
offline:{app:['備忘錄','Notes'],say:['客戶在中山路 16 號 11 樓，三點見。記得帶 sample。','The client is at 16 Zhongshan Road, 11th floor. See you at three. Bring the sample.']},
dev:{app:['終端機','Terminal'],say:['好，先開一個 PR，title 寫 fix coupon rounding，然後幫我 tag 阿哲 review','Yes, open a PR titled fix coupon rounding, and tag Jay for review']}}

const dots = '<i class="dot" style="background:#ff5f57"></i><i class="dot" style="background:#febc2e"></i><i class="dot" style="background:#28c840"></i>'
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const e = (t: number, a: number, b: number) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x) }
const spring = (t: number, a: number) => { const x = Math.max(0, t - a); return t < a ? 0 : 1 - Math.exp(-9 * x) * Math.cos(11 * x) }
const caret = (t: number) => `<i class="caret" style="opacity:${t % 1 < 0.55 ? 1 : 0}"></i>`
const typed = (t: number, say: string) => say.slice(0, Math.round(say.length * cl((t - 4.0) / 0.75)))

const V: Record<SkySceneKey, (t: number, T: Say, say: string) => string> = {
mail(t, T, say) { const p=e(t,5.7,5.85)-e(t,5.85,6),f=e(t,6,6.6),k=spring(t,6.5);return `<div class="win" style="left:var(--x,150px);top:var(--y,166px);width:1140px;height:var(--h,680px);transform:translateY(${-f*700}px) scale(${1-f*.35});opacity:${1-f}"><div class="bar">${dots}<span class="ttl">${T(['新郵件','New message'])}</span><span class="send" style="transform:scale(${1-p*.12});filter:brightness(${1-p*.2})">${T(['傳送','Send'])}</span></div>
<div class="fld"><b>${T(['收件人','To'])}</b><span class="chip">${T(['王經理','Ms. Wang'])}</span></div><div class="fld"><b>${T(['主旨','Subject'])}</b><span>${T(['下週 meeting 改期',"Moving next week's meeting"])}</span></div>
<div class="mb">${T(['王經理您好，','Hi Ms. Wang,'])}<br><span class="new">${typed(t, say)}</span>${caret(t)}</div></div>
${t>6.5?`<div class="toast" style="transform:scale(${.6+.4*k});opacity:${cl(k*2)}"><svg width="92" height="92" viewBox="0 0 92 92"><circle cx="46" cy="46" r="43" fill="#8c52ff"/><path d="M27 47l13 13 25-27" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="60" stroke-dashoffset="${60*(1-e(t,6.65,7.05))}"/></svg>${T(['已傳送','Sent'])}</div>`:''}`},
meet(t, T) { const who=[['#7c4dff',T(['說話者 1','Speaker 1'])],['#0a84c6',T(['說話者 2','Speaker 2'])],['#d9730d',T(['說話者 3','Speaker 3'])]],
L: [number, number, Two, string][]=[[.9,0,['下週一可以交嗎？','Can we ship on Monday?'],'0:38'],[2.3,1,['可以，我先準備報價。','Yes. I will get the quote ready.'],'0:41'],[3.8,2,['客戶那邊我來聯絡。','Then I will call the client.'],'0:46'],[5.3,0,['好，那就這樣。','OK, let us do that.'],'0:50']];
return `<div class="win meet" style="left:40px;top:166px;width:1360px;height:712px"><div class="bar">${dots}<span class="ttl">${T(['線上會議','Online meeting'])}</span><span class="soon">${T(['即將推出','Coming soon'])}</span><span class="tag"><i class="rec" style="opacity:${(.65+.35*Math.cos(t*4)).toFixed(2)}"></i>${t>7?T(['已儲存','Saved on this computer']):T(['錄音中','Recording'])}</span></div><div class="call">${who.map(([c,n],i)=>{const on=L.some(([at,w])=>w===i&&t>=at&&t<at+1.2);return `<div class="tile" style="background:color-mix(in srgb,${c} 22%,#1b1a24);${on?`box-shadow:0 0 0 6px ${c}`:''}"><div class="av" style="background:${c}">${i+1}</div><span>${n}</span></div>`}).join('')}</div><div class="lines">${L.map(([at,w,say,time])=>{if(t<at)return '';const k=spring(t,at);return `<div class="ln" style="transform:translateY(${((1-k)*30).toFixed(1)}px);opacity:${cl(k*2).toFixed(2)}"><div class="av" style="background:${who[w][0]}">${w+1}</div><div><div class="who" style="color:${who[w][0]}">${who[w][1]}<span>${time}</span></div>${T(say).slice(0,Math.ceil(T(say).length*cl((t-at)/.7)))}</div></div>`}).join('')}</div></div>`},
offline(t, T, say) { const d=t>=5.9,k=spring(t,5.9);return `<div class="win" style="left:200px;top:166px;width:1040px;height:660px"><div class="bar">${dots}<span class="ttl">${T(['拜訪筆記','Visit notes'])}</span></div><div class="mb" style="font-size:44px;line-height:1.55;padding:40px 52px"><span class="new">${typed(t, say)}</span>${d?'':caret(t)}</div>
${d?`<div class="ok" style="transform:translateX(-50%) scale(${(.8+.2*k).toFixed(3)});opacity:${cl(k*2).toFixed(2)}"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>${T(['目前沒有網路，一樣可以用','No internet, still working'])}</div>`:''}</div>`},
dev(t, T, say) { const s=t>=5.9,d2=t>=6.7,skin=(c: SkyColour)=>`--c:${SKIES[c][0]};--f:${SKIES[c][1]};`,[two,three]=others();return `<div class="win dev" style="${skin(mine)}left:50px;top:166px;width:830px;height:704px"><div class="bar">${dots}<span class="ttl">shop-web</span></div><div class="tb"><div class="scroll"><span class="a">●</span> Found it: the discount is rounded before tax.
<span class="a">●</span> Fixed the coupon bug in the cart.
<span class="d">  ⎿</span> npm test  <span class="g">✓ 128 passed</span>
<span class="a">●</span> Tests pass. Open a PR?${s?`
<span class="d">&gt;</span> <span class="new">${say}</span>`:''}${t>6.5?`
<span class="a">●</span> Opening the pull request…`:''}</div></div><div class="ti"><b>&gt;</b><span class="new">${s?'':typed(t, say)}</span>${caret(t)}</div></div>
<div class="win dev side" style="${skin(two)}left:910px;top:166px;width:480px;height:337px;${d2?'box-shadow:0 0 0 6px var(--c)':''}"><div class="bar">${dots}<span class="ttl">api-server</span></div><div class="tb"><div class="scroll"><span class="a">●</span> Upgrading the database
<span class="d">  ⎿</span> 14 files changed
${d2?'<span class="g">✓ Done. Deploy it?</span>':`<span class="y">${'◐◓◑◒'[Math.floor(t*4)%4]}</span> Running tests…`}</div></div></div>
<div class="win dev side" style="${skin(three)}left:910px;top:533px;width:480px;height:337px"><div class="bar">${dots}<span class="ttl">docs</span></div><div class="tb"><div class="scroll"><span class="a">●</span> Writing the user guide
<span class="d">  ⎿</span> page ${3+Math.floor(t/3)} of 12
<span class="y">${'◐◓◑◒'[Math.floor(t*4+2)%4]}</span> Working…</div></div></div>`}};

/**
 * The wave is the app's own (tecxmate/voicetecx DictationPill.swift; Niko, 2026-12-27: "a bit too rushed compared to the
 * gentle and calm on the actual app"): a timeline, newest on the right, older sound moving left and fading. While it
 * writes, the same wave is dim and fills in from the left.
 */
const BARS = 20, STEP = 0.16
const loud = (t: number, until = 3.45) => {
  if (t < 0.6 || t > until) return 0
  const phrase = Math.max(0, Math.sin((t - 0.6) * 1.45 + 0.35)) ** 0.6 * 0.5 + 0.5
  const word = 0.5 + 0.5 * Math.sin(t * 4.4 + 0.9 * Math.sin(t * 1.3))
  return cl((t - 0.6) / 0.4) * cl((until - t) / 0.3) * phrase * (0.18 + 0.82 * word)
}
const wave = (t: number, listening: boolean, until?: number) =>
  Array.from({ length: BARS }, (_, i) => {
    const age = (BARS - 1 - i) / BARS
    const l = listening ? loud(t - (BARS - 1 - i) * STEP, until) : loud(0.7 + (2.7 * i) / (BARS - 1))
    const o = listening ? 1 - age * 0.6 : 0.3 + 0.7 * cl(((t - 3.4) / 1.2) * BARS - i)
    return `<i style="height:${(6 + l * 50).toFixed(1)}px;opacity:${o.toFixed(2)}"></i>`
  }).join("")

const pill = (t: number, scene: SkySceneKey, T: Say) => {
  if (scene === "dev" && t > 6.7) {
    // another agent is done, in its own colour, as the app gives each session one
    const k = spring(t, 6.7) * (1 - e(t, 8.4, 8.7))
    return `<div class="pill two" style="--c:${SKIES[others()[0]][0]};--f:${SKIES[others()[0]][1]};transform:translateX(-50%) translateY(${(-140 * (1 - k)).toFixed(1)}px);opacity:${cl(k * 2).toFixed(2)}">${face("happy", 1)}<span class="lab">${T(["api-server 做好了，要上線嗎？", "api-server is done. Deploy it?"])}</span></div>`
  }
  if (scene === "meet") {
    const k = spring(t, 0.3) * (1 - e(t, 7, 7.3))
    if (k <= 0) return ""
    return `<div class="pill" style="transform:translateX(-50%) translateY(${(-140 * (1 - k)).toFixed(1)}px);opacity:${cl(k * 2).toFixed(2)}">${face("", Math.abs(t - 2.1) < 0.09 || Math.abs(t - 5) < 0.09 ? 0.12 : 1)}<span class="wave">${wave(t, true, 7)}</span><span class="lab">0:${38 + Math.floor(t * 1.7)}</span></div>`
  }
  if (t <= 0.3 || t >= 5.35) return ""
  const inn = spring(t, 0.3), out = e(t, 5.0, 5.35), listening = t < 3.4, writing = t >= 3.4 && t < 4.75
  const blink = Math.abs(t - 1.55) < 0.09 || Math.abs(t - 2.9) < 0.09 ? 0.12 : 1
  const label = listening ? `<i class="rec" style="opacity:${(0.65 + 0.35 * Math.cos(t * 4)).toFixed(2)}"></i>0:0${Math.max(0, Math.floor(t - 0.55))}` : T(["轉成文字⋯", "Writing…"])
  return `<div class="pill" style="transform:translateX(-50%) translateY(${(-140 * (1 - inn) - 150 * out).toFixed(1)}px) scale(${(0.8 + 0.2 * inn).toFixed(3)});opacity:${(cl(inn * 2) * (1 - out)).toFixed(2)}">${face(listening ? "" : writing ? "write" : "happy", blink)}<span class="wave">${wave(t, listening)}</span><span class="lab">${label}</span></div>`
}

/**
 * Makes `to` look like `html` by changing only what differs. Writing everything anew made Sky's eyes and mouth flicker
 * (Niko, 2026-12-27).
 */
const mould = typeof document === "undefined" ? null : document.createElement("template")
function become(to: Node, from: Node) {
  let a = to.firstChild, b = from.firstChild
  while (b) {
    const next = b.nextSibling
    if (!a) to.appendChild(b)
    else if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { const after: ChildNode | null = a.nextSibling; to.replaceChild(b, a); a = after }
    else {
      if (a instanceof Element && b instanceof Element) {
        for (const x of Array.from(a.attributes)) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name)
        for (const x of Array.from(b.attributes)) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value)
        become(a, b)
      } else if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue
      a = a.nextSibling
    }
    b = next
  }
  while (a) { const next = a.nextSibling; to.removeChild(a); a = next }
}
const write = (to: Element, html: string) => { mould!.innerHTML = html; become(to, mould!.content) }

const NO_NET = '<svg class="nonet" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 4.2-2.7M10.7 5.1A15 15 0 0 1 22 8.8M5 12.9a10 10 0 0 1 5.2-2.7M16.9 11.4A10 10 0 0 1 19 12.9M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/></svg>'

/** Makes `host` the app's screen, 1440 by 900, and returns what draws a moment on it. */
export function makeScreen(host: HTMLElement, scene: SkySceneKey, zh: boolean) {
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" })
  const T: Say = (a) => a[zh ? 0 : 1]
  host.style.setProperty("--b", COLOUR[scene][0])
  host.style.setProperty("--i", COLOUR[scene][1])
  root.innerHTML = `<style>${CSS}</style><div class="bg"></div><div class="menubar"><b>${T(D[scene].app)}</b><span>${T(["檔案", "File"])}</span><span>${T(["編輯", "Edit"])}</span><span>${T(["顯示方式", "View"])}</span><div class="r">${scene === "offline" ? NO_NET : ""}<span>${T(["週六 上午 9:41", "Sat 9:41 AM"])}</span></div></div><div class="app"></div><div class="top"></div>`
  const app = root.querySelector<HTMLElement>(".app")!, top = root.querySelector<HTMLElement>(".top")!
  const say = T(D[scene].say)
  let a = "", b = ""
  return (t: number) => {
    // only what changed is written, so a demo that stands still costs nothing
    const x = V[scene](t, T, say), y = pill(t, scene, T)
    if (x !== a) {
      write(app, (a = x))
      const list = app.querySelector<HTMLElement>(".scroll")
      const over = list ? list.scrollHeight - list.parentElement!.clientHeight : 0
      if (list) list.style.transform = `translateY(${-Math.max(0, over)}px)`
    }
    if (y !== b) write(top, (b = y))
    // the last moments fade into the first ones
    app.style.opacity = String(1 - e(t, END - 0.35, END - 0.05))
  }
}

/** The CSS transform that puts a w by h box on four corners: left top, right top, right bottom, left bottom. */
export function onto(w: number, h: number, q: [number, number][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3
  const det = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det
  const n = (v: number) => v.toFixed(9)
  const a = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, k / h]
  // an ordinary scale and move is written as one, because browsers draw text sharper under it
  if (Math.abs(g) < 1e-4 && Math.abs(k) < 1e-4 && Math.abs(a[1]) < 1e-5 && Math.abs(a[3]) < 1e-5) return `matrix(${n(a[0])},0,0,${n(a[4])},${x0},${y0})`
  return `matrix3d(${n(a[0])},${n(a[1])},0,${n(a[2])},${n(a[3])},${n(a[4])},0,${n(a[5])},0,0,1,0,${x0},${y0},0,1)`
}

/**
 * A photo of someone using the app. The photo has a hole where its screen is, and the live screen lies behind it, so
 * hands and other things stay in front. The photos have free room on the left for words; `close` leaves it out. `screen` holds the screen's corners as parts of the photo's width and height.
 */
type Photo = { screen: [number, number][]; light?: number; over?: boolean; waves: { x: number; y: number; angle: number; span: number; from: number; to: number } }
const photo = (crop: [number, number, number], q: [number, number][], w: { c: [number, number]; ang: number; span: number; r0: number; r1: number }, light?: number): Photo => {
  const [x0, y0, x1] = crop, y1 = y0 + ((x1 - x0) * 9) / 16, z = 1440 / (x1 - x0)
  return {
    screen: q.map(([x, y]) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)]),
    light,
    waves: { x: (w.c[0] - x0) * z, y: (w.c[1] - y0) * z, angle: w.ang, span: w.span, from: w.r0 * z, to: w.r1 * z },
  }
}
const PHOTOS: Record<Exclude<SkySceneKey, "mail">, Photo> = {
  meet: photo([130, 300, 1390], [[904, 418], [1291, 465.7], [1259.3, 755], [878, 673.3]], { c: [648, 640], ang: -4, span: 24, r0: 34, r1: 190 }, 0.94),
  // the app's window stands beside the man, straight, so nothing of the photo is hidden or bent
  offline: { ...photo([-444, 30, 1280], [], { c: [868, 308], ang: 180, span: 22, r0: 44, r1: 270 }), screen: [[-0.036, 0.353], [0.511, 0.353], [0.511, 0.961], [-0.036, 0.961]], over: true },
  dev: photo([-360, 120, 1400], [[161, 361], [837, 325], [848, 706], [188, 838]], { c: [1236, 535], ang: 178, span: 24, r0: 34, r1: 300 }, 0.86),
}

export function makePhoto(box: HTMLElement, scene: Exclude<SkySceneKey, "mail">, zh: boolean, close = false) {
  const { screen, light, waves, over } = PHOTOS[scene]
  const plate = document.createElement("div"), sheet = document.createElement("div"), host = document.createElement("div"), img = document.createElement("img")
  plate.style.cssText = "position:absolute;overflow:hidden"
  if (light) host.style.filter = `brightness(${light})`
  img.alt = ""
  img.decoding = "async"
  img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none"
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg")
  svg.setAttribute("viewBox", "0 0 1440 810")
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%"
  const rings = Array.from({ length: 5 }, () => {
    const p = document.createElementNS(NS, "path")
    p.setAttribute("fill", "none"); p.style.stroke = `var(--sky-pill, ${COLOUR[scene][0]})`; p.setAttribute("stroke-width", "13"); p.setAttribute("stroke-linecap", "round")
    svg.append(p)
    return p
  })
  // the dark ring runs under the photo's bezel, so no light line shows where the two meet
  sheet.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0" + (over ? "" : ";background:#0b0b0d;box-shadow:0 0 0 5px #0b0b0d")
  if (over) host.style.setProperty("--bg", "0") // only the window and the pill, no desktop
  sheet.append(host)
  plate.append(...(over ? [img, svg, sheet] : [sheet, img, svg]))
  box.replaceChildren(plate)
  const paint = makeScreen(host, scene, zh)
  const layout = () => {
    const w = box.clientWidth, h = box.clientHeight
    if (!w || !h) return
    let W = Math.max(w, (h * 16) / 9), left = 0
    if (close || w / h < 1.3) {
      const [x0, x1] = [screen[3][0], screen[1][0]]
      if (!over) W = Math.max(W, (w * 0.62) / (x1 - x0))
      left = over ? Math.max(w - W, -0.03 * W) : Math.min(0, Math.max(w - W, w / 2 - ((x0 + x1) / 2) * W))
    }
    const H = (W * 9) / 16, middle = screen.reduce((n, [, y]) => n + y / 4, 0)
    const top = Math.min(0, Math.max(h - H, h * 0.48 - middle * H))
    plate.style.width = `${W}px`; plate.style.height = `${H}px`
    plate.style.left = `${left}px`; plate.style.top = `${top}px`
    // The app is laid out at the size it is seen, and only then turned into the photo's perspective. Drawn at full size and
    // shrunk by the transform, its text and lines had steps (Niko, 2026-12-27: "the rendered text and elements look jagged").
    const q = screen.map(([x, y]) => [x * W, y * H] as [number, number])
    const k = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / SCREEN_W
    host.style.setProperty("zoom", k.toFixed(4))
    sheet.style.width = `${SCREEN_W * k}px`; sheet.style.height = `${SCREEN_H * k}px`
    sheet.style.transform = onto(SCREEN_W * k, SCREEN_H * k, q)
  }
  const ro = new ResizeObserver(layout)
  ro.observe(box)
  layout()
  return {
    /** Fetch the photo; until then there is only the live screen's place. */
    load() {
      if (img.src) return
      const large = box.clientWidth * Math.min(2, window.devicePixelRatio || 1) > 1500
      img.src = `/products/skytecx/scene-${scene}${scene === "dev" ? (zh ? "-zh" : "-en") : ""}${large ? "-large" : ""}.webp`
    },
    draw(t: number) {
      paint(t)
      const on = cl((t - 0.6) / 0.4) * cl((3.7 - t) / 0.5)
      svg.style.opacity = String(on)
      if (on <= 0) return
      const { x, y, angle, span, from, to } = waves, gap = (to - from) / 4
      rings.forEach((p, n) => {
        const r = from + ((t * gap * 0.7 + n * gap) % (5 * gap)), u = (r - from) / (to - from)
        const at = (a: number) => `${(x + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(y + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`
        p.setAttribute("d", `M${at(angle - span)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${at(angle + span)}`)
        p.setAttribute("opacity", String(u > 1 ? 0 : 0.92 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)) ** 0.8 * (1 - u * 0.35)))
      })
    },
    dispose() { ro.disconnect() },
  }
}

/** The app's screen by itself, over the whole box: the email, for the list on phones. */
export function makeFlat(box: HTMLElement, zh: boolean) {
  const host = document.createElement("div")
  box.replaceChildren(host)
  const paint = makeScreen(host, "mail", zh)
  const layout = () => {
    const k = Math.max(box.clientWidth / SCREEN_W, box.clientHeight / SCREEN_H), x = (box.clientWidth - SCREEN_W * k) / 2
    host.style.transform = `translate(${x}px, 0) scale(${k})`
  }
  const ro = new ResizeObserver(layout)
  ro.observe(box)
  layout()
  return { load() {}, draw: paint, dispose() { ro.disconnect() } }
}
