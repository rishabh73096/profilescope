"use client";

import { ArrowUpRight } from "lucide-react";
import { MotionButton, MotionReveal } from "@/components/ui/MotionPrimitives";

export function CTASection() {
  const handleScrollToInput = () => {
    const input = document.getElementById("profile-url-input");
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        (input as HTMLInputElement).focus();
      }, 350);
    }
  };

  return (
    <section className="bg-[var(--bg-canvas)] py-16 sm:py-20">
      <MotionReveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Ready to explore a profile?
          </h2>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Start with a GitHub or LinkedIn profile and discover a clearer
            picture of professional experience and technical capabilities.
          </p>
        </div>

        <MotionButton>
          <button
            type="button"
            onClick={handleScrollToInput}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 cursor-pointer"
          >
            <span>Analyze a Profile</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </MotionButton>
      </MotionReveal>
    </section>
  );
}
