/**
 * Interactive 3D living-room diorama (Three.js), built from primitives in the
 * brand palette. Lazy-loaded by app.ts only when the section nears the viewport.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';

interface Options { reduceMotion: boolean; signal: AbortSignal }

function plankTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 512, 512);
  const plank = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plank;
    const shade = 228 + Math.round(Math.sin(row * 2.3) * 14);
    g.fillStyle = `rgb(${shade},${shade},${shade})`;
    g.fillRect(0, y, 512, plank);
    g.strokeStyle = 'rgba(0,0,0,0.22)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const off = (row % 2) * 130 + 60;
    g.beginPath(); g.moveTo(off, y); g.lineTo(off, y + plank); g.stroke();
    g.beginPath(); g.moveTo(off + 256, y); g.lineTo(off + 256, y + plank); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.05)';
    g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const gy = y + 8 + i * 11;
      g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(170, gy + 4, 340, gy - 4, 512, gy + 2); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function mountRoom(root: HTMLElement, { reduceMotion, signal }: Options): () => void {
  const host = root.querySelector<HTMLElement>('[data-room-canvas]')!;
  const fallback = root.querySelector<HTMLElement>('[data-room-fallback]');
  const section = root.closest('section') ?? document.body;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  fallback?.remove();

  const scene = new THREE.Scene();
  const VIEW = 7.4;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(10, 8.2, 10);
  camera.lookAt(0, 1.15, 0);

  /* ---------- Materials ---------- */
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4532', roughness: 0.62, metalness: 0.02 });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#b08a68', roughness: 0.7, map: plankTexture() });
  const fabricMat = new THREE.MeshStandardMaterial({ color: '#e9dccf', roughness: 0.95 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#c9b7aa', roughness: 0.95 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f4eae0', roughness: 0.95 });
  const baseMat = new THREE.MeshStandardMaterial({ color: '#e4d3c5', roughness: 0.9 });
  const rugMat = new THREE.MeshStandardMaterial({ color: '#ead9ca', roughness: 1 });
  const brownMat = new THREE.MeshStandardMaterial({ color: '#63392c', roughness: 0.55 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#a8845c', roughness: 0.35, metalness: 0.75 });
  const glowMat = new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffd9a0', emissiveIntensity: 0.9, roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#7d7a55', roughness: 0.9, flatShading: true });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#f6efe8', roughness: 0.35 });

  const room = new THREE.Group();
  scene.add(room);
  const pieces: THREE.Object3D[] = [];
  const disposables: { dispose(): void }[] = [woodMat, floorMat, fabricMat, cushionMat, wallMat, baseMat, rugMat, brownMat, brassMat, glowMat, leafMat, stoneMat];
  if (floorMat.map) disposables.push(floorMat.map);

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    disposables.push(geo);
    return m;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, r = 0.03) =>
    mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat, x, y, z);
  const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 40) =>
    mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
  const piece = (x = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    room.add(g);
    pieces.push(g);
    return g;
  };

  /* ---------- Shell: plinth, floor, two walls ---------- */
  const shell = new THREE.Group();
  room.add(shell);
  shell.add(mesh(new THREE.BoxGeometry(6.5, 0.28, 6.5), baseMat, 0, -0.26, 0, false));
  const floor = mesh(new THREE.BoxGeometry(6.2, 0.12, 6.2), floorMat, 0, -0.06, 0, false);
  shell.add(floor);
  shell.add(mesh(new THREE.BoxGeometry(6.2, 3.3, 0.16), wallMat, 0, 1.65, -3.02));
  shell.add(mesh(new THREE.BoxGeometry(0.16, 3.3, 6.2), wallMat, -3.02, 1.65, 0));
  shell.add(mesh(new THREE.BoxGeometry(6.04, 0.12, 0.05), baseMat, 0.08, 0.06, -2.92, false));
  shell.add(mesh(new THREE.BoxGeometry(0.05, 0.12, 6.04), baseMat, -2.92, 0.06, 0.08, false));

  /* ---------- Slatted wooden feature wall ---------- */
  const slats = piece(0.95, -2.9);
  slats.add(box(2.9, 2.75, 0.04, brownMat, 0, 1.5, -0.02, 0.01));
  for (let i = 0; i < 17; i++) slats.add(box(0.09, 2.75, 0.07, woodMat, -1.36 + i * 0.17, 1.5, 0.04, 0.015));

  /* ---------- Rug ---------- */
  const rug = piece(-0.55, 0.35);
  rug.add(mesh(new RoundedBoxGeometry(3.3, 0.03, 2.7, 2, 0.015), rugMat, 0, 0.016, 0, false));
  rug.add(mesh(new RoundedBoxGeometry(2.9, 0.032, 2.3, 2, 0.015), new THREE.MeshStandardMaterial({ color: '#dcc8b6', roughness: 1 }), 0, 0.018, 0, false));

  /* ---------- Sofa (against left wall) ---------- */
  const sofa = piece(-2.28, 0.35);
  sofa.add(box(1.0, 0.3, 2.6, fabricMat, 0, 0.3, 0, 0.08));
  sofa.add(box(0.28, 0.72, 2.6, fabricMat, -0.38, 0.62, 0, 0.1));
  sofa.add(box(1.0, 0.5, 0.26, fabricMat, 0, 0.47, -1.3, 0.1));
  sofa.add(box(1.0, 0.5, 0.26, fabricMat, 0, 0.47, 1.3, 0.1));
  sofa.add(box(0.74, 0.17, 1.14, fabricMat, 0.1, 0.52, -0.6, 0.07));
  sofa.add(box(0.74, 0.17, 1.14, fabricMat, 0.1, 0.52, 0.6, 0.07));
  const pillowA = box(0.14, 0.4, 0.42, cushionMat, -0.14, 0.8, -0.85, 0.06); pillowA.rotation.z = -0.22;
  const pillowB = box(0.14, 0.4, 0.42, brownMat, -0.14, 0.8, 0.85, 0.06); pillowB.rotation.z = -0.22;
  const pillowC = box(0.13, 0.34, 0.36, cushionMat, -0.08, 0.77, 0.45, 0.06); pillowC.rotation.z = -0.3;
  sofa.add(pillowA, pillowB, pillowC);
  [[-0.4, -1.3], [0.4, -1.3], [-0.4, 1.3], [0.4, 1.3]].forEach(([x, z]) => sofa.add(cyl(0.035, 0.025, 0.16, woodMat, x, 0.08, z, 12)));

  /* ---------- Coffee table ---------- */
  const table = piece(-0.6, 0.35);
  table.add(cyl(0.62, 0.62, 0.06, woodMat, 0, 0.42, 0));
  table.add(cyl(0.16, 0.26, 0.38, woodMat, 0, 0.2, 0));
  table.add(cyl(0.3, 0.3, 0.035, stoneMat, 0.14, 0.47, 0.1));
  table.add(cyl(0.07, 0.05, 0.2, brownMat, 0.14, 0.59, 0.1, 20));
  table.add(box(0.34, 0.05, 0.24, cushionMat, -0.26, 0.475, -0.14, 0.01));

  /* ---------- Sideboard under the slat wall ---------- */
  const side = piece(0.95, -2.62);
  side.add(box(2.5, 0.52, 0.46, woodMat, 0, 0.46, 0, 0.025));
  [-0.84, 0, 0.84].forEach((x) => {
    side.add(box(0.78, 0.42, 0.02, woodMat, x, 0.46, 0.235, 0.01));
    side.add(box(0.18, 0.018, 0.022, brassMat, x, 0.58, 0.255, 0.006));
  });
  [[-1.1, -0.15], [1.1, -0.15], [-1.1, 0.15], [1.1, 0.15]].forEach(([x, z]) => side.add(cyl(0.025, 0.02, 0.2, brassMat, x, 0.1, z, 10)));
  side.add(cyl(0.1, 0.07, 0.34, stoneMat, -0.8, 0.89, 0, 24));
  side.add(mesh(new THREE.SphereGeometry(0.13, 24, 16), brownMat, 0.75, 0.85, 0.02));
  side.add(box(0.34, 0.05, 0.24, cushionMat, 0.2, 0.745, 0, 0.01));
  side.add(box(0.3, 0.045, 0.22, brownMat, 0.2, 0.79, 0, 0.01));

  /* ---------- Wall art above the sofa ---------- */
  const art = piece(-2.92, 0.35);
  art.add(box(0.05, 1.0, 1.5, brownMat, 0, 2.05, 0, 0.012));
  art.add(box(0.03, 0.84, 1.34, wallMat, 0.022, 2.05, 0, 0.008));
  art.add(mesh(new THREE.CircleGeometry(0.26, 40), new THREE.MeshStandardMaterial({ color: '#927055', roughness: 0.9 }), 0.04, 2.1, -0.2, false));
  art.children[2].rotation.y = Math.PI / 2;
  art.add(mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshStandardMaterial({ color: '#c9b7aa', roughness: 0.9 }), 0.041, 1.93, 0.22, false));
  art.children[3].rotation.y = Math.PI / 2;

  /* ---------- Floor lamp ---------- */
  const lamp = piece(-2.35, -2.25);
  lamp.add(cyl(0.2, 0.22, 0.04, brassMat, 0, 0.02, 0));
  lamp.add(cyl(0.018, 0.018, 1.62, brassMat, 0, 0.83, 0, 10));
  const shade = cyl(0.19, 0.3, 0.36, glowMat, 0, 1.76, 0); shade.castShadow = false;
  lamp.add(shade);
  const lampLight = new THREE.PointLight('#ffd3a1', 7, 6, 1.8);
  lampLight.position.set(0, 1.6, 0);
  lamp.add(lampLight);

  /* ---------- Armchair ---------- */
  const chair = piece(1.15, 1.55);
  chair.rotation.y = -Math.PI * 0.72;
  chair.add(box(0.82, 0.26, 0.82, cushionMat, 0, 0.34, 0, 0.1));
  chair.add(box(0.2, 0.62, 0.82, cushionMat, -0.33, 0.62, 0, 0.09));
  chair.add(box(0.72, 0.38, 0.16, cushionMat, 0.04, 0.5, -0.36, 0.07));
  chair.add(box(0.72, 0.38, 0.16, cushionMat, 0.04, 0.5, 0.36, 0.07));
  [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([x, z]) => chair.add(cyl(0.03, 0.02, 0.22, woodMat, x, 0.11, z, 10)));

  /* ---------- Plant ---------- */
  const plant = piece(2.58, -2.45);
  plant.add(cyl(0.24, 0.17, 0.5, stoneMat, 0, 0.25, 0, 28));
  plant.add(cyl(0.02, 0.03, 0.7, woodMat, 0, 0.8, 0, 8));
  [[0, 1.3, 0, 0.36], [0.2, 1.05, 0.12, 0.26], [-0.2, 1.1, -0.08, 0.27], [0.05, 1.6, -0.1, 0.24], [-0.1, 1.45, 0.18, 0.2]].forEach(([x, y, z, r]) =>
    plant.add(mesh(new THREE.IcosahedronGeometry(r, 1), leafMat, x, y, z)));

  /* ---------- Pendant over the table ---------- */
  const pendant = piece(-0.6, 0.35);
  pendant.add(cyl(0.008, 0.008, 1.0, brownMat, 0, 2.8, 0, 6));
  const bulb = mesh(new THREE.SphereGeometry(0.2, 32, 20), glowMat, 0, 2.2, 0, false);
  pendant.add(bulb);
  pendant.add(cyl(0.09, 0.2, 0.08, brassMat, 0, 2.36, 0, 24));

  /* ---------- Lighting ---------- */
  scene.add(new THREE.HemisphereLight('#fff6ea', '#c9b7aa', 1.25));
  const sun = new THREE.DirectionalLight('#fff0dc', 2.6);
  sun.position.set(5.5, 9, 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 24;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#f0dccb', 0.7);
  fill.position.set(-4, 5, 8);
  scene.add(fill);

  /* ---------- Sizing ---------- */
  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    const aspect = w / h;
    const view = aspect < 1.15 ? VIEW * 1.12 : VIEW;
    camera.left = (-view * aspect) / 2; camera.right = (view * aspect) / 2;
    camera.top = view / 2; camera.bottom = -view / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  /* ---------- Interaction: drag to rotate, scroll adds a gentle turn ---------- */
  let dragYaw = 0;
  let scrollYaw = 0;
  let dragging = false;
  let lastX = 0;
  const LIMIT = 0.62;
  host.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true; lastX = e.clientX;
  }, { signal });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragYaw = THREE.MathUtils.clamp(dragYaw + (e.clientX - lastX) * 0.006, -LIMIT, LIMIT);
    lastX = e.clientX;
  }, { signal });
  window.addEventListener('pointerup', () => { dragging = false; }, { signal });
  window.addEventListener('pointercancel', () => { dragging = false; }, { signal });
  host.tabIndex = 0;
  host.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { dragYaw = Math.max(-LIMIT, dragYaw - 0.12); e.preventDefault(); }
    if (e.key === 'ArrowRight') { dragYaw = Math.min(LIMIT, dragYaw + 0.12); e.preventDefault(); }
  }, { signal });

  const onScroll = () => {
    if (reduceMotion) return;
    const r = section.getBoundingClientRect();
    const p = THREE.MathUtils.clamp((window.innerHeight - r.top) / (window.innerHeight + r.height), 0, 1);
    scrollYaw = (p - 0.5) * -0.55;
  };
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  onScroll();

  /* ---------- Finish switchers ---------- */
  const bindSwatches = (attr: string, apply: (c: THREE.Color) => void) => {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(`[${attr}]`));
    buttons.forEach((btn) => btn.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply(new THREE.Color(btn.getAttribute(attr)!));
    }, { signal }));
  };
  const tint = (mat: THREE.MeshStandardMaterial, c: THREE.Color) =>
    gsap.to(mat.color, { r: c.r, g: c.g, b: c.b, duration: reduceMotion ? 0 : 0.9, ease: 'power2.out' });
  bindSwatches('data-room-wood', (c) => {
    tint(woodMat, c);
    tint(floorMat, c.clone().lerp(new THREE.Color('#e9d6c2'), 0.45));
  });
  bindSwatches('data-room-fabric', (c) => {
    tint(fabricMat, c);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    tint(cushionMat, hsl.l > 0.6 ? new THREE.Color('#c9b7aa') : new THREE.Color('#ecdbce'));
  });

  /* ---------- Assemble-in animation ---------- */
  if (!reduceMotion) {
    pieces.forEach((p, i) => {
      const y = p.position.y;
      gsap.from(p.position, { y: y + 2.4, duration: 1.25, ease: 'power3.out', delay: 0.15 + i * 0.11 });
      gsap.from(p.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 1.05, ease: 'power3.out', delay: 0.15 + i * 0.11 });
    });
    gsap.from(room.rotation, { y: -0.9, duration: 2.4, ease: 'power3.out' });
    gsap.from(room.scale, { x: 0.86, y: 0.86, z: 0.86, duration: 2, ease: 'power3.out' });
  }

  /* ---------- Render loop (only while visible) ---------- */
  let raf = 0;
  let visible = false;
  let yaw = 0;
  const clock = new THREE.Clock();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    yaw += (dragYaw + scrollYaw - yaw) * 0.07;
    if (!gsap.isTweening(room.rotation)) room.rotation.y = yaw;
    if (!reduceMotion) {
      room.position.y = Math.sin(t * 0.8) * 0.035;
      bulb.position.x = Math.sin(t * 1.1) * 0.02;
    }
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver((entries) => {
    const now = entries.some((e) => e.isIntersecting);
    if (now && !visible) { visible = true; clock.start(); tick(); }
    else if (!now && visible) { visible = false; cancelAnimationFrame(raf); }
  }, { rootMargin: '120px' });
  io.observe(host);

  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__room = { renderer, scene, camera, room, gsap };

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    gsap.killTweensOf([room.rotation, room.scale, woodMat.color, floorMat.color, fabricMat.color, cushionMat.color]);
    pieces.forEach((p) => gsap.killTweensOf([p.position, p.scale]));
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    canvas.remove();
  };
}
