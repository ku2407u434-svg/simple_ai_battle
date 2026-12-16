import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function VoicePhysicsOrb({ level = 0.25, active = false }) {
  const containerRef = useRef(null);
  const stateRef = useRef({ level, active });

  useEffect(() => {
    stateRef.current = { level, active };
  }, [level, active]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 260;
    const height = container.clientHeight || 220;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(2.5, 3, 4);
    scene.add(ambient, keyLight);

    // Core heritage red orb + Laal Paar outer ring
    const orbGeo = new THREE.IcosahedronGeometry(0.72, 3);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xb3121b,
      roughness: 0.35,
      metalness: 0.12,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);

    const ringGeo = new THREE.TorusGeometry(1.12, 0.045, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xff7a70,
      roughness: 0.4,
      metalness: 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);

    scene.add(orb, ring);

    // Spring-damper physics state
    let scale = 1;
    let velocity = 0;
    let pointerX = 0;
    let pointerY = 0;

    const timer = new THREE.Timer();
    timer.connect(document);

    function onPointerMove(e) {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    container.addEventListener('pointermove', onPointerMove);

    function animate() {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const { level: lvl, active: isAct } = stateRef.current;

      if (reducedMotion) {
        renderer.render(scene, camera);
        return;
      }

      const targetScale = 1 + (isAct ? 0.12 + lvl * 0.35 : lvl * 0.08);
      const stiffness = 140;
      const damping = 14;
      const force = (targetScale - scale) * stiffness - velocity * damping;
      velocity += force * dt;
      scale += velocity * dt;

      orb.scale.setScalar(scale);
      ring.scale.setScalar(1 + (scale - 1) * 0.65);

      orb.rotation.y += dt * (isAct ? 1.1 : 0.35) + pointerX * 0.02;
      orb.rotation.x += (pointerY * 0.35 - orb.rotation.x) * 0.08;
      ring.rotation.z -= dt * (isAct ? 0.9 : 0.25);
      ring.rotation.x = Math.PI * 0.32 + pointerY * 0.25;

      renderer.render(scene, camera);
    }

    renderer.setAnimationLoop(animate);

    function handleResize() {
      const w = container.clientWidth || 260;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener('resize', handleResize);

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', onPointerMove);
      orbGeo.dispose();
      orbMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '220px', touchAction: 'pan-y' }}
      aria-label="Interactive 3D voice physics orb"
    />
  );
}
