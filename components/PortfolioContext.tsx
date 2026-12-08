"use client";

import React, { createContext, useContext, useState } from "react";
import { PROJECTS } from "@/data/portfolioData";

interface PortfolioContextValue {
  resumeOpen: boolean;
  setResumeOpen: (open: boolean) => void;
  // Stage 01
  sortedMode: boolean;
  toggleSortedMode: () => void;
  // Stage 02
  svmOffset: number;
  setSvmOffset: (v: number) => void;
  activeGraphNode: number;
  setActiveGraphNode: (idx: number) => void;
  // Stage 03
  auraPulseId: number;
  triggerAuraInference: () => void;
  // Stage 04
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  // Development .glb hot-swap
  customEngineerUrl: string | null;
  setCustomEngineerUrl: (url: string | null) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [sortedMode, setSortedMode] = useState(false);
  const [svmOffset, setSvmOffset] = useState(0);
  const [activeGraphNode, setActiveGraphNode] = useState(0);
  const [auraPulseId, setAuraPulseId] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState(PROJECTS[0].id);
  const [customEngineerUrl, setCustomEngineerUrl] = useState<string | null>(null);

  return (
    <PortfolioContext.Provider
      value={{
        resumeOpen,
        setResumeOpen,
        sortedMode,
        toggleSortedMode: () => setSortedMode((prev) => !prev),
        svmOffset,
        setSvmOffset,
        activeGraphNode,
        setActiveGraphNode,
        auraPulseId,
        triggerAuraInference: () => setAuraPulseId((prev) => prev + 1),
        selectedProjectId,
        setSelectedProjectId,
        customEngineerUrl,
        setCustomEngineerUrl,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }
  return ctx;
}
