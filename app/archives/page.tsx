"use client";

import { ExternalLink, Layers } from "lucide-react";
import { PROJECTS, STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";
import { StageHudShell } from "@/components/hud/StageHudShell";

export default function LiveArchivesPage() {
  const stage = STAGES[3];
  const { selectedProjectId, setSelectedProjectId } = usePortfolio();

  const terminalProjects = PROJECTS.filter((p) => p.id !== "vijay-eye-prototype").slice(0, 6);
  const selected =
    terminalProjects.find((p) => p.id === selectedProjectId) ?? terminalProjects[0];

  return (
    <StageHudShell stage={stage}>
      {/* Interactive terminal selector synced with 3D glass monoliths */}
      <div className="flex flex-wrap gap-1.5">
        {terminalProjects.map((proj) => {
          const active = proj.id === selected.id;
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelectedProjectId(proj.id)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] transition ${
                active
                  ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                  : "border-white/10 bg-[#161B22]/80 text-slate-300 hover:border-sky-400/40 hover:text-white"
              }`}
            >
              {proj.shortTitle}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-white/10 bg-[#161B22]/85 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
              <Layers className="h-3 w-3" />
              <span>{selected.category} · {selected.status.toUpperCase()}</span>
            </div>
            <h2 className="mt-1 text-base font-semibold text-slate-50">{selected.title}</h2>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {selected.stack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-white/10 bg-[#0B0E11]/80 px-2 py-0.5 font-mono text-[10px] text-sky-300"
            >
              {tech}
            </span>
          ))}
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{selected.summary}</p>

        <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-slate-400">
          {selected.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        <a
          href={selected.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-2 font-mono text-xs font-semibold text-[#0B0E11] transition hover:bg-emerald-400"
        >
          <span>Launch Live App</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <div className="mt-1.5 truncate text-center font-mono text-[10px] text-slate-400">
          {selected.urlLabel}
        </div>
      </div>
    </StageHudShell>
  );
}
