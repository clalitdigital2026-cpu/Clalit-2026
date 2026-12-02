// Scene 1: futuristic European data center wakes up, servers prepare for the trip.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeServer, poseServer, BRAND, PASTEL } from '../lib/server.js';
import { textPanel, makeSuitcase, makeSunglasses, makeCable, rngFrom, seg, lerp, ease, makeCloud, skyDome } from '../lib/world.js';

export const duration = 12;

export function build(ctx) {
  const scene = new THREE.Scene();
  scene.environment = ctx.envTex; scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color(0xe6f4fb);
  scene.fog = new THREE.Fog(0xe6f4fb, 24, 70);

  // lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa9bccb, 1.0));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.4);
  sun.position.set(6, 14, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
  sun.shadow.bias = -0.0004; sun.shadow.radius = 6; scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fe0ff, 1.6); rim.position.set(-4, 5, -8); scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, 6, 9, 1.5); fill.position.set(0, 2.6, 3.5); scene.add(fill);

  // floor: glossy white with glowing green guide lines
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 80),
    new THREE.MeshPhysicalMaterial({ color: 0xd2f2e3, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const lineMat = new THREE.MeshStandardMaterial({ color: BRAND.green, emissive: BRAND.green, emissiveIntensity: 1.6 });
  for (const x of [-2.1, 2.1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 70), lineMat); l.position.set(x, 0.006, -20); scene.add(l); }

  // rows of racks
  const rackMats = [PASTEL.sky, PASTEL.mint, PASTEL.lilac, PASTEL.peach, PASTEL.butter, PASTEL.pink].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  const doorMats = rackMats.map(m => new THREE.MeshStandardMaterial({ color: m.color.clone().multiplyScalar(0.82), roughness: 0.4 }));
  const rackGeo = new RoundedBoxGeometry(1.3, 3.2, 1.4, 3, 0.06);
  const doorGeo = new THREE.PlaneGeometry(1.08, 2.85);
  const ledGeo = new THREE.SphereGeometry(0.022, 6, 6);
  const ledG = new THREE.MeshStandardMaterial({ color: 0x00c060, emissive: 0x00c060, emissiveIntensity: 1 });
  const ledB = new THREE.MeshStandardMaterial({ color: 0x1aa6e0, emissive: 0x1aa6e0, emissiveIntensity: 1 });
  const nRacks = 14, perRack = 36;
  const ledsG = new THREE.InstancedMesh(ledGeo, ledG, nRacks * 2 * perRack);
  const ledsB = new THREE.InstancedMesh(ledGeo, ledB, nRacks * 2 * perRack);
  const rng = rngFrom(7); const m4 = new THREE.Matrix4(); let ig = 0, ib = 0;
  const ledInfo = [];
  for (const side of [-1, 1]) for (let i = 0; i < nRacks; i++) {
    const x = side * 3.4, z = 4 - i * 1.45;
    const rack = new THREE.Mesh(rackGeo, rackMats[(i + (side > 0 ? 3 : 0)) % rackMats.length]); rack.position.set(x, 1.6, z); rack.castShadow = rack.receiveShadow = true; scene.add(rack);
    const door = new THREE.Mesh(doorGeo, doorMats[(i + (side > 0 ? 3 : 0)) % doorMats.length]); door.position.set(x - side * 0.705, 1.6, z); door.rotation.y = -side * Math.PI / 2; scene.add(door);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 3.0, 0.05), side < 0 ? ledB : ledG);
    strip.position.set(x - side * 0.71, 1.6, z + 0.62); scene.add(strip);
    for (let k = 0; k < perRack; k++) {
      const row = Math.floor(k / 3), col = k % 3;
      const p = new THREE.Vector3(x - side * 0.72, 0.35 + row * 0.22, z - 0.35 + col * 0.12);
      m4.makeTranslation(p.x, p.y, p.z);
      const blue = rng() < 0.35;
      if (blue) ledsB.setMatrixAt(ib++, m4); else ledsG.setMatrixAt(ig++, m4);
      ledInfo.push({ blue, idx: blue ? ib - 1 : ig - 1, p, wake: (i * 0.18 + row * 0.03) + rng() * 0.3, ph: rng() * 6 });
    }
  }
  ledsG.count = ig; ledsB.count = ib; scene.add(ledsG, ledsB);

  // ceiling light strips (light blue)
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xcff0ff, emissive: 0x9fe0ff, emissiveIntensity: 1.4 });
  for (const x of [-3.4, 0, 3.4]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 60), ceilMat); c.position.set(x, 5.2, -18); scene.add(c); }
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), new THREE.MeshStandardMaterial({ color: 0xfff6e8, roughness: 0.9 }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.y = 5.3; scene.add(ceiling);

  // end wall with big window to a blue sky
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), new THREE.MeshStandardMaterial({ color: 0xffe4d2, roughness: 0.8 }));
  wall.position.set(0, 4, -18); scene.add(wall);
  const winCanvas = document.createElement('canvas'); winCanvas.width = 1024; winCanvas.height = 512;
  { const c = winCanvas.getContext('2d'); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3e93e6'); g.addColorStop(1, '#bfe6ff');
    c.fillStyle = g; c.fillRect(0, 0, 1024, 512); const r = rngFrom(3);
    for (let i = 0; i < 14; i++) { const x = r() * 1024, y = 200 + r() * 260; c.fillStyle = 'rgba(255,255,255,0.95)';
      for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(x + (r() - 0.5) * 140, y + (r() - 0.5) * 30, 30 + r() * 40, 0, 7); c.fill(); } } }
  const winTex = new THREE.CanvasTexture(winCanvas); winTex.colorSpace = THREE.SRGBColorSpace;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.6), new THREE.MeshBasicMaterial({ map: winTex, fog: false }));
  win.position.set(0, 2.7, -17.95); scene.add(win);
  const mullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  for (let i = -2; i <= 2; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.6, 0.08), mullMat); m.position.set(i * 2.75, 2.7, -17.9); scene.add(m); }

  // mission screen hanging over the aisle
  const screen = textPanel([
    { text: 'MISSION: LANDING ZONE', y: 0.38, size: 0.15, color: '#ffffff' },
    { text: 'DESTINATION: ISRAEL', y: 0.66, size: 0.12, color: '#b8ffd9' },
  ], { w: 4.2, h: 1.6, px: 1400 });
  screen.position.set(0, 3.7, -6); scene.add(screen);
  const screenFrame = new THREE.Mesh(new RoundedBoxGeometry(4.4, 1.8, 0.12, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0xe8edf1, metalness: 0.6, roughness: 0.3 }));
  screenFrame.position.set(0, 3.7, -6.07); scene.add(screenFrame);
  for (const x of [-1.6, 1.6]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6), mullMat); rod.position.set(x, 4.5, -6.07); scene.add(rod); }

  // three hero servers
  const s1 = makeServer({ accent: '#2bb5ea', shoe: BRAND.green, body: PASTEL.mint, name: 'Packer' });
  const s2 = makeServer({ accent: '#3fe08f', shoe: PASTEL.coral, body: PASTEL.sky, name: 'Cool' });
  const s3 = makeServer({ accent: '#2bb5ea', shoe: 0x8fd3ff, body: PASTEL.peach, name: 'Plug' });
  s1.position.set(-1.25, 0, 0.4); s1.rotation.y = 0.35;
  s2.position.set(0.15, 0, -0.6); s2.rotation.y = 0.05;
  s3.position.set(1.45, 0, 0.3); s3.rotation.y = -0.45;
  s2.userData.blinkOffset = 1.1; s3.userData.blinkOffset = 2.2;
  scene.add(s1, s2, s3);

  // Packer's suitcase full of cables (open lid)
  const suitcase = makeSuitcase(PASTEL.pink, 1.2); suitcase.position.set(-0.6, 0.23, 0.95); suitcase.rotation.y = 0.5; scene.add(suitcase);
  for (let i = 0; i < 4; i++) {
    const cable = makeCable([BRAND.blue, BRAND.green, 0xffd34d, 0xffffff][i], [[-0.25, 0.2, 0], [-0.1, 0.32 + i * 0.03, 0.04], [0.1, 0.26, -0.03], [0.25, 0.34 - i * 0.02, 0.02]]);
    suitcase.add(cable);
  }
  // Cool's sunglasses (parented to body front)
  const shades = makeSunglasses(); shades.scale.setScalar(1.05);
  s2.userData.body.add(shades); shades.position.set(0, 0.93, 0.56); shades.visible = true;
  // Plug's power cable trailing to the rack
  const plugCable = makeCable(0x222a30, [[1.45, 0.75, -0.15], [1.9, 0.3, -0.5], [2.4, 0.05, -0.6], [2.7, 0.4, -0.4]]);
  scene.add(plugCable);

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 2000);

  function update(t) {
    // LEDs wake up as a wave from the far end
    const c = new THREE.Color();
    // camera: dolly in through the aisle and settle on the trio
    const k = ease.inOut(seg(t, 0, 5));
    camera.position.set(lerp(0.6, 0.35, k), lerp(3.4, 1.55, k), lerp(-14, 4.6, k));
    camera.lookAt(lerp(0, 0.1, k), lerp(2.2, 1.2, k), lerp(-18, 0, k));

    // poses
    poseServer(s1, t, { armL: -0.9, armR: -0.6, armLz: 0.3, armRz: 0.25, lean: 0.12, face: { lookX: 0.6, lookY: 0.5, smile: 1 } });
    poseServer(s2, t, { armR: -2.3, armRz: 0.2, face: { mode: 'normal', smile: 1, lookX: 0, lookY: 0 } });
    poseServer(s3, t, { armL: -0.5, armR: 0.3, armLz: 0.5, tilt: 0.05, face: { lookX: 0.9, lookY: 0.2, smile: 0.2, mouthOpen: 0.4, brow: 1 } });
    screen.userData.draw(undefined, 1, t);
  }
  return { scene, camera, update };
}
