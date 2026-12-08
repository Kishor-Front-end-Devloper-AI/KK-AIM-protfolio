"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";

export function StageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const { resumeOpen } = usePortfolio();

  const currentIndex = Math.max(
    0,
    STAGES.findIndex((s) => s.route === pathname)
  );
  const prevStage = STAGES[(currentIndex - 1 + STAGES.length) % STAGES.length];
  const nextStage = STAGES[(currentIndex + 1) % STAGES.length];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (resumeOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        router.push(nextStage.route);
      } else if (e.key === "ArrowLeft") {
        router.push(prevStage.route);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nextStage.route, prevStage.route, resumeOpen, router]);

  return (
    <div className="no-print pointer-events-none fixed bottom-3 left-0 right-0 z-30 flex justify-center px-3">
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0E11]/80 px-2.5 py-1.5 backdrop-blur-md shadow-xl">
        <Link
          href={prevStage.route}
          className="flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3 w-3" />
          <span className="hidden sm:inline">PREV</span>
        </Link>

        <div className="flex items-center gap-1 border-x border-white/10 px-2">
          {STAGES.map((s, idx) => {
            const active = idx === currentIndex;
            return (
              <Link
                key={s.id}
                href={s.route}
                title={s.label}
                className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] transition ${
                  active
                    ? "bg-slate-100 font-semibold text-[#0B0E11]"
                    : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
                }`}
              >
                {s.index}
              </Link>
            );
          })}
        </div>

        <Link
          href={nextStage.route}
          className="flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <span className="hidden sm:inline">NEXT</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
