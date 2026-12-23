import { Check, Info } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/profile/PlatformIcons";
import { SectionHeading } from "@/components/ui/SectionHeading";

const PLATFORMS = [
  {
    id: "linkedin",
    name: "LinkedIn Profile Analysis",
    urlPattern: "linkedin.com/in/username",
    summary:
      "Structured career context imported via PDF export, manual entry, or official OAuth.",
    icon: LinkedInIcon,
    items: [
      "Professional experience",
      "Education",
      "Skills",
      "Career history",
      "Certifications",
    ],
  },
  {
    id: "github",
    name: "GitHub Profile Analysis",
    urlPattern: "github.com/username",
    summary:
      "Technical signal retrieved from public repositories, language byte counts, and public events.",
    icon: GitHubIcon,
    items: [
      "Public repositories",
      "Programming languages",
      "Stars and forks",
      "Development activity",
      "Project insights",
    ],
  },
];

export function PlatformsSection() {
  return (
    <section
      id="product"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Platform Support"
          title="Two primary sources of professional signal."
          description="Analyze public GitHub engineering activity alongside user-consented LinkedIn career records."
        />

        <div className="mt-10 grid grid-cols-1 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {PLATFORMS.map((platform) => {
            const Icon = platform.icon;
            return (
              <article key={platform.id} className="p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                    <Icon className="h-5 w-5 text-[var(--text-primary)]" />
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

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {platform.summary}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
                  {platform.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-[var(--text-primary)]"
                    >
                      <Check className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 text-xs text-[var(--text-muted)] sm:items-center">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)] sm:mt-0" />
          <p>
            Actual data availability depends on public access and authorized
            integrations.
          </p>
        </div>
      </div>
    </section>
  );
}
