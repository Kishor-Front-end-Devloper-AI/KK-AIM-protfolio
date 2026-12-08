"use client";

import { GitFork, SlidersHorizontal } from "lucide-react";
import { STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";
import { StageHudShell } from "@/components/hud/StageHudShell";
import { ModuleList } from "@/components/hud/ModuleList";

export default function AiMlLabPage() {
  const stage = STAGES[1];
  const { svmOffset, setSvmOffset, activeGraphNode, setActiveGraphNode } = usePortfolio();

  return (
    <StageHudShell stage={stage}>
      <div className="space-y-2.5 rounded-xl border border-amber-400/25 bg-[#161B22]/80 p-3">
        <div className="flex items-center justify-between font-mono text-[10px] text-amber-300">
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            SVM / FUZZY HYPERPLANE
          </span>
          <span>OFFSET: {svmOffset.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={-1}
          max={1}
          step={0.05}
          value={svmOffset}
          onChange={(e) => setSvmOffset(parseFloat(e.target.value))}
          aria-label="SVM hyperplane offset"
          className="w-full accent-sky-400"
        />

        <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <GitFork className="h-3.5 w-3.5 text-amber-400" />
            A* START NODE (OR CLICK 3D NODE)
          </span>
          <div className="flex gap-1">
            {[0, 1, 2, 4, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setActiveGraphNode(n)}
                className={`rounded px-1.5 py-0.5 text-[10px] transition ${
                  activeGraphNode === n
                    ? "bg-amber-400 font-semibold text-[#0B0E11]"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                N{n}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ModuleList modules={stage.modules} />
    </StageHudShell>
  );
}
