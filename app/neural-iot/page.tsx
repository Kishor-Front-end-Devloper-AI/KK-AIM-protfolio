"use client";

import { Activity } from "lucide-react";
import { STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";
import { StageHudShell } from "@/components/hud/StageHudShell";
import { ModuleList } from "@/components/hud/ModuleList";

export default function NeuralIotPage() {
  const stage = STAGES[2];
  const { auraPulseId, triggerAuraInference } = usePortfolio();

  return (
    <StageHudShell stage={stage}>
      <div className="rounded-xl border border-emerald-400/25 bg-[#161B22]/80 p-3">
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-300">
          <span>AURA TELEMETRY WATCHTOWER</span>
          <span className="text-emerald-400">PULSES: {auraPulseId}</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Routes clean NLP + IoT telemetry into the Emerald chamber and isolates sensor anomalies in Amber quarantine.
        </p>
        <button
          type="button"
          onClick={triggerAuraInference}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 font-mono text-xs font-semibold text-[#0B0E11] transition hover:bg-emerald-400"
        >
          <Activity className="h-3.5 w-3.5" />
          <span>[ TRIGGER AURA INFERENCE ]</span>
        </button>
      </div>

      <ModuleList modules={stage.modules} />
    </StageHudShell>
  );
}
