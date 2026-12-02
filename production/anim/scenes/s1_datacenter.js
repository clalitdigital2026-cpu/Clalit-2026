// Scene 1: futuristic European data center wakes up, servers get ready for the trip.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { makeServer, poseServer, BRAND } from '../lib/server.js';
import { makeSunglasses, rngFrom, seg, lerp, ease } from '../lib/world.js';
import { makeHeadphones, makeCap, makeBackpack, makeTrolley, logoDecal } from '../lib/props.js';
import { projector, drawRings } from '../lib/geo.js';

export const duration = 12;
export const bloom = 0.55;

// Big holographic mission screen: title, Europe -> Israel route, plane.
function missionScreen(geo) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 900;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.81),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  const proj = projector(-11, 37, 28, 60, 140, 430, 1040, 420);
  const projIL = projector(33.9, 35.95, 29.4, 33.4, 1640, 330, 280, 530);
  mesh.userData.draw = (t) => {
    const x = c.getContext('2d'), W = c.width, H = c.height;
    x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,40,80,0.9)'); g.addColorStop(1, 'rgba(6,24,52,0.94)');
    x.fillStyle = g; x.beginPath(); x.roundRect(10, 10, W - 20, H - 20, 40); x.fill();
    x.strokeStyle = '#4fd2ff'; x.lineWidth = 8; x.shadowColor = '#4fd2ff'; x.shadowBlur = 30; x.stroke(); x.shadowBlur = 0;
    x.strokeStyle = 'rgba(79,210,255,0.08)'; x.lineWidth = 2;
    for (let yy = 30; yy < H; yy += 22) { x.beginPath(); x.moveTo(30, yy); x.lineTo(W - 30, yy); x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 132px Montserrat'; x.fillStyle = '#ffffff'; x.shadowColor = '#bfefff'; x.shadowBlur = 24;
    x.fillText('MISSION: LANDING ZONE', W / 2 - 80, 140);
    x.font = '800 100px Montserrat'; x.fillStyle = '#5dff9e'; x.shadowColor = '#00ff7a';
    x.fillText('DESTINATION: ISRAEL', W / 2 - 80, 280); x.shadowBlur = 0;
    x.fillStyle = 'rgba(60,150,230,0.35)'; x.strokeStyle = '#59c8ff'; x.lineWidth = 2;
    drawRings(x, geo.europe, proj); x.fill(); x.stroke();
    x.fillStyle = 'rgba(60,150,230,0.12)'; drawRings(x, geo.neighbors, proj); x.fill();
    x.fillStyle = 'rgba(0,200,110,0.25)'; x.strokeStyle = '#5dff9e'; x.lineWidth = 5; x.shadowColor = '#00ff7a'; x.shadowBlur = 18;
    drawRings(x, geo.ilRings, projIL); x.fill(); x.stroke(); x.shadowBlur = 0;
    const A = proj([8.7, 50.1]), B = projIL([34.85, 32.1]);
    const C = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 120];
    x.setLineDash([22, 18]); x.lineDashOffset = -t * 60; x.strokeStyle = '#ffffff'; x.lineWidth = 6;
    x.beginPath(); x.moveTo(A[0], A[1]); x.quadraticCurveTo(C[0], C[1], B[0], B[1]); x.stroke(); x.setLineDash([]);
    pin(x, A[0], A[1], '#59c8ff'); pin(x, B[0], B[1], '#5dff9e');
    const u = (t * 0.12) % 1, q = (a, b, cc) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * cc;
    const dx = 2 * (1 - u) * (C[0] - A[0]) + 2 * u * (B[0] - C[0]), dy = 2 * (1 - u) * (C[1] - A[1]) + 2 * u * (B[1] - C[1]);
    planeIcon(x, q(A[0], C[0], B[0]), q(A[1], C[1], B[1]), Math.atan2(dy, dx), 60);
    tex.needsUpdate = true;
  };
  return mesh;
}
function pin(x, px, py, col) {
  x.save(); x.translate(px, py); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 20;
  x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-34, -40, -30, -84, 0, -84); x.bezierCurveTo(30, -84, 34, -40, 0, 0); x.fill();
  x.fillStyle = '#06203f'; x.beginPath(); x.arc(0, -56, 12, 0, 7); x.fill(); x.restore();
}
export function planeIcon(x, px, py, ang, s) {
  x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = '#ffffff'; x.shadowColor = '#ffffff'; x.shadowBlur = 16;
  x.beginPath(); x.ellipse(0, 0, s, s * 0.14, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(s * 0.15, 0); x.lineTo(-s * 0.25, -s * 0.75); x.lineTo(-s * 0.42, -s * 0.75); x.lineTo(-s * 0.15, 0);
  x.lineTo(-s * 0.42, s * 0.75); x.lineTo(-s * 0.25, s * 0.75); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-s * 0.7, 0); x.lineTo(-s * 0.95, -s * 0.32); x.lineTo(-s * 1.0, -s * 0.32); x.lineTo(-s * 0.9, 0);
  x.lineTo(-s * 1.0, s * 0.32); x.lineTo(-s * 0.95, s * 0.32); x.closePath(); x.fill(); x.restore();
}

export function build(ctx) {
  const { logoTex, geo } = ctx;
  const scene = new THREE.Scene();
  scene.environment = ctx.envTex; scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color(0x0c1c33);
  scene.fog = new THREE.Fog(0x0c1c33, 14, 46);

  scene.add(new THREE.HemisphereLight(0xbfe4ff, 0x0b1830, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 9, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  key.shadow.bias = -0.0004; key.shadow.radius = 5; scene.add(key);
  const rimL = new THREE.PointLight(0x3fd8ff, 10, 14, 1.6); rimL.position.set(-3, 3, -2); scene.add(rimL);
  const rimR = new THREE.PointLight(0x3dff95, 9, 14, 1.6); rimR.position.set(3.2, 2.6, -1.5); scene.add(rimR);
  const front = new THREE.PointLight(0xfff2e0, 4, 10, 1.5); front.position.set(0, 2.4, 4.5); scene.add(front);

  const mirror = new Reflector(new THREE.PlaneGeometry(40, 70), { textureWidth: 1920, textureHeight: 1080, color: 0x8899aa });
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -0.001, -15); scene.add(mirror);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 70),
    new THREE.MeshPhysicalMaterial({ color: 0x1a2c44, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0.72 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, -15); floor.receiveShadow = true; scene.add(floor);
  const tileMat = new THREE.MeshBasicMaterial({ color: 0x2b6da8, transparent: true, opacity: 0.35 });
  for (let i = 0; i < 30; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.015), tileMat); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.004, 6 - i * 1.5); scene.add(l); }

  const rackMat = new THREE.MeshPhysicalMaterial({ color: 0x1b2633, metalness: 0.7, roughness: 0.35, clearcoat: 0.6 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0xc8d2dc, metalness: 0.9, roughness: 0.25 });
  const unitMat = new THREE.MeshStandardMaterial({ color: 0x0e1520, metalness: 0.5, roughness: 0.5 });
  const rackGeo = new RoundedBoxGeometry(1.3, 3.4, 1.3, 3, 0.04);
  const unitGeo = new THREE.BoxGeometry(0.02, 0.13, 1.1);
  const ledGeo = new THREE.BoxGeometry(0.02, 0.025, 0.07);
  const ledMats = [0x2bff8a, 0x37c6ff, 0xffffff].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  const nR = 12, perRack = 20;
  const units = new THREE.InstancedMesh(unitGeo, unitMat, nR * 2 * perRack);
  const leds = ledMats.map(m => new THREE.InstancedMesh(ledGeo, m, nR * 2 * perRack * 3));
  const ledCounts = [0, 0, 0]; const ledList = [];
  const rng = rngFrom(11); const m4 = new THREE.Matrix4(); let ui = 0;
  for (const side of [-1, 1]) for (let i = 0; i < nR; i++) {
    const x = side * 3.6, z = 3 - i * 1.4;
    const rack = new THREE.Mesh(rackGeo, rackMat); rack.position.set(x, 1.7, z); rack.castShadow = true; scene.add(rack);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.4, 0.06), frameMat); frame.position.set(x - side * 0.66, 1.7, z + 0.63); scene.add(frame);
    for (let k = 0; k < perRack; k++) {
      const y = 0.35 + k * 0.15, fx = x - side * 0.655;
      m4.makeTranslation(fx, y, z); units.setMatrixAt(ui++, m4);
      const nl = 1 + Math.floor(rng() * 3);
      for (let j = 0; j < nl; j++) {
        const type = rng() < 0.55 ? 0 : rng() < 0.75 ? 1 : 2;
        m4.makeTranslation(fx - side * 0.012, y, z - 0.45 + j * 0.12 + rng() * 0.05);
        const id = ledCounts[type]++; leds[type].setMatrixAt(id, m4);
        ledList.push({ type, id, pos: new THREE.Vector3().setFromMatrixPosition(m4), ph: rng() * 10, sp: 0.5 + rng() * 3 });
      }
    }
  }
  units.count = ui; scene.add(units);
  leds.forEach((l, i) => { l.count = ledCounts[i]; scene.add(l); });
  const greenGlow = new THREE.MeshBasicMaterial({ color: 0x2bff8a, toneMapped: false });
  const blueGlow = new THREE.MeshBasicMaterial({ color: 0x37c6ff, toneMapped: false });
  for (const side of [-1, 1]) for (let i = 0; i < nR; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 1.1), i % 2 ? blueGlow : greenGlow);
    s.position.set(side * 3.6 - side * 0.67, 3.2, 3 - i * 1.4); scene.add(s);
  }

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 70), new THREE.MeshStandardMaterial({ color: 0x15263d, roughness: 0.8 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.4, -15); scene.add(ceil);
  const panelMat = new THREE.MeshBasicMaterial({ color: 0xe6f6ff, toneMapped: false });
  for (let i = 0; i < 14; i++) for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.18), panelMat); p.rotation.x = Math.PI / 2; p.position.set(x, 5.38, 4 - i * 2.4); scene.add(p); }

  // left wall: white branded panel with the original Clalit logo
  const wallPanel = new THREE.Mesh(new RoundedBoxGeometry(0.15, 2.0, 4.0, 3, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xf2f6fa, roughness: 0.35, clearcoat: 0.6 }));
  wallPanel.position.set(-2.8, 3.3, 0.6); scene.add(wallPanel);
  const sign = logoDecal(logoTex, 3.1); sign.position.set(-2.72, 3.35, 0.6); sign.rotation.y = Math.PI / 2; scene.add(sign);

  const screen = missionScreen(geo); screen.position.set(0, 4.05, -2.6); screen.scale.setScalar(0.82); scene.add(screen);
  const screenFrame = new THREE.Mesh(new RoundedBoxGeometry(6.6, 3.0, 0.1, 3, 0.05), new THREE.MeshPhysicalMaterial({ color: 0x24384f, metalness: 0.8, roughness: 0.3 }));
  screenFrame.position.set(0, 4.05, -2.68); screenFrame.scale.setScalar(0.82); scene.add(screenFrame);

  const plant = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.6, 24), new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.3, clearcoat: 1 }));
  pot.position.y = 0.3; plant.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3fae4a, roughness: 0.6, side: THREE.DoubleSide });
  const lr = rngFrom(5);
  for (let i = 0; i < 14; i++) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), leafMat); leaf.scale.set(0.35, 1.0, 0.08);
    const a = i / 14 * Math.PI * 2; leaf.position.set(Math.cos(a) * 0.2, 0.85 + lr() * 0.45, Math.sin(a) * 0.2); leaf.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6); plant.add(leaf); }
  plant.position.set(-2.5, 0, 3.6); scene.add(plant);

  const sA = makeServer({ accent: '#3fe0a0', shoe: BRAND.green, name: 'DJ' });
  const sB = makeServer({ accent: '#4fd2ff', shoe: 0x2c6fd6, name: 'Cool' });
  const sC = makeServer({ accent: '#4fd2ff', shoe: 0x2c6fd6, name: 'Cap' });
  sA.position.set(-1.45, 0, 0.7); sA.rotation.y = 0.32;
  sB.position.set(0.05, 0, 0.1);
  sC.position.set(1.5, 0, 0.65); sC.rotation.y = -0.32;
  sB.userData.blinkOffset = 1.3; sC.userData.blinkOffset = 2.4;
  scene.add(sA, sB, sC);
  const hp = makeHeadphones(BRAND.green); hp.position.set(0, 1.28, 0); sA.userData.body.add(hp);
  const bpA = makeBackpack(BRAND.green); bpA.position.set(-0.58, 0.55, -0.1); bpA.rotation.y = -Math.PI / 2; bpA.scale.setScalar(0.85); sA.userData.body.add(bpA);
  const shades = makeSunglasses(); shades.position.set(0, 0.94, 0.56); sB.userData.body.add(shades);
  const cap = makeCap(logoTex); cap.position.set(0, 1.3, 0.02); cap.rotation.set(-0.08, 0, -0.1); sC.userData.body.add(cap);
  const bpC = makeBackpack(0x2c6fd6); bpC.position.set(0.58, 0.55, -0.1); bpC.rotation.y = Math.PI / 2; bpC.scale.setScalar(0.85); sC.userData.body.add(bpC);
  const tSilver = makeTrolley(logoTex, 0xd9dee4, true); tSilver.position.set(-0.68, 0, 1.05); tSilver.rotation.y = 0.15; scene.add(tSilver);
  const tGreen = makeTrolley(logoTex, 0x16a24f, false); tGreen.position.set(0.95, 0, 1.25); tGreen.rotation.y = -0.2; tGreen.scale.setScalar(0.92); scene.add(tGreen);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 400);
  const tmp = new THREE.Matrix4();

  function update(t) {
    const k = ease.inOut(seg(t, 0, 6));
    camera.position.set(lerp(0.4, 0.1, k), lerp(3.8, 1.85, k), lerp(-12, 7.3, k));
    camera.lookAt(0, lerp(2.6, 1.95, k), lerp(-20, 0, k));
    for (const L of ledList) {
      const on = Math.sin(t * L.sp + L.ph) > -0.3 ? 1 : 0.001;
      tmp.makeScale(on, on, on).setPosition(L.pos); leds[L.type].setMatrixAt(L.id, tmp);
    }
    leds.forEach(l => l.instanceMatrix.needsUpdate = true);
    const bounce = Math.sin(t * 4) * 0.02;
    poseServer(sA, t, { armL: -0.3, armR: -2.0, armRz: 0.55, tilt: 0.06, bob: bounce, face: { lookX: 0.4, lookY: 0.1, smile: 1, grin: 0.8, browUp: 0.8 } });
    poseServer(sB, t, { armL: -1.25, armR: -1.25, armLz: -0.55, armRz: -0.55, bob: bounce * 0.5, face: { lookX: 0, smile: 1, grin: 0.6, browUp: 0.4 } });
    poseServer(sC, t, { armL: -0.4, armR: -2.9, armRz: 0.35, tilt: -0.06, bob: bounce, face: { lookX: -0.4, lookY: 0.1, smile: 1, grin: 0.9, browUp: 1 } });
    screen.userData.draw(t);
  }
  return { scene, camera, update };
}
