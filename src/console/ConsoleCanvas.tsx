"use client";
import { Canvas, useThree } from "@react-three/fiber";
import { Component, useEffect, useState, type ReactNode } from "react";
import * as THREE from "three";
import { CukingFace } from "./CukingFace";
import { CukingModel, type ModelProps } from "./CukingModel";

export type ConsoleCanvasProps = ModelProps & { active: boolean; onReady?(): void };

/** A tiny photo studio: soft boxes that only exist as reflections. */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#8f8a83");
    const box = new THREE.BoxGeometry();
    const light = (w: number, h: number, pos: [number, number, number], strength: number, color = "#fff") => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength) }));
      m.position.set(...pos);
      m.scale.set(w, h, 0.1);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    light(9, 5, [0, 9, 4], 7);
    light(3, 9, [-9, 2, 3], 4.5, "#fff1df");
    light(2, 8, [9, 1, 1], 3.5, "#e6efff");
    light(10, 2, [0, -8, 5], 0.9, "#ffd9b0");
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(room, 0.03);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();
    box.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);
  return null;
}

function ContextGuard({ onLost }: { onLost(): void }) {
  const { gl } = useThree();
  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener("webglcontextlost", onLost);
    return () => el.removeEventListener("webglcontextlost", onLost);
  }, [gl, onLost]);
  return null;
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function canRender() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function ConsoleCanvas({ active, onReady, ...model }: ConsoleCanvasProps) {
  const [lost, setLost] = useState(() => !canRender());
  const [touch] = useState(() => matchMedia("(pointer: coarse)").matches);
  const fallback = (
    <div className="cuking-fallback" data-testid="cuking-fallback">
      <CukingFace mood={model.state.mood} />
    </div>
  );
  if (lost) return fallback;

  return (
    <Boundary fallback={fallback}>
      <Canvas
        shadows="percentage"
        dpr={touch ? [1, 1.5] : [1, 2]}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 30, near: 0.1, far: 80, position: [0, 0, 18] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
        style={{ touchAction: "pan-y" }}
        onCreated={() => onReady?.()}
      >
        <ContextGuard onLost={() => setLost(true)} />
        <Studio />
        <directionalLight
          position={[-4, 7, 9]}
          intensity={2.1}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0006}
          shadow-normalBias={0.03}
          shadow-radius={5}
        />
        <CukingModel {...model} />
      </Canvas>
    </Boundary>
  );
}
