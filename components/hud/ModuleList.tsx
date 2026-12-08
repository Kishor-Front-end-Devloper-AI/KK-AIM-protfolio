"use client";

import { CourseModule } from "@/data/portfolioData";

export function ModuleList({ modules }: { modules: CourseModule[] }) {
  return (
    <div className="space-y-1.5">
      <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
        SBTET AP C-23 Modules
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        {modules.map((mod) => (
          <div
            key={mod.code}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#161B22]/75 px-2.5 py-1.5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold text-sky-400">
                  {mod.code}
                </span>
                <span className="truncate text-xs font-medium text-slate-100">
                  {mod.name}
                </span>
              </div>
              <div className="truncate text-[11px] text-slate-400">{mod.focus}</div>
            </div>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                mod.status === "completed"
                  ? "bg-emerald-400/15 text-emerald-300"
                  : "bg-amber-400/15 text-amber-300"
              }`}
            >
              {mod.status === "completed" ? "DONE" : "ACTIVE"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
