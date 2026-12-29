import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const METAL_PRESETS = {
  gold: {
    color: 0xf7c948,
    emissive: 0x3f2200,
    roughness: 0.22,
    metalness: 0.94,
    lightA: 0xffe49e,
    lightB: 0x00e5ff,
    gem: 0xfff3c4,
  },
  silver: {
    color: 0xdbe4ee,
    emissive: 0x0f1c2e,
    roughness: 0.2,
    metalness: 0.95,
    lightA: 0xffffff,
    lightB: 0x60a5fa,
    gem: 0xe0f2fe,
  },
  bronze: {
    color: 0xd98750,
    emissive: 0x2b1206,
    roughness: 0.28,
    metalness: 0.9,
    lightA: 0xffc79e,
    lightB: 0x8b5cf6,
    gem: 0xfde2cc,
  },
};

/**
 * Trophy3D
 * --------
 * Sculpted procedural Three.js metallic trophy (gold / silver / bronze)
 * with realistic studio rim lighting, bevelled pedestal, dual swept handles,
 * and floating luminous apex crystal.
 */
export function Trophy3D({ metal = 'gold', hovered = false }) {
  const containerRef = useRef(null);
  const hoverRef = useRef(hovered);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    hoverRef.current = hovered;
  }, [hovered]);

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
      setFallback(true);
      return undefined;
    }

    const w = container.clientWidth || 240;
    const h = container.clientHeight || 240;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const preset = METAL_PRESETS[metal] || METAL_PRESETS.gold;

    const scene = new THREE.Scene();

    // Procedural studio reflection environment for photorealistic metallic gold/silver/bronze gleam
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b1628);
    const panelGeo = new THREE.PlaneGeometry(14, 14);
    const addPanel = (color, pos, rot) => {
      const m = new THREE.Mesh(
        panelGeo,
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
      );
      m.position.set(...pos);
      m.rotation.set(...rot);
      envScene.add(m);
    };
    addPanel(0xffffff, [0, 8, 2], [Math.PI / 2, 0, 0]);
    addPanel(preset.lightA, [-8, 3, 4], [0, Math.PI / 2, 0]);
    addPanel(preset.lightB, [8, 2, 2], [0, -Math.PI / 2, 0]);
    addPanel(0xfff4d6, [0, 2, 9], [0, Math.PI, 0]);
    addPanel(0x1b2c4c, [0, -7, 0], [-Math.PI / 2, 0, 0]);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 50);
    camera.position.set(0, 0.55, 5.2);
    camera.lookAt(0, 0.2, 0);

    // Rich studio lighting rig for authentic metallic sheen
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(3.5, 5, 4);
    scene.add(keyLight);

    const rimLightA = new THREE.PointLight(preset.lightA, 22, 14);
    rimLightA.position.set(-3, 2.5, 2.5);
    scene.add(rimLightA);

    const rimLightB = new THREE.PointLight(preset.lightB, 14, 14);
    rimLightB.position.set(3, -0.5, -2.2);
    scene.add(rimLightB);

    const underFill = new THREE.DirectionalLight(preset.lightA, 1.4);
    underFill.position.set(0, -4, 3);
    scene.add(underFill);

    // Primary metallic material
    const metalMat = new THREE.MeshStandardMaterial({
      color: preset.color,
      emissive: preset.emissive,
      emissiveIntensity: 0.32,
      metalness: preset.metalness,
      roughness: preset.roughness,
    });

    const darkPlinthMat = new THREE.MeshStandardMaterial({
      color: 0x09111f,
      metalness: 0.72,
      roughness: 0.26,
    });

    const group = new THREE.Group();
    scene.add(group);

    // Sculpted chalice cup + stem via LatheGeometry
    const profile = [
      new THREE.Vector2(0.0, -0.62),
      new THREE.Vector2(0.55, -0.62),
      new THREE.Vector2(0.55, -0.46),
      new THREE.Vector2(0.38, -0.34),
      new THREE.Vector2(0.18, -0.22),
      new THREE.Vector2(0.13, 0.16),
      new THREE.Vector2(0.24, 0.24),
      new THREE.Vector2(0.19, 0.32),
      new THREE.Vector2(0.42, 0.44),
      new THREE.Vector2(0.68, 0.78),
      new THREE.Vector2(0.8, 1.18),
      new THREE.Vector2(0.86, 1.3),
      new THREE.Vector2(0.79, 1.33),
      new THREE.Vector2(0.72, 1.16),
      new THREE.Vector2(0.58, 0.78),
      new THREE.Vector2(0.32, 0.5),
      new THREE.Vector2(0.0, 0.46),
    ];
    const cupGeo = new THREE.LatheGeometry(profile, 48);
    const cupMesh = new THREE.Mesh(cupGeo, metalMat);
    group.add(cupMesh);

    // Fluted equatorial accent ring on cup
    const bandGeo = new THREE.TorusGeometry(0.64, 0.036, 16, 48);
    const bandMesh = new THREE.Mesh(bandGeo, metalMat);
    bandMesh.rotation.x = Math.PI / 2;
    bandMesh.position.y = 0.78;
    group.add(bandMesh);

    // Dark obsidian pedestal base
    const baseGeo = new THREE.CylinderGeometry(0.64, 0.76, 0.36, 8);
    const baseMesh = new THREE.Mesh(baseGeo, darkPlinthMat);
    baseMesh.position.y = -0.82;
    group.add(baseMesh);

    // Metallic trim ring around base
    const trimGeo = new THREE.TorusGeometry(0.66, 0.028, 12, 8);
    const trimMesh = new THREE.Mesh(trimGeo, metalMat);
    trimMesh.rotation.x = Math.PI / 2;
    trimMesh.rotation.z = Math.PI / 8;
    trimMesh.position.y = -0.64;
    group.add(trimMesh);

    // Dual sculpted sweeping handles
    const handleCurveLeft = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.74, 1.18, 0),
      new THREE.Vector3(-1.14, 1.1, 0),
      new THREE.Vector3(-1.18, 0.68, 0),
      new THREE.Vector3(-0.82, 0.46, 0),
      new THREE.Vector3(-0.46, 0.46, 0),
    ]);
    const handleGeoL = new THREE.TubeGeometry(handleCurveLeft, 28, 0.055, 14, false);
    const handleL = new THREE.Mesh(handleGeoL, metalMat);
    group.add(handleL);

    const handleCurveRight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.74, 1.18, 0),
      new THREE.Vector3(1.14, 1.1, 0),
      new THREE.Vector3(1.18, 0.68, 0),
      new THREE.Vector3(0.82, 0.46, 0),
      new THREE.Vector3(0.46, 0.46, 0),
    ]);
    const handleGeoR = new THREE.TubeGeometry(handleCurveRight, 28, 0.055, 14, false);
    const handleR = new THREE.Mesh(handleGeoR, metalMat);
    group.add(handleR);

    // Floating luminous apex crystal above cup
    const gemGeo = new THREE.OctahedronGeometry(0.24, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: preset.gem,
      emissive: preset.color,
      emissiveIntensity: 0.9,
      metalness: 0.6,
      roughness: 0.1,
    });
    const gem = new THREE.Mesh(gemGeo, gemMat);
    gem.position.y = 1.62;
    gem.scale.set(0.82, 1.28, 0.82);
    group.add(gem);

    // Orbiting halo ring around floating gem
    const haloGeo = new THREE.TorusGeometry(0.42, 0.012, 10, 48);
    const haloMat = new THREE.MeshBasicMaterial({
      color: preset.color,
      transparent: true,
      opacity: 0.62,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.y = 1.62;
    halo.rotation.x = Math.PI * 0.42;
    group.add(halo);

    group.position.y = -0.05;

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 240;
      const nh = container.clientHeight || 240;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    let rafId;
    let rotSpeed = 0.008;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const targetSpeed = hoverRef.current ? 0.026 : 0.008;
      rotSpeed += (targetSpeed - rotSpeed) * 0.08;

      group.rotation.y += rotSpeed;
      group.position.y = -0.06 + Math.sin(elapsed * 1.9) * 0.055;

      gem.position.y = 1.6 + Math.sin(elapsed * 2.8) * 0.07;
      gem.rotation.y = -elapsed * 1.4;
      halo.position.y = gem.position.y;
      halo.rotation.z = elapsed * 0.9;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      envRT.dispose();
      panelGeo.dispose();
      renderer.dispose();
      cupGeo.dispose();
      bandGeo.dispose();
      baseGeo.dispose();
      trimGeo.dispose();
      handleGeoL.dispose();
      handleGeoR.dispose();
      gemGeo.dispose();
      haloGeo.dispose();
      metalMat.dispose();
      darkPlinthMat.dispose();
      gemMat.dispose();
      haloMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [metal]);

  if (fallback) {
    const gradient =
      metal === 'gold'
        ? 'from-yellow-200 via-amber-400 to-yellow-700'
        : metal === 'silver'
          ? 'from-white via-slate-300 to-slate-500'
          : 'from-orange-200 via-amber-600 to-orange-900';
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${gradient} opacity-85 blur-[1px] shadow-2xl`} />
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full" aria-hidden="true" />;
}
