// Shared world pieces: renderer setup, sky, clouds, props, text screens.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BRAND } from './server.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';

// --- Flat cartoon look: toon materials (2 tones) + bold black outlines ---
let _grad;
function gradientMap() {
  if (_grad) return _grad;
  const d = new Uint8Array([110, 110, 110, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true;
  return _grad;
}
export function toonify(root) {
  const cache = new Map();
  root.traverse(o => {
    if (!o.isMesh || o.userData.keepMaterial) return;
    const conv = m => {
      if (!m || m.isMeshBasicMaterial || m.isMeshToonMaterial) return m;
      if (cache.has(m)) return cache.get(m);
      const t = new THREE.MeshToonMaterial({ color: m.color, map: m.map || null, gradientMap: gradientMap(),
        emissive: m.emissive || new THREE.Color(0), emissiveMap: m.emissiveMap || null, emissiveIntensity: m.emissiveIntensity ?? 1,
        transparent: m.transparent, opacity: m.opacity, side: m.side });
      t.userData.outlineParameters = m.userData.outlineParameters || { thickness: 0.006, color: [0.05, 0.07, 0.09] };
      if (m.userData.noOutline) t.userData.outlineParameters = { visible: false };
      cache.set(m, t); return t;
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
  });
}
export function makeOutline(renderer) {
  return new OutlineEffect(renderer, { defaultThickness: 0.006, defaultColor: [0.05, 0.07, 0.09], defaultAlpha: 1 });
}

export const W = 1920, H = 1080;

export function makeRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  return { renderer, envTex };
}

export function makeComposer(renderer, scene, camera, bloom = 0.35) {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const b = new UnrealBloomPass(new THREE.Vector2(W, H), bloom, 0.45, 1.1);
  composer.addPass(b);
  composer.addPass(new OutputPass());
  composer.bloom = b;
  return composer;
}

export function skyTexture(top = '#3d8fe0', mid = '#8cc8f5', bottom = '#e8f6ff') {
  const c = document.createElement('canvas'); c.width = 16; c.height = 512;
  const g = c.getContext('2d').createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bottom);
  const ctx = c.getContext('2d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function skyDome(scene, opts) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16),
    new THREE.MeshBasicMaterial({ map: skyTexture(opts?.top, opts?.mid, opts?.bottom), side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; scene.add(m); return m;
}

// Soft puffy cloud made of spheres.
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xdfefff, emissiveIntensity: 0.35 });
export function makeCloud(rng = Math.random, scale = 1) {
  const g = new THREE.Group();
  const n = 6 + Math.floor(rng() * 5);
  for (let i = 0; i < n; i++) {
    const r = (0.6 + rng() * 0.8) * scale;
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), cloudMat);
    s.position.set((rng() - 0.5) * 3.2 * scale, (rng() * 0.6) * scale, (rng() - 0.5) * 1.4 * scale);
    s.scale.y = 0.75; g.add(s);
  }
  return g;
}

export function rngFrom(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// A text panel rendered via canvas (exact typography, brand colors).
export function textPanel(lines, { w = 4, h = 2.25, px = 1024, bg = '#071a24', frame = '#2bb5ea', glow = true } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.0, roughness: 0.2 }));
  panel.userData.draw = (ls = lines, reveal = 1, t = 0) => {
    const ctx = c.getContext('2d'), CW = c.width, CH = c.height;
    const g = ctx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, bg); g.addColorStop(1, '#03121a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    // scanline grid
    ctx.strokeStyle = 'rgba(43,181,234,0.08)'; ctx.lineWidth = 1;
    for (let y = 0; y < CH; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke(); }
    ctx.strokeStyle = frame; ctx.lineWidth = CW * 0.008; if (glow) { ctx.shadowColor = frame; ctx.shadowBlur = 30; }
    ctx.strokeRect(CW * 0.02, CH * 0.03, CW * 0.96, CH * 0.94); ctx.shadowBlur = 0;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const total = ls.reduce((a, l) => a + l.text.length, 0); let budget = Math.floor(total * reveal);
    ls.forEach(l => {
      const shown = l.text.slice(0, Math.max(0, budget)); budget -= l.text.length;
      ctx.font = `${l.weight || 800} ${Math.round(CH * l.size)}px "Montserrat", Arial, sans-serif`;
      ctx.fillStyle = l.color || '#ffffff'; if (glow) { ctx.shadowColor = l.color || '#ffffff'; ctx.shadowBlur = 18; }
      ctx.fillText(shown, CW / 2, CH * l.y); ctx.shadowBlur = 0;
    });
    tex.needsUpdate = true;
  };
  panel.userData.draw();
  return panel;
}

// Props
export function makeSuitcase(color = BRAND.green, size = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.5 * size, 0.38 * size, 0.2 * size, 4, 0.05 * size),
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.8 }));
  body.castShadow = true; g.add(body);
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x333a40, roughness: 0.4 });
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07 * size, 0.015 * size, 8, 16, Math.PI), handleMat);
  handle.position.y = 0.19 * size; g.add(handle);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.51 * size, 0.05 * size, 0.21 * size), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  g.add(band);
  return g;
}

export function makeSunglasses() {
  const g = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0a1418, metalness: 0.95, roughness: 0.04, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.6 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x00a650, roughness: 0.25, clearcoat: 1 });
  for (const sx of [-1, 1]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 32), lensMat);
    lens.rotation.x = Math.PI / 2; lens.scale.set(1.25, 1, 0.95); lens.position.x = sx * 0.17; g.add(lens);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 10, 32), frameMat);
    rim.scale.set(1.25, 0.95, 1); rim.position.x = sx * 0.17; g.add(rim);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.5), frameMat);
    arm.position.set(sx * 0.335, 0.04, -0.25); g.add(arm);
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), frameMat);
  bridge.position.y = 0.02; g.add(bridge);
  return g;
}

export function makeCable(color = 0x2bb5ea, pts) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 8, false),
    new THREE.MeshStandardMaterial({ color, roughness: 0.4 }));
  m.castShadow = true; return m;
}

export const ease = {
  inOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
export const clamp01 = x => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;
