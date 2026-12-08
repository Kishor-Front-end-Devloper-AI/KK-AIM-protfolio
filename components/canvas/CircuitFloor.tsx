"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GRID_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GRID_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uActiveX;
  varying vec3 vWorldPos;

  void main() {
    vec2 coord = vWorldPos.xz;
    vec2 grid1 = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float line1 = min(grid1.x, grid1.y);
    float minorGrid = 1.0 - min(line1, 1.0);

    vec2 coordMajor = coord * 0.2;
    vec2 grid2 = abs(fract(coordMajor - 0.5) - 0.5) / fwidth(coordMajor);
    float line2 = min(grid2.x, grid2.y);
    float majorGrid = 1.0 - min(line2, 1.0);

    float distToStage = length(vWorldPos.xz - vec2(uActiveX, 0.0));
    float radialFade = exp(-distToStage * 0.045);

    // Subtle traveling energy ripple along X highway
    float pulseWave = 0.5 + 0.5 * sin(vWorldPos.x * 0.45 - uTime * 2.2);
    float centerTrack = exp(-abs(vWorldPos.z - 2.6) * 2.8) * pulseWave;

    vec3 baseCol = vec3(0.043, 0.055, 0.067);
    vec3 gridCol = vec3(0.086, 0.106, 0.133);
    vec3 cyanPulse = vec3(0.22, 0.74, 0.97);
    vec3 emeraldPulse = vec3(0.063, 0.725, 0.506);

    vec3 col = baseCol;
    col = mix(col, gridCol * 1.45, minorGrid * 0.45 * radialFade);
    col = mix(col, cyanPulse * 0.55, majorGrid * 0.5 * radialFade);
    col += mix(cyanPulse, emeraldPulse, 0.35) * centerTrack * 0.25 * radialFade;

    float alpha = clamp(0.95 - smoothstep(14.0, 32.0, abs(vWorldPos.z)), 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const CONDUIT_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CONDUIT_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    float wave1 = smoothstep(0.86, 1.0, sin((vUv.x * 18.0 - uTime * 2.6) * 3.14159));
    float wave2 = smoothstep(0.92, 1.0, sin((vUv.x * 9.0 - uTime * 1.6 + 1.5) * 3.14159));
    vec3 cyan = vec3(0.22, 0.74, 0.97);
    vec3 emerald = vec3(0.063, 0.725, 0.506);
    vec3 base = vec3(0.09, 0.16, 0.24);
    float highlight = max(wave1, wave2 * 0.8);
    vec3 col = mix(base, mix(cyan, emerald, uProgress), highlight);
    col += cyan * highlight * 1.4;
    gl_FragColor = vec4(col, 0.95);
  }
`;

export function CircuitFloor({ activeX }: { activeX: number }) {
  const gridMatRef = useRef<THREE.ShaderMaterial>(null);

  const gridUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActiveX: { value: 0 },
    }),
    []
  );

  const conduitMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CONDUIT_VERTEX_SHADER,
        fragmentShader: CONDUIT_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
        },
        transparent: true,
      }),
    []
  );

  const conduitGeometries = useMemo(() => {
    const offsets = [0, 18, 36, 54, 72];
    const geometries: THREE.TubeGeometry[] = [];
    for (let i = 0; i < offsets.length - 1; i++) {
      const startX = offsets[i];
      const endX = offsets[i + 1];
      const midX = (startX + endX) * 0.5;
      const curveFront = new THREE.CatmullRomCurve3([
        new THREE.Vector3(startX + 4.7, -0.04, 2.2),
        new THREE.Vector3(startX + 7.2, -0.04, 3.15),
        new THREE.Vector3(midX, -0.04, 2.7),
        new THREE.Vector3(endX - 7.2, -0.04, 3.15),
        new THREE.Vector3(endX - 4.7, -0.04, 2.2),
      ]);
      const curveBack = new THREE.CatmullRomCurve3([
        new THREE.Vector3(startX + 4.7, -0.04, -2.1),
        new THREE.Vector3(midX, -0.04, -2.85),
        new THREE.Vector3(endX - 4.7, -0.04, -2.1),
      ]);
      geometries.push(new THREE.TubeGeometry(curveFront, 48, 0.045, 10, false));
      geometries.push(new THREE.TubeGeometry(curveBack, 40, 0.032, 8, false));
    }
    return geometries;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (gridMatRef.current) {
      gridMatRef.current.uniforms.uTime.value = t;
      gridMatRef.current.uniforms.uActiveX.value = THREE.MathUtils.lerp(
        gridMatRef.current.uniforms.uActiveX.value,
        activeX,
        0.08
      );
    }
    conduitMaterial.uniforms.uTime.value = t;
    conduitMaterial.uniforms.uProgress.value = THREE.MathUtils.clamp(activeX / 72, 0, 1);
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[36, -0.35, 0]} receiveShadow>
        <planeGeometry args={[140, 70, 1, 1]} />
        <shaderMaterial
          ref={gridMatRef}
          vertexShader={GRID_VERTEX_SHADER}
          fragmentShader={GRID_FRAGMENT_SHADER}
          uniforms={gridUniforms}
          transparent
        />
      </mesh>

      {conduitGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={conduitMaterial} />
      ))}
    </group>
  );
}
