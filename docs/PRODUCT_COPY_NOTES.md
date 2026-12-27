# Why the product pages read as they do

The words are in `content/products/<id>.json`. JSON has no comments, so the reasons are here. Read the product's
entry before changing its text, by hand or by agent. Add a fact only with a source.

**All products**
- Plain sentences, subject first; no reversed grammar such as "Honoured everywhere" (Niko, 2026-12-14).
- "One group only, always open" (Niko, 2026-11-29): features, test results and privacy repeated the page above.

**BizMap** (`tecxmap`)
- Renamed from TecxMap (Niko, 2026-12-15, bizmap D475): BizMap · Taiwan Business Map / 商業地圖 · 台灣商業地圖.

**CoreTecx**
- DataTecx reframed as enterprise AI infrastructure, with DataTecx as the data layer inside it (Niko, 2026-11-30).
  Only facts already public for DataTecx and VoiceTecx Enterprise; no test scores, no pilots.

**AlphaTecx**
- "Built to run every trading day" comes from the News post "AlphaTecx brings Taiwan's market data to AI agents",
  checked against tecxmate/alphatecx.

**VoiceTecx** (`voicetecx`; briefly named SkyTecx in December 2026), owned by the VoiceTecx session
- Every row traces to tecxmate/voicetecx (WEBSITE-FACTCHECK.md, eval/results-apple-niko.md).
- The icon is the white mark on the app's dark tile (Niko, 2026-11-29: the Liquid Glass PNG showed a box in Safari).
- Tagline: Niko, 2026-12-22. "Transcription" means audio files (.txt, .srt); "Meeting" returns only when the app
  records and transcribes meetings itself.
- Status: launch shape A (docs/launch/LAUNCH-PLAN.md, 2026-12-22): VoiceTecx 1.0, free during launch; Windows stays a beta.
  Whether Windows shows at launch is Niko's open decision.
- Buttons keep their order: the first two are buttons, the others text links (components/voicetecx-hero.tsx).
  Download uses our own address, which sends people to the current file (app/products/voicetecx/download). The Windows
  link must match `VOICETECX_WIN_ZIP` in lib/product-specs.ts. No payment at launch, so the waitlist takes that place.
- Put away (Niko, 2026-11-29): "Free use: unlimited for 7 days, then 30 minutes of speech a month".
- Mac and Windows side by side (Niko, 2026-12-05); Windows facts are from the zip's README.txt (12-04). One row for the
  chip that does the work (Niko, 2026-12-22).

**VoiceTecx Enterprise** (`voicetecx-enterprise`)
- That name in both languages (Niko, 2026-12-23). Its words match app/lang `vte_*`. Facts: tecxmate/voicetecx
  DESKTOP-ENTERPRISE-PLAN.md and docs/SERVER-API.md. No specifications here: the page draws its own
  (components/voicetecx-enterprise.tsx).

**TecxWork**
- "Ready for audit day" comes from the News post "TECXMATE launches TecxWork, its hiring system".
