/* noshscore. Nosh City — a hand-drawn, clickable SVG map (no WebGL) */
(function(){
const N = window.N, S = N.S, esc = N.esc;
const W = 600, H = 700;

/* ---------- stylized geography (illustrative, not to scale) ---------- */
const REG = {
  'Rockland':     {pts:[[30,25],[225,20],[232,80],[225,150],[150,172],[40,160],[18,90]], fill:'#D9E5C3', label:[125,118], pin:[126,62], icon:[190,120], line:'Monsey means business. The eating kind.'},
  'Westchester':  {pts:[[282,22],[585,22],[585,108],[500,148],[430,160],[340,163],[288,140],[276,70]], fill:'#ECE3CC', label:[440,82], pin:[440,122], line:'Leafy, lovely, and not in our sample yet.'},
  'New Jersey':   {pts:[[20,195],[150,200],[233,190],[240,280],[245,380],[232,470],[205,530],[120,545],[30,520],[15,380]], fill:'#EBDDBB', label:[118,420], pin:[118,380], icon:[110,262], line:'Cross the bridge. Find a bite.'},
  'Bronx':        {pts:[[305,182],[420,178],[455,208],[450,252],[400,268],[352,262],[332,226]], fill:'#EFE4CE', label:[398,218], pin:[398,244], line:'Coming soon to a plate near you.'},
  'Manhattan':    {pts:[[300,215],[330,222],[346,266],[348,330],[340,392],[323,442],[299,472],[277,470],[267,430],[271,360],[281,290],[289,240]], fill:'#F4D7AE', label:[255,330], pin:[310,226], icon:[336,268], rot:-82, line:'Power lunches and late-night slices.'},
  'Queens':       {pts:[[372,285],[430,277],[482,272],[508,300],[510,380],[470,418],[410,424],[372,408],[362,350]], fill:'#D6E6C4', label:[440,300], pin:[490,300], icon:[400,320], line:'Main Street energy, grill smoke included.'},
  'Long Island':  {pts:[[522,252],[598,238],[598,560],[560,540],[527,478],[520,400],[526,320]], fill:'#F6E2A6', label:[580,420], pin:[560,262], icon:[560,360], rot:-90, line:'Beach towns and bagel runs.'},
  'Brooklyn':     {pts:[[330,474],[362,434],[410,436],[470,430],[500,462],[482,532],[420,566],[352,562],[320,522]], fill:'#F3C9B3', label:[400,592], pin:[482,450], icon:[350,478], line:'Brownstones, bakeries, big appetites.'},
  'Staten Island':{pts:[[150,562],[230,548],[270,576],[256,640],[190,664],[140,630]], fill:'#EFE4CE', label:[205,690], pin:[205,604], line:'The ferry is free. The food list isn’t ready yet.'},
};
const HOODS = {
  'Upper West Side':[287,296], 'Upper East Side':[334,298], 'Theater District':[289,348], 'Midtown':[307,344], 'Midtown East':[330,352],
  'Garment District':[294,372], 'Murray Hill':[322,376], 'Greenwich Village':[296,408], 'Financial District':[294,446],
  'Crown Heights':[424,470], 'Midwood':[404,518], 'Flatbush':[446,502], 'Marine Park':[450,540],
  'Kew Gardens Hills':[452,362], 'Great Neck':[556,300], 'Five Towns':[556,470],
  'Teaneck':[168,300], 'Englewood':[206,268], 'Monsey':[112,92],
};
const CUT = {burgers:'cut-burger', pizza:'cut-pizza', steak:'cut-steak', sushi:'cut-sushi', asian:'cut-sushi', bagels:'cut-bagel', delis:'cut-pastrami', falafel:'cut-falafel', israeli:'cut-falafel', italian:'cut-pizza', bbq:'cut-steak', bakeries:'cut-challah', desserts:'cut-dessert', breakfast:'cut-bagel', brunch:'cut-knish', coffee:'cut-knish'};
const TYPE_CUT = {steakhouse:'cut-steak',bbq:'cut-steak',deli:'cut-pastrami',sandwich:'cut-pastrami',takeout:'cut-schnitzel','fast-casual':'cut-schnitzel',burgers:'cut-burger',pizza:'cut-pizza','pizza-bar':'cut-pizza','fine-italian':'cut-pizza','italian-dairy':'cut-pizza',bagels:'cut-bagel',bakery:'cut-challah',israeli:'cut-falafel','middle-eastern':'cut-falafel',falafel:'cut-falafel',persian:'cut-falafel',sushi:'cut-sushi',fish:'cut-sushi',chinese:'cut-sushi',gastropub:'cut-burger',cafe:'cut-knish',juice:'cut-knish',general:'cut-schnitzel'};
N.cut = r => 'img/' + (TYPE_CUT[r.restaurant_type] || 'cut-knish') + '.webp';
N.CUT = CUT;

/* hand-drawn wobble: subdivide edges, jitter, smooth with Catmull-Rom */
let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
function blob(pts, j=2.2){
  const p = [];
  pts.forEach((a,i) => { const b = pts[(i+1)%pts.length]; for(let k=0;k<3;k++){ const t=k/3; p.push([a[0]+(b[0]-a[0])*t+(rnd()-.5)*j*(k?1:.4), a[1]+(b[1]-a[1])*t+(rnd()-.5)*j*(k?1:.4)]); } });
  const n = p.length; let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for(let i=0;i<n;i++){ const p0=p[(i-1+n)%n], p1=p[i], p2=p[(i+1)%n], p3=p[(i+2)%n];
    d += `C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
  return d + 'Z';
}
const bbox = pts => { const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

/* little drawings */
const tower = (x,y,w,h,c='#FFFCF6') => `<g><rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${c}" stroke="#242C29" stroke-width=".9" rx=".6"/>${Array.from({length:Math.floor(h/5)},(_,i)=>`<line x1="${x+1.6}" x2="${x+w-1.6}" y1="${y-h+3+i*5}" y2="${y-h+3+i*5}" stroke="#242C29" stroke-width=".45" stroke-dasharray="1.4 1.2" opacity=".55"/>`).join('')}</g>`;
const empire = (x,y) => `<g>${tower(x-5,y,10,30,'#F8E9C9')}${tower(x-3,y-30,6,8,'#F8E9C9')}<line x1="${x}" y1="${y-38}" x2="${x}" y2="${y-47}" stroke="#242C29" stroke-width="1"/></g>`;
const house = (x,y,c) => `<g><rect x="${x}" y="${y-9}" width="9" height="9" fill="${c}" stroke="#242C29" stroke-width=".8"/><path d="M${x-1} ${y-9}L${x+4.5} ${y-14}L${x+10} ${y-9}" fill="#D7472D" stroke="#242C29" stroke-width=".8"/></g>`;
const brown = (x,y) => `<g><rect x="${x}" y="${y-14}" width="8" height="14" fill="#C98663" stroke="#242C29" stroke-width=".8"/><rect x="${x+2}" y="${y-11}" width="1.6" height="2.4" fill="#FFFCF6"/><rect x="${x+4.6}" y="${y-11}" width="1.6" height="2.4" fill="#FFFCF6"/><rect x="${x+3}" y="${y-5}" width="2.2" height="5" fill="#242C29"/></g>`;
const tree = (x,y,s=1) => `<g><circle cx="${x}" cy="${y}" r="${4*s}" fill="#9DBA7E" stroke="#242C29" stroke-width=".8"/><line x1="${x}" y1="${y+4*s}" x2="${x}" y2="${y+7*s}" stroke="#242C29" stroke-width=".8"/></g>`;
const waves = () => [[60,600],[100,640],[320,630],[470,612],[540,650],[275,120],[268,520],[500,200],[560,190],[40,680]].map(([x,y])=>`<path d="M${x} ${y}q4 -4 8 0t8 0" fill="none" stroke="#5FA9A8" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`).join('');

const regionCount = (name, fn) => S.data.filter(r => r.region===name && (!fn || fn(r))).length;
function topCut(name){
  const l = S.data.filter(r=>r.region===name); if(!l.length) return null;
  const tally = {}; l.forEach(r => { const c=TYPE_CUT[r.restaurant_type]; if(c) tally[c]=(tally[c]||0)+1; });
  return Object.entries(tally).sort((a,b)=>b[1]-a[1])[0]?.[0];
}

function svg(opts={}){
  seed = 7;
  const regions = Object.entries(REG).map(([name,g]) => {
    const n = regionCount(name);
    return `<g class="rg${n?'':' empty'}" data-region="${esc(name)}" tabindex="${opts.mini?-1:0}" role="button" aria-label="${esc(name)}: ${n?n+' spots':'no spots in this sample yet'}">
      <path class="land" d="${blob(g.pts)}" fill="${g.fill}"/></g>`;
  }).join('');
  const deco = `
    <g class="deco" aria-hidden="true">
      <rect x="296" y="262" width="22" height="64" rx="5" transform="rotate(8 307 294)" fill="#A8C687" stroke="#242C29" stroke-width=".9"/>
      ${[[302,272],[311,284],[303,298],[312,312],[305,318]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#7FA463"/>`).join('')}
      ${tower(284,338,7,18)}${tower(318,336,8,24,'#F8E9C9')}${tower(326,344,6,14)}${empire(304,364)}${tower(286,452,6,22,'#F8E9C9')}${tower(294,458,7,30)}${tower(302,456,6,18)}
      ${brown(362,530)}${brown(371,530)}${brown(380,530)}${brown(440,552)}${brown(449,552)}
      ${tree(70,60)}${tree(84,70,.8)}${tree(190,40)}${tree(205,52,.9)}${tree(320,60)}${tree(355,48,.8)}${tree(540,60)}${tree(520,80,.9)}${tree(60,470)}${tree(80,480,.8)}${house(50,260,'#FFFCF6')}${house(196,420,'#FFFCF6')}${house(360,120,'#FFFCF6')}${house(150,120,'#FFFCF6')}
      ${tree(430,240,.8)}${tree(180,620)}${house(220,628,'#FFFCF6')}
      <g transform="translate(570 520)"><rect x="-4" y="-26" width="8" height="26" fill="#FFFCF6" stroke="#242C29" stroke-width=".9"/><rect x="-4" y="-18" width="8" height="5" fill="#D7472D"/><rect x="-4" y="-8" width="8" height="5" fill="#D7472D"/><path d="M-6 -26h12l-6 -6z" fill="#242C29"/></g>
      <image href="img/ill-bridge.webp" x="298" y="440" width="62" height="34" preserveAspectRatio="xMidYMid meet" transform="rotate(-24 329 457)"/>
      <image href="img/ill-storefront.webp" x="376" y="370" width="30" height="30"/>
      <image href="img/ill-pigeon.webp" x="486" y="540" width="30" height="24" class="bob"/>
      <path id="road-q" d="M346 300 C 380 310, 420 330, 500 330" fill="none" stroke="#FFFCF6" stroke-width="3" stroke-dasharray="5 4" opacity=".9"/>
      <path id="road-b" d="M240 260 C 260 262, 275 268, 288 280" fill="none" stroke="#FFFCF6" stroke-width="3" stroke-dasharray="5 4" opacity=".9"/>
      <line x1="232" y1="262" x2="290" y2="262" stroke="#242C29" stroke-width="1.2"/><line x1="232" y1="258" x2="290" y2="258" stroke="#242C29" stroke-width=".6"/>
      ${N.reduced ? '' : `<image href="img/ill-taxi.webp" width="30" height="16" x="-15" y="-12"><animateMotion dur="11s" repeatCount="indefinite"><mpath href="#road-q"/></animateMotion></image>
      <image href="img/ill-taxi.webp" width="26" height="14" x="-13" y="-11"><animateMotion dur="15s" begin="-4s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#road-q"/></animateMotion></image>`}
      <g transform="translate(262 524) rotate(-10)" class="${N.reduced?'':'bob'}"><path d="M-12 0h24l-4 6h-16z" fill="#F0A04B" stroke="#242C29" stroke-width=".9"/><rect x="-6" y="-6" width="12" height="6" fill="#FFFCF6" stroke="#242C29" stroke-width=".9"/></g>
    </g>`;
  const icons = Object.entries(REG).filter(([n,g])=>g.icon && topCut(n)).map(([n,g]) => `<image class="ricon" data-for="${esc(n)}" href="img/${topCut(n)}.webp" x="${g.icon[0]-24}" y="${g.icon[1]-20}" width="48" height="40" preserveAspectRatio="xMidYMid meet"/>`).join('');
  const labels = Object.entries(REG).map(([n,g]) => `<text class="rlabel" data-for="${esc(n)}" x="${g.label[0]}" y="${g.label[1]}" text-anchor="middle" ${g.rot?`transform="rotate(${g.rot} ${g.label[0]} ${g.label[1]})"`:''}>${esc(n)}</text>`).join('');
  const pins = Object.entries(REG).map(([n,g]) => { const c = regionCount(n); return `<g class="pin${c?'':' soon'}" data-for="${esc(n)}" transform="translate(${g.pin[0]} ${g.pin[1]})" aria-hidden="true"><circle r="15"/><text dy="5" text-anchor="middle">${c||'soon'}</text></g>`; }).join('');
  const water = `
    <text class="wlabel" x="252" y="215" transform="rotate(-88 252 215)" text-anchor="middle">Hudson River</text>
    <text class="wlabel" x="460" y="660">Atlantic Ocean</text>
    <text class="wlabel" x="470" y="200" transform="rotate(-8 470 200)">Long Island Sound</text>`;
  const compass = `<g transform="translate(46 640)" aria-hidden="true"><circle r="16" fill="#FFFCF6" stroke="#242C29"/><path d="M0 -13L4 0L0 13L-4 0Z" fill="#D7472D" stroke="#242C29" stroke-width=".8"/><text y="-19" text-anchor="middle" class="tiny">N</text></g>`;
  return `<svg class="nmap${opts.mini?' mini':''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Illustrated map of New York and nearby regions. Select a region to see its restaurants.">
    <defs><pattern id="paper" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#8CC7C3" opacity=".5"/></pattern></defs>
    <rect width="${W}" height="${H}" fill="#BFE2DE"/><rect width="${W}" height="${H}" fill="url(#paper)"/>
    <g class="cam">${waves()}${water}${regions}${deco}${icons}${labels}<g class="marks"></g><g class="route"></g>${pins}<g class="taxi-ride"></g></g>
    ${opts.mini?'':compass}
  </svg>`;
}

/* ---------- controller ---------- */
const M = { svg, REG, HOODS };
let st = null;
M.mount = (root, opts={}) => {
  st = { root, svg: root.querySelector('svg.nmap'), region:'', zoom:1, filter:null, sel:null, opts, pos:{} };
  st.cam = st.svg.querySelector('.cam');
  root.querySelectorAll('.rg').forEach(g => {
    g.addEventListener('click', e => { e.stopPropagation(); const n=g.dataset.region; if(opts.onRegionTap) return opts.onRegionTap(n); M.selectRegion(st.region===n && !opts.lock ? '' : n); });
    g.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){ e.preventDefault(); g.dispatchEvent(new Event('click')); } });
  });
  st.svg.addEventListener('click', e => { if(opts.onRegionTap) return; const m = e.target.closest('.mk'); if(m){ e.stopPropagation(); M.select(m.dataset.slug, true); return; } if(!e.target.closest('.rg') && st.region) M.selectRegion(''); });
  st.svg.addEventListener('keydown', e => { const m = e.target.closest('.mk'); if(m && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); M.select(m.dataset.slug, true); } });
  st.cur = {s:1, tx:0, ty:0};
  if(!opts.mini) gestures();
  return M;
};

/* ---------- pinch / pan / wheel zoom, kept inside the map ---------- */
const ZMAX = 8;
function clampCam(c){ c.s = Math.max(1, Math.min(ZMAX, c.s)); c.tx = Math.min(0, Math.max(W - W*c.s, c.tx)); c.ty = Math.min(0, Math.max(H - H*c.s, c.ty)); return c; }
function applyCam(c, animate){
  clampCam(c); st.cur = c;
  st.svg.classList.toggle('dragging', !animate);
  st.cam.style.transform = `translate(${c.tx}px, ${c.ty}px) scale(${c.s})`;
  st.svg.style.setProperty('--z', c.s);
  st.svg.style.touchAction = c.s > 1.01 ? 'none' : 'pan-y';
  st.root.classList.toggle('map-zoomed', c.s > 1.01);
}
function settle(){ // after a gesture: re-lay markers for the new zoom so they stay tappable
  st.svg.classList.remove('dragging');
  if(Math.abs(st.zoom - st.cur.s) > .05){ st.zoom = st.cur.s; drawMarks(); if(st.sel) st.svg.querySelectorAll('.mk').forEach(m => m.classList.toggle('sel', m.dataset.slug===st.sel)); }
}
const toSvg = (x, y) => { const b = st.svg.getBoundingClientRect(), k = b.width / W; return [(x - b.left)/k, (y - b.top)/k]; };
function zoomAt(ux, uy, s, animate){ const c = st.cur, wx = (ux - c.tx)/c.s, wy = (uy - c.ty)/c.s; applyCam({s, tx: ux - wx*Math.max(1,Math.min(ZMAX,s)), ty: uy - wy*Math.max(1,Math.min(ZMAX,s))}, animate); }
M.zoomBy = f => { if(!st) return; zoomAt(W/2, H/2, st.cur.s*f, true); clearTimeout(st.zt); st.zt = setTimeout(settle, 450); };
M.resetView = () => { if(!st) return; if(st.region) M.selectRegion(st.region, true); else { applyCam({s:1,tx:0,ty:0}, true); setTimeout(settle, 450); } };
function gestures(){
  const svg = st.svg; svg.style.touchAction = 'pan-y';
  let pts = new Map(), g = null, moved = false;
  const start = () => {
    const a = [...pts.values()];
    if(a.length >= 2){ const [p,q] = a; const m = toSvg((p.x+q.x)/2, (p.y+q.y)/2); g = {mode:'pinch', d:Math.hypot(p.x-q.x, p.y-q.y), s:st.cur.s, wx:(m[0]-st.cur.tx)/st.cur.s, wy:(m[1]-st.cur.ty)/st.cur.s}; }
    else if(a.length === 1 && st.cur.s > 1.01){ const p = a[0]; g = {mode:'pan', x:p.x, y:p.y, tx:st.cur.tx, ty:st.cur.ty}; }
    else g = null;
  };
  svg.addEventListener('pointerdown', e => { if(e.pointerType==='mouse' && e.button!==0) return; pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); if(pts.size===1) moved = false; start(); });
  svg.addEventListener('pointermove', e => {
    if(!pts.has(e.pointerId)) return; pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); if(!g) return;
    const a = [...pts.values()];
    if(g.mode==='pinch' && a.length>=2){ const [p,q]=a, d=Math.hypot(p.x-q.x,p.y-q.y), m=toSvg((p.x+q.x)/2,(p.y+q.y)/2), s=Math.max(1,Math.min(ZMAX, g.s*d/g.d)); applyCam({s, tx:m[0]-g.wx*s, ty:m[1]-g.wy*s}); moved = true; }
    else if(g.mode==='pan'){ const k = svg.getBoundingClientRect().width / W, dx=(e.clientX-g.x)/k, dy=(e.clientY-g.y)/k; if(Math.abs(dx)+Math.abs(dy) > 4) moved = true; if(moved){ applyCam({s:st.cur.s, tx:g.tx+dx, ty:g.ty+dy}); if(e.pointerType==='mouse') svg.style.cursor='grabbing'; } }
  });
  const end = e => { if(!pts.delete(e.pointerId)) return; svg.style.cursor=''; if(pts.size){ start(); } else { g = null; settle(); } };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end); svg.addEventListener('pointerleave', e => { if(e.pointerType==='mouse') end(e); });
  // a drag or pinch should not count as a tap on a region or restaurant
  svg.addEventListener('click', e => { if(moved){ e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  // two-finger touches: stop the page from scrolling or zooming while pinching the map
  svg.addEventListener('touchmove', e => { if(e.touches.length > 1 || st.cur.s > 1.01) e.preventDefault(); }, {passive:false});
  svg.addEventListener('touchstart', e => { if(e.touches.length > 1) e.preventDefault(); }, {passive:false});
  svg.addEventListener('gesturestart', e => e.preventDefault());
  // trackpad pinch (ctrl+wheel) and ctrl/cmd + scroll zoom the map, plain scrolling still scrolls the page
  svg.addEventListener('wheel', e => { if(!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); const [ux,uy] = toSvg(e.clientX, e.clientY); zoomAt(ux, uy, st.cur.s * Math.exp(-e.deltaY*.01)); clearTimeout(st.zt); st.zt = setTimeout(settle, 200); }, {passive:false});
}
const pxPerUnit = () => (st.svg.getBoundingClientRect().width || 360) / W;

function layout(region){
  // markers grouped by neighborhood, arranged in a little sunflower around the hood anchor
  const list = S.data.filter(r => r.region===region);
  const z = st.zoom, ppu = pxPerUnit();
  const rad = Math.max(13, Math.min(19, 15)) / (ppu*z);
  const by = {}; list.forEach(r => (by[r.neighborhood] = by[r.neighborhood] || []).push(r));
  const pos = {};
  Object.entries(by).forEach(([h, l]) => {
    const a = HOODS[h] || REG[region].label; const gap = rad*2.25;
    l.forEach((r,i) => { if(i===0 && l.length<7){ pos[r.slug]=[a[0],a[1]]; return; } const k = l.length<7 ? i : i+.6, ang = k*2.39996, d = gap*Math.sqrt(k)*.95; pos[r.slug] = [a[0]+Math.cos(ang)*d, a[1]+Math.sin(ang)*d]; });
  });
  // relax collisions between neighboring hoods
  const ks = Object.keys(pos);
  for(let it=0; it<40; it++) for(let i=0;i<ks.length;i++) for(let j=i+1;j<ks.length;j++){ const p=pos[ks[i]], q=pos[ks[j]]; const dx=q[0]-p[0], dy=q[1]-p[1], d=Math.hypot(dx,dy)||.01, m=rad*2.15; if(d<m){ const f=(m-d)/2/d; p[0]-=dx*f; p[1]-=dy*f; q[0]+=dx*f; q[1]+=dy*f; } }
  return {pos, rad, list};
}
function drawMarks(){
  const g = st.svg.querySelector('.marks');
  const regs = st.region ? [st.region] : (st.zoom > 1.6 ? [...new Set(S.data.map(r=>r.region))] : []);
  st.svg.classList.toggle('zin', !st.region && st.zoom > 1.6);
  if(!regs.length){ g.innerHTML=''; st.pos={}; return; }
  let pos = {}, rad = 0, list = [];
  regs.forEach(rg => { const L = layout(rg); Object.assign(pos, L.pos); rad = L.rad; list = list.concat(L.list); });
  st.pos = pos; st.rad = rad;
  const fn = st.filter || (()=>true);
  const cc = {meat:'#C0392B', dairy:'#4F86B5', pareve:'#6E9E57'};
  g.innerHTML = list.map((r,i) => { const [x,y]=pos[r.slug], on=fn(r), c=cc[r.kosher_category]||'#9A958C';
    return `<g class="mk${on?'':' off'}${st.sel===r.slug?' sel':''}" data-slug="${esc(r.slug)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(r.name)}, ${esc(r.neighborhood)}" style="--d:${i*35}ms">
      <g class="mk-in"><circle r="${rad}" fill="#FFFCF6" stroke="${c}" stroke-width="${rad*.2}" ${r.kosher_category==='unknown'||!cc[r.kosher_category]?`stroke-dasharray="${rad*.4} ${rad*.25}"`:''}/>
      <image href="${N.cut(r)}" x="${-rad*.8}" y="${-rad*.8}" width="${rad*1.6}" height="${rad*1.6}" preserveAspectRatio="xMidYMid meet"/></g>
      <title>${esc(r.name)} — ${esc(r.neighborhood)}</title></g>`; }).join('') + hoodLabels(list, pos, rad);
}
function hoodLabels(list, pos, rad){
  const by = {}; list.forEach(r => (by[r.neighborhood] = by[r.neighborhood] || []).push(pos[r.slug]));
  return Object.entries(by).map(([h, ps]) => { const x = ps.reduce((a,p)=>a+p[0],0)/ps.length, y = Math.min(...ps.map(p=>p[1])) - rad*1.45;
    return `<text class="hood-l" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${esc(h)}</text>`; }).join('');
}
function camTo(region){
  let s=1, tx=0, ty=0;
  if(region){ const [x0,y0,x1,y1] = bbox(REG[region].pts), bw=x1-x0, bh=y1-y0;
    s = Math.max(1, Math.min(4.2, Math.min(W/bw, H/bh)*.62)); const cx=(x0+x1)/2, cy=(y0+y1)/2; tx = W/2 - cx*s; ty = H/2 - cy*s; }
  st.zoom = s; applyCam({s, tx, ty}, true);
}
M.selectRegion = (name, silent) => {
  if(!st) return; st.region = name || ''; st.sel = null;
  st.svg.classList.toggle('zoomed', !!name);
  st.svg.querySelectorAll('.rg').forEach(g => g.classList.toggle('on', g.dataset.region===name));
  st.svg.querySelectorAll('[data-for]').forEach(g => g.classList.toggle('on', g.dataset.for===name));
  camTo(st.region); drawMarks(); st.svg.querySelector('.route').innerHTML='';
  if(!silent && st.opts.onRegion) st.opts.onRegion(st.region);
};
M.select = (slug, fromTap) => {
  const r = S.bySlug[slug]; if(!r || !st) return;
  if(st.region !== r.region) M.selectRegion(r.region);
  st.sel = slug; st.svg.querySelectorAll('.mk').forEach(m => m.classList.toggle('sel', m.dataset.slug===slug));
  if(st.opts.onSelect) st.opts.onSelect(slug, fromTap);
};
M.setFilter = fn => { if(!st) return; st.filter = fn; drawMarks();
  st.svg.querySelectorAll('.pin').forEach(p => { const n=p.dataset.for, c=regionCount(n, fn), t=p.querySelector('text'); t.textContent = c || (regionCount(n)?'0':'soon'); p.classList.toggle('soon', !c); }); };
M.region = () => st && st.region;
M.taxiTo = (slug, done) => {
  const r = S.bySlug[slug]; if(!r || !st) return done && done();
  M.selectRegion(r.region);
  const p = st.pos[slug]; const g = st.svg.querySelector('.taxi-ride');
  if(!p || N.reduced){ M.select(slug); return done && done(); }
  const z = st.zoom, w = 46/z, h = 24/z;
  const start = [p[0] - 140/z, p[1] + 60/z];
  g.innerHTML = `<image href="img/ill-taxi.webp" width="${w}" height="${h}" x="${-w/2}" y="${-h}" style="transition:transform 1.7s cubic-bezier(.45,.05,.3,1);transform:translate(${start[0]}px,${start[1]}px)"/>`;
  const im = g.firstChild; st.taxiTimer && clearTimeout(st.taxiTimer);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ im.style.transform = `translate(${p[0]}px,${p[1]-st.rad}px)`; }));
  st.taxiTimer = setTimeout(() => { M.select(slug); done && done(); setTimeout(()=>{ if(g.firstChild===im) g.innerHTML=''; }, 2400); }, 1800);
};
M.showTrail = slugs => {
  if(!st) return; const g = st.svg.querySelector('.route'); g.innerHTML='';
  const rs = (slugs||[]).map(s=>S.bySlug[s]).filter(Boolean); if(rs.length<2) return;
  const regs = [...new Set(rs.map(r=>r.region))];
  if(regs.length===1) M.selectRegion(regs[0], true); else M.selectRegion('', true);
  const pts = rs.map(r => st.pos[r.slug] || HOODS[r.neighborhood] || REG[r.region].label);
  const z = st.zoom;
  g.innerHTML = `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#D7472D" stroke-width="${3/z}" stroke-dasharray="${6/z} ${5/z}" stroke-linecap="round"/>` +
    pts.map((p,i)=>`<g transform="translate(${p[0]} ${p[1]-(st.rad||10/z)*1.6})"><circle r="${8/z}" fill="#D7472D" stroke="#FFFCF6" stroke-width="${1.6/z}"/><text text-anchor="middle" dy="${3.2/z}" font-size="${9/z}" font-weight="800" fill="#fff" font-family="var(--sans)">${i+1}</text></g>`).join('');
};
N.Map = M;
})();
