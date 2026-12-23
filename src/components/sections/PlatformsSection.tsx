import { Check, Info } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/profile/PlatformIcons";
import { MotionReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";

const PLATFORMS = [
  {
    id: "linkedin",
    name: "LinkedIn",
    urlPattern: "linkedin.com/in/username",
    summary: "Import career history via PDF export, manual entry, or OAuth.",
    icon: LinkedInIcon,
    items: [
      "Work experience",
      "Education",
      "Skills",
      "Certifications",
    ],
  },
  {
    id: "github",
    name: "GitHub",
    urlPattern: "github.com/username",
    summary: "Read public repositories, languages, and activity via REST API.",
    icon: GitHubIcon,
    items: [
      "Public repositories",
      "Programming languages",
      "Stars and forks",
      "Recent public events",
    ],
  },
];

export function PlatformsSection() {
  return (
    <section
      id="product"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <SectionHeading
            eyebrow="Supported Sources"
            title="GitHub and LinkedIn, side by side."
            description="Use either source on its own or combine both into one report."
          />
        </MotionReveal>

        <div className="mt-8 grid grid-cols-1 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {PLATFORMS.map((platform) => {
            const Icon = platform.icon;
            return (
              <article key={platform.id} className="p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                    <Icon className="h-4 w-4 text-[var(--text-primary)]" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {platform.name}
                    </h3>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      {platform.urlPattern}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  {platform.summary}
                </p>

                <ul className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-4">
                  {platform.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs text-[var(--text-primary)] sm:text-sm"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="mt-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
          <span>Data availability depends on public access and user consent.</span>
        </p>
      </div>
    </section>
  );
}
