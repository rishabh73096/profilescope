"use client";

import { ArrowUpRight } from "lucide-react";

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
    <section className="relative overflow-hidden bg-[#080B12] py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(59,130,246,0.08),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
          Ready to explore a profile?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          Start with a LinkedIn or GitHub profile and discover a clearer picture
          of professional experience and technical capabilities.
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleScrollToInput}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#3B82F6] px-6 text-sm font-medium text-white shadow-lg shadow-[#3B82F6]/20 transition-colors hover:bg-[#2563EB] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
          >
            <span>Analyze a Profile</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
