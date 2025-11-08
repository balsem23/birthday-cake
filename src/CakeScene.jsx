// src/CakeScene.jsx
import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";

function CakeModel({ candleOff, showCandle }) {
  const { scene } = useGLTF("/cake.glb");
  const [bounds, setBounds] = useState(null);

  // Match the scale/position that worked for your cake
  const cakeScale = 0.05;
  const cakePosition = [0, -3, 0];

  useEffect(() => {
    // enable shadows and compute bounding box once
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(scene);
    setBounds(box);
  }, [scene]);

  // Default positions if bounds are not ready yet
  let candleCenterY = 0;
  let flameY = 0;

  if (bounds) {
    const topY = bounds.max.y;

    // Candle dimensions in the model's LOCAL space (before the 0.05 scale)
    const candleHeight = 40;       // taller candle
    const candleRadius = 6;        // thicker
    const flameHeight = 28;        // tall flame
    const flameOffset = 6;         // a bit above the top of the cake

    candleCenterY = topY - candleHeight / 2;
    flameY = topY + flameOffset;

    // Save values on object for later use
    CakeModel.candleHeight = candleHeight;
    CakeModel.candleRadius = candleRadius;
    CakeModel.flameHeight = flameHeight;
  }

  return (
    <group scale={cakeScale} position={cakePosition}>
      <primitive object={scene} />

      {/* Candle body */}
      {showCandle && bounds && (
        <mesh position={[0, candleCenterY, 0]}>
          <cylinderGeometry
            args={[
              CakeModel.candleRadius || 6,
              CakeModel.candleRadius || 6,
              CakeModel.candleHeight || 40,
              24,
            ]}
          />
          <meshStandardMaterial color="#fff8e1" metalness={0.1} roughness={0.4} />
        </mesh>
      )}

      {/* Big glowing flame */}
      {showCandle && !candleOff && bounds && (
        <mesh position={[0, flameY, 0]}>
          <coneGeometry
            args={[
              (CakeModel.candleRadius || 6) * 0.9,
              CakeModel.flameHeight || 28,
              20,
            ]}
          />
          <meshStandardMaterial
            emissive={new THREE.Color("#ffd966")}
            emissiveIntensity={6}
            color={"#fff4c1"}
          />
        </mesh>
      )}
    </group>
  );
}

export default function CakeScene({ candleOff, showCandle }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 5, 40], fov: 40 }}
      className="cake-canvas"
    >
      <color attach="background" args={["#0b0b1a"]} />

      {/* Lights */}
      <ambientLight intensity={0.6} />
      <spotLight
        position={[15, 30, 10]}
        angle={0.4}
        penumbra={0.5}
        intensity={2}
        castShadow
      />
      <pointLight position={[-10, 15, -5]} intensity={1} />

      {/* Very soft shadow pad */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.5, 0]}
      >
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color="#000000" transparent opacity={0.15} />
      </mesh>

      <Suspense fallback={null}>
        <CakeModel candleOff={candleOff} showCandle={showCandle} />
        <Environment preset="studio" />
      </Suspense>

      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}
