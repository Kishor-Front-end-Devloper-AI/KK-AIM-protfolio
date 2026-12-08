"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";

export function CameraRig({ activeX }: { activeX: number }) {
  const { camera, size } = useThree();
  const targetRef = useRef(new THREE.Vector3(activeX, 0.9, 0));
  const basePosRef = useRef(new THREE.Vector3(activeX + 7.2, 7.6, 11.4));
  const pointerSmooth = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const isDesktop = size.width >= 1024;
    // Offset lookAt slightly left so the diorama centers nicely in the right 64% showcase on desktop
    const desktopHorizontalShift = isDesktop ? -2.35 : 0.0;

    const nextTargetX = activeX + desktopHorizontalShift;
    const nextCamX = activeX + desktopHorizontalShift + (isDesktop ? 7.8 : 7.6);
    const nextCamY = isDesktop ? 7.5 : 9.6;
    const nextCamZ = isDesktop ? 11.8 : 15.8;

    gsap.to(targetRef.current, {
      x: nextTargetX,
      y: isDesktop ? 0.95 : 0.4,
      z: 0,
      duration: 1.15,
      ease: "power3.inOut",
    });

    gsap.to(basePosRef.current, {
      x: nextCamX,
      y: nextCamY,
      z: nextCamZ,
      duration: 1.15,
      ease: "power3.inOut",
    });
  }, [activeX, size.width]);

  useFrame(({ pointer }) => {
    pointerSmooth.current.x = THREE.MathUtils.lerp(pointerSmooth.current.x, pointer.x * 0.45, 0.05);
    pointerSmooth.current.y = THREE.MathUtils.lerp(pointerSmooth.current.y, pointer.y * 0.25, 0.05);

    camera.position.set(
      basePosRef.current.x + pointerSmooth.current.x,
      basePosRef.current.y + pointerSmooth.current.y,
      basePosRef.current.z
    );
    camera.lookAt(targetRef.current);
  });

  return null;
}
