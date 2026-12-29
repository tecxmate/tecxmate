"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"
import { ChartFigure } from "@/components/research-charts"
import { WAVE } from "@/lib/training-wave"

/**
 * The training of VoiceTecx-zh-TW in six steps, for its research page. The page is sent with the finished figure; each step
 * then draws itself once, when it comes into view, one at a time. So without JavaScript, with less motion and in print the
 * figure is complete. The movement is CSS only (.tf-* in app/globals.css). Purple is only what was trained or came out of it.
 *
 * Where the numbers come from: the paper (https://doi.org/10.5281/zenodo.25640076; Table 2, Table 7, Table 9, Fig. 4), and for
 * the sizes in steps 1 and 2 the public configuration of MediaTek-Research/Breeze-ASR-25 (config.json, preprocessor_config.json).
 * The loss is read from the drawing in the paper: there is no log to take it from. 13.2 hours is all rented GPU time of the
 * project, not of this run.
 */
const STEPS = 6
const EPOCH = 567
const PURPLE = "hsl(var(--primary))"
const REST = "var(--chart-rest)"

type State = "done" | "wait" | "play"

function Panel({ n, title, sub, wide, state, children }: { n: number; title: string; sub: ReactNode; wide?: boolean; state: State; children: ReactNode }) {
  return (
    <section data-step={n} data-state={state} aria-label={`${n}. ${title}`} className={`tf-panel min-w-0 border-t border-border pt-4 ${wide ? "md:col-span-2" : ""}`}>
      <p className="text-[15px] font-semibold text-foreground"><span className="mr-2 tabular-nums text-muted-foreground">{n}</span>{title}</p>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{sub}</p>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** 1,550 grey squares and 34 purple ones: 72 × 22 on a wide screen, 44 × 36 on a phone. The purple ones end the last row. */
function Wall({ cols, className, label }: { cols: number; className: string; label: string }) {
  const rows = 1584 / cols, u = 10, s = 8, id = `tf-wall-${cols}`
  return (
    <svg viewBox={`0 0 ${cols * u - 2} ${rows * u - 2}`} className={`w-full ${className}`} role="img" aria-label={label}>
      <defs><pattern id={id} width={u} height={u} patternUnits="userSpaceOnUse"><rect width={s} height={s} style={{ fill: REST }} /></pattern></defs>
      <g className="tf-down">
        <rect width={cols * u} height={(rows - 1) * u} fill={`url(#${id})`} />
        <rect y={(rows - 1) * u} width={(cols - 34) * u} height={u} fill={`url(#${id})`} />
      </g>
      <g className="tf-squares" data-last="">
        {Array.from({ length: 34 }, (_, i) => <rect key={i} x={(cols - 34 + i) * u} y={(rows - 1) * u} width={s} height={s} style={{ fill: PURPLE }} />)}
      </g>
    </svg>
  )
}

/** The loss of run 4 over its steps. As wide as its place, so the words keep their size. */
function Loss({ loss, zh }: { loss: [number, number][]; zh: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(360)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const H = 220, L = 30, R = 8, T = 10, B = 26
  const px = (e: number) => L + (e / 2) * (w - L - R)
  const py = (v: number) => T + (1 - v / 0.7) * (H - T - B)
  const line = (p: [number, number][]) => p.map(([e, v]) => `${px(e).toFixed(1)},${py(v).toFixed(1)}`).join(" ")
  const cut = loss.findIndex(([e]) => e > 1)
  const text = "fill-muted-foreground text-[12px] tabular-nums"
  return (
    <div ref={box}>
      <svg viewBox={`0 0 ${w} ${H}`} className="block w-full" role="img" aria-label={zh ? "訓練損失從第 1 步的 0.58 降到第一個 epoch 結束時約 0.12，第二個 epoch 大致持平" : "The training loss falls from 0.58 at the first step to about 0.12 at the end of epoch 1 and stays about level in epoch 2"}>
        {[0, 0.2, 0.4, 0.6].map((t) => (
          <g key={t}>
            <line x1={L} x2={w - R} y1={py(t)} y2={py(t)} className="stroke-border" />
            <text x={L - 7} y={py(t) + 4} textAnchor="end" className={text}>{t}</text>
          </g>
        ))}
        <text x={px(0)} y={H - 6} className={text}>0</text>
        <text x={px(1)} y={H - 6} textAnchor="middle" className={text}>{EPOCH}</text>
        <text x={px(2)} y={H - 6} textAnchor="end" className={text}>{zh ? "1,134 步" : "1,134 steps"}</text>
        <line x1={px(1)} x2={px(1)} y1={T} y2={H - B} className="stroke-muted-foreground" strokeDasharray="4 4" />
        <text x={px(1) + 8} y={py(0.6) + 18} className="fill-foreground text-[13px] font-semibold">{zh ? "採用的 epoch 1" : "The epoch kept"}</text>
        <text x={px(1) + 8} y={py(0.6) + 35} className={text}>{zh ? "第二個 epoch 未採用" : "Epoch 2 was not used"}</text>
        <g className="tf-right tf-slow" data-last="">
          <polyline points={line(loss.slice(cut - 1))} fill="none" style={{ stroke: "var(--chart-rest-dot)" }} strokeWidth="2" strokeLinejoin="round" />
          <polyline points={line(loss.slice(0, cut))} fill="none" style={{ stroke: PURPLE }} strokeWidth="2" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  )
}

function Score({ title, better, max, digits, before, after, change, names, last }: { title: string; better: string; max: number; digits: number; before: number; after: number; change: string; names: [string, string]; last?: boolean }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3 text-[13px] text-muted-foreground"><span className="font-semibold text-foreground">{title}</span>{better}</p>
      {([[names[0], before, REST], [names[1], after, PURPLE]] as const).map(([name, v, c], i) => (
        <div key={name} className="mt-2 grid grid-cols-[minmax(0,1fr)_3rem] items-center gap-x-2 text-[13px] leading-5">
          <span className={`col-span-2 ${i ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{name}</span>
          <span className="block h-3.5" aria-hidden="true"><span className={`block h-full ${i ? "tf-right" : ""}`} data-last={i && last ? "" : undefined} style={{ width: `${(v / max) * 100}%`, background: c }} /></span>
          <span className={`text-right tabular-nums ${i ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{v.toFixed(digits)}</span>
        </div>
      ))}
      <p className="mt-2 text-[13px] font-semibold text-foreground">{change}</p>
    </div>
  )
}

export function TrainingFigure({ zh, loss }: { zh: boolean; /** Run 4: [epoch, loss], every 20 steps. */ loss: [number, number][] }) {
  const b = (en: string, z: string) => (zh ? z : en)
  const root = useRef<HTMLDivElement>(null)
  const seen = useRef(new Set<number>())
  const [states, setStates] = useState<State[]>(Array(STEPS).fill("done"))
  const [moves, setMoves] = useState<boolean | null>(null)
  const [paused, setPaused] = useState(false)

  // The next step that waits and is in view, when nothing else is playing.
  const next = (s: State[]): State[] => {
    if (s.includes("play")) return s
    const i = s.findIndex((x, k) => x === "wait" && seen.current.has(k))
    return i < 0 ? s : s.map((x, k) => (k === i ? "play" : x))
  }

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setMoves(false); return }
    setMoves(true)
    setStates(Array(STEPS).fill("wait"))
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        const k = Number((e.target as HTMLElement).dataset.step) - 1
        if (e.isIntersecting) seen.current.add(k)
        else seen.current.delete(k)
      }
      setStates(next)
    }, { threshold: 0.6 })
    root.current!.querySelectorAll("[data-step]").forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [])

  const ended = (e: React.AnimationEvent) => {
    const el = e.target as Element
    if (!el.hasAttribute("data-last")) return
    const k = Number(el.closest<HTMLElement>("[data-step]")!.dataset.step) - 1
    setStates((s) => (s[k] === "play" ? next(s.map((x, i) => (i === k ? "done" : x))) : s))
  }
  // Two frames apart, so that a step that plays now starts again.
  const again = (to: (s: State[]) => State[], then: (s: State[]) => State[]) => {
    setPaused(false)
    setStates(to)
    requestAnimationFrame(() => requestAnimationFrame(() => setStates(then)))
  }
  const choose = (k: number) => {
    root.current!.querySelector(`[data-step="${k + 1}"]`)!.scrollIntoView({ block: "nearest" })
    again((s) => s.map((x, i) => (i === k ? "wait" : x === "play" ? "done" : x)), (s) => s.map((x, i) => (i === k ? "play" : x)))
  }

  const names = [b("Sound", "聲音"), b("Encoder", "編碼器"), b("Parameters", "參數"), b("Training", "訓練"), b("Result", "結果"), b("Size", "規模")]
  const button = "inline-flex h-11 items-center gap-2 rounded-[11px] bg-[#ebebee] px-4 dark:bg-[#303030] text-sm font-semibold text-foreground hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-50"
  const score = b("Development set, 300 windows", "開發集，300 個視窗")
  const models: [string, string] = ["Breeze-ASR-25", "VoiceTecx-zh-TW"]

  return (
    <ChartFigure
      title={b("Training of VoiceTecx-zh-TW in six steps", "VoiceTecx-zh-TW 的訓練，六個步驟")}
      sub={b("34.1 M parameters were added and trained; the 1.55 B of Breeze-ASR-25 stayed frozen. Punctuation F1 rose from 11.5 to 91.3, and the character error rate rose from 3.12% to 3.61%.", "加入並訓練 3,410 萬個參數，Breeze-ASR-25 原有的 15.5 億個參數維持凍結。標點 F1 由 11.5 升到 91.3，字元錯誤率也由 3.12% 升到 3.61%。")}
      note={
        <>
          {b(
            "Steps 3 to 6 follow Tables 1, 2, 7 and 9 and Fig. 4 of the paper; the loss curve is read from the published figure, one point every 20 steps. The sizes in steps 1 and 2 are not in the paper: they come from the ",
            "步驟 3 到 6 依論文的表 1、2、7、9 與圖 4；損失曲線由已發表的圖讀出，每 20 步一點。步驟 1 與 2 的大小不在論文中，取自 ",
          )}
          <a className="underline underline-offset-2 hover:text-foreground" href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25/blob/main/config.json" target="_blank" rel="noopener noreferrer">{b("public configuration of Breeze-ASR-25", "Breeze-ASR-25 的公開設定檔")}</a>
          {b(
            ". The recording in step 1 is an example from ",
            "。步驟 1 的錄音是範例，取自 ",
          )}
          <a className="underline underline-offset-2 hover:text-foreground" href="https://huggingface.co/datasets/google/fleurs" target="_blank" rel="noopener noreferrer">FLEURS</a>
          {b(
            " (Google, CC BY 4.0) and was not used in training. The drawing takes seconds; training run 4 took about 1.4 hours.",
            "（Google，CC BY 4.0），沒有用於訓練。動畫只有幾秒，第 4 次訓練實際約 1.4 小時。",
          )}
        </>
      }
    >
      {/* The place of the buttons is kept until the page knows whether the figure may move. */}
      {moves !== false && (
        <div className={`mb-7 flex flex-wrap gap-2 print:hidden [@media(scripting:none)]:hidden ${moves ? "" : "invisible"}`}>
          <button type="button" className={button} disabled={!states.includes("play")} onClick={() => setPaused(!paused)}>
            {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}{paused ? b("Play", "播放") : b("Pause", "暫停")}
          </button>
          <button type="button" className={button} onClick={() => again(() => Array(STEPS).fill("wait"), next)}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />{b("Replay", "重播")}
          </button>
          <div className="flex gap-1 max-sm:w-full" role="group" aria-label={b("Play one step", "播放單一步驟")}>
            {names.map((name, k) => (
              <button key={k} type="button" title={name} aria-label={b(`Play step ${k + 1}: ${name}`, `播放步驟 ${k + 1}：${name}`)} aria-current={states[k] === "play" ? "step" : undefined} onClick={() => choose(k)} className="h-11 min-w-10 rounded-[11px] bg-[#ebebee] px-3 dark:bg-[#303030] text-sm font-semibold tabular-nums text-foreground hover:bg-foreground hover:text-background aria-[current]:bg-foreground aria-[current]:text-background max-sm:flex-1">
                {k + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={root} data-paused={paused ? "" : undefined} onAnimationEnd={ended} className="grid gap-x-10 gap-y-9 md:grid-cols-2">
        <Panel n={1} state={states[0]} title={b("Conversion of sound to a spectrogram", "聲音轉換為頻譜圖")} sub={b("A recording, padded with silence to 30 s (480,000 samples), becomes 80 frequency bands × 3,000 frames.", "錄音以靜音補到 30 秒（480,000 個取樣點），再轉成 80 個頻帶 × 3,000 個音框。")}>
          <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="block h-14 w-full" role="img" aria-label={b("Loudness of a 26-second Mandarin recording over time, with silence up to 30 seconds", "一段 26 秒華語錄音隨時間變化的音量，之後以靜音補到 30 秒")}>
            <path className="tf-right" d={WAVE.map((v, i) => `M${i + 0.5} ${(30 - v * 0.29 - 0.4).toFixed(1)}V${(30 + v * 0.29 + 0.4).toFixed(1)}`).join("")} fill="none" style={{ stroke: "var(--chart-rest-dot)" }} strokeWidth="0.7" />
          </svg>
          <p className="mt-2 text-[12px] text-muted-foreground">{b("8,000 Hz at the top", "上端 8,000 Hz")}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/research/training-spectrogram.png" width={300} height={80} loading="lazy" decoding="async" data-last="" className="tf-right tf-late block h-40 w-full [image-rendering:pixelated]" alt={b("Spectrogram of a 26-second Mandarin recording, then silence up to 30 seconds", "一段 26 秒華語錄音的頻譜圖，之後以靜音補到 30 秒")} />
          <p className="text-[12px] text-muted-foreground">{b("0 Hz at the bottom", "下端 0 Hz")}</p>
          <div className="mt-2 flex items-center justify-between text-[12px] tabular-nums text-muted-foreground">
            <span>0</span>
            <span className="flex items-center gap-2">−80 dB<span className="h-2.5 w-20 border border-border" style={{ background: `linear-gradient(to right, transparent, ${PURPLE})` }} aria-hidden="true" />0 dB</span>
            <span>{b("30 s", "30 秒")}</span>
          </div>
        </Panel>

        <Panel n={2} state={states[1]} title={b("Output of the frozen encoder", "凍結編碼器的輸出")} sub={b("For one window, the encoder gives 1,500 time steps × 1,280 values. Training does not change the encoder.", "編碼器對一個視窗輸出 1,500 個時間點 × 1,280 個數值。訓練不會改變編碼器。")}>
          {/* 25 × 20 squares of 60 × 64: the true proportion of 1,500 × 1,280. */}
          <svg viewBox="0 0 250 213" className="mx-auto block h-[232px] max-w-full" role="img" aria-label={b("The frozen encoder's output, 1,500 time steps wide and 1,280 values high", "凍結的編碼器輸出：寬 1,500 個時間點，高 1,280 個數值")}>
            <defs><pattern id="tf-enc" width="10" height="10.65" patternUnits="userSpaceOnUse"><rect width="8.6" height="9.2" style={{ fill: REST }} /></pattern></defs>
            <rect className="tf-right" data-last="" width="250" height="213" fill="url(#tf-enc)" />
          </svg>
          <p className="mt-2 text-center text-[12px] text-muted-foreground">{b("In this schematic, one square stands for 60 time steps × 64 values.", "此為示意圖，一格代表 60 個時間點 × 64 個數值。")}</p>
        </Panel>

        <Panel n={3} wide state={states[2]} title={b("Trained parameters", "訓練的參數")} sub={b("One square is 1 million parameters.", "一格代表 100 萬個參數。")}>
          <Wall cols={72} className="hidden sm:block" label={b("34.1 million trained parameters beside 1,550 million frozen ones", "3,410 萬個訓練的參數，與 15.5 億個凍結的參數並列")} />
          <Wall cols={44} className="sm:hidden" label={b("34.1 million trained parameters beside 1,550 million frozen ones", "3,410 萬個訓練的參數，與 15.5 億個凍結的參數並列")} />
          <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-1.5 text-[13px] text-foreground">
            <li className="flex items-center gap-2"><span className="h-3 w-3 shrink-0" style={{ background: REST }} aria-hidden="true" />{b("Frozen parameters of Breeze-ASR-25, 1.55 B", "Breeze-ASR-25 的凍結參數，15.5 億個")}</li>
            <li className="flex items-center gap-2"><span className="h-3 w-3 shrink-0" style={{ background: PURPLE }} aria-hidden="true" /><b className="font-semibold">{b("Trained LoRA parameters in the decoder, 34.1 M (2.2%)", "解碼器中訓練的 LoRA 參數，3,410 萬個（2.2%）")}</b></li>
          </ul>
        </Panel>

        <Panel n={4} state={states[3]} title={b("Training loss of run 4", "訓練損失的變化")} sub={b("Lower means fewer wrong guesses of the next token. The model after 567 steps was kept.", "圖為第 4 次訓練。數值越低，代表猜錯下一個 token 的情形越少。採用第 567 步之後的模型。")}>
          <Loss loss={loss} zh={zh} />
        </Panel>

        <Panel n={5} state={states[4]} title={b("Development scores before and after training", "訓練前後的開發集分數")} sub={score}>
          <div className="space-y-6">
            <Score title={b("Punctuation F1", "標點 F1")} better={b("higher is better", "越高越好")} max={100} digits={1} before={11.5} after={91.3} change={b("79.8 points higher, which is better", "上升 79.8 分，表現變好")} names={models} />
            <Score title={b("Character error rate, %", "字元錯誤率，%")} better={b("lower is better", "越低越好")} max={4} digits={2} before={3.12} after={3.61} change={b("0.49 points higher, which is worse", "上升 0.49 個百分點，表現變差")} names={models} last />
          </div>
        </Panel>

        <Panel n={6} wide state={states[5]} title={b("Size of the training run", "訓練的規模")} sub={b("The released model comes from run 4.", "發布的模型來自第 4 次訓練。")}>
          <dl className="tf-right grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4" data-last="">
            {[
              [b("43.9 hours", "43.9 小時"), b("of public and synthetic speech", "公開錄音與合成語音")],
              [b("567 steps", "567 步"), b("of 32 windows each, one epoch", "每步 32 個視窗，一個 epoch")],
              [b("1 GPU", "1 張 GPU"), "NVIDIA RTX 3090, 24 GB"],
              [b("About 1.4 hours", "約 1.4 小時"), b("for the whole run, two epochs", "整次訓練，兩個 epoch")],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{v}</dt><dd className="text-xl font-semibold tabular-nums tracking-tight text-foreground sm:text-2xl">{k}</dd></div>
            ))}
          </dl>
        </Panel>
      </div>
    </ChartFigure>
  )
}
