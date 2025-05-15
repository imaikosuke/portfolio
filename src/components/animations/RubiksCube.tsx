"use client";

import type * as THREE from "three";
import React, { Suspense } from "react";
import { Center, Environment, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

type GLTFResult = { scene: THREE.Group };

function Model() {
  const { scene } = useGLTF("/rubiks_cube/scene.gltf") as GLTFResult;

  // テクスチャのガンマ補正を明示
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
      // alpha:true を追加して透明背景を許可
      gl={{ antialias: true, alpha: true }}
      // CSS でも透明背景を指定しておくと確実です
      style={{ background: "transparent" }}
      onCreated={({ gl }) => {
        // クリアカラーを透明に
        gl.setClearColor(0x000000, 0);
        // 既存のトーンマッピング設定
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
        gl.outputColorSpace = SRGBColorSpace;
      }}
      shadows
    >
      {/* ライトはそのまま */}
      <hemisphereLight color="#ffffff" groundColor="#444444" intensity={0.9} />
      <directionalLight position={[25, 25, 25]} intensity={2} castShadow />
      <ambientLight intensity={0.9} />

      <Suspense fallback={null}>
        {/* 環境マップを背景に使わない */}
        <Environment preset="sunset" background={false} />
        <Center>
          <Model />
        </Center>
        <OrbitControls />
      </Suspense>
    </Canvas>
  );
}

// ビルド時プリロード
useGLTF.preload("/rubiks_cube/scene.gltf");
