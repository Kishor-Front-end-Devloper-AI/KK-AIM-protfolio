"use client";

import React from "react";
import { StageConfig } from "@/data/portfolioData";

const TONE_CLASSES = {
  emerald: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
  cyan: "border-sky-400/35 bg-sky-400/10 text-sky-300",
  amber: "border-amber-400/35 bg-amber-400/10 text-amber-300",
};

export function StageHudShell({
  stage,
  children,
}: {
  stage: StageConfig;
  children?: React.ReactNode;
}) {
  return (
    <main className="no-print pointer-events-none relative z-20 h-screen w-full overflow-hidden pt-14 pb-20 lg:pb-16">
      {/* Desktop: strict left 36% column, unobstructed right 64% 3D showcase.
          Mobile: top 34vh reserved for 3D scene, bottom sheet safely above StageSwitcher. */}
      <div className="flex h-full flex-col justify-end px-3 pt-[33vh] lg:w-[37%] lg:max-w-[490px] lg:justify-between lg:px-6 lg:pt-4">
        <section className="obsidian-scroll pointer-events-auto max-h-[42vh] overflow-y-auto rounded-2xl border border-[#161B22] bg-[#0B0E11]/82 p-4 backdrop-blur-xl shadow-2xl lg:max-h-[calc(100vh-11.5rem)] lg:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] tracking-wider text-sky-400 uppercase">
              {stage.semester}
            </span>
            <span className="rounded border border-white/10 bg-[#161B22] px-2 py-0.5 font-mono text-[10px] text-slate-300">
              STAGE {stage.index} / 05
            </span>
          </div>

          <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-50 lg:text-2xl">
            {stage.title}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-400">{stage.subtitle}</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">{stage.description}</p>

          {children && <div className="mt-4 space-y-3">{children}</div>}
        </section>

        {/* Bottom KPI Strip pinned under left column on desktop */}
        <div className="pointer-events-auto mt-3 hidden grid-cols-3 gap-2 lg:grid">
          {stage.kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#161B22] bg-[#0B0E11]/80 px-3 py-2 backdrop-blur-md"
            >
              <div className="font-mono text-[9px] tracking-wider text-slate-400">
                {kpi.label}
              </div>
              <div
                className={`mt-1 inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                  TONE_CLASSES[kpi.tone]
                }`}
              >
                {kpi.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
