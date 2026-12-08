"use client";

import { ExternalLink, Printer, X } from "lucide-react";
import { CANDIDATE, PROJECTS } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";

export function ClassicResumeModal() {
  const { resumeOpen, setResumeOpen } = usePortfolio();

  if (!resumeOpen) return null;

  const resumeProjects = PROJECTS.filter((p) => p.featuredInResume);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#0B0E11]/90 px-3 pt-16 pb-10 backdrop-blur-md print:static print:bg-white print:p-0">
      <div className="no-print mx-auto mb-3 flex max-w-[820px] items-center justify-between gap-3">
        <div className="font-mono text-xs text-slate-300">
          RECRUITER MODE · PRINT-READY RESUME
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 font-mono text-xs font-semibold text-[#0B0E11] transition hover:bg-emerald-400"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>PRINT / SAVE PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setResumeOpen(false)}
            className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#161B22] px-3 py-1.5 font-mono text-xs text-slate-200 transition hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
            <span>3D VIEW</span>
          </button>
        </div>
      </div>

      <article className="print-sheet mx-auto max-w-[820px] rounded-xl bg-white p-8 text-slate-900 shadow-2xl sm:p-10">
        <header className="border-b border-slate-300 pb-4 text-center">
          <h1 className="text-2xl font-bold tracking-wide text-slate-950 uppercase">
            {CANDIDATE.name}
          </h1>
          <p className="mt-1 text-sm font-semibold text-blue-700">
            {CANDIDATE.diplomaSubtitle} | Web &amp; AI Builder
          </p>
          <p className="mt-1.5 text-xs text-slate-700">
            {CANDIDATE.location} · {CANDIDATE.phone} ·{" "}
            <a href={`mailto:${CANDIDATE.email}`} className="underline">
              {CANDIDATE.email}
            </a>
          </p>
          <p className="mt-1 text-xs text-blue-700">
            <a href={CANDIDATE.github} target="_blank" rel="noopener noreferrer" className="underline">
              {CANDIDATE.githubDisplay}
            </a>
            {" · "}
            <a href={CANDIDATE.linkedin} target="_blank" rel="noopener noreferrer" className="underline">
              {CANDIDATE.linkedinDisplay}
            </a>
          </p>
        </header>

        <section className="mt-4">
          <h2 className="border-b border-slate-800 pb-0.5 text-xs font-bold tracking-wider text-slate-900 uppercase">
            Summary
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-800">{CANDIDATE.summary}</p>
        </section>

        <section className="mt-4">
          <h2 className="border-b border-slate-800 pb-0.5 text-xs font-bold tracking-wider text-slate-900 uppercase">
            Technical Skills
          </h2>
          <div className="mt-1.5 space-y-1 text-xs">
            {CANDIDATE.skillGroups.map((g) => (
              <div key={g.label} className="grid grid-cols-1 sm:grid-cols-[160px_1fr]">
                <span className="font-semibold text-slate-900">{g.label}:</span>
                <span className="text-slate-800">{g.items.join(", ")}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h2 className="border-b border-slate-800 pb-0.5 text-xs font-bold tracking-wider text-slate-900 uppercase">
            Projects
          </h2>
          <div className="mt-2 space-y-3">
            {resumeProjects.map((proj) => (
              <div key={proj.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-slate-950">{proj.title}</span>
                    <span className="mx-1.5 text-slate-400">|</span>
                    <span className="text-xs italic text-slate-600">{proj.stack.join(", ")}</span>
                  </div>
                  <a
                    href={proj.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <span>{proj.urlLabel}</span>
                    <ExternalLink className="no-print h-3 w-3" />
                  </a>
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-800">
                  {proj.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h2 className="border-b border-slate-800 pb-0.5 text-xs font-bold tracking-wider text-slate-900 uppercase">
            Education
          </h2>
          <div className="mt-2 space-y-2 text-xs">
            {CANDIDATE.education.map((edu) => (
              <div key={edu.degree}>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-bold text-slate-950">{edu.degree}</span>
                  <span className="text-slate-700">{edu.status}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-slate-800">
                  <span>{edu.institution}</span>
                  <span className="font-semibold">Aggregate: {edu.aggregate}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-700">
                  <strong>Coursework:</strong> {edu.coursework}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h2 className="border-b border-slate-800 pb-0.5 text-xs font-bold tracking-wider text-slate-900 uppercase">
            Outreach &amp; Activities
          </h2>
          <div className="mt-1.5 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-bold text-slate-950">{CANDIDATE.outreach.role}</span>
              <a
                href={CANDIDATE.outreach.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-700 hover:underline"
              >
                {CANDIDATE.outreach.displayUrl}
              </a>
            </div>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-800">
              {CANDIDATE.outreach.bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
          </div>
        </section>
      </article>
    </div>
  );
}
