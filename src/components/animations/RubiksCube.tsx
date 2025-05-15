"use client";

import type * as THREE from "three";
import React, { Suspense } from "react";
import { Center, Environment, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

type GLTFResult = { scene: THREE.Group };

function Model() {
  const { scene } = useGLTF("/rubiks_cube/scene.gltf") as GLTFResult;
  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.map.colorSpace = SRGBColorSpace;
        mat.map.needsUpdate = true;
      }
      if (mat.emissiveMap) {
        mat.emissiveMap.colorSpace = SRGBColorSpace;
        mat.emissiveMap.needsUpdate = true;
      }
    }
  });
  return <primitive object={scene} scale={24} />;
}

export default function RubiksCube() {
  return (
    <Canvas
      camera={{ position: [5, 5, 5], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{
        background: "transparent",
        cursor: "grab",
      }}
      onPointerDown={(e) => {
        e.currentTarget.style.cursor = "grabbing";
      }}
      onPointerUp={(e) => {
        e.currentTarget.style.cursor = "grab";
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.cursor = "grab";
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
        gl.outputColorSpace = SRGBColorSpace;
      }}
      shadows
    >
      {/* Lights */}
      <hemisphereLight color="#ffffff" groundColor="#444444" intensity={1.2} />
      <directionalLight position={[15, 15, 15]} intensity={2.5} castShadow />
      <ambientLight intensity={1.2} />

      {/* Model */}
      <Suspense fallback={null}>
        <Environment preset="sunset" background={false} />
        <Center>
          <Model />
        </Center>
        <OrbitControls enableZoom={false} enablePan={false} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload("/rubiks_cube/scene.gltf");
