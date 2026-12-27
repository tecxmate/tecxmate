import type { Paper } from "@/lib/research-paper"

export const VOICETECX_ZH_TW: Paper = {
  id: "voicetecx-zh-tw",
  name: "VoiceTecx-zh-TW",
  kind: { en: "Speech-to-text model for Taiwan Mandarin", zh: "臺灣華語語音轉文字模型" },
  description: "A decoder-only LoRA fine-tune of MediaTek Breeze-ASR-25 that writes Taiwan-style punctuation: training data, method, results, error analysis, code and paper.",
  mark: "/products/voicetecx-mark.svg",
  cover: { src: "/news/introducing-voicetecx-light.jpg", width: 2400, height: 1350 },
  title: "VoiceTecx: Fine-Tuning MediaTek Breeze-ASR-25 to Punctuate Taiwan Mandarin with a Decoder-Only LoRA",
  published: "2026-12-26",
  status: { en: "Preprint", zh: "預印本" },
  author: { name: { en: "Hoang-Phuong Doan", zh: "段皇方" }, citedAs: "H.-P. Doan", last: "Doan", first: "Hoang-Phuong", orcid: "https://orcid.org/0009-0000-5265-7918" },
  doi: "10.5281/zenodo.25640076",
  allVersions: "10.5281/zenodo.25640075",
  pdf: "https://zenodo.org/records/25640076/files/doan-2026-voicetecx-zh-tw.pdf?download=1",
  code: "https://github.com/tecxmate/voicetecx-paper",
}
