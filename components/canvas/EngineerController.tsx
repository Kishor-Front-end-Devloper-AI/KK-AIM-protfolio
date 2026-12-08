"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { StageConfig } from "@/data/portfolioData";

const STAGE_POSE_TRANSFORMS: Record<
  StageConfig["animationClip"],
  { dx: number; dy: number; dz: number; ry: number }
> = {
  desk_coding: { dx: 0.2, dy: 0.12, dz: 0.08, ry: Math.PI },
  graph_inspecting: { dx: -2.25, dy: 0.12, dz: 1.05, ry: 0.72 },
  console_monitoring: { dx: 0.0, dy: 0.12, dz: 1.92, ry: Math.PI },
  dossier_reading: { dx: 2.95, dy: 0.12, dz: 1.75, ry: -0.78 },
  overview_idle: { dx: 0.0, dy: 0.37, dz: 0.95, ry: 0.22 },
};

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CharacterFallback({ stage }: { stage: StageConfig }) {
  const spot = STAGE_POSE_TRANSFORMS[stage.animationClip];
  return (
    <group position={[stage.xOffset + spot.dx, spot.dy + 0.9, spot.dz]}>
      <mesh>
        <torusGeometry args={[0.38, 0.025, 16, 48]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function EngineerModel({
  url,
  stage,
}: {
  url: string;
  stage: StageConfig;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url);
  const { actions, names } = useAnimations(animations, groupRef);
  const prevClipRef = useRef<string | null>(null);
  const lookSmooth = useRef({ yaw: 0, pitch: 0 });

  // Locate head/neck bones cleanly across both custom & Mixamo rigs
  const headBones = useMemo(() => {
    const found: { head?: THREE.Object3D; neck?: THREE.Object3D } = {};
    scene.traverse((obj) => {
      const n = obj.name.toLowerCase();
      if (!found.head && (n === "head" || n.includes("mixamorighead"))) {
        found.head = obj;
      }
      if (!found.neck && (n === "neck" || n.includes("mixamorigneck"))) {
        found.neck = obj;
      }
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return found;
  }, [scene]);

  useEffect(() => {
    if (!groupRef.current) return;
    const spot = STAGE_POSE_TRANSFORMS[stage.animationClip];
    gsap.to(groupRef.current.position, {
      x: stage.xOffset + spot.dx,
      y: spot.dy,
      z: spot.dz,
      duration: 1.05,
      ease: "power2.inOut",
    });
    gsap.to(groupRef.current.rotation, {
      y: spot.ry,
      duration: 0.95,
      ease: "power2.inOut",
    });
  }, [stage]);

  useEffect(() => {
    const targetName =
      actions[stage.animationClip]
        ? stage.animationClip
        : names.find((n) => n.toLowerCase().includes(stage.animationClip.split("_")[0])) ?? names[0];

    if (!targetName || !actions[targetName]) return;

    if (prevClipRef.current && prevClipRef.current !== targetName && actions[prevClipRef.current]) {
      actions[prevClipRef.current]?.fadeOut(0.4);
    }

    const nextAction = actions[targetName];
    nextAction?.reset().fadeIn(0.4).play();
    prevClipRef.current = targetName;
  }, [actions, names, stage.animationClip]);

  // Subtle procedural cursor look-at added atop skeletal animation
  useFrame(({ pointer }) => {
    const targetYaw = THREE.MathUtils.clamp(pointer.x * 0.24, -0.26, 0.26);
    const targetPitch = THREE.MathUtils.clamp(-pointer.y * 0.14, -0.15, 0.15);
    lookSmooth.current.yaw = THREE.MathUtils.lerp(lookSmooth.current.yaw, targetYaw, 0.08);
    lookSmooth.current.pitch = THREE.MathUtils.lerp(lookSmooth.current.pitch, targetPitch, 0.08);

    if (headBones.neck) {
      headBones.neck.rotation.y += lookSmooth.current.yaw * 0.35;
      headBones.neck.rotation.x += lookSmooth.current.pitch * 0.35;
    }
    if (headBones.head) {
      headBones.head.rotation.y += lookSmooth.current.yaw * 0.55;
      headBones.head.rotation.x += lookSmooth.current.pitch * 0.55;
    }
  });

  const isReadingTablet = stage.animationClip === "dossier_reading";

  return (
    <group
      ref={groupRef}
      position={[
        stage.xOffset + STAGE_POSE_TRANSFORMS[stage.animationClip].dx,
        STAGE_POSE_TRANSFORMS[stage.animationClip].dy,
        STAGE_POSE_TRANSFORMS[stage.animationClip].dz,
      ]}
      rotation={[0, STAGE_POSE_TRANSFORMS[stage.animationClip].ry, 0]}
    >
      <primitive object={scene} scale={1.18} />
      {isReadingTablet && (
        <mesh position={[0, 1.32, 0.44]} rotation={[-0.62, 0, 0]}>
          <boxGeometry args={[0.42, 0.3, 0.018]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={1.25}
            transparent
            opacity={0.72}
            roughness={0.12}
          />
        </mesh>
      )}
    </group>
  );
}

export function EngineerController({
  stage,
  customUrl,
}: {
  stage: StageConfig;
  customUrl: string | null;
}) {
  const modelUrl = customUrl ?? "/models/engineer.glb";

  return (
    <ModelErrorBoundary fallback={<CharacterFallback stage={stage} />}>
      <Suspense fallback={<CharacterFallback stage={stage} />}>
        <EngineerModel key={modelUrl} url={modelUrl} stage={stage} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
