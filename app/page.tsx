"use client";

import { Boxes, CheckCircle2 } from "lucide-react";
import { STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";
import { StageHudShell } from "@/components/hud/StageHudShell";
import { ModuleList } from "@/components/hud/ModuleList";

export default function FoundationsPage() {
  const stage = STAGES[0];
  const { sortedMode, toggleSortedMode } = usePortfolio();

  return (
    <StageHudShell stage={stage}>
      <button
        type="button"
        onClick={toggleSortedMode}
        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold transition ${
          sortedMode
            ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
            : "border-sky-400/40 bg-sky-400/15 text-sky-300 hover:bg-sky-400/25"
        }`}
      >
        <span className="flex items-center gap-2">
          {sortedMode ? <CheckCircle2 className="h-4 w-4" /> : <Boxes className="h-4 w-4" />}
          <span>{sortedMode ? "BST + SQL MATRIX ALIGNED" : "[ SORT / ALIGN DATA CUBES ]"}</span>
        </span>
        <span className="text-[10px] opacity-80">{sortedMode ? "RESET" : "RUN"}</span>
      </button>

      <ModuleList modules={stage.modules} />
    </StageHudShell>
  );
}
