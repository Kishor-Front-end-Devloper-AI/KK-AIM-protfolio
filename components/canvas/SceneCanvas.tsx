"use client";

import React, { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, useGLTF } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { STAGES } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";
import { CameraRig } from "@/components/canvas/CameraRig";
import { CircuitFloor } from "@/components/canvas/CircuitFloor";
import { EngineerController } from "@/components/canvas/EngineerController";
import { StageDioramas } from "@/components/canvas/StageDioramas";

// Local WASM Draco decoder (zero external CDN dependency)
useGLTF.setDecoderPath("/draco/");

export function SceneCanvas() {
  const pathname = usePathname();
  const { customEngineerUrl, setCustomEngineerUrl } = usePortfolio();
  const [highQuality, setHighQuality] = useState(true);
  const [dragActive, setDragActive] = useState(false);

  const activeStage = useMemo(
    () => STAGES.find((s) => s.route === pathname) ?? STAGES[0],
    [pathname]
  );

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.toLowerCase().endsWith(".glb")) {
      const nextUrl = URL.createObjectURL(file);
      setCustomEngineerUrl(nextUrl);
    }
  };

  return (
    <div
      className="fixed inset-0 z-0 bg-[#0B0E11]"
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
    >
      <Canvas
        shadows
        dpr={highQuality ? [1, 2] : [1, 1.25]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ fov: 32, near: 0.1, far: 250, position: [7.8, 7.5, 11.8] }}
      >
        <color attach="background" args={["#0B0E11"]} />
        <fog attach="fog" args={["#0B0E11", 28, 68]} />

        <PerformanceMonitor
          onDecline={() => setHighQuality(false)}
          onIncline={() => setHighQuality(true)}
        />

        <ambientLight intensity={0.48} color="#CBD5E1" />
        <directionalLight
          position={[activeStage.xOffset + 8, 14, 9]}
          intensity={1.6}
          color="#F8FAFC"
          castShadow
        />
        <pointLight
          position={[activeStage.xOffset + 4.5, 4.2, 6.5]}
          intensity={18}
          distance={18}
          color="#F8FAFC"
        />
        <pointLight
          position={[activeStage.xOffset - 4, 5, -4]}
          intensity={16}
          distance={20}
          color="#38BDF8"
        />

        {/* Studio Softbox Reflections for Frosted Glass & Brushed Slate */}
        <Environment resolution={256} frames={1}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#38BDF8"
              position={[-8, 5, -4]}
              scale={[12, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#F8FAFC"
              position={[6, 9, 4]}
              scale={[10, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.7}
              color="#10B981"
              position={[0, -4, 6]}
              scale={[16, 4, 1]}
            />
          </group>
        </Environment>

        <CameraRig activeX={activeStage.xOffset} />
        <CircuitFloor activeX={activeStage.xOffset} />
        <StageDioramas activeStageId={activeStage.id} />
        <EngineerController stage={activeStage} customUrl={customEngineerUrl} />

        {highQuality && (
          <EffectComposer multisampling={4}>
            <Bloom mipmapBlur luminanceThreshold={1.0} intensity={0.62} />
          </EffectComposer>
        )}
      </Canvas>

      {dragActive && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center border-2 border-dashed border-sky-400 bg-[#0B0E11]/75 backdrop-blur-sm">
          <div className="rounded-xl border border-sky-400/40 bg-[#161B22]/90 px-6 py-4 text-center">
            <p className="font-mono text-sm font-semibold text-sky-400">
              DROP BLENDER .GLB CHARACTER
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Hot-swap engineer rig directly inside the live 3D stage
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
