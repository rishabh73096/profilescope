import { Check, Info } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GitHubIcon, LinkedInIcon } from "@/components/profile/PlatformIcons";

const PLATFORMS = [
  {
    id: "linkedin",
    name: "LinkedIn Profile Analysis",
    urlPattern: "linkedin.com/in/username",
    summary:
      "Structured career context to evaluate role progression, domain depth, and credentials.",
    icon: LinkedInIcon,
    iconColor: "text-[#3B82F6]",
    accentBorder: "hover:border-[#3B82F6]/35",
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
      "Technical signal extracted from public codebases, language footprint, and open-source work.",
    icon: GitHubIcon,
    iconColor: "text-[#F8FAFC]",
    accentBorder: "hover:border-white/25",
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
      className="border-b border-white/[0.06] bg-[#080B12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Supported Platforms"
          title="Two primary sources of professional signal."
          description="Analyze professional profiles, explore developer projects, and discover technical skills through one intelligent platform."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {PLATFORMS.map((platform) => {
            const Icon = platform.icon;
            return (
              <article
                key={platform.id}
                className={`flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111827]/70 p-7 transition-colors sm:p-8 ${platform.accentBorder}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-[#080B12]">
                        <Icon className={`h-5 w-5 ${platform.iconColor}`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-[#F8FAFC]">
                          {platform.name}
                        </h3>
                        <p className="font-mono text-xs text-slate-400">
                          {platform.urlPattern}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-slate-400">
                    {platform.summary}
                  </p>

                  <ul className="mt-6 grid grid-cols-1 gap-2.5 border-t border-white/[0.06] pt-6 sm:grid-cols-2">
                    {platform.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm text-slate-200"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#111827]/40 px-4 py-3 text-xs text-slate-400 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6] sm:mt-0" />
          <p>
            Actual data availability depends on public access and authorized
            integrations.
          </p>
        </div>
      </div>
    </section>
  );
}
