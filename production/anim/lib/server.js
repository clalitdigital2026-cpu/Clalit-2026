// Server character factory: a rack server with a face display, arms, legs and sneakers.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PASTEL = {
  mint: 0xa8e6cf, sky: 0xa7d8f0, peach: 0xffd3b6, lilac: 0xd7c6f2, butter: 0xfff1a8, pink: 0xffc6d9, coral: 0xff9f9a, aqua: 0x9ff0e6,
};
export const BRAND = {
  green: 0x00a650,
  greenDark: 0x007a3d,
  blue: 0x2bb5ea,
  white: 0xffffff,
};

const chassisMat = (color = 0xc3ccd6) => new THREE.MeshPhysicalMaterial({
  color, metalness: 0.85, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2,
});
const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c232b, metalness: 0.5, roughness: 0.45 });
const ventMat = new THREE.MeshStandardMaterial({ color: 0x2a323b, metalness: 0.6, roughness: 0.5 });
const limbMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f7f9, roughness: 0.42, clearcoat: 0.3 });
const legMat = new THREE.MeshPhysicalMaterial({ color: 0x3a434e, roughness: 0.5, clearcoat: 0.3 });
const soleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });

function ledMat(color) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2 });
}

// Face drawn on a canvas so expressions can animate per frame.
class Face {
  constructor(accent) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512; this.canvas.height = 384;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
    this.accent = accent;
    this.state = { lookX: 0, lookY: 0, blink: 0, smile: 0.8, mouthOpen: 0, brow: 0, eyeScale: 1, mode: 'normal', screenText: null, progress: 0 };
  }
  draw() {
    const c = this.ctx, W = 512, H = 384, s = this.state;
    c.clearRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H / 2, 330);
    g.addColorStop(0, '#24496a'); g.addColorStop(1, '#0c1a2a');
    c.fillStyle = g; roundRect(c, 0, 0, W, H, 40); c.fill();
    c.strokeStyle = this.accent; c.lineWidth = 12; c.shadowColor = this.accent; c.shadowBlur = 22;
    roundRect(c, 12, 12, W - 24, H - 24, 34); c.stroke(); c.shadowBlur = 0;
    if (s.mode === 'screen') {
      c.fillStyle = '#e8fff4'; c.font = '800 44px Montserrat, Arial'; c.textAlign = 'center';
      c.fillText(s.screenText || '', W / 2, 160);
      c.strokeStyle = '#3ad08a'; c.lineWidth = 6; roundRect(c, 80, 220, W - 160, 50, 25); c.stroke();
      c.fillStyle = '#00c060'; roundRect(c, 88, 228, Math.max(34, (W - 176) * s.progress), 34, 17); c.fill();
      this.tex.needsUpdate = true; return;
    }
    const eyeY = 150 + s.lookY * 8, eyeDX = 92;
    for (const side of [-1, 1]) {
      const ex = W / 2 + side * eyeDX;
      const rx = 60 * s.eyeScale, ry = 74 * s.eyeScale;
      const open = Math.max(0.05, 1 - s.blink);
      // brow (always, expressive)
      const browLift = 18 * (s.browUp ?? 0.5) - (s.brow || 0) * 6 * side;
      c.strokeStyle = '#f2fbff'; c.lineWidth = 13; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ex - 46, eyeY - ry - 14 - browLift + (s.brow || 0) * 14 * side);
      c.quadraticCurveTo(ex, eyeY - ry - 34 - browLift, ex + 46, eyeY - ry - 14 - browLift - (s.brow || 0) * 14 * side); c.stroke();
      if (s.mode === 'happy') {
        c.lineWidth = 16; c.beginPath(); c.arc(ex, eyeY + 24, 46, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); continue;
      }
      c.save(); c.translate(ex, eyeY); c.scale(1, open);
      c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(180,230,255,0.9)'; c.shadowBlur = 14;
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      const px = s.lookX * 22, py = s.lookY * 22;
      c.fillStyle = '#3a2416'; c.beginPath(); c.ellipse(px, py + 6, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0a0a0c'; c.beginPath(); c.ellipse(px, py + 6, rx * 0.4, ry * 0.42, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px - rx * 0.22, py - ry * 0.12, rx * 0.17, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(px + rx * 0.18, py + ry * 0.28, rx * 0.07, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    // mouth
    const my = 270, mw = 70 + s.smile * 40, open = Math.max(s.mouthOpen, s.grin ?? 0);
    if (open > 0.05) {
      const mh = 24 + open * 80;
      c.save(); c.beginPath();
      c.moveTo(W / 2 - mw, my - 8); c.quadraticCurveTo(W / 2, my + 6, W / 2 + mw, my - 8);
      c.quadraticCurveTo(W / 2 + mw * 0.7, my + mh, W / 2, my + mh); c.quadraticCurveTo(W / 2 - mw * 0.7, my + mh, W / 2 - mw, my - 8);
      c.closePath(); c.fillStyle = '#4a0f1c'; c.fill(); c.clip();
      c.fillStyle = '#ffffff'; c.fillRect(W / 2 - mw, my - 20, mw * 2, 24); // teeth
      c.fillStyle = '#ff6f8a'; c.beginPath(); c.ellipse(W / 2, my + mh, mw * 0.55, mh * 0.45, 0, 0, Math.PI * 2); c.fill(); // tongue
      c.restore();
      c.strokeStyle = '#f2fbff'; c.lineWidth = 6; c.stroke();
    } else {
      c.strokeStyle = '#f2fbff'; c.lineWidth = 12; c.lineCap = 'round';
      c.beginPath(); c.moveTo(W / 2 - mw, my - s.smile * 8);
      c.quadraticCurveTo(W / 2, my + s.smile * 46, W / 2 + mw, my - s.smile * 8); c.stroke();
    }
    this.tex.needsUpdate = true;
  }
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

function limb(len, rad) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 8, 16), limbMat);
  m.castShadow = true; return m;
}

// Build one server character. Height ~ 1.9 units (feet at y=0).
export function makeServer({ accent = '#2bb5ea', shoe = BRAND.green, body: bodyColor = 0xc3ccd6, name = 's' } = {}) {
  const root = new THREE.Group(); root.name = name;
  const body = new THREE.Group(); root.add(body);
  body.position.y = 0.45;

  const W = 1.0, H = 1.3, D = 0.9;
  const chassis = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.08), chassisMat(bodyColor));
  chassis.position.y = H / 2; chassis.castShadow = true; chassis.receiveShadow = true;
  body.add(chassis);

  // face screen (bezel + display)
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.62, 0.04, 3, 0.05), darkMat);
  bezel.position.set(0, H * 0.66, D / 2 + 0.005); body.add(bezel);
  const face = new Face(accent);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.57),
    new THREE.MeshStandardMaterial({ map: face.tex, emissive: 0xffffff, emissiveMap: face.tex, emissiveIntensity: 0.75, roughness: 0.1, metalness: 0 }));
  screen.position.set(0, H * 0.66, D / 2 + 0.03); body.add(screen);

  // drive bays
  for (let r = 0; r < 2; r++) for (let col = 0; col < 3; col++) {
    const bay = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.13, 0.04, 2, 0.02), ventMat);
    bay.position.set((col - 1) * 0.29, 0.14 + r * 0.16, D / 2 + 0.005); body.add(bay);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), ledMat(col === 1 ? BRAND.blue : BRAND.green));
    led.position.set((col - 1) * 0.29 + 0.1, 0.14 + r * 0.16, D / 2 + 0.03); body.add(led);
    led.userData.phase = r * 3 + col; root.userData.leds = (root.userData.leds || []).concat(led);
  }
  // top vents
  for (let i = 0; i < 4; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.5), ventMat);
    v.position.set((i - 1.5) * 0.2, H + 0.002, 0); body.add(v);
  }
  // side accent stripe in brand color
  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.06, D * 0.8), ledMat(new THREE.Color(accent).getHex()));
    stripe.position.set(sx * (W / 2 + 0.002), H * 0.35, 0); body.add(stripe);
  }

  // arms: shoulder pivot -> upper capsule -> hand sphere
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Group(); shoulder.position.set(sx * (W / 2 + 0.05), H * 0.52, 0.05);
    const upper = limb(0.38, 0.065); upper.material = legMat; upper.position.y = -0.24; shoulder.add(upper);
    const hand = new THREE.Group(); hand.position.y = -0.5; shoulder.add(hand);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), limbMat); palm.scale.set(1, 1.05, 0.8); palm.castShadow = true; hand.add(palm);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.06, 4, 8), limbMat); thumb.position.set(-sx * 0.09, 0.03, 0.04); thumb.rotation.z = sx * 0.8; hand.add(thumb);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 20), limbMat); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.4; shoulder.add(cuff);
    body.add(shoulder); arms.push({ shoulder, hand });
  }

  // legs + sneakers
  const legs = [];
  const shoeMat = new THREE.MeshPhysicalMaterial({ color: shoe, roughness: 0.55, clearcoat: 0.2 });
  for (const sx of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sx * 0.24, 0.45, 0);
    const leg = limb(0.2, 0.085); leg.material = legMat; leg.position.y = -0.18; hip.add(leg);
    const foot = new THREE.Group(); foot.position.set(0, -0.37, 0.06); hip.add(foot);
    const upperShoe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), shoeMat);
    upperShoe.scale.set(0.95, 0.62, 1.45); upperShoe.position.y = 0.02; upperShoe.castShadow = true; foot.add(upperShoe);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 24), soleMat);
    sole.scale.set(0.98, 1, 1.5); sole.position.y = -0.05; sole.castShadow = true; foot.add(sole);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), soleMat); toe.scale.set(1.05, 0.55, 0.7); toe.position.set(0, -0.02, 0.15); foot.add(toe);
    for (let k = 0; k < 3; k++) { const lace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.018), soleMat); lace.position.set(0, 0.11 - k * 0.012, 0.03 + k * 0.045); lace.rotation.x = -0.5; foot.add(lace); }
    root.add(hip); legs.push({ hip, foot });
  }

  root.userData = { ...root.userData, body, chassis, face, arms, legs, H, W, D };
  return root;
}

// Pose helper. p: { walk (phase radians), walkAmt, bob, armL, armR (x-rot), armLz, armRz, lean, turn }
export function poseServer(s, t, p = {}) {
  const u = s.userData;
  const walk = p.walk ?? 0, amt = p.walkAmt ?? 0;
  u.legs.forEach((l, i) => {
    const ph = walk + i * Math.PI;
    l.hip.rotation.x = Math.sin(ph) * 0.55 * amt;
    l.foot.rotation.x = -Math.sin(ph) * 0.3 * amt;
  });
  u.body.position.y = 0.45 + Math.abs(Math.sin(walk)) * 0.06 * amt + (p.bob ?? 0);
  u.body.rotation.z = Math.sin(walk) * 0.04 * amt + (p.tilt ?? 0);
  u.body.rotation.x = p.lean ?? 0;
  const swing = Math.sin(walk) * 0.5 * amt;
  u.arms[0].shoulder.rotation.x = (p.armL ?? 0) - swing;
  u.arms[1].shoulder.rotation.x = (p.armR ?? 0) + swing;
  u.arms[0].shoulder.rotation.z = -(p.armLz ?? 0.12);
  u.arms[1].shoulder.rotation.z = (p.armRz ?? 0.12);
  // LED blinking
  (u.leds || []).forEach(l => { l.material.emissiveIntensity = 1 + 2 * (0.5 + 0.5 * Math.sin(t * 7 + l.userData.phase * 1.7)); });
  Object.assign(u.face.state, p.face || {});
  // automatic blink every ~3.3s unless overridden
  if (!(p.face && 'blink' in p.face)) {
    const bt = (t + (s.userData.blinkOffset ?? 0)) % 3.3;
    u.face.state.blink = bt < 0.14 ? Math.sin(bt / 0.14 * Math.PI) : 0;
  }
  u.face.draw();
}
