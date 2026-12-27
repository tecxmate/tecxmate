import curriculum from "@/content/learn/curriculum.json"
import { SHOW_LEARN, SHOW_LEARN_DRAFTS } from "./features"
import { toLesson, type LearnLink, type LearnTrack, type LessonFile } from "./learn-lesson"

/**
 * TECXMATE Learn (/learn): the menu comes from content/learn/curriculum.json and each page from its own file. A lesson
 * appears once its file exists and is not a draft; on a preview, drafts appear too, marked as such.
 */
type Context = { keys(): string[]; (key: string): LessonFile | { default: LessonFile } }
const context = (require as unknown as { context(dir: string, deep: boolean, match: RegExp): Context }).context("../content/learn/lessons", false, /\.json$/)

const FILES = new Map<string, LessonFile>()
for (const key of context.keys()) {
  const loaded = context(key)
  const file = "default" in loaded ? loaded.default : loaded
  if (SHOW_LEARN && (!file.draft || SHOW_LEARN_DRAFTS)) FILES.set(file.slug, file)
}

const link = (file: LessonFile): LearnLink => {
  const { slug, draft, text } = toLesson({ slug: file.slug, draft: file.draft, title: file.title, summary: file.summary })
  return { slug, draft, title: { en: text.en.title, zh: text.zh.title }, summary: { en: text.en.summary, zh: text.zh.summary } }
}

/** The tracks in order, without tracks that have nothing to show yet. */
export const LEARN_TRACKS: LearnTrack[] = curriculum.tracks
  .map((track) => ({ ...track, lessons: track.lessons.flatMap((slug) => (FILES.has(slug) ? [link(FILES.get(slug)!)] : [])) }))
  .filter((track) => track.lessons.length > 0)

const ORDER = LEARN_TRACKS.flatMap((track) => track.lessons)

/** A lesson with its place in the menu, or null when it is unknown, not in the menu, or a draft on the public site. */
export function learnPage(slug: string) {
  const i = ORDER.findIndex((l) => l.slug === slug)
  if (i < 0) return null
  const file = FILES.get(slug)!
  return {
    lesson: toLesson(file),
    basics: (file.basics ?? []).flatMap((s) => ORDER.filter((l) => l.slug === s)),
    previous: ORDER[i - 1] ?? null,
    next: ORDER[i + 1] ?? null,
  }
}

export const learnSlugs = (): string[] => ORDER.map((l) => l.slug)
