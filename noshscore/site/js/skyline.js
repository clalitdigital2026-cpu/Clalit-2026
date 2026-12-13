/* Nosh Skyline — 3D editorial ranking of restaurants (Three.js) */
(function(){
const N = window.N, S = N.S;
const Sky = N.Sky = {};
let T, renderer, scene, camera, controls, container, labelsEl, running=false, built=false;
let blds = [], cfg = {value:r=>N.match(r), fmt:v=>'≈'+Math.round(v)+'%', group:null, dim:null, filter:null, topLabel:'Your #1'};
let selected = null, layoutDirty = true, labelEls = [], groupLabels = [];
const MAXH = 48, GAP = 6.4;
const PAL = [0xE8C9A1,0xE6A17D,0xF2E6CF,0xD9CDB6,0xC5D5A1,0xE9D9BB];

function build(){
  T = window.THREE;
  scene = new T.Scene(); scene.background = new T.Color(0xF4ECDC);
  camera = new T.PerspectiveCamera(32, 1, 1, 2000);
  scene.add(new T.HemisphereLight(0xFFF8EE, 0xCDBB9C, .8));
  const sun = new T.DirectionalLight(0xFFF1DC, .85); sun.position.set(-60,120,90); sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera, {left:-90,right:90,top:90,bottom:-90,near:1,far:400}); sun.shadow.bias=-.0006; scene.add(sun);
  const plinth = new T.Mesh(new T.BoxGeometry(170, 3, 120), new T.MeshStandardMaterial({color:0xEADFCB, roughness:1})); plinth.position.y=-1.5; plinth.receiveShadow=true; scene.add(plinth);
  const top = new T.Mesh(new T.PlaneGeometry(166,116), new T.MeshStandardMaterial({color:0xF7F0E2, roughness:1})); top.rotation.x=-Math.PI/2; top.position.y=.02; top.receiveShadow=true; scene.add(top);
  // scale wall (legend): honest 0–100 scale
  const wall = new T.Group(); wall.position.set(0,0,-46);
  const wm = new T.Mesh(new T.PlaneGeometry(150, MAXH+6), new T.MeshStandardMaterial({color:0xFFFCF6, roughness:1, transparent:true, opacity:.7})); wm.position.y=(MAXH+6)/2; wall.add(wm);
  for(const k of [0,25,50,75,100]){ const l = new T.Mesh(new T.BoxGeometry(150,.18,.1), new T.MeshBasicMaterial({color:k===100?0xD7472D:0xDED6C8})); l.position.set(0, MAXH*k/100, .1); wall.add(l); }
  scene.add(wall);
  Sky.wallTicks = [0,25,50,75,100].map(k=>({k, pos:new T.Vector3(-77, MAXH*k/100, -45.8)}));
  for(const r of S.data) blds.push(makeBld(r));
  labelsEl = document.createElement('div'); labelsEl.className='labels';
  Sky.wallTicks.forEach(t=>{ t.el=document.createElement('span'); t.el.className='lbl hood'; t.el.textContent=t.k; labelsEl.appendChild(t.el); });
  built = true;
}
function makeBld(r){
  const g = new T.Group(); g.userData = {r, h:0, th:0, x:0, z:0, tx:0, tz:0, op:1, top:0};
  const color = PAL[(r.name.length) % PAL.length];
  const mats = [];
  const M = (c, o={}) => { const m=new T.MeshStandardMaterial(Object.assign({color:c, roughness:.8, transparent:true}, o)); mats.push(m); return m; };
  const w = (["steakhouse","fine-italian","gastropub","fish"].includes(r.restaurant_type) ? 3.6 : ["sushi","juice","cafe"].includes(r.restaurant_type) ? 2.6 : 3.2) * 1.3;
  const geo = new T.BoxGeometry(w, 1, w*.85); geo.translate(0,.5,0);
  const body = new T.Mesh(geo, M(color)); body.castShadow = true; body.receiveShadow=true; body.userData.slug=r.slug; g.add(body);
  // crown by type
  const crown = new T.Group();
  if(['steakhouse','fine-italian','gastropub','persian','fish'].includes(r.restaurant_type)){
    const a=new T.Mesh(new T.BoxGeometry(w*.7,1.4,w*.6), M(color)); a.position.y=.7; crown.add(a);
    const b=new T.Mesh(new T.BoxGeometry(w*.42,1.2,w*.38), M(0xDDB65D)); b.position.y=2; crown.add(b);
    const c=new T.Mesh(new T.ConeGeometry(.25,2.2,6), M(0xDDB65D)); c.position.y=3.7; crown.add(c);
  } else if(['pizza','pizza-bar','deli','bagels','bakery','takeout','burgers','bbq'].includes(r.restaurant_type)){
    const a=new T.Mesh(new T.BoxGeometry(w*1.06,.35,w*.92), M(0xFFFCF6)); a.position.y=.17; crown.add(a);
    const aw=new T.Mesh(new T.BoxGeometry(w*1.02,.15,1.1), M(r.kosher_category==='dairy'?0x214A42:0xD7472D)); aw.position.set(0,-0,w*.5); aw.userData.awning=true; crown.add(aw);
  } else {
    const a=new T.Mesh(new T.BoxGeometry(w*.8,.9,w*.7), M(0xFFFCF6)); a.position.y=.45; crown.add(a);
  }
  crown.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.userData.slug=r.slug; } });
  g.add(crown);
  // awning at street level
  const aw = new T.Mesh(new T.BoxGeometry(w*1.02,.14,1.2), M(r.kosher_category==='meat'?0xD7472D:r.kosher_category==='dairy'?0x214A42:0xC9B79A)); aw.position.set(0,1.3,w*.43+.5); aw.rotation.x=.3; g.add(aw);
  g.userData.body = body; g.userData.crown = crown; g.userData.mats = mats; g.userData.w = w;
  scene && scene.add(g);
  return g;
}

Sky.mount = (el, opts={}) => {
  if(!window.THREE){ el.innerHTML = `<div class="fallback"><p class="muted">The 3D skyline needs WebGL. The ranked list beside it has everything.</p></div>`; return false; }
  try { if(!renderer) renderer = new window.THREE.WebGLRenderer({antialias:true}); } catch(e){ el.innerHTML=`<div class="fallback"><p class="muted">3D isn’t available here — use the list.</p></div>`; return false; }
  if(!built) build();
  container = el;
  const small = innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small?1.5:2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputEncoding = T.sRGBEncoding;
  el.appendChild(renderer.domElement); el.appendChild(labelsEl);
  if(controls) controls.dispose();
  controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.minPolarAngle=.5; controls.maxPolarAngle=1.35; controls.minDistance=50; controls.maxDistance=330; controls.enablePan = false;
  controls.target.set(0, 20, -12);
  camera.position.set(opts.compact? 30 : 40, opts.compact ? 52 : 58, opts.compact ? 175 : 195);
  controls.autoRotate = false;
  resize(); new ResizeObserver(resize).observe(el);
  bind();
  layoutDirty = true;
  if(!running){ running=true; requestAnimationFrame(loop); }
  return true;
};
function resize(){ if(!container) return; const w=container.clientWidth, h=container.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.fov = w<600 ? 44 : 32; camera.updateProjectionMatrix(); }

/** configure: value(r)->0..100|null, fmt(v,r), group(r)->label|null, dim(r)->bool */
Sky.configure = c => { cfg = Object.assign({value:r=>N.match(r), fmt:v=>'≈'+Math.round(v)+'%', group:null, dim:null, filter:null, topLabel:'Your #1'}, c); layoutDirty = true; };
Sky.refresh = () => { layoutDirty = true; };
Sky.select = slug => { selected = slug; };
Sky.ranked = () => S.data.filter(r => (!cfg.filter || cfg.filter(r)) && cfg.value(r) != null).map(r=>({r, v:cfg.value(r)})).sort((a,b)=>b.v-a.v);

function layout(){
  layoutDirty = false;
  const list = Sky.ranked();
  const shown = new Set(list.map(x=>x.r.slug));
  groupLabels.forEach(g=>g.el.remove()); groupLabels = [];
  let placed = [];
  if(cfg.group){
    const groups = {}; list.forEach(x => (groups[cfg.group(x.r)] ||= []).push(x));
    const names = Object.keys(groups).sort((a,b)=>groups[b][0].v-groups[a][0].v);
    const G = GAP*.78, cols = 3, gw = cols*G, gap = G*1.1, total = names.length*gw + (names.length-1)*gap;
    let gx = -total/2;
    names.forEach(name => {
      const g = groups[name], rows = Math.ceil(g.length/cols);
      g.forEach((x,i)=> placed.push({x, px: gx + (i%cols)*G + G/2, pz: -30 + Math.floor(i/cols)*G*1.3}));
      const el = document.createElement('span'); el.className='lbl hood'; el.textContent = name; labelsEl.appendChild(el);
      groupLabels.push({el, pos:new T.Vector3(gx + gw/2, 0, -30 + rows*G*1.3 + 2)});
      gx += gw + gap;
    });
  } else {
    const cols = Math.max(9, Math.ceil(list.length/4));
    list.forEach((x,i)=>{ const row=Math.floor(i/cols), k=i%cols, side = k%2 ? 1 : -1, off = Math.ceil(k/2)*side;
      placed.push({x, px: off*GAP*1.2 + (row%2)*1.4, pz: -32 + row*12}); });
  }
  const pmap = new Map(placed.map(p=>[p.x.r.slug, p]));
  for(const g of blds){
    const p = pmap.get(g.userData.r.slug);
    if(p){ g.userData.tx=p.px; g.userData.tz=p.pz; g.userData.th = Math.max(1.2, MAXH*p.x.v/100); g.visible=true; g.userData.tv=p.x.v; g.userData.dim = cfg.dim ? cfg.dim(g.userData.r) : false; }
    else { g.userData.th = 0; g.userData.dim = true; g.userData.tv = null; }
    if(!scene.children.includes(g)) scene.add(g);
  }
  // labels: top 8 + selected
  labelEls.forEach(l=>l.el.remove()); labelEls = [];
  const top = list.slice(0, innerWidth<600?2:4);
  if(selected && shown.has(selected) && !top.some(x=>x.r.slug===selected)) top.push(list.find(x=>x.r.slug===selected));
  top.forEach((x,i)=>{ const el=document.createElement('button'); el.type='button'; el.className='lbl sk'+(i===0&&!cfg.group?' top1':''); el.innerHTML = (i===0&&!cfg.group&&cfg.topLabel? N.esc(cfg.topLabel)+' · ' : '') + N.esc(x.r.name.length>22?x.r.name.slice(0,21)+'…':x.r.name)+' · '+N.esc(cfg.fmt(x.v, x.r)); el.onclick=()=>{ Sky.onSelect?.(x.r.slug); }; labelsEl.appendChild(el); labelEls.push({el, slug:x.r.slug}); });
  Sky.onLayout?.(list);
}

let down=null, bound=false, hover=null;
function bind(){
  if(bound) return; bound=true;
  const el = renderer.domElement, tip = N.$('#tip');
  const pick = e => { const rect=el.getBoundingClientRect(); const v=new T.Vector2(((e.clientX-rect.left)/rect.width)*2-1, -((e.clientY-rect.top)/rect.height)*2+1); const rc=new T.Raycaster(); rc.setFromCamera(v,camera); const meshes=[]; blds.forEach(g=>{ if(g.userData.th>0) g.traverse(o=>{ if(o.isMesh&&o.userData.slug) meshes.push(o); }); }); const h=rc.intersectObjects(meshes,false)[0]; return h?h.object.userData.slug:null; };
  el.addEventListener('pointerdown', e=>{ down={x:e.clientX,y:e.clientY}; });
  el.addEventListener('pointermove', e=>{ if(e.pointerType==='touch') return; const s=pick(e); hover=s; el.style.cursor=s?'pointer':'grab';
    if(s){ const r=S.bySlug[s], g=blds.find(b=>b.userData.r.slug===s); tip.hidden=false; tip.style.left=(e.clientX+14)+'px'; tip.style.top=(e.clientY+14)+'px'; tip.innerHTML=`<b>${N.esc(r.name)}</b>${N.esc(r.neighborhood)} · ${g.userData.tv!=null?N.esc(cfg.fmt(g.userData.tv,r)):''}`; } else tip.hidden=true; });
  el.addEventListener('pointerleave', ()=>{ tip.hidden=true; hover=null; });
  el.addEventListener('pointerup', e=>{ if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6) return; const s=pick(e); if(s){ selected=s; layoutDirty=true; Sky.onSelect?.(s); } });
}

function loop(){
  if(!running) return; requestAnimationFrame(loop);
  if(document.hidden || !container || !container.isConnected) return;
  if(layoutDirty) layout();
  const k = N.reduced ? 1 : .12;
  for(const g of blds){
    const u = g.userData;
    u.h += (u.th - u.h)*k; u.x += (u.tx - u.x)*k; u.z += (u.tz - u.z)*k;
    g.position.set(u.x, 0, u.z);
    u.body.scale.y = Math.max(u.h, .001); u.crown.position.y = u.h; u.crown.visible = u.h > .6;
    g.visible = u.h > .05;
    const sel = u.r.slug === selected, hv = u.r.slug === hover;
    const op = u.th===0 ? 0 : (u.dim ? .22 : 1);
    u.mats.forEach(m=>{ m.opacity += (op - m.opacity)*.15; m.depthWrite = m.opacity>.6; m.emissive && m.emissive.setHex(sel?0x6B1A0E:hv?0x3A2A18:0x000000); });
  }
  controls.update();
  renderer.render(scene, camera);
  const w=container.clientWidth, h=container.clientHeight, v=new T.Vector3();
  for(const l of labelEls){ const g=blds.find(b=>b.userData.r.slug===l.slug); v.set(g.position.x, g.userData.h+ (g.userData.crown.children.length>2?4.5:1.5), g.position.z).project(camera); l.el.style.left=((v.x+1)/2*w)+'px'; l.el.style.top=((1-v.y)/2*h)+'px'; l.el.classList.toggle('hide', g.userData.h < 1); }
  for(const l of Sky.wallTicks){ v.copy(l.pos).project(camera); l.el.style.left=((v.x+1)/2*w)+'px'; l.el.style.top=((1-v.y)/2*h+10)+'px'; }
  for(const l of groupLabels){ v.copy(l.pos).project(camera); l.el.style.left=((v.x+1)/2*w)+'px'; l.el.style.top=((1-v.y)/2*h)+'px'; }
}
})();
