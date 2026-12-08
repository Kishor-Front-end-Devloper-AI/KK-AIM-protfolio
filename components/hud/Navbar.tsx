"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Globe, Sparkles } from "lucide-react";
import { CANDIDATE, STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";

export function Navbar() {
  const pathname = usePathname();
  const { resumeOpen, setResumeOpen } = usePortfolio();

  return (
    <header className="no-print fixed top-0 left-0 right-0 z-30 border-b border-white/10 bg-[#0B0E11]/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-4 lg:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2 group">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-sky-400/40 bg-sky-400/10 text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-semibold tracking-wider text-slate-50 uppercase">
              {CANDIDATE.name}
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">
              AI &amp; ML · 82.0%
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary stage navigation">
          {STAGES.map((stage) => {
            const active = pathname === stage.route;
            return (
              <Link
                key={stage.id}
                href={stage.route}
                onClick={() => resumeOpen && setResumeOpen(false)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-[11px] tracking-tight transition ${
                  active && !resumeOpen
                    ? "border border-sky-400/40 bg-sky-400/15 text-sky-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`}
              >
                {stage.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center rounded-lg border border-white/10 bg-[#161B22]/90 p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setResumeOpen(false)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 transition ${
              !resumeOpen
                ? "bg-sky-400/20 text-sky-300"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Globe className="h-3 w-3 shrink-0" />
            <span className="sm:hidden">3D</span>
            <span className="hidden sm:inline">3D WORLD</span>
          </button>
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 transition ${
              resumeOpen
                ? "bg-emerald-400/20 text-emerald-300"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <FileText className="h-3 w-3 shrink-0" />
            <span className="sm:hidden">RESUME</span>
            <span className="hidden sm:inline">CLASSIC RESUME</span>
          </button>
        </div>
      </div>
    </header>
  );
}
