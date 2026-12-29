import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * AboutRibbon3D
 * -------------
 * Sculpted dark obsidian smoked-glass & anodized-metal interlocking twisted
 * torus-knot ribbons rim-lit with emerald-teal (#00E5A3) and cyan (#00E5FF),
 * echoing the sleek floating sculptural centerpiece in the reference layout.
 */
export function AboutRibbon3D() {
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);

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
      setFailed(true);
      return undefined;
    }

    const w = container.clientWidth || 520;
    const h = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
    camera.position.set(0, 0.1, 6.2);

    // Sleek dark studio reflection panels
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x040b0e);
    const pGeo = new THREE.PlaneGeometry(16, 16);
    const addPanel = (col, pos, rot) => {
      const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.rotation.set(...rot);
      envScene.add(m);
    };
    addPanel(0x00e5a3, [-7, 4, 4], [0, Math.PI / 2, 0]);
    addPanel(0x00e5ff, [7, -2, 5], [0, -Math.PI / 2, 0]);
    addPanel(0xe6fff9, [0, 8, 2], [Math.PI / 2, 0, 0]);
    addPanel(0x072b28, [0, -7, 0], [-Math.PI / 2, 0, 0]);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0x0f2e2b, 0.9);
    scene.add(ambient);

    const emeraldRim = new THREE.PointLight(0x00e5a3, 42, 16);
    emeraldRim.position.set(-3.4, 2.2, 3.2);
    scene.add(emeraldRim);

    const cyanRim = new THREE.PointLight(0x00e5ff, 34, 16);
    cyanRim.position.set(3.5, -1.8, 3.0);
    scene.add(cyanRim);

    const group = new THREE.Group();
    scene.add(group);

    // Primary twisted dark anodized glass ribbon
    const knotGeo = new THREE.TorusKnotGeometry(1.38, 0.24, 180, 28, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a1c1f,
      emissive: 0x032620,
      emissiveIntensity: 0.35,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    group.add(knotMesh);

    // Luminous thin edge orbital halo ring 1
    const halo1Geo = new THREE.TorusGeometry(2.05, 0.016, 16, 140);
    const halo1Mat = new THREE.MeshBasicMaterial({
      color: 0x00e5a3,
      transparent: true,
      opacity: 0.72,
    });
    const halo1 = new THREE.Mesh(halo1Geo, halo1Mat);
    halo1.rotation.set(Math.PI * 0.36, Math.PI * 0.2, 0);
    group.add(halo1);

    // Secondary thin cyan tilted orbital ring
    const halo2Geo = new THREE.TorusGeometry(1.75, 0.012, 16, 140);
    const halo2Mat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.55,
    });
    const halo2 = new THREE.Mesh(halo2Geo, halo2Mat);
    halo2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
    group.add(halo2);

    let mx = 0;
    let my = 0;
    const onMove = (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.45;
      my = (e.clientY / window.innerHeight - 0.5) * 0.32;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 520;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId;
    const tick = () => {
      const t = clock.getElapsedTime();
      knotMesh.rotation.y = t * 0.22;
      knotMesh.rotation.x = Math.sin(t * 0.28) * 0.16;
      halo1.rotation.z = t * 0.16;
      halo2.rotation.z = -t * 0.2;
      group.rotation.y += (mx - group.rotation.y) * 0.04;
      group.rotation.x += (my - group.rotation.x) * 0.04;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      envRT.dispose();
      pGeo.dispose();
      knotGeo.dispose();
      knotMat.dispose();
      halo1Geo.dispose();
      halo1Mat.dispose();
      halo2Geo.dispose();
      halo2Mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (failed) return null;
  return <div ref={containerRef} className="w-full h-full" aria-hidden="true" />;
}
