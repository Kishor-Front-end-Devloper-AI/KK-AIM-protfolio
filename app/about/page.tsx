"use client";

import { ExternalLink, GraduationCap, Mail, MapPin, Mic, Phone, Upload } from "lucide-react";
import { CANDIDATE, STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";
import { StageHudShell } from "@/components/hud/StageHudShell";

export default function AboutOutreachPage() {
  const stage = STAGES[4];
  const { setResumeOpen, customEngineerUrl, setCustomEngineerUrl } = usePortfolio();

  return (
    <StageHudShell stage={stage}>
      <div className="space-y-2.5">
        <div className="rounded-xl border border-white/10 bg-[#161B22]/80 p-3">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-sky-400">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>EDUCATION TIMELINE</span>
          </div>
          <div className="mt-2 space-y-2">
            {CANDIDATE.education.map((edu) => (
              <div key={edu.degree} className="border-l-2 border-emerald-400/50 pl-2.5">
                <div className="text-xs font-semibold text-slate-100">{edu.degree}</div>
                <div className="text-[11px] text-slate-400">{edu.institution}</div>
                <div className="mt-0.5 font-mono text-[10px] text-emerald-300">
                  {edu.aggregate} · {edu.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#161B22]/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
              <Mic className="h-3.5 w-3.5" />
              <span>AI LITERACY OUTREACH</span>
            </span>
            <a
              href={CANDIDATE.outreach.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] text-sky-300 hover:underline"
            >
              <span>{CANDIDATE.outreach.displayUrl}</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
            {CANDIDATE.outreach.bullets[0]}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#161B22]/80 p-3 text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-sky-400" />
            <span>{CANDIDATE.location}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[10px]">
            <a href={`mailto:${CANDIDATE.email}`} className="inline-flex items-center gap-1 text-slate-200 hover:text-sky-300">
              <Mail className="h-3 w-3" /> {CANDIDATE.email}
            </a>
            <a href={`tel:${CANDIDATE.phone}`} className="inline-flex items-center gap-1 text-slate-200 hover:text-sky-300">
              <Phone className="h-3 w-3" /> {CANDIDATE.phone}
            </a>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <a
              href={CANDIDATE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-slate-200 hover:border-sky-400/50"
            >
              GitHub ↗
            </a>
            <a
              href={CANDIDATE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-slate-200 hover:border-sky-400/50"
            >
              LinkedIn ↗
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="rounded bg-emerald-500 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0B0E11] hover:bg-emerald-400"
            >
              Open Classic Resume
            </button>
          </div>
        </div>

        {/* Blender .glb hot-swap indicator */}
        <div className="flex items-center justify-between rounded-lg border border-dashed border-white/15 bg-[#0B0E11]/70 px-3 py-2 font-mono text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <Upload className="h-3 w-3 text-sky-400" />
            <span>
              {customEngineerUrl ? "Custom Blender .glb active" : "Drop a Blender .glb anywhere to hot-swap rig"}
            </span>
          </span>
          {customEngineerUrl && (
            <button
              type="button"
              onClick={() => setCustomEngineerUrl(null)}
              className="text-amber-300 hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </StageHudShell>
  );
}
