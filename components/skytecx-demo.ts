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
:host{display:block;position:absolute;left:0;top:0;width:1440px;height:900px;overflow:var(--clip,hidden);transform-origin:0 0;font-family:inherit;color:var(--sky-text,#1d1d1f);text-align:left;line-height:normal;letter-spacing:normal;-webkit-font-smoothing:antialiased;}
.bg{position:absolute;inset:0;background:var(--sky-wall,#e9e2ff);opacity:var(--bg,1)}
*{box-sizing:border-box;margin:0;padding:0}
.menubar{position:relative;opacity:var(--bg,1);height:34px;background:var(--sky-menu,rgba(255,255,255,.42));display:flex;align-items:center;padding:0 20px;font-size:16px;gap:24px}
.menubar b{font-weight:700}.menubar .r{margin-left:auto;display:flex;gap:18px;align-items:center}
.win{position:absolute;background:var(--sky-win,#fff);border-radius:20px;box-shadow:0 0 0 1px rgba(0,0,0,.07),0 40px 90px rgba(50,30,110,.28);overflow:hidden}
.bar{height:56px;display:flex;align-items:center;padding:0 22px;gap:10px;border-bottom:1px solid var(--sky-line,#ececf0);font-size:20px;font-weight:600}
.dot{width:15px;height:15px;border-radius:50%}.bar .ttl{margin-left:16px}
.pill{position:absolute;left:var(--cx,50%);top:var(--pt,58px);height:84px;border-radius:42px;background:var(--sky-pill,var(--b));color:var(--sky-face,var(--i));display:flex;align-items:center;gap:20px;padding:0 34px 0 26px;box-shadow:0 18px 44px rgba(60,40,130,.32),inset 0 0 0 1px rgba(59,42,115,.1);transform-origin:50% 0;white-space:nowrap}
.pill svg{height:37px;width:auto}.pill .wave{display:block;width:234px;height:62px;flex:none}.dim{position:absolute;inset:0;background:#000}
.lab{font-size:27px;font-weight:650;font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:11px;min-width:104px}.rec{width:14px;height:14px;border-radius:50%;background:#ff3b30}
.caret{display:inline-block;width:3px;height:1.15em;background:#7c3aed;margin-left:3px;vertical-align:-.2em;border-radius:2px}
.new{color:var(--sky-new,#6d28d9)}
.av{border-radius:50%;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}
/* chat */
.msgs{position:absolute;left:0;right:0;top:56px;bottom:104px;overflow:hidden;background:#f7f7fa}.msgs>div{padding:26px 30px;display:flex;flex-direction:column;gap:14px}
.in,.out{font-size:28px;line-height:1.4;padding:13px 22px;border-radius:26px;max-width:600px}.in{background:#e7e7ec;align-self:flex-start}.out{background:#8c52ff;color:#fff;align-self:flex-end}
.type{position:absolute;left:0;right:0;bottom:0;height:104px;border-top:1px solid #ececf0;padding:18px 24px;display:flex;align-items:center;background:#fff}
.type>div{flex:1;min-height:62px;border:2px solid #dedee4;border-radius:31px;padding:10px 24px;font-size:27px;line-height:1.4;display:flex;align-items:center}
/* mail */
.fld{display:flex;gap:16px;padding:17px 36px;border-bottom:1px solid var(--sky-line,#f0f0f3);font-size:27px}.fld b{color:#86868b;font-weight:500;min-width:96px}
.chip{background:var(--sky-chip,#efe8ff);color:var(--sky-chip-text,#5b21b6);border-radius:16px;padding:0 14px}.mb{padding:28px 36px;font-size:32px;line-height:1.6}
.send{margin-left:auto;background:#8c52ff;color:#fff;font-size:19px;font-weight:600;padding:8px 24px;border-radius:20px}
.toast{position:absolute;left:var(--cx,50%);top:var(--cy,50%);width:300px;margin-left:-150px;margin-top:-110px;height:230px;border-radius:34px;background:var(--sky-win,#fff);box-shadow:0 30px 80px rgba(50,30,110,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-size:30px;font-weight:650}
/* social */
.url{margin-left:18px;flex:1;height:36px;border-radius:18px;background:#f2f2f5;font-size:17px;color:#86868b;display:flex;align-items:center;justify-content:center;font-weight:500}
.post{padding:20px 60px}.ph{display:flex;gap:14px;align-items:center;font-size:22px;font-weight:650}.ph span{display:block;font-size:17px;color:#86868b;font-weight:400}
.pt{font-size:25px;line-height:1.4;padding:12px 0}.pi{height:214px;border-radius:18px;background:linear-gradient(135deg,#ffe0b8,#fff3c9 45%,#d5f4d0);display:flex;align-items:center;justify-content:center;font-size:104px;gap:24px}
.lk{font-size:18px;color:#86868b;padding:12px 0}.cm{display:flex;gap:14px;align-items:flex-start}.cb{flex:1;background:#f2f2f5;border-radius:24px;padding:12px 22px;font-size:25px;line-height:1.4;min-height:60px}
/* dev */
.dev{background:color-mix(in srgb,var(--f) 42%,#08080c);color:#f2f0fa;box-shadow:0 0 0 3px var(--c),0 30px 70px rgba(20,10,60,.35)}.dev .bar{border-color:transparent;background:var(--c);color:var(--f);font-size:20px;font-weight:650}
.tb{position:absolute;left:0;right:0;top:56px;bottom:92px;overflow:hidden}.tb>div{padding:24px 34px;font:500 27px/1.55 "DejaVu Sans Mono","Noto Sans CJK TC",monospace;white-space:pre-wrap}
.tb .d{color:color-mix(in srgb,var(--c) 60%,#000)}.tb .a{color:var(--c)}.tb .g{color:#7ee2a0}.tb .y{color:#ffd36b}
.ti{position:absolute;left:0;right:0;bottom:0;min-height:92px;border-top:1px solid color-mix(in srgb,var(--c) 30%,transparent);background:color-mix(in srgb,var(--f) 42%,#08080c);padding:22px 34px;font-size:29px;line-height:1.6;color:#fff}.ti b{color:var(--c);margin-right:12px}.dev .new{color:var(--c)}.side .tb{bottom:0}.side .tb>div{font-size:25px;padding:18px 24px}.meet .bar{height:72px;font-size:30px;padding:0 30px}.soon{margin-left:18px;font-size:24px;font-weight:650;color:var(--sky-chip-text,#6b3fcc);background:var(--sky-chip,#efe8ff);border-radius:18px;padding:5px 18px}.tag{margin-left:auto;display:flex;align-items:center;gap:12px;font-size:27px;font-weight:600;color:var(--sky-soft,#6e6e73)}.call{position:absolute;left:0;top:72px;bottom:0;width:360px;background:#111018;padding:22px;display:flex;flex-direction:column;gap:20px}.tile{flex:1;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font-size:24px;font-weight:600}.tile .av{width:84px;height:84px;font-size:38px}.lines{position:absolute;left:360px;right:0;top:72px;padding:24px 34px;display:flex;flex-direction:column;gap:20px}.ln{display:flex;gap:22px;font-size:40px;line-height:1.3;font-weight:500}.ln .av{width:64px;height:64px;font-size:30px;margin-top:6px}.who{font-size:27px;font-weight:700}.who span{color:#a1a1a6;font-weight:500;margin-left:14px}.ok{position:absolute;left:50%;bottom:56px;display:flex;align-items:center;gap:18px;white-space:nowrap;background:var(--sky-ok,#e3f4ea);color:var(--sky-ok-text,#17613a);font-size:36px;font-weight:650;border-radius:28px;padding:20px 34px}.nonet{height:22px;width:auto}
.pill.two{background:var(--c);color:var(--f)}.dev .caret{background:var(--c)}
`

// Filled shapes only, no stroked lines: on a Mac's graphics card a stroke in perspective comes out as rough blocks
// (Niko's screenshots, 2026-12-27).
const face = (m: string, bl: number) => `<svg viewBox="110 372 804 280"><g fill="currentColor">${m=='happy'?'<path d="M302.1 559.5L306.5 563.6L311.8 566.5L314.6 567.4L320.6 568.0L323.6 567.7L326.5 567.1L332.0 564.6L336.7 560.8L340.2 556.0L341.5 553.2L342.4 550.4L343.0 544.4L342.7 541.4L341.0 535.6L337.9 530.5L252.9 425.5L250.9 423.4L246.2 419.9L243.6 418.7L237.9 417.2L232.1 417.2L226.4 418.7L221.3 421.5L217.1 425.5L132.1 530.5L129.0 535.6L127.3 541.4L127.1 547.4L128.5 553.2L131.4 558.5L135.5 562.9L140.6 566.0L143.5 567.1L149.4 568.0L155.4 567.4L161.0 565.2L163.5 563.6L167.9 559.5L235.0 476.6ZM789.0 476.6L858.2 561.7L863.0 565.2L868.6 567.4L874.6 568.0L877.6 567.7L880.5 567.1L886.0 564.6L890.7 560.8L894.2 556.0L895.5 553.2L896.4 550.4L897.0 544.4L896.1 538.5L895.0 535.6L891.9 530.5L806.9 425.5L804.9 423.4L800.2 419.9L797.6 418.7L791.9 417.2L786.1 417.2L780.4 418.7L775.3 421.5L771.1 425.5L686.1 530.5L683.0 535.6L681.3 541.4L681.1 547.4L682.5 553.2L685.4 558.5L689.5 562.9L694.6 566.0L697.5 567.1L703.4 568.0L709.4 567.4L715.0 565.2L719.8 561.7L721.9 559.5Z"/>':`<g transform="translate(0 ${492*(1-bl)}) scale(1 ${bl})"><path d="M235.3 595.7 Q207.0 595.7 183.5 581.7 Q159.9 567.8 146.0 544.3 Q132.0 520.8 132.0 492.4 Q132.0 463.8 146.0 440.4 Q159.9 417.0 183.5 403.0 Q207.0 389.0 235.3 389.0 Q264.0 389.0 287.3 403.0 Q310.7 417.0 324.7 440.4 Q338.7 463.8 338.7 492.4 Q338.7 520.8 324.7 544.3 Q310.7 567.8 287.3 581.7 Q264.0 595.7 235.3 595.7 Z"/><path transform="translate(553.4 0)" d="M235.3 595.7 Q207.0 595.7 183.5 581.7 Q159.9 567.8 146.0 544.3 Q132.0 520.8 132.0 492.4 Q132.0 463.8 146.0 440.4 Q159.9 417.0 183.5 403.0 Q207.0 389.0 235.3 389.0 Q264.0 389.0 287.3 403.0 Q310.7 417.0 324.7 440.4 Q338.7 463.8 338.7 492.4 Q338.7 520.8 324.7 544.3 Q310.7 567.8 287.3 581.7 Q264.0 595.7 235.3 595.7 Z"/></g>`}${m=='write'?'<rect x="423" y="555" width="178" height="34" rx="17"/>':'<path d="M403.0 516.3L381.5 516.6L378.6 518.6L377.4 521.0L377.3 522.8L378.3 533.0L380.0 542.9L382.3 552.3L385.3 561.3L388.9 569.7L393.2 577.8L398.3 585.4L403.9 592.6L413.3 602.4L423.9 611.3L435.7 619.2L448.8 626.2L466.7 633.4L480.2 637.2L494.0 639.8L507.7 640.9L521.0 640.7L534.6 639.1L543.8 637.2L557.3 633.4L570.7 628.1L583.9 621.6L595.9 614.2L606.9 605.7L616.7 596.2L622.8 589.2L630.4 578.1L634.9 569.8L638.6 561.2L642.8 547.8L644.9 537.9L646.7 522.8L646.3 520.1L645.4 518.6L644.1 517.4L641.6 516.4L620.8 516.3L618.0 517.0L616.5 518.1L615.0 520.6L613.9 528.7L611.5 538.6L609.4 544.9L605.2 553.7L601.9 559.2L596.0 567.0L589.2 574.2L581.7 580.7L573.3 586.4L564.2 591.5L547.7 598.2L537.3 600.9L526.7 602.6L508.4 603.4L490.3 601.6L473.1 597.0L463.2 593.0L453.8 588.2L439.9 578.6L428.0 567.0L420.3 556.5L415.7 547.9L412.3 538.6L408.4 519.7L406.6 517.5Z"/>'}</g></svg>`;

const D: Record<SkySceneKey, { app: Two; say: Two }> = {mail:{app:['郵件','Mail'],say:['下週二的 meeting 可以改到週四下午嗎？我會先把 proposal 寄給您 review，謝謝！',"Could we move Tuesday's meeting to Thursday afternoon? I'll send you the proposal to review first. Thanks!"]},
meet:{app:['會議','Meeting'],say:['','']},
offline:{app:['備忘錄','Notes'],say:['客戶在中山路 16 號 11 樓，三點見。記得帶 sample。','The client is at 16 Zhongshan Road, 11th floor. See you at three. Bring the sample.']},
dev:{app:['終端機','Terminal'],say:['好，先開一個 PR，title 寫 fix coupon rounding，然後幫我 tag 阿哲 review','Yes, open a PR titled fix coupon rounding, and tag Jay for review']}}

const dots = '<i class="dot" style="background:#ff5f57"></i><i class="dot" style="background:#febc2e"></i><i class="dot" style="background:#28c840"></i>'
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const e = (t: number, a: number, b: number) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x) }
const spring = (t: number, a: number) => { const x = Math.max(0, t - a); return t < a ? 0 : 1 - Math.exp(-9 * x) * Math.cos(11 * x) }
/** The red dot's light, in steps of a tenth, so a still screen is not written again in every frame. */
const blinkOf = (t: number) => (0.65 + 0.35 * Math.cos(t * 4)).toFixed(1)
const caret = (t: number) => `<i class="caret" style="opacity:${t % 1 < 0.55 ? 1 : 0}"></i>`
const typed = (t: number, say: string) => say.slice(0, Math.round(say.length * cl((t - 4.0) / 0.75)))

const V: Record<SkySceneKey, (t: number, T: Say, say: string) => string> = {
mail(t, T, say) { const p=e(t,5.7,5.85)-e(t,5.85,6),f=e(t,6,6.6),k=spring(t,6.5);return `<div class="win" style="left:var(--x,150px);top:var(--y,166px);width:1140px;height:var(--h,680px);transform:translateY(${-f*700}px) scale(${1-f*.35});opacity:${1-f}"><div class="bar">${dots}<span class="ttl">${T(['新郵件','New message'])}</span><span class="send" style="transform:scale(${1-p*.12});filter:brightness(${1-p*.2})">${T(['傳送','Send'])}</span></div>
<div class="fld"><b>${T(['收件人','To'])}</b><span class="chip">${T(['王經理','Ms. Wang'])}</span></div><div class="fld"><b>${T(['主旨','Subject'])}</b><span>${T(['下週 meeting 改期',"Moving next week's meeting"])}</span></div>
<div class="mb">${T(['王經理您好，','Hi Ms. Wang,'])}<br><span class="new">${typed(t, say)}</span>${caret(t)}</div></div>
${t>6.5?`<div class="toast" style="transform:scale(${.6+.4*k});opacity:${cl(k*2)}"><svg width="92" height="92" viewBox="0 0 92 92"><circle cx="46" cy="46" r="43" fill="#8c52ff"/><path d="M27 47l13 13 25-27" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="60" stroke-dashoffset="${60*(1-e(t,6.65,7.05))}"/></svg>${T(['已傳送','Sent'])}</div>`:''}`},
meet(t, T) { const who=[['#7c4dff',T(['說話者 1','Speaker 1'])],['#0a84c6',T(['說話者 2','Speaker 2'])],['#d9730d',T(['說話者 3','Speaker 3'])]],
L: [number, number, Two, string][]=[[.9,0,['下週一可以交嗎？','Can we ship on Monday?'],'0:38'],[2.3,1,['可以，我先準備報價。','Yes. I will get the quote ready.'],'0:41'],[3.8,2,['客戶那邊我來聯絡。','Then I will call the client.'],'0:46'],[5.3,0,['好，那就這樣。','OK, let us do that.'],'0:50']];
return `<div class="win meet" style="left:40px;top:166px;width:1360px;height:712px"><div class="bar">${dots}<span class="ttl">${T(['線上會議','Online meeting'])}</span><span class="soon">${T(['即將推出','Coming soon'])}</span><span class="tag"><i class="rec" style="opacity:${blinkOf(t)}"></i>${t>7?T(['已儲存','Saved on this computer']):T(['錄音中','Recording'])}</span></div><div class="call">${who.map(([c,n],i)=>{const on=L.some(([at,w])=>w===i&&t>=at&&t<at+1.2);return `<div class="tile" style="background:color-mix(in srgb,${c} 22%,#1b1a24);${on?`box-shadow:0 0 0 6px ${c}`:''}"><div class="av" style="background:${c}">${i+1}</div><span>${n}</span></div>`}).join('')}</div><div class="lines">${L.map(([at,w,say,time])=>{if(t<at)return '';const k=spring(t,at);return `<div class="ln" style="transform:translateY(${((1-k)*30).toFixed(1)}px);opacity:${cl(k*2).toFixed(2)}"><div class="av" style="background:${who[w][0]}">${w+1}</div><div><div class="who" style="color:color-mix(in srgb,${who[w][0]} var(--sky-who,100%),#fff)">${who[w][1]}<span>${time}</span></div>${T(say).slice(0,Math.ceil(T(say).length*cl((t-at)/.7)))}</div></div>`}).join('')}</div></div>`},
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
 * writes, the same wave is dim and fills in from the left. It is one drawing: as twenty boxes that changed height, it made
 * the browser lay out the screen again in every frame, which phones could not keep up with (Niko, 2026-12-28).
 */
const BARS = 20, STEP = 0.16
const loud = (t: number, until = 3.45) => {
  if (t < 0.6 || t > until) return 0
  const phrase = Math.max(0, Math.sin((t - 0.6) * 1.45 + 0.35)) ** 0.6 * 0.5 + 0.5
  const word = 0.5 + 0.5 * Math.sin(t * 4.4 + 0.9 * Math.sin(t * 1.3))
  return cl((t - 0.6) / 0.4) * cl((until - t) / 0.3) * phrase * (0.18 + 0.82 * word)
}
/** Twenty bars: height and light. Drawn straight onto the pill (see `drawWave`), not written with it. */
const wave = (t: number, listening: boolean, until?: number) =>
  Array.from({ length: BARS }, (_, i) => {
    const age = (BARS - 1 - i) / BARS
    const l = listening ? loud(t - (BARS - 1 - i) * STEP, until) : loud(0.7 + (2.7 * i) / (BARS - 1))
    return [6 + l * 50, listening ? 1 - age * 0.6 : 0.3 + 0.7 * cl(((t - 3.4) / 1.2) * BARS - i)]
  })
const WAVE = `<svg class="wave" viewBox="0 0 234 62" fill="currentColor"></svg>`
/** The wave and the rings move slowly: 30 pictures a second look the same as 60, and cost a phone half the work. */
const slow = (t: number) => Math.floor(t * 30) / 30
const set = (n: Element, k: string, v: string) => { if (n.getAttribute(k) !== v) n.setAttribute(k, v) }
function drawWave(svg: Element, t: number, scene: SkySceneKey) {
  while (svg.childElementCount < BARS) {
    const bar = svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "rect")
    bar.setAttribute("x", String(svg.childElementCount * 12))
    bar.setAttribute("width", "6")
    bar.setAttribute("rx", "3")
    svg.append(bar)
  }
  const bars = scene === "meet" ? wave(t, true, 7) : wave(t, t < 3.4)
  bars.forEach(([h, o], i) => {
    const bar = svg.children[i]
    set(bar, "y", (31 - h / 2).toFixed(1))
    set(bar, "height", h.toFixed(1))
    set(bar, "fill-opacity", o.toFixed(2))
  })
}

const pill = (t: number, scene: SkySceneKey, T: Say) => {
  if (scene === "dev" && t > 6.7) {
    // another agent is done, in its own colour, as the app gives each session one
    const k = spring(t, 6.7) * (1 - e(t, 8.4, 8.7))
    return `<div class="pill two" style="--c:${SKIES[others()[0]][0]};--f:${SKIES[others()[0]][1]};transform:translateX(-50%) translateY(${(-140 * (1 - k)).toFixed(1)}px);opacity:${cl(k * 2).toFixed(2)}">${face("happy", 1)}<span class="lab">${T(["api-server 做好了，要上線嗎？", "api-server is done. Deploy it?"])}</span></div>`
  }
  if (scene === "meet") {
    const k = spring(t, 0.3) * (1 - e(t, 7, 7.3))
    if (k <= 0) return ""
    return `<div class="pill" style="transform:translateX(-50%) translateY(${(-140 * (1 - k)).toFixed(1)}px);opacity:${cl(k * 2).toFixed(2)}">${face("", Math.abs(t - 2.1) < 0.09 || Math.abs(t - 5) < 0.09 ? 0.12 : 1)}${WAVE}<span class="lab">0:${38 + Math.floor(t * 1.7)}</span></div>`
  }
  if (t <= 0.3 || t >= 5.35) return ""
  const inn = spring(t, 0.3), out = e(t, 5.0, 5.35), listening = t < 3.4, writing = t >= 3.4 && t < 4.75
  const blink = Math.abs(t - 1.55) < 0.09 || Math.abs(t - 2.9) < 0.09 ? 0.12 : 1
  const label = listening ? `<i class="rec" style="opacity:${blinkOf(t)}"></i>0:0${Math.max(0, Math.floor(t - 0.55))}` : T(["轉成文字⋯", "Writing…"])
  return `<div class="pill" style="transform:translateX(-50%) translateY(${(-140 * (1 - inn) - 150 * out).toFixed(1)}px) scale(${(0.8 + 0.2 * inn).toFixed(3)});opacity:${(cl(inn * 2) * (1 - out)).toFixed(2)}">${face(listening ? "" : writing ? "write" : "happy", blink)}${WAVE}<span class="lab">${label}</span></div>`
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
        if (!a.classList.contains("wave")) become(a, b) // the wave draws itself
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
  let a = "", b = "", words = -1, shift = 0, waved = -1
  return (t: number) => {
    // only what changed is written, so a demo that stands still costs nothing
    const x = V[scene](t, T, say), y = pill(t, scene, T)
    if (x !== a) {
      write(app, (a = x))
      const list = app.querySelector<HTMLElement>(".scroll")
      // the height is only asked for when the words changed: asking makes the browser lay everything out
      if (list && list.textContent!.length !== words) {
        words = list.textContent!.length
        shift = Math.max(0, list.scrollHeight - list.parentElement!.clientHeight)
      }
      if (list) list.style.transform = `translateY(${-shift}px)`
    }
    if (y !== b) write(top, (b = y))
    const bars = y && slow(t) !== waved ? top.querySelector(".wave") : null
    if (bars) drawWave(bars, (waved = slow(t)), scene)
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
  // the monitor's black border was made slimmer in the photo itself: its opening is these corners (Niko, 2026-12-28)
  meet: photo([130, 300, 1390], [[893.1, 398.7], [1310, 446.5], [1273.2, 777.8], [864.3, 686.9]], { c: [648, 640], ang: -4, span: 24, r0: 34, r1: 190 }, 0.94),
  // the app's window stands beside the man, straight, so nothing of the photo is hidden or bent, and where he looks:
  // at the height of his eyes, next to the plane's window (Niko, 2026-12-27); the words are under it
  offline: { ...photo([-444, 30, 1280], [], { c: [868, 308], ang: 180, span: 22, r0: 44, r1: 270 }), screen: [[-0.011, 0.014], [0.536, 0.014], [0.536, 0.622], [-0.011, 0.622]], over: true },
  dev: photo([-360, 120, 1400], [[161, 361], [837, 325], [848, 706], [188, 838]], { c: [1236, 535], ang: 178, span: 24, r0: 34, r1: 300 }, 0.86),
}

/** Safari on iOS and iPadOS, and every other browser there: only they know this property. */
const NO_ZOOM = typeof window !== "undefined" && window.CSS.supports("-webkit-touch-callout", "none")

export function makePhoto(box: HTMLElement, scene: Exclude<SkySceneKey, "mail">, zh: boolean, close = false) {
  const { screen, light, waves, over } = PHOTOS[scene]
  const plate = document.createElement("div"), sheet = document.createElement("div"), host = document.createElement("div"), img = document.createElement("img")
  plate.style.cssText = "position:absolute;overflow:hidden"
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
  // a screen in a room is a little darker than the page
  if (light && !close) host.style.filter = `brightness(${light})`
  if (light && close) {
    // on phones a black sheet gives the same colours as a brightness filter,
    // which had to work through the whole screen again in every frame
    const dim = document.createElement("div")
    dim.className = "dim"
    dim.style.opacity = (1 - light).toFixed(2)
    host.shadowRoot!.append(dim)
  }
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
    // On an iPhone and an iPad, zoom shrinks the boxes and not the text, because the site sets text-size-adjust: 100%
    // (Niko, 2026-12-28: huge letters over the scenes). There a plain scale inside the turned sheet does the same work.
    if (NO_ZOOM) host.style.transform = `scale(${k.toFixed(4)})`
    else host.style.setProperty("zoom", k.toFixed(4))
    sheet.style.width = `${SCREEN_W * k}px`; sheet.style.height = `${SCREEN_H * k}px`
    sheet.style.transform = onto(SCREEN_W * k, SCREEN_H * k, q)
  }
  const ro = new ResizeObserver(layout)
  ro.observe(box)
  layout()
  let ringed = -1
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
      if (on <= 0 || slow(t) === ringed) return
      ringed = slow(t)
      const { x, y, angle, span, from, to } = waves, gap = (to - from) / 4
      rings.forEach((p, n) => {
        const r = from + ((ringed * gap * 0.7 + n * gap) % (5 * gap)), u = (r - from) / (to - from)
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
