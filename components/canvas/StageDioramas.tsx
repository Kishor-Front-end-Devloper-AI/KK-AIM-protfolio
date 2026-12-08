"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS } from "@/data/portfolioData";
import { usePortfolio } from "@/components/PortfolioContext";

function DioramaAsset({ url, xOffset }: { url: string; xOffset: number }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} position={[xOffset, 0, 0]} />;
}

/* -------------------- STAGE 01: BST & SQL DATA CUBES -------------------- */
function DataCubeMatrixOverlay({ sortedMode }: { sortedMode: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 27;

  const { rawPositions, sortedPositions, dummy } = useMemo(() => {
    const raw: THREE.Vector3[] = [];
    const sorted: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const angle = i * 0.85;
      const rad = 0.35 + (i % 5) * 0.22;
      raw.push(
        new THREE.Vector3(
          -2.15 + Math.cos(angle) * rad,
          0.95 + ((i * 7) % 9) * 0.14,
          0.3 + Math.sin(angle * 1.3) * rad
        )
      );
      const gx = i % 3;
      const gy = Math.floor(i / 9);
      const gz = Math.floor((i % 9) / 3);
      sorted.push(new THREE.Vector3(-2.55 + gx * 0.42, 0.85 + gy * 0.42, -0.1 + gz * 0.42));
    }
    return { rawPositions: raw, sortedPositions: sorted, dummy: new THREE.Object3D() };
  }, []);

  const currentPositions = useMemo(
    () => rawPositions.map((p) => p.clone()),
    [rawPositions]
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const target = sortedMode ? sortedPositions[i] : rawPositions[i];
      currentPositions[i].lerp(target, 0.07);
      const bob = sortedMode ? Math.sin(t * 2 + i * 0.2) * 0.025 : Math.sin(t * 1.6 + i) * 0.08;
      dummy.position.set(
        currentPositions[i].x,
        currentPositions[i].y + bob,
        currentPositions[i].z
      );
      dummy.rotation.set(
        sortedMode ? 0 : t * 0.5 + i,
        sortedMode ? t * 0.35 : t * 0.7 + i,
        0
      );
      dummy.scale.setScalar(sortedMode ? 0.2 : 0.17);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={sortedMode ? "#10B981" : "#38BDF8"}
        emissive={sortedMode ? "#10B981" : "#38BDF8"}
        emissiveIntensity={1.15}
        roughness={0.2}
        metalness={0.5}
      />
    </instancedMesh>
  );
}

/* -------------------- STAGE 02: A* GRAPH + SVM HYPERPLANE -------------------- */
function AiGraphLabOverlay({
  svmOffset,
  activeGraphNode,
  onSelectNode,
}: {
  svmOffset: number;
  activeGraphNode: number;
  onSelectNode: (idx: number) => void;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);

  const nodes = useMemo(
    () => [
      new THREE.Vector3(16.6, 1.35, 0.8),
      new THREE.Vector3(17.5, 1.95, 0.2),
      new THREE.Vector3(17.1, 1.25, -0.9),
      new THREE.Vector3(18.2, 2.35, -0.2),
      new THREE.Vector3(18.3, 1.45, 0.9),
      new THREE.Vector3(19.1, 2.05, -0.95),
      new THREE.Vector3(19.3, 1.38, 0.35),
      new THREE.Vector3(19.8, 2.45, -0.15),
    ],
    []
  );

  const edges: [number, number][] = useMemo(
    () => [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [3, 5],
      [3, 7],
      [4, 6],
      [5, 7],
      [6, 7],
    ],
    []
  );

  // Shortest path approximation toward goal node 7 from selected node
  const pathPoints = useMemo(() => {
    const start = nodes[activeGraphNode] ?? nodes[0];
    const mid = nodes[3];
    const goal = nodes[7];
    return [start, mid, goal];
  }, [activeGraphNode, nodes]);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const t = (clock.getElapsedTime() * 0.65) % 1;
    const segIdx = t < 0.5 ? 0 : 1;
    const localT = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    const a = pathPoints[segIdx];
    const b = pathPoints[segIdx + 1];
    pulseRef.current.position.lerpVectors(a, b, localT);
  });

  return (
    <group>
      {edges.map(([a, b], i) => (
        <Line
          key={i}
          points={[nodes[a], nodes[b]]}
          color="#38BDF8"
          lineWidth={1.5}
          transparent
          opacity={0.55}
        />
      ))}

      <Line points={pathPoints} color="#F59E0B" lineWidth={3} />

      {nodes.map((pos, idx) => {
        const isGoal = idx === 7;
        const isStart = idx === activeGraphNode;
        const color = isGoal ? "#10B981" : isStart ? "#F59E0B" : "#38BDF8";
        return (
          <mesh
            key={idx}
            position={pos}
            onClick={(e) => {
              e.stopPropagation();
              onSelectNode(idx);
            }}
          >
            <sphereGeometry args={[isGoal || isStart ? 0.16 : 0.12, 20, 20]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
          </mesh>
        );
      })}

      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={2.4} />
      </mesh>

      {/* Live SVM / Fuzzy Logic Decision Hyperplane */}
      <mesh position={[18.1 + svmOffset * 1.1, 1.85, -0.15]} rotation={[0.18, 0.35, 0.12]}>
        <planeGeometry args={[2.7, 1.8]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={0.45}
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/* -------------------- STAGE 03: AURA NLP + IOT PARTICLE CASCADE -------------------- */
function AuraWatchtowerOverlay({ auraPulseId }: { auraPulseId: number }) {
  const particleCount = 16;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const boostUntilRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useMemo(() => {
    if (auraPulseId > 0) {
      boostUntilRef.current = performance.now() + 2600;
    }
  }, [auraPulseId]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const boosted = performance.now() < boostUntilRef.current;
    const speed = boosted ? 0.85 : 0.38;

    for (let i = 0; i < particleCount; i++) {
      const phase = (t * speed + i / particleCount) % 1;
      const isAnomaly = i % 4 === 3;

      let x = 36;
      let y = 0.65;
      let z = -0.7;

      if (phase < 0.55) {
        // Ascending inside 3-layer ANN watchtower
        const p = phase / 0.55;
        const ang = p * Math.PI * 3 + i;
        x = 36 + Math.cos(ang) * 0.65;
        y = 0.65 + p * 2.4;
        z = -0.7 + Math.sin(ang) * 0.65;
        colorObj.set("#38BDF8");
      } else {
        // Routing clean packets -> Emerald chamber (x=33.35), anomalies -> Quarantine (x=38.65)
        const p = (phase - 0.55) / 0.45;
        const targetX = isAnomaly ? 38.65 : 33.35;
        x = THREE.MathUtils.lerp(36, targetX, p);
        y = THREE.MathUtils.lerp(3.05, 1.05, p) + Math.sin(p * Math.PI) * 0.45;
        z = THREE.MathUtils.lerp(-0.7, 0.2, p);
        colorObj.set(isAnomaly ? "#F59E0B" : "#10B981");
      }

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(boosted ? 0.09 : 0.065);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, colorObj);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshStandardMaterial emissive="#ffffff" emissiveIntensity={1.4} toneMapped={false} />
    </instancedMesh>
  );
}

/* -------------------- STAGE 04: RAYCASTED HOLOGRAPHIC MONOLITHS -------------------- */
function LiveArchivesOverlay({
  selectedProjectId,
  onSelectProject,
  activeStageId,
}: {
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  activeStageId: string;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const terminalProjects = useMemo(
    () => PROJECTS.filter((p) => p.id !== "vijay-eye-prototype").slice(0, 6),
    []
  );
  const radius = 3.55;

  return (
    <group>
      {terminalProjects.map((proj, i) => {
        const t = -0.90 + (1.80 * i) / (terminalProjects.length - 1);
        const baseX = 54 + Math.sin(t) * radius;
        const baseZ = -Math.cos(t) * radius + 1.25;
        const isSelected = selectedProjectId === proj.id;
        const isHovered = hoveredId === proj.id;
        const forwardPull = isSelected ? 0.28 : isHovered ? 0.14 : 0;

        const px = baseX + Math.sin(t) * forwardPull;
        const pz = baseZ + Math.cos(t) * forwardPull;
        const color = isSelected ? "#10B981" : isHovered ? "#38BDF8" : "#1E293B";

        return (
          <group
            key={proj.id}
            position={[px, 1.66, pz]}
            rotation={[0, -t, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(proj.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(proj.id);
            }}
          >
            <mesh>
              <boxGeometry args={[0.84, 1.08, 0.04]} />
              <meshStandardMaterial
                color={color}
                emissive={isSelected ? "#10B981" : isHovered ? "#38BDF8" : "#0B0E11"}
                emissiveIntensity={isSelected ? 0.95 : isHovered ? 0.6 : 0.18}
                transparent
                opacity={0.78}
                roughness={0.18}
              />
            </mesh>
            {activeStageId === "archives" && (
              <Html
                position={[0, 0.08, 0.04]}
                center
                distanceFactor={8.2}
                style={{ pointerEvents: "none" }}
              >
                <div className="w-24 rounded border border-white/15 bg-[#0B0E11]/90 px-1.5 py-1 text-center backdrop-blur-sm">
                  <div className="flex items-center justify-center gap-1">
                    <span
                      className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
                        isSelected ? "bg-emerald-400" : "bg-sky-400"
                      }`}
                    />
                    <span className="truncate font-mono text-[8.5px] font-semibold text-slate-100">
                      {proj.shortTitle}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[7.5px] text-slate-400">
                    {proj.category}
                  </div>
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* -------------------- STAGE 05: MILESTONE BEACONS -------------------- */
function MilestoneHubOverlay({ activeStageId }: { activeStageId: string }) {
  if (activeStageId !== "about") return null;
  const labels = [
    { pos: [69.5, 1.75, -1.1] as [number, number, number], title: "SSC · 75.0%", sub: "Pattikonda" },
    { pos: [72.0, 2.35, -1.85] as [number, number, number], title: "AI & ML · 82.0%", sub: "SBTET AP C-23" },
    { pos: [74.5, 2.0, -1.1] as [number, number, number], title: "AI Outreach", sub: "School Educator" },
  ];
  return (
    <group>
      {labels.map((item) => (
        <Html key={item.title} position={item.pos} center distanceFactor={11} style={{ pointerEvents: "none" }}>
          <div className="rounded border border-emerald-400/30 bg-[#0B0E11]/85 px-2.5 py-1 text-center backdrop-blur-sm">
            <div className="font-mono text-[10px] font-semibold text-emerald-400">{item.title}</div>
            <div className="text-[9px] text-slate-300">{item.sub}</div>
          </div>
        </Html>
      ))}
    </group>
  );
}

export function StageDioramas({ activeStageId }: { activeStageId: string }) {
  const {
    sortedMode,
    svmOffset,
    activeGraphNode,
    setActiveGraphNode,
    auraPulseId,
    selectedProjectId,
    setSelectedProjectId,
  } = usePortfolio();

  return (
    <group>
      <Suspense fallback={null}>
        <DioramaAsset url="/models/stage_01.glb" xOffset={0} />
        <DioramaAsset url="/models/stage_02.glb" xOffset={18} />
        <DioramaAsset url="/models/stage_03.glb" xOffset={36} />
        <DioramaAsset url="/models/stage_04.glb" xOffset={54} />
        <DioramaAsset url="/models/stage_05.glb" xOffset={72} />
      </Suspense>

      <DataCubeMatrixOverlay sortedMode={sortedMode} />
      <AiGraphLabOverlay
        svmOffset={svmOffset}
        activeGraphNode={activeGraphNode}
        onSelectNode={setActiveGraphNode}
      />
      <AuraWatchtowerOverlay auraPulseId={auraPulseId} />
      <LiveArchivesOverlay
        selectedProjectId={selectedProjectId}
        onSelectProject={setSelectedProjectId}
        activeStageId={activeStageId}
      />
      <MilestoneHubOverlay activeStageId={activeStageId} />
    </group>
  );
}
