/* Nosh City — interactive architectural miniature of New York (Three.js) */
(function(){
const N = window.N, S = N.S;
const City = N.City = { ready:false };
let T, renderer, scene, camera, controls, hemi, sun, root, container, labelsEl, running=false, mode='full';
let restGroups = [], pickables = [], taxis = [], boats = [], trailObj = null, taxiRide = null, selected = null;
let regionLabels = [], hoodLabels = [], stopLabels = [];
let filterFn = null, bldMesh, windowMat, bldMat, clock, heroSpin = 0;
const VIEW_H = 640; // world units visible at zoom 1

const COL = { land:0xEFE6D2, landSide:0xDCCFB4, water:0xACD9DD, park:0xC5D5A1, table:0xE4D7BE,
  stone:[0xF3E9D6,0xEBDDC4,0xE8C9A1,0xF6EFE2,0xE6A17D,0xE2D3B8,0xEFE2CB,0xD9C7A8], red:0xD7472D, green:0x214A42, mustard:0xDDB65D, sage:0x9DB47A, cream:0xFFFCF6 };
const TYPE_COL = {steakhouse:0xB98E6A, deli:0xF2E6CF, bbq:0xC9875F, burgers:0xE6A17D, pizza:0xF2E6CF, 'pizza-bar':0xE9D9BB, bagels:0xF2E6CF, bakery:0xF6EBDD, israeli:0xE8C9A1, 'middle-eastern':0xE8C9A1, falafel:0xE8C9A1, sushi:0xD9DCD3, chinese:0xE6A17D, gastropub:0x8F7A64, persian:0xE8C9A1, fish:0xD9DCD3, cafe:0xF6EBDD};
const AWN = {steakhouse:0x7A2A1E, 'fine-italian':0x214A42, deli:0xD7472D, bbq:0x7A2A1E, burgers:0xD7472D, pizza:0x214A42, 'pizza-bar':0x214A42, bagels:0xDDB65D, bakery:0xDDB65D, israeli:0x214A42, sushi:0x242C29, chinese:0xD7472D, gastropub:0x242C29, cafe:0x9DB47A, takeout:0xD7472D};
const CAT_COL = {meat:0xC0392B, dairy:0x4F86B5, pareve:0x6E8F45, unknown:0x9A958C};

let rngSeed = 7; const rnd = () => (rngSeed = (rngSeed*16807) % 2147483647) / 2147483647;
const P = (lat, lon) => N.proj(lat, lon);
const V3 = (lat, lon, y=0) => { const p=P(lat,lon); return new T.Vector3(p.x, y, p.z); };

function shapeFrom(poly){ const s = new T.Shape(); poly.forEach(([la,lo],i)=>{ const p=P(la,lo); i? s.lineTo(p.x,-p.z) : s.moveTo(p.x,-p.z); }); return s; }
function flat(shape, color, y, depth=0){ const g = depth ? new T.ExtrudeGeometry(shape,{depth, bevelEnabled:false}) : new T.ShapeGeometry(shape); const m = new T.Mesh(g, new T.MeshStandardMaterial({color, roughness:.95})); m.rotation.x=-Math.PI/2; m.position.y=y; m.receiveShadow=true; return m; }
function circleShape(lat, lon, r, ry){ const s=new T.Shape(); const c=P(lat,lon); const rx=r*Math.cos(40.8*Math.PI/180)*111.32*10, rz=(ry||r)*110.57*10; s.absellipse(c.x,-c.z,rx,rz,0,Math.PI*2); return s; }

function build(){
  T = window.THREE;
  scene = new T.Scene();
  scene.background = new T.Color(0xEFE6D4);
  clock = new T.Clock();
  camera = new T.OrthographicCamera(-1,1,1,-1,-2000,4000);
  camera.position.set(260, 380, 420);
  hemi = new T.HemisphereLight(0xFFF7EA, 0xC9B79A, 0.75); scene.add(hemi);
  sun = new T.DirectionalLight(0xFFF3E0, 0.9); sun.position.set(-160,300,180); scene.add(sun); scene.add(sun.target);
  root = new T.Group(); scene.add(root);

  // table + water + land
  const table = new T.Mesh(new T.BoxGeometry(560, 14, 900), new T.MeshStandardMaterial({color:COL.table, roughness:1}));
  table.position.set(20,-7.2,-30); table.receiveShadow=true; root.add(table);
  const water = new T.Mesh(new T.PlaneGeometry(556, 896), new T.MeshStandardMaterial({color:COL.water, roughness:.35, metalness:0}));
  water.rotation.x=-Math.PI/2; water.position.set(20,.25,-30); water.receiveShadow=true; root.add(water);
  for(const k of ['west','east','longisland','staten','manhattan']) root.add(flat(shapeFrom(N.GEO[k]), COL.land, 0, 1.6));
  const jb = N.GEO.jamaicaBay; root.add(flat(circleShape(jb.c[0], jb.c[1], jb.rx, jb.ry), COL.water, 1.62));
  for(const p of N.GEO.parks) root.add(flat(p.poly ? shapeFrom(p.poly) : circleShape(p.circle[0], p.circle[1], p.circle[2]), COL.park, 1.64));

  // trees in parks
  const treeGeo = new T.SphereGeometry(1, 7, 5), treeMat = new T.MeshStandardMaterial({color:0x9DB47A, roughness:1});
  const treePts = [];
  for(const p of N.GEO.parks){
    const n = p.poly ? 90 : 40;
    for(let i=0;i<n*3 && treePts.length<2000;i++){
      let lat, lon;
      if(p.poly){ lat = 40.762+rnd()*0.042; lon = -73.984+rnd()*0.037; if(!N.inPoly([lat,lon], p.poly)) continue; }
      else { const a=rnd()*Math.PI*2, rr=Math.sqrt(rnd())*p.circle[2]*.9; lat=p.circle[0]+Math.sin(a)*rr; lon=p.circle[1]+Math.cos(a)*rr/0.757; }
      treePts.push(P(lat,lon));
    }
  }
  const trees = new T.InstancedMesh(treeGeo, treeMat, treePts.length); const m4 = new T.Matrix4();
  treePts.forEach((p,i)=>{ const s=.6+rnd()*.6; m4.compose(new T.Vector3(p.x, 2.2+s*.6, p.z), new T.Quaternion(), new T.Vector3(s,s*1.1,s)); trees.setMatrixAt(i,m4); });
  trees.castShadow = true; root.add(trees);

  // buildings (instanced)
  const pts = [];
  const grid = (poly, step, hFn, jitter=.35) => {
    let minLa=90,maxLa=-90,minLo=0,maxLo=-180; poly.forEach(([a,b])=>{minLa=Math.min(minLa,a);maxLa=Math.max(maxLa,a);minLo=Math.min(minLo,b);maxLo=Math.max(maxLo,b);});
    const dLa = step/1105.7, dLo = step/843;
    for(let la=minLa; la<maxLa; la+=dLa) for(let lo=minLo; lo<maxLo; lo+=dLo){
      const a = la + (rnd()-.5)*dLa*jitter, b = lo + (rnd()-.5)*dLo*jitter;
      if(!N.inPoly([a,b], poly)) continue;
      if(N.GEO.parks.some(p => p.poly ? N.inPoly([a,b],p.poly) : Math.hypot(a-p.circle[0],(b-p.circle[1])*.757) < p.circle[2])) continue;
      const jbc = N.GEO.jamaicaBay; if(((a-jbc.c[0])/jbc.ry)**2 + ((b-jbc.c[1])/jbc.rx)**2 < 1.15) continue;
      const h = hFn(a,b); if(h<=0) continue; pts.push({a,b,h, w:step*(h>6?.62:.5)});
    }
  };
  const peak = (a,b,la,lo,r,amp) => amp*Math.exp(-(((a-la)*110)**2+((b-lo)*84)**2)/(r*r));
  grid(N.GEO.manhattan, 3.1, (a,b)=> 4 + rnd()*5 + peak(a,b,40.755,-73.983,1.6,42)*(0.5+rnd()) + peak(a,b,40.708,-74.010,0.9,46)*(0.5+rnd()) + peak(a,b,40.79,-73.96,2.5,6));
  grid(N.GEO.longisland, 8.5, (a,b)=> b > -73.70 ? (rnd()<.35 ? 1.6+rnd() : 0) : (b > -73.83 ? 2+rnd()*2 : 2.4+rnd()*2.6 + peak(a,b,40.693,-73.985,0.8,24)*rnd() + peak(a,b,40.745,-73.945,0.7,22)*rnd()));
  grid(N.GEO.west, 13, (a,b)=> (b < -74.12 || a > 41.16) ? (rnd()<.25?1.6:0) : 1.8+rnd()*1.8 + peak(a,b,40.72,-74.035,0.9,24)*rnd());
  grid(N.GEO.east, 13, (a,b)=> (b > -73.62 || a > 41.16) ? (rnd()<.25?1.6:0) : 2+rnd()*2.2 + peak(a,b,40.83,-73.92,1.2,5));
  grid(N.GEO.staten, 14, ()=> 1.6+rnd()*1.4);
  const geo = new T.BoxGeometry(1,1,1); geo.translate(0,.5,0);
  bldMat = new T.MeshStandardMaterial({roughness:.85, metalness:0});
  bldMesh = new T.InstancedMesh(geo, bldMat, pts.length);
  const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0), -0.51), c = new T.Color();
  pts.forEach((p,i)=>{ const v=P(p.a,p.b); m4.compose(new T.Vector3(v.x,1.6,v.z), q, new T.Vector3(p.w*(p.h>20?.85:1), p.h, p.w*(.8+rnd()*.4))); bldMesh.setMatrixAt(i,m4); bldMesh.setColorAt(i, c.setHex(COL.stone[Math.floor(rnd()*COL.stone.length)])); });
  bldMesh.castShadow = true; bldMesh.receiveShadow = true; root.add(bldMesh);

  // bridges
  for(const b of N.GEO.bridges){
    const A=V3(b.a[0],b.a[1],3.2), B=V3(b.b[0],b.b[1],3.2), len=A.distanceTo(B), mid=A.clone().add(B).multiplyScalar(.5);
    const g = new T.Group(); g.position.copy(mid); g.lookAt(B.x, mid.y, B.z);
    const deck = new T.Mesh(new T.BoxGeometry(1.4,.5,len), new T.MeshStandardMaterial({color:0xC9B79A})); g.add(deck);
    for(const s of [-.28,.28]){ const t=new T.Mesh(new T.BoxGeometry(1.8,6,1), new T.MeshStandardMaterial({color:0xBFAE90})); t.position.set(0,2.8,s*len); t.castShadow=true; g.add(t); }
    const cab = new T.Mesh(new T.TorusGeometry(len*.28, .08, 4, 24, Math.PI), new T.MeshStandardMaterial({color:0x8E806A})); cab.rotation.y=Math.PI/2; cab.scale.y=.18; cab.position.y=.2; g.add(cab);
    root.add(g);
  }

  // taxis & boats
  const taxiProto = makeTaxi();
  const avenue = (la1,lo1,la2,lo2) => [V3(la1,lo1,1.9), V3(la2,lo2,1.9)];
  const routes = [avenue(40.712,-74.005,40.80,-73.958), avenue(40.74,-73.99,40.79,-73.966), avenue(40.75,-73.995,40.765,-73.965), avenue(40.705,-74.012,40.74,-74.002), avenue(40.77,-73.985,40.80,-73.952),
    avenue(40.7083,-74.0005,40.7020,-73.9905).map(v=>(v.y=3.7,v)), avenue(40.7160,-73.9800,40.7110,-73.9620).map(v=>(v.y=3.7,v)),
    avenue(40.669,-73.96,40.669,-73.925), avenue(40.62,-73.975,40.62,-73.945), avenue(40.728,-73.8225,40.72,-73.8195), avenue(40.888,-74.03,40.888,-74.0), avenue(41.111,-74.09,41.106,-74.04), avenue(40.65,-73.95,40.70,-73.94), avenue(40.62,-73.73,40.64,-73.70)];
  routes.forEach((r,i)=>{ const t=taxiProto.clone(); t.userData={r, s:rnd(), v:.03+rnd()*.04, dir:1}; root.add(t); taxis.push(t); });
  const boatRoutes = [[[40.70,-74.03],[40.76,-74.012],[40.86,-73.952]],[[40.703,-73.993],[40.735,-73.966],[40.775,-73.94]],[[40.66,-74.04],[40.63,-74.05],[40.60,-74.045]],[[41.02,-73.895],[41.10,-73.90]]];
  boatRoutes.forEach(br => { const b = makeBoat(); b.userData={pts:br.map(([a,o])=>V3(a,o,.55)), s:rnd(), v:.012+rnd()*.01}; root.add(b); boats.push(b); });

  // restaurants
  buildRestaurants();
  // labels
  labelsEl = document.createElement('div'); labelsEl.className='labels';
  for(const r of N.GEO.regions){
    const n = S.data.filter(x=>x.region===r.name).length;
    const el = document.createElement('button'); el.type='button'; el.className='lbl'; el.innerHTML = `${N.esc(r.name)}<small>${n?n:''}</small>`;
    el.setAttribute('aria-label', `${r.name}: ${n} spots — fly there`);
    el.onclick = () => { City.flyRegion(r.name); };
    labelsEl.appendChild(el); regionLabels.push({el, pos:V3(r.lat,r.lon,14), r});
  }
  for(const [name,la,lo] of N.GEO.hoods){ const el=document.createElement('span'); el.className='lbl hood hide'; el.textContent=name; labelsEl.appendChild(el); hoodLabels.push({el,pos:V3(la,lo,6)}); }
  City.ready = true;
}

function makeTaxi(){
  const g = new T.Group(), y = new T.MeshStandardMaterial({color:0xE2B43A, roughness:.5});
  const body = new T.Mesh(new T.BoxGeometry(1.1,.5,2.2), y); body.position.y=.25; g.add(body);
  const cab = new T.Mesh(new T.BoxGeometry(.95,.42,1.1), new T.MeshStandardMaterial({color:0xF6E7B6, roughness:.4})); cab.position.set(0,.68,-.1); g.add(cab);
  const sign = new T.Mesh(new T.BoxGeometry(.5,.16,.22), new T.MeshStandardMaterial({color:0xFFFCF6})); sign.position.set(0,.96,-.1); g.add(sign);
  for(const [x,z] of [[-.55,.7],[.55,.7],[-.55,-.7],[.55,-.7]]){ const w=new T.Mesh(new T.CylinderGeometry(.22,.22,.18,10), new T.MeshStandardMaterial({color:0x242C29})); w.rotation.z=Math.PI/2; w.position.set(x,.15,z); g.add(w); }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  return g;
}
function makeBoat(){
  const g = new T.Group();
  const hull = new T.Mesh(new T.BoxGeometry(1.6,.6,4.2), new T.MeshStandardMaterial({color:0xFFFCF6})); hull.position.y=.3; g.add(hull);
  const cab = new T.Mesh(new T.BoxGeometry(1.2,.7,1.6), new T.MeshStandardMaterial({color:0xD7472D})); cab.position.set(0,.9,-.4); g.add(cab);
  return g;
}

function buildRestaurants(){
  // positions with gentle declutter so neighbors don't overlap
  const items = S.data.map(r => { const p=P(r.latitude, r.longitude); return {r, x:p.x, z:p.z, ox:p.x, oz:p.z}; });
  for(let it=0; it<60; it++) for(let i=0;i<items.length;i++) for(let j=i+1;j<items.length;j++){
    const a=items[i], b=items[j], dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx,dz)||.01, min=3.2;
    if(d<min){ const push=(min-d)/2, ux=dx/d, uz=dz/d; a.x-=ux*push; a.z-=uz*push; b.x+=ux*push; b.z+=uz*push; }
  }
  for(const it of items){
    const r = it.r, g = new T.Group(); g.position.set(it.x, 1.6, it.z); g.userData.slug = r.slug;
    const h = 2.4 + (r.price_level||2)*.45, mats = [];
    const mk = (geo, color, opts={}) => { const m = new T.MeshStandardMaterial(Object.assign({color, roughness:.7, transparent:true}, opts)); mats.push(m); const mesh=new T.Mesh(geo, m); mesh.castShadow=true; mesh.userData.slug=r.slug; pickables.push(mesh); return mesh; };
    const body = mk(new T.BoxGeometry(2.4, h, 2.2), TYPE_COL[r.restaurant_type] || 0xF2E6CF); body.position.y = h/2; g.add(body);
    if(['steakhouse','fine-italian','gastropub'].includes(r.restaurant_type)){ const top=mk(new T.BoxGeometry(1.7,1,1.6), 0xE8C9A1); top.position.y=h+.5; g.add(top); const top2=mk(new T.BoxGeometry(1,.8,1), 0xDDB65D); top2.position.y=h+1.4; g.add(top2); }
    else { const cap=mk(new T.BoxGeometry(2.6,.25,2.4), 0xFFFCF6); cap.position.y=h+.12; g.add(cap); }
    const aw = mk(new T.BoxGeometry(2.5,.12,.9), AWN[r.restaurant_type] || COL.red); aw.position.set(0,1.25,1.4); aw.rotation.x=.35; g.add(aw);
    const win = mk(new T.BoxGeometry(1.8,.8,.05), 0xFFF2CF, {emissive:0xFFD79A, emissiveIntensity:.0}); win.position.set(0,.55,1.12); g.add(win);
    // marker pin (scaled with zoom)
    const pin = new T.Group(); pin.position.y = h + 3.2;
    const head = mk(new T.SphereGeometry(.9, 16, 12), CAT_COL[r.kosher_category] || 0x9A958C, {roughness:.4}); pin.add(head);
    const tip = mk(new T.ConeGeometry(.55, 1.4, 12), CAT_COL[r.kosher_category] || 0x9A958C); tip.rotation.x=Math.PI; tip.position.y=-1.1; pin.add(tip);
    const ring = mk(new T.SphereGeometry(.42,12,8), 0xFFFCF6); ring.position.z=.55; ring.position.y=.1; pin.add(ring);
    g.add(pin);
    g.userData = {slug:r.slug, mats, pin, baseY:pin.position.y, r};
    root.add(g); restGroups.push(g);
  }
}

/* ----- public API ----- */
City.mount = (el, opts={}) => {
  if(!window.THREE){ el.innerHTML = `<div class="fallback"><h3 class="serif" style="font-size:26px">The 3D city needs WebGL</h3><p class="muted">No problem — use the <a href="#explore">list and map view</a> instead.</p></div>`; return false; }
  try { if(!renderer){ renderer = new window.THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'}); } } catch(e){ el.innerHTML = `<div class="fallback"><p class="muted">3D isn’t available on this device. <a href="#explore">Browse the list instead.</a></p></div>`; return false; }
  if(!City.ready) build();
  mode = opts.mode || 'full';
  container = el;
  if(taxiRide){ root.remove(taxiRide.taxi); taxiRide = null; }
  selected = null; City.onSelect = null; City.onRegion = null;
  const small = innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.shadowMap.enabled = !small; renderer.shadowMap.type = T.PCFSoftShadowMap;
  sun.castShadow = !small; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias = -0.0008;
  renderer.outputEncoding = T.sRGBEncoding;
  el.appendChild(renderer.domElement); el.appendChild(labelsEl);
  if(controls) controls.dispose();
  controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .09; controls.screenSpacePanning = false;
  controls.minPolarAngle = .3; controls.maxPolarAngle = 1.2; controls.minZoom = .8; controls.maxZoom = 40;
  controls.mouseButtons = {LEFT:T.MOUSE.PAN, MIDDLE:T.MOUSE.DOLLY, RIGHT:T.MOUSE.ROTATE};
  controls.touches = {ONE:T.TOUCH.PAN, TWO:T.TOUCH.DOLLY_ROTATE};
  controls.enabled = mode !== 'hero';
  controls.addEventListener('start', ()=>{ heroSpin = 0; flight = null; });
  labelsEl.style.display = mode==='hero' ? 'none' : '';
  if(mode==='hero'){ const c=P(40.735,-73.975); controls.target.set(c.x,0,c.z); camera.position.set(c.x+240, 330, c.z+400); camera.zoom = small?3.2:3.6; heroSpin = N.reduced?0:1; }
  else if(!opts.keepView){ const c=P(40.765,-73.93); controls.target.set(c.x,0,c.z); camera.position.set(c.x+200, 380, c.z+420); camera.zoom = small ? 1.6 : 1.9; }
  camera.updateProjectionMatrix();
  City.setTod(S.tod);
  resize(); new ResizeObserver(resize).observe(el);
  bindPointer();
  if(!running){ running = true; requestAnimationFrame(loop); }
  return true;
};
City.unmount = () => { running = false; };
function resize(){ if(!container) return; const w=container.clientWidth, h=container.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); const a=w/h; camera.left=-VIEW_H*a/2; camera.right=VIEW_H*a/2; camera.top=VIEW_H/2; camera.bottom=-VIEW_H/2; camera.updateProjectionMatrix(); }

let flight = null;
City.flyTo = (lat, lon, zoom=5, dur=1.3) => {
  const p = P(lat, lon);
  flight = { t:0, dur: N.reduced ? .01 : dur, from:controls.target.clone(), to:new T.Vector3(p.x,0,p.z), z0:camera.zoom, z1:zoom };
  heroSpin = 0;
};
City.flyRegion = name => { const r = N.GEO.regions.find(x=>x.name===name); if(r){ City.flyTo(r.lat, r.lon, r.zoom); City.onRegion?.(name); } };
City.home = () => City.flyTo(40.80, -73.93, innerWidth<820?1:1.15);
City.zoomBy = f => { flight = { t:0, dur:.35, from:controls.target.clone(), to:controls.target.clone(), z0:camera.zoom, z1:N.clamp(camera.zoom*f, .8, 40) }; };
City.rotate = a => { const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(new T.Vector3(0,1,0), a); camera.position.copy(controls.target).add(off); };
City.select = (slug, fly=true) => {
  selected = slug;
  const g = restGroups.find(x=>x.userData.slug===slug);
  if(g && fly){ const ll = N.unproj(g.position.x, g.position.z); City.flyTo(ll.lat, ll.lon, Math.max(camera.zoom, 9)); }
};
City.setFilter = fn => { filterFn = fn; };
City.showTrail = slugs => {
  if(trailObj){ root.remove(trailObj); trailObj=null; }
  stopLabels.forEach(s=>s.el.remove()); stopLabels=[];
  if(!slugs || !slugs.length) return;
  const pts = slugs.map(s=>restGroups.find(g=>g.userData.slug===s)).filter(Boolean).map(g=>new T.Vector3(g.position.x, 9, g.position.z));
  if(pts.length<2) return;
  const curve = new T.CatmullRomCurve3(pts.flatMap((p,i)=> i ? [new T.Vector3((p.x+pts[i-1].x)/2, 9 + p.distanceTo(pts[i-1])*.08, (p.z+pts[i-1].z)/2), p] : [p]));
  const geo = new T.BufferGeometry().setFromPoints(curve.getPoints(200));
  trailObj = new T.Line(geo, new T.LineDashedMaterial({color:COL.red, dashSize:1.6, gapSize:1.1, linewidth:2}));
  trailObj.computeLineDistances(); root.add(trailObj);
  pts.forEach((p,i)=>{ const el=document.createElement('span'); el.className='lbl stop'; el.textContent=i+1; labelsEl.appendChild(el); stopLabels.push({el, pos:p.clone().setY(12)}); });
  // frame the trail
  const box = new T.Box3().setFromPoints(pts), c = box.getCenter(new T.Vector3()), size = Math.max(box.max.x-box.min.x, box.max.z-box.min.z, 8);
  const ll = N.unproj(c.x, c.z); City.flyTo(ll.lat, ll.lon, N.clamp(VIEW_H/(size*2.6), 1, 10));
};
City.taxiTo = (slug, done) => {
  const g = restGroups.find(x=>x.userData.slug===slug); if(!g) return done?.();
  const end = new T.Vector3(g.position.x, 2.1, g.position.z + 3);
  const region = N.GEO.regions.find(r=>r.name===g.userData.r.region) || N.GEO.regions[0];
  const s0 = P(region.lat + .012, region.lon - .012), start = new T.Vector3(s0.x, 2.1, s0.z);
  if(start.distanceTo(end) < 8) start.add(new T.Vector3(-14, 0, -10));
  const corner = new T.Vector3(end.x, 2.1, start.z);
  const taxi = makeTaxi(); taxi.scale.setScalar(1.8); root.add(taxi);
  if(taxiRide) root.remove(taxiRide.taxi);
  taxiRide = { taxi, path:[start, corner, end], t:0, dur: N.reduced ? .01 : 4.2, done:()=>{ root.remove(taxi); taxiRide=null; City.select(slug, false); done?.(); } };
  camera.zoom = 7; camera.updateProjectionMatrix(); controls.target.copy(start).setY(0); camera.position.set(start.x+70, 300, start.z+150); flight = null;
};
City.skipTaxi = () => { if(taxiRide) taxiRide.t = taxiRide.dur; };
City.setTod = m => {
  S.tod = m; if(!City.ready) return;
  const h = N.nyNow().hour;
  const k = m==='auto' ? (h>=5&&h<11?'morning':h<16?'lunch':h<21?'evening':'late') : m;
  City.tod = k;
  const L = {
    morning:{sun:0xFFE7C2, si:.95, hemi:.7, pos:[260,160,120], bg:0xF2E9D6, win:0},
    lunch:{sun:0xFFFBF2, si:1.05, hemi:.8, pos:[-80,380,160], bg:0xEFE6D4, win:0},
    evening:{sun:0xFFC98A, si:1.0, hemi:.62, pos:[-300,120,60], bg:0xF3E2C6, win:.35},
    late:{sun:0xC9D3E6, si:.45, hemi:.55, pos:[-120,300,-160], bg:0xE9E2D6, win:1.1},
  }[k];
  sun.color.setHex(L.sun); sun.intensity=L.si; hemi.intensity=L.hemi; sun.userData.off = new T.Vector3(...L.pos); scene.background.setHex(L.bg);
  restGroups.forEach(g=>g.userData.mats.forEach(m=>{ if(m.emissive && m.emissive.getHex()===0xFFD79A) m.emissiveIntensity = L.win; }));
  bldMat.emissive = new T.Color(k==='late'?0x3A2C18:0x000000);
};
City.focusHere = (lat, lon) => City.flyTo(lat, lon, 9);

/* ----- interaction ----- */
let pointerBound = false, down = null, hoverSlug = null;
const ray = () => new T.Raycaster();
function pick(ev){
  const rect = renderer.domElement.getBoundingClientRect();
  const v = new T.Vector2(((ev.clientX-rect.left)/rect.width)*2-1, -((ev.clientY-rect.top)/rect.height)*2+1);
  const rc = ray(); rc.setFromCamera(v, camera);
  const hit = rc.intersectObjects(pickables, false).find(h => { const g=restGroups.find(x=>x.userData.slug===h.object.userData.slug); return g && g.visible && (!filterFn || filterFn(g.userData.r)); });
  return hit ? hit.object.userData.slug : null;
}
function bindPointer(){
  if(pointerBound) return; pointerBound = true;
  const el = renderer.domElement, tip = N.$('#tip');
  el.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY}; });
  el.addEventListener('pointermove', e => {
    if(mode==='hero' || e.pointerType==='touch') return;
    const s = pick(e); hoverSlug = s; el.style.cursor = s ? 'pointer' : 'grab';
    if(s){ const r=S.bySlug[s]; tip.hidden=false; tip.style.left=(e.clientX+14)+'px'; tip.style.top=(e.clientY+14)+'px';
      tip.innerHTML = `<b>${N.esc(r.name)}</b>${N.esc(N.CAT_LABEL[r.kosher_category])} · ${N.esc(r.cuisine_types[0])}<br>${r.official_noshscore!=null?'NoshScore '+r.official_noshscore:'Not yet rated by Noshscore'}${N.match(r)!=null?' · ≈'+N.match(r)+'% match':''}`; }
    else tip.hidden = true;
  });
  el.addEventListener('pointerleave', ()=>{ tip.hidden=true; hoverSlug=null; });
  el.addEventListener('pointerup', e => {
    if(!down || Math.hypot(e.clientX-down.x, e.clientY-down.y) > 6) return;
    if(mode==='hero'){ location.hash='city'; return; }
    const s = pick(e); if(s){ City.select(s); City.onSelect?.(s); }
  });
}

/* ----- loop ----- */
const tmp = new (function(){ this.v = null; })();
function loop(){
  if(!running) return;
  requestAnimationFrame(loop);
  if(document.hidden || !container || !container.isConnected) return;
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  if(flight){ flight.t += dt; const k = Math.min(flight.t/flight.dur, 1), e = k<.5 ? 4*k*k*k : 1-(-2*k+2)**3/2;
    const pv = controls.target.clone(); controls.target.lerpVectors(flight.from, flight.to, e); camera.position.add(controls.target.clone().sub(pv)); camera.zoom = flight.z0 + (flight.z1-flight.z0)*e; camera.updateProjectionMatrix(); if(k>=1) flight=null; }
  if(heroSpin && mode==='hero') City.rotate(dt*.06);
  if(taxiRide){ const R=taxiRide; R.t += dt; const k=Math.min(R.t/R.dur,1), seg=k<.5?0:1, lk=seg?(k-.5)*2:k*2;
    const a=R.path[seg], b=R.path[seg+1]; R.taxi.position.lerpVectors(a,b,lk); R.taxi.lookAt(b.x, b.y, b.z);
    const pv = controls.target.clone(); controls.target.lerp(new T.Vector3(R.taxi.position.x,0,R.taxi.position.z), .12); camera.position.add(controls.target.clone().sub(pv));
    if(k>=1) R.done(); }
  const zf = 1/Math.sqrt(Math.max(camera.zoom,.5));
  for(const g of restGroups){
    const ok = !filterFn || filterFn(g.userData.r), sel = g.userData.slug===selected, hov = g.userData.slug===hoverSlug;
    const target = ok ? 1 : .18; g.userData.mats.forEach(m=>{ m.opacity += (target-m.opacity)*.15; m.depthWrite = m.opacity>.6; });
    const pinScale = (sel ? 2.2 : hov ? 1.8 : 1.35) * zf * 3.2 * (ok?1:.6);
    g.userData.pin.scale.setScalar(Math.max(pinScale, .9));
    g.userData.pin.position.y = g.userData.baseY + 2*Math.max(pinScale,.9) + (N.reduced?0:Math.sin(t*2+g.position.x)*.25*(sel?2:1));
    g.scale.setScalar(sel ? 1.25 : 1);
  }
  if(!N.reduced){
    for(const c of taxis){ const u=c.userData; u.s += dt*u.v*u.dir; if(u.s>1){u.s=1;u.dir=-1;} if(u.s<0){u.s=0;u.dir=1;} const [a,b]=u.r; c.position.lerpVectors(a,b,u.s); const look = u.dir>0?b:a; c.lookAt(look.x,c.position.y,look.z); }
    for(const b of boats){ const u=b.userData; u.s=(u.s+dt*u.v)%1; const n=u.pts.length-1, f=u.s*n, i=Math.min(Math.floor(f),n-1), k=f-i; b.position.lerpVectors(u.pts[i],u.pts[i+1],k); b.lookAt(u.pts[i+1].x,.55,u.pts[i+1].z); }
  }
  controls.update();
  // shadow follows view
  if(sun.castShadow){ const off=sun.userData.off||new T.Vector3(-160,300,180); sun.position.copy(controls.target).add(off); sun.target.position.copy(controls.target); const s = 360/camera.zoom; const sc=sun.shadow.camera; sc.left=-s; sc.right=s; sc.top=s; sc.bottom=-s; sc.near=1; sc.far=1200; sc.updateProjectionMatrix(); }
  renderer.render(scene, camera);
  // labels
  if(mode!=='hero'){
    const w = container.clientWidth, h = container.clientHeight, v = new T.Vector3();
    const place = (o, show=true) => { v.copy(o.pos).project(camera); const vis = show && v.z<1 && v.x>-1.1 && v.x<1.1 && v.y>-1.1 && v.y<1.1; o.el.classList.toggle('hide', !vis); if(vis){ o.el.style.left=((v.x+1)/2*w)+'px'; o.el.style.top=((1-v.y)/2*h)+'px'; } };
    regionLabels.forEach(o=>place(o, camera.zoom < 6.5));
    hoodLabels.forEach(o=>place(o, camera.zoom >= 3.2));
    stopLabels.forEach(o=>place(o));
  }
}
})();
