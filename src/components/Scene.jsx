import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Deterministic noise so the landscape looks the same on every visit.
const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (t) => t * t * (3 - 2 * t);
const noise = (x, y) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const top = THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), fx);
  const bottom = THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx);
  return THREE.MathUtils.lerp(top, bottom, fy);
};

// Low-poly valley: flat water down the middle, mountains rising on both sides.
function makeTerrain() {
  const geometry = new THREE.PlaneGeometry(160, 180, 80, 90);
  geometry.rotateX(-Math.PI / 2);
  const flat = geometry.toNonIndexed();
  geometry.dispose();
  const position = flat.attributes.position;
  const colors = [];
  const valley = new THREE.Color('#5f78c9');
  const slope = new THREE.Color('#8ea2e6');
  const snow = new THREE.Color('#fff1e6');
  const color = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const side = THREE.MathUtils.smoothstep(Math.abs(x), 6, 40);
    const height = side * (noise(x * 0.07, z * 0.07) * 18 + noise(x * 0.2, z * 0.2) * 4);
    position.setY(i, height);
    color.copy(valley).lerp(slope, Math.min(height / 8, 1));
    if (height > 9) color.lerp(snow, Math.min((height - 9) / 6, 1));
    colors.push(color.r, color.g, color.b);
  }
  flat.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  flat.computeVertexNormals();
  return new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
}

function makeCloud(geometry, material, seed) {
  const cloud = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(geometry, material);
    puff.position.set((i - 2) * 1.1, hash(seed, i) * 0.6, hash(i, seed) * 0.8);
    puff.scale.setScalar(1.3 - Math.abs(i - 2) * 0.3);
    cloud.add(puff);
  }
  return cloud;
}

export default function Scene({ paused }) {
  const canvas = useRef(null);
  const pausedRef = useRef(paused);
  const controls = useRef(null);

  useEffect(() => {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true });
    } catch {
      return undefined; // No WebGL: the CSS sky behind the canvas remains.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#e8dcef', 35, 120);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);

    scene.add(new THREE.HemisphereLight('#fff4ea', '#4a5bb0', 1.6));
    const sunLight = new THREE.DirectionalLight('#ffc99a', 1.8);
    sunLight.position.set(-20, 18, -30);
    scene.add(sunLight);
    scene.add(makeTerrain());

    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48),
      new THREE.MeshBasicMaterial({ color: '#ffd2a6', fog: false }),
    );
    sun.position.set(0, 14, -110);
    scene.add(sun);

    const puffGeometry = new THREE.IcosahedronGeometry(1, 1);
    const puffMaterial = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#a9a3c4', flatShading: true });
    const clouds = Array.from({ length: 9 }, (_, i) => {
      const cloud = makeCloud(puffGeometry, puffMaterial, i);
      cloud.position.set((hash(i, 3) - 0.5) * 70, 11 + hash(i, 5) * 9, 20 - i * 10);
      scene.add(cloud);
      return cloud;
    });

    // Floating gems stand for the monitored cloud accounts.
    const gemGeometry = new THREE.OctahedronGeometry(0.7);
    const gemMaterial = new THREE.MeshStandardMaterial({ color: '#4b63e6', flatShading: true, metalness: 0.3, roughness: 0.35 });
    const gems = Array.from({ length: 14 }, (_, i) => {
      const gem = new THREE.Mesh(gemGeometry, gemMaterial);
      const side = i % 2 ? 1 : -1;
      gem.position.set(side * (5 + hash(i, 1) * 9), 3 + hash(i, 2) * 6, 25 - i * 5);
      gem.userData.baseY = gem.position.y;
      scene.add(gem);
      return gem;
    });

    let frame = 0;
    let time = 0;
    let last = performance.now();
    let progress = 0;
    let target = 0;

    const draw = () => {
      camera.position.set(0, 7 + progress * 9, 48 - progress * 40);
      camera.lookAt(0, 6 - progress * 2, camera.position.z - 45);
      gems.forEach((gem, i) => {
        gem.rotation.y = time * 0.5 + i;
        gem.position.y = gem.userData.baseY + Math.sin(time + i) * 0.4;
      });
      clouds.forEach((cloud, i) => {
        cloud.position.x = ((((hash(i, 3) * 80 + time * 0.6) % 80) + 80) % 80) - 40;
      });
      renderer.render(scene, camera);
    };

    const loop = (now) => {
      time += Math.min((now - last) / 1000, 0.1);
      last = now;
      progress += (target - progress) * 0.06;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const readScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? window.scrollY / max : 0;
    };

    // Paused means a still picture: no loop and no scroll-driven camera.
    const sync = () => {
      cancelAnimationFrame(frame);
      if (pausedRef.current) {
        draw();
      } else {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      readScroll();
      draw();
    };

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', readScroll, { passive: true });
    resize();
    sync();
    controls.current = sync;

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      renderer.dispose();
      controls.current = null;
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    controls.current?.();
  }, [paused]);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
}
