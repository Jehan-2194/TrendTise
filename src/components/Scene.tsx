import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { scrollState } from '../App';

function CentralRobot() {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  
  // Create a target object to smooth out the transitions
  const target = useRef({
    position: new THREE.Vector3(0, 0, 0),
    scale: new THREE.Vector3(1, 1, 1),
    speed: 1,
    distort: 0.4
  });

  const { viewport } = useThree();

  useFrame((state, delta) => {
    if (!groupRef.current || !coreRef.current || !ring1Ref.current || !ring2Ref.current) return;
    
    const time = state.clock.elapsedTime;
    const { activeSection } = scrollState;

    // Base mouse interaction normalized
    const pointerX = state.pointer.x * (viewport.width / 4);
    const pointerY = state.pointer.y * (viewport.height / 4);

    // Section-based state management
    switch (activeSection) {
      case 0: // Hero - HIGH 
        target.current.position.set(pointerX * 0.5, pointerY * 0.5, 0);
        target.current.scale.set(1.2, 1.2, 1.2);
        target.current.speed = 2; // Fast, active
        target.current.distort = 0.5;
        break;
      case 1: // Trust - LOW
        target.current.position.set(2, 2, -5);
        target.current.scale.set(0.6, 0.6, 0.6);
        target.current.speed = 0.5; // Calm
        target.current.distort = 0.2;
        break;
      case 2: // Services - MEDIUM
        target.current.position.set(0, 1, -2);
        target.current.scale.set(0.8, 0.8, 0.8);
        target.current.speed = 1.2;
        target.current.distort = 0.3;
        break;
      case 3: // About - LOW
        target.current.position.set(-2, -1, -3);
        target.current.scale.set(0.7, 0.7, 0.7);
        target.current.speed = 0.8;
        target.current.distort = 0.2;
        break;
      case 4: // Process - MEDIUM-HIGH
        target.current.position.set(3, pointerY * 0.5, 1);
        target.current.scale.set(1.1, 1.1, 1.1);
        target.current.speed = 1.5;
        target.current.distort = 0.6;
        break;
      case 5: // Portfolio - MEDIUM 
        target.current.position.set(0, 2, -3);
        target.current.scale.set(1.5, 1.5, 1.5);
        target.current.speed = 1;
        target.current.distort = 0.4;
        break;
      case 6: // Results - LOW
        target.current.position.set(0, 0, -6);
        target.current.scale.set(0.5, 0.5, 0.5);
        target.current.speed = 0.4;
        target.current.distort = 0.1;
        break;
      case 7: // Testimonial - LOW
        target.current.position.set(-1, -1, -5);
        target.current.scale.set(0.6, 0.6, 0.6);
        target.current.speed = 0.6;
        target.current.distort = 0.3;
        break;
      case 8: // Final CTA - HIGH (Dramatic close up)
        target.current.position.set(0, pointerY * 0.2, 3);
        target.current.scale.set(1.6, 1.6, 1.6);
        target.current.speed = 2.5;
        target.current.distort = 0.8;
        break;
      default:
        break;
    }

    // Smooth Lerp Towards Target using frame-independent factor
    const factor = 1 - Math.exp(-4 * delta);
    groupRef.current.position.lerp(target.current.position, factor);
    groupRef.current.scale.lerp(target.current.scale, factor);

    // Continuous rotations based on computed speed
    groupRef.current.rotation.y += delta * 0.2 * target.current.speed;
    groupRef.current.rotation.x += delta * 0.1 * target.current.speed;

    coreRef.current.rotation.x = time * 0.3 * target.current.speed;
    coreRef.current.rotation.y = time * 0.2 * target.current.speed;

    ring1Ref.current.rotation.x = time * 0.5 * target.current.speed + (state.pointer.x * Math.PI / 8);
    ring1Ref.current.rotation.y = time * 0.4 * target.current.speed + (state.pointer.y * Math.PI / 8);

    ring2Ref.current.rotation.z = -time * 0.6 * target.current.speed;
    ring2Ref.current.rotation.x = -time * 0.2 * target.current.speed;
    
    // Update Material distortion smoothly
    if (coreRef.current.material && 'distort' in coreRef.current.material) {
      const mat = coreRef.current.material as any;
      mat.distort = THREE.MathUtils.lerp(mat.distort, target.current.distort, factor);
      mat.speed = THREE.MathUtils.lerp(mat.speed, target.current.speed * 2, factor);
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Core AI Shape - Dark Chrome Blob */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.5, 64]} />
          <MeshDistortMaterial
            color="#050510"
            envMapIntensity={2.5}
            clearcoat={1}
            clearcoatRoughness={0.1}
            roughness={0.2}
            metalness={0.9}
            distort={0.4}
            speed={2}
          />
        </mesh>
        
        {/* Abstract Ring 1 */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.2, 0.02, 16, 128]} />
          <meshStandardMaterial color="#2954FF" emissive="#2954FF" emissiveIntensity={4} />
        </mesh>

        {/* Abstract Ring 2 */}
        <mesh ref={ring2Ref}>
          <torusGeometry args={[2.6, 0.01, 16, 128]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} transparent opacity={0.6} />
        </mesh>
      </Float>
    </group>
  );
}

export default function Scene() {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
      {/* 
        Raw Canvas integrated smoothly with Lenis on the main thread.
        The 3D animation listens to global scroll state synced via App.tsx.
      */}
      <Canvas 
        eventSource={typeof window !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
        camera={{ position: [0, 0, 8], fov: 45 }} 
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={['#000000']} />
        
        {/* Premium Cinematic Lighting Setup */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={3} color="#ffffff" />
        <directionalLight position={[-10, -10, -5]} intensity={5} color="#2954FF" />
        <spotLight position={[0, 5, -10]} intensity={4} color="#ffffff" penumbra={1} distance={20} angle={Math.PI/3} />
        
        <CentralRobot />
        
        {/* Ambient Particles */}
        <Sparkles count={300} scale={20} size={1.2} speed={0.2} opacity={0.3} color="#4A70FF" />
        <Sparkles count={100} scale={15} size={2} speed={0.4} opacity={0.2} color="#ffffff" />
        
        {/* Professional Environment mapping */}
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
