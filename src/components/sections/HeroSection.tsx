import { Spotlight } from "@/components/ui/spotlight-new";
import { ProfileUrlInput } from "@/components/profile/ProfileUrlInput";

export function HeroSection() {
  return (
    <section
      id="hero-analyzer"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[#080B12] pt-20 pb-24 sm:pt-28 sm:pb-32"
    >
      {/* Subtle grid background with radial fade */}
      <div
        aria-hidden="true"
        className="bg-subtle-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_55%,transparent_100%)]"
      />

      {/* Aceternity Spotlight */}
      <Spotlight
        gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, rgba(59, 130, 246, 0.14) 0, rgba(59, 130, 246, 0.04) 50%, rgba(59, 130, 246, 0) 80%)"
        gradientSecond="radial-gradient(50% 50% at 50% 50%, rgba(139, 92, 246, 0.10) 0, rgba(59, 130, 246, 0.03) 80%, transparent 100%)"
        gradientThird="radial-gradient(50% 50% at 50% 50%, rgba(59, 130, 246, 0.08) 0, rgba(139, 92, 246, 0.02) 80%, transparent 100%)"
        translateY={-300}
        duration={9}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111827]/80 px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.18em] text-[#3B82F6] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
          PROFESSIONAL PROFILE INTELLIGENCE
        </p>

        <h1 className="mt-7 text-4xl font-semibold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
          One Profile. A{" "}
          <span className="bg-gradient-to-r from-[#3B82F6] via-blue-400 to-[#8B5CF6] bg-clip-text text-transparent">
            Complete Picture.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          Explore professional backgrounds, technical skills, developer
          activity, and project portfolios from LinkedIn and GitHub profiles.
        </p>

        <div className="mt-10">
          <ProfileUrlInput />
        </div>

        <p className="mt-10 text-xs tracking-wide text-slate-500">
          Designed for recruiters, HR teams, hiring managers, developers, and
          technical leads.
        </p>
      </div>
    </section>
  );
}
