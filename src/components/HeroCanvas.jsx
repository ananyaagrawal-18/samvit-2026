import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * HeroCanvas
 * ----------
 * Real-time Three.js 3D Quantum Innovation Core for the Hero section.
 * Features layered geodesic lattices, counter-rotating energy accelerator
 * rings, inner luminous plasma nucleus, and reactive orbital particle field.
 */
export function HeroCanvas() {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const root = new THREE.Group();
    scene.add(root);

    // Lighting
    const ambient = new THREE.AmbientLight(0x1e3a8a, 1.1);
    scene.add(ambient);
    const cyanLight = new THREE.PointLight(0x00e5ff, 38, 18);
    cyanLight.position.set(3.2, 2.4, 3.6);
    scene.add(cyanLight);
    const violetLight = new THREE.PointLight(0x8b5cf6, 30, 18);
    violetLight.position.set(-3.4, -2.0, 2.8);
    scene.add(violetLight);

    // 1. Inner luminous crystal core
    const coreGeo = new THREE.OctahedronGeometry(0.82, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a2548,
      emissive: 0x00b4ff,
      emissiveIntensity: 0.72,
      metalness: 0.85,
      roughness: 0.16,
      transparent: true,
      opacity: 0.9,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);

    // 2. Inner bright plasma heart
    const heartGeo = new THREE.SphereGeometry(0.4, 24, 24);
    const heartMat = new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.9,
    });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    root.add(heartMesh);

    // 3. Outer geodesic energy wireframe shell
    const outerIco = new THREE.IcosahedronGeometry(1.52, 1);
    const wireGeo = new THREE.WireframeGeometry(outerIco);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.55,
    });
    const outerWire = new THREE.LineSegments(wireGeo, wireMat);
    root.add(outerWire);

    // 4. Secondary counter-rotating violet wireframe cage
    const secondGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.92, 0));
    const secondMat = new THREE.LineBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.34,
    });
    const secondWire = new THREE.LineSegments(secondGeo, secondMat);
    root.add(secondWire);

    // 5. Three precision orbital accelerator rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.016, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.75 })
    );
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.14;
    root.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.012, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x176bff, transparent: true, opacity: 0.62 })
    );
    ring2.rotation.x = Math.PI * 0.62;
    ring2.rotation.z = Math.PI * 0.28;
    root.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.011, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.55 })
    );
    ring3.rotation.y = Math.PI * 0.45;
    ring3.rotation.x = Math.PI * 0.18;
    root.add(ring3);

    // 6. Glowing vertex nodes on the outer shell
    const posAttr = outerIco.getAttribute('position');
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', posAttr.clone());
    const nodeMat = new THREE.PointsMaterial({
      color: 0xf5f7ff,
      size: 0.065,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shellNodes = new THREE.Points(nodeGeo, nodeMat);
    root.add(shellNodes);

    // 7. Ambient orbital star-swarm
    const swarmCount = 260;
    const swarmPos = new Float32Array(swarmCount * 3);
    const swarmColors = new Float32Array(swarmCount * 3);
    const cCyan = new THREE.Color(0x00e5ff);
    const cBlue = new THREE.Color(0x176bff);
    const cViolet = new THREE.Color(0x8b5cf6);

    for (let i = 0; i < swarmCount; i++) {
      const radius = 2.0 + Math.random() * 2.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      swarmPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      swarmPos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      swarmPos[i * 3 + 2] = radius * Math.cos(phi);

      const pick = Math.random();
      const col = pick < 0.45 ? cCyan : pick < 0.78 ? cBlue : cViolet;
      swarmColors[i * 3] = col.r;
      swarmColors[i * 3 + 1] = col.g;
      swarmColors[i * 3 + 2] = col.b;
    }

    const swarmGeo = new THREE.BufferGeometry();
    swarmGeo.setAttribute('position', new THREE.BufferAttribute(swarmPos, 3));
    swarmGeo.setAttribute('color', new THREE.BufferAttribute(swarmColors, 3));
    const swarmMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const swarm = new THREE.Points(swarmGeo, swarmMat);
    root.add(swarm);

    // Pointer tracking
    let targetX = 0;
    let targetY = 0;
    const handlePointer = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.65;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.45;
    };
    window.addEventListener('pointermove', handlePointer, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let rafId;

    const tick = () => {
      const elapsed = clock.getElapsedTime();

      // Gentle core pulsing
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.06;
      coreMesh.scale.setScalar(pulse);
      heartMesh.scale.setScalar(0.95 + Math.sin(elapsed * 3.4) * 0.12);
      coreMesh.rotation.y = elapsed * 0.48;
      coreMesh.rotation.x = elapsed * 0.28;

      outerWire.rotation.y = elapsed * 0.2;
      outerWire.rotation.x = Math.sin(elapsed * 0.35) * 0.18;
      shellNodes.rotation.copy(outerWire.rotation);

      secondWire.rotation.y = -elapsed * 0.14;
      secondWire.rotation.z = elapsed * 0.1;

      ring1.rotation.z = elapsed * 0.34;
      ring2.rotation.y = -elapsed * 0.26;
      ring3.rotation.x = Math.PI * 0.18 + elapsed * 0.22;

      swarm.rotation.y = elapsed * 0.06;
      swarm.rotation.x = Math.sin(elapsed * 0.12) * 0.08;

      // Smooth pointer tilt
      root.rotation.y += (targetX - root.rotation.y) * 0.04;
      root.rotation.x += (targetY - root.rotation.x) * 0.04;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      heartGeo.dispose();
      heartMat.dispose();
      outerIco.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      secondGeo.dispose();
      secondMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      swarmGeo.dispose();
      swarmMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    // Graceful non-WebGL futuristic orb fallback
    return (
      <div className="relative flex items-center justify-center w-full h-full">
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-cyan-electric/40 animate-spin-slow shadow-glow-cyan relative">
          <div className="absolute inset-6 rounded-full border border-violet-electric/50 animate-spin-reverse" />
          <div className="absolute inset-16 rounded-full bg-gradient-to-br from-cyan-electric/40 via-blue-neon/30 to-violet-electric/40 blur-xl" />
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full min-h-[340px]" aria-hidden="true" />;
}
