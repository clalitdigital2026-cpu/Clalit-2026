// Accessories: headphones, cap, backpack, trolley suitcase. Logo decals use the original Clalit logo texture.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BRAND } from './server.js';

export function logoDecal(logoTex, width, { bg = null } = {}) {
  const h = width * 476 / 1688;
  const g = new THREE.Group();
  if (bg !== null) { const b = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.12, h * 1.5), new THREE.MeshStandardMaterial({ color: bg, roughness: 0.4 })); b.position.z = -0.001; g.add(b); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, h), new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }));
  g.add(m); return g;
}

export function makeHeadphones(color = BRAND.green) {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.04, 12, 40, Math.PI), new THREE.MeshPhysicalMaterial({ color: 0x1b1f24, roughness: 0.35, clearcoat: 0.8 }));
  g.add(band);
  for (const sx of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 32), new THREE.MeshPhysicalMaterial({ color: 0x1b1f24, roughness: 0.3, clearcoat: 1 }));
    cup.rotation.z = Math.PI / 2; cup.position.set(sx * 0.56, -0.02, 0); g.add(cup);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 10, 32), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5 }));
    ring.rotation.y = Math.PI / 2; ring.position.set(sx * 0.625, -0.02, 0); g.add(ring);
  }
  return g;
}

export function makeCap(logoTex) {
  const g = new THREE.Group();
  const white = new THREE.MeshPhysicalMaterial({ color: 0xdfe4e8, roughness: 0.8 });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), white);
  crown.scale.set(1.15, 0.75, 1.05); g.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 32, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshPhysicalMaterial({ color: BRAND.green, roughness: 0.5 }));
  brim.scale.set(1.25, 1, 1.25); brim.position.set(0, 0.01, 0.3); brim.rotation.x = 0.12; g.add(brim);
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshStandardMaterial({ color: BRAND.green })); button.position.y = 0.31; g.add(button);
  if (logoTex) { const d = logoDecal(logoTex, 0.42); d.position.set(0, 0.17, 0.43); d.rotation.x = -0.45; g.add(d); }
  return g;
}

export function makeBackpack(color = BRAND.green) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.65, sheen: 0.6 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.85, 0.3, 4, 0.12), mat); body.castShadow = true; g.add(body);
  const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.35, 0.12, 4, 0.06), new THREE.MeshPhysicalMaterial({ color: 0x1d2329, roughness: 0.6 }));
  pocket.position.set(0, -0.18, -0.17); g.add(pocket);
  return g;
}

export function makeTrolley(logoTex, color = 0xd9dee4, metal = true) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color, metalness: metal ? 0.8 : 0.0, roughness: metal ? 0.28 : 0.4, clearcoat: 1 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.78, 0.32, 4, 0.07), mat); body.position.y = 0.47; body.castShadow = true; g.add(body);
  const ribMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(0.85), metalness: metal ? 0.8 : 0, roughness: 0.3 });
  for (const x of [-0.2, 0.2]) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.335), ribMat); rib.position.set(x, 0.47, 0); g.add(rib); }
  const hmat = new THREE.MeshStandardMaterial({ color: 0x22272d, metalness: 0.7, roughness: 0.3 });
  for (const x of [-0.12, 0.12]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45), hmat); pole.position.set(x, 1.05, -0.1); g.add(pole); }
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.22, 4, 8), hmat); grip.rotation.z = Math.PI / 2; grip.position.set(0, 1.28, -0.1); g.add(grip);
  for (const x of [-0.24, 0.24]) for (const z of [-0.11, 0.11]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), hmat); w.rotation.z = Math.PI / 2; w.position.set(x, 0.05, z); g.add(w); }
  if (logoTex) { const d = logoDecal(logoTex, 0.44); d.position.set(0, 0.42, 0.165); g.add(d); }
  g.userData.handle = grip;
  return g;
}
