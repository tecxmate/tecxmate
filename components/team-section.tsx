"use client"

import { useEffect, useState } from "react"
import { Linkedin, GraduationCap, Building2 } from "lucide-react"
import Image from "next/image"
import { useLanguage } from "@/components/language-provider"
import type { TeamMember } from "@/lib/site-content"

// SSR fallback — keeps the section populated before the live content arrives and if the API fails.
const DEFAULT_TEAM: TeamMember[] = [
  {
    id: "nikolas",
    name: "Nikolas Doan 段皇方",
    role: { en: "CEO", vi: "", zh: "CEO" },
    description: {
      en: "MSc AI/Robotics (NTU, exp. '26). Former Google Cloud Startups. CEO TECXMATE.COM",
      vi: "",
      zh: "NTU 人工智慧／機器人碩士（預計 2026 年取得）。前 Google Cloud Startups。TECXMATE.COM 執行長",
    },
    photo: "/avatars/niko_ava_color.jpg",
    linkedin: "https://www.linkedin.com/in/nikolasdoan/",
    twitter:
      "https://scholar.google.com/citations?user=ffn9iV8AAAAJ&hl=en",
    socialIcon: "academic",
  },
  {
    id: "brian",
    name: "Brian Nguyen 阮文貴",
    role: { en: "CTO", vi: "", zh: "CTO" },
    description: {
      en: "MS Gamification Engineering (NTUST, exp. '27). Built 3+ apps on App Store. Specialist in game mechanics for learning.",
      vi: "",
      zh: "NTUST 遊戲化工程碩士（預計 2027 年取得）。已在 App Store 推出 3 款以上應用程式。專長為學習導向的遊戲機制。",
    },
    photo: "/avatars/brian_avatar.png",
    linkedin: "https://www.linkedin.com/in/brian-nguyen-587825235/",
    twitter: "https://www.tecxmate.com",
    socialIcon: "company",
  },
  {
    id: "andrea",
    name: "Andrea Peretto",
    role: { en: "Business Developer", vi: "", zh: "業務開發" },
    description: { en: "", vi: "", zh: "" },
    photo: "/avatars/peretto_avatar.JPG",
    linkedin: "https://vn.linkedin.com/in/peretto-andrea-53624738",
    twitter: "https://www.tecxmate.com",
    socialIcon: "company",
  },
]

const HIDDEN_TEAM_MEMBER_IDS = new Set(["jane", "lynn"])

/**
 * Titles set in code win over the admin content, which still stores the old
 * "CEO & CFO" / "CTO & COO" (Niko, 2026-11-18). Remove an entry once Admin
 * matches it.
 */
const ROLE_OVERRIDES: Record<string, TeamMember["role"]> = {
  nikolas: { en: "CEO", vi: "", zh: "CEO" },
  brian: { en: "CTO", vi: "", zh: "CTO" },
}

function visibleTeamMembers(teamMembers: TeamMember[]) {
  return teamMembers
    .filter((member) => !HIDDEN_TEAM_MEMBER_IDS.has(member.id))
    .map((member) => (ROLE_OVERRIDES[member.id] ? { ...member, role: ROLE_OVERRIDES[member.id] } : member))
}

/** Names are stored as "Nikolas Doan 段皇方". English pages show the first part only (Niko, 2026-12-29). */
const shownName = (name: string, language: string) => (language === "zh" ? name : name.replace(/\s*[\u3400-\u9fff]+\s*$/, ""))

function teamPhotoClassName(memberId: string) {
  const baseClassName = "w-full h-full object-cover object-center"

  if (memberId === "andrea") {
    return `${baseClassName} scale-[1.3] -translate-y-[13%]`
  }

  return baseClassName
}

export function TeamSection() {
  const { t, language } = useLanguage()
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(visibleTeamMembers(DEFAULT_TEAM))

  useEffect(() => {
    fetch("/api/content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (Array.isArray(c?.team)) setTeamMembers(visibleTeamMembers(c.team))
      })
      .catch(() => {})
  }, [])

  return (
      <section id="team" className="bg-primary py-24 md:py-28 lg:py-32">
        <div className="container px-4 md:px-6 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold md:text-4xl lg:text-5xl tracking-tight text-white" suppressHydrationWarning>{t("team_heading")}</h2>
          </div>

          {/* Centred row of equal cards: any number of members spreads evenly instead of filling a fixed grid from the left. */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {teamMembers.map((member) => (
              <div key={member.id} className="w-[calc(50%-0.5rem)] md:w-60">
                <div
                  className="rounded-none bg-card overflow-hidden h-full"
                >
                  <div className="w-full aspect-[3/4] overflow-hidden bg-[#f5f5f7]">
                    <Image
                      src={member.photo}
                      alt={shownName(member.name, language)}
                      width={600}
                      height={800}
                      className={teamPhotoClassName(member.id)}
                    />
                  </div>
                  <div className="p-3 md:p-4 text-center">
                    <h3 className="text-sm md:text-base font-semibold text-foreground mb-1">{shownName(member.name, language)}</h3>
                    <p className="text-xs md:text-sm text-primary font-medium mb-2">{member.role[language] || member.role.en}</p>
                    <div className="flex items-center justify-center gap-2">
                      {member.linkedin && (
                        <a
                          href={member.linkedin}
                          aria-label="LinkedIn"
                          className="p-2 rounded-[8px] bg-muted hover:bg-muted/80 transition-colors"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Linkedin className="h-5 w-5 text-muted-foreground" strokeWidth={1.25} />
                        </a>
                      )}
                      {member.twitter && (
                        <a
                          href={member.twitter}
                          aria-label={member.socialIcon === 'company' ? 'Company' : 'Academic'}
                          className="p-2 rounded-[8px] bg-muted hover:bg-muted/80 transition-colors"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {member.socialIcon === 'company' ? (
                            <Building2 className="h-5 w-5 text-muted-foreground" strokeWidth={1.25} />
                          ) : (
                            <GraduationCap className="h-5 w-5 text-muted-foreground" strokeWidth={1.25} />
                          )}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
  )
}
