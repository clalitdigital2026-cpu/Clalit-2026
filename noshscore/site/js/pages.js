/* noshscore. pages + router */
(function(){
const N = window.N, S = N.S, $ = N.$, $$ = N.$$, esc = N.esc;
const app = $('#main');
const DEF_F = {q:'', region:'', cat:'', price:0, open:false, cert:false, cuisine:'', sort:'match', view:'list'};
const pick = a => a[Math.floor(Math.random()*a.length)];
const count = (fn) => S.data.filter(fn).length;
const topMatches = (n, fn=()=>true) => S.data.filter(fn).map(r=>[r,N.match(r)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
const goExplore = patch => { S.filters = Object.assign({}, DEF_F, {sort:S.filters.sort||'match'}, patch); N.persist(); location.hash = 'explore'; };
const trailById = id => N.TRAILS.find(t=>t.id===id);
const trailStops = t => t.stops.map(s=>S.bySlug[s]).filter(Boolean);

/* ---------- shared bits ---------- */
const footer = () => `
<footer class="foot"><div class="wrap foot-grid">
  <div><img src="img/logo-transparent.png" alt="noshscore." width="220" height="72"><p class="signoff">Made for people who love a good nosh.</p>
  <p class="muted small" style="margin-top:12px">Restaurant information is an example dataset from public listings. Kosher status can change — always confirm with the restaurant or certifying agency.</p></div>
  <div><h4>Discover</h4><ul><li><a href="#explore">Explore</a></li><li><a href="#city">Nosh City</a></li><li><a href="#skyline">Nosh Skyline</a></li><li><a href="#dna">Nosh DNA</a></li><li><a href="#roulette">Nosh Roulette</a></li><li><a href="#trails">Nosh Trails</a></li><li><a href="#shabbat">Shabbat</a></li></ul></div>
  <div><h4>Noshscore</h4><ul><li><a href="#about">About</a></li><li><a href="#methodology">Rating methodology</a></li><li><a href="#data-sources">Data sources</a></li><li><a href="#my-nosh">My Nosh</a></li></ul></div>
  <div><h4>Fine print</h4><ul><li><a href="#about" data-privacy>Privacy</a></li><li><a href="#about" data-terms>Terms</a></li><li><a href="#about">Contact</a></li></ul><p class="muted small" style="margin-top:12px">Social links coming soon.</p></div>
</div></footer>`;
const head = (kicker, title, lede, extra='') => `<header class="page-head wrap"><p class="kicker">${kicker}</p><h1>${title}</h1>${lede?`<p class="lede">${lede}</p>`:''}${extra}</header>`;

N.map2d = (list, opts={}) => {
  const all = list.length ? list : S.data;
  let la0=90, la1=-90, lo0=0, lo1=-180;
  (opts.full ? S.data : all).forEach(r=>{ la0=Math.min(la0,r.latitude); la1=Math.max(la1,r.latitude); lo0=Math.min(lo0,r.longitude); lo1=Math.max(lo1,r.longitude); });
  const pad = Math.max(opts.full ? .012 : .0045, (la1-la0)*.18);
  la0-=pad; la1+=pad; lo0-=pad*1.4; lo1+=pad*1.4;
  const a=N.proj(la1,lo0), b=N.proj(la0,lo1), W=b.x-a.x, H=b.z-a.z;
  const pt = (la,lo) => { const p=N.proj(la,lo); return [(p.x-a.x).toFixed(2), (p.z-a.z).toFixed(2)]; };
  const poly = (ps, fill) => `<polygon points="${ps.map(([la,lo])=>pt(la,lo).join(',')).join(' ')}" fill="${fill}"/>`;
  const sc = Math.max(W,H)/90;
  const jb = N.GEO.jamaicaBay, jc = pt(jb.c[0], jb.c[1]);
  const dots = list.map(r=>{ const [x,y]=pt(r.latitude,r.longitude), s=sc*(opts.big?1.6:1.1), c=r.kosher_category;
    const shape = c==='meat' ? `<circle r="${s}" fill="#C0392B" stroke="#fff" stroke-width="${s*.3}"/>` : c==='dairy' ? `<rect x="${-s}" y="${-s}" width="${2*s}" height="${2*s}" rx="${s*.3}" fill="#4F86B5" stroke="#fff" stroke-width="${s*.3}"/>` : `<circle r="${s}" fill="#fff" stroke="#69665F" stroke-width="${s*.45}"/>`;
    return `<a class="dot" href="#r-${esc(r.slug)}" transform="translate(${x} ${y})"><title>${esc(r.name)} — ${esc(r.neighborhood)} (${esc(N.CAT_LABEL[c])})</title>${shape}</a>`; }).join('');
  const route = opts.route ? `<polyline points="${opts.route.map(r=>pt(r.latitude,r.longitude).join(',')).join(' ')}" fill="none" stroke="#D7472D" stroke-width="${sc*.5}" stroke-dasharray="${sc} ${sc*.8}" stroke-linecap="round"/>` + opts.route.map((r,i)=>{const [x,y]=pt(r.latitude,r.longitude);return `<g transform="translate(${x} ${y})"><circle r="${sc*1.9}" fill="#D7472D" stroke="#fff" stroke-width="${sc*.3}"/><text text-anchor="middle" dy="${sc*.65}" font-size="${sc*1.9}" font-weight="800" fill="#fff" font-family="Manrope,sans-serif">${i+1}</text></g>`}).join('') : '';
  const labels = N.GEO.regions.filter(r=>r.lat>la0&&r.lat<la1&&r.lon>lo0&&r.lon<lo1).map(r=>{const [x,y]=pt(r.lat,r.lon);return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fraunces,serif" font-size="${sc*2.6}" fill="#69665F" opacity=".8">${esc(r.name)}</text>`}).join('');
  const span = la1-la0, hoodLbl = span < .2 ? N.GEO.hoods.filter(([,la,lo])=>la>la0&&la<la1&&lo>lo0&&lo<lo1).map(([h,la,lo])=>{const [x,y]=pt(la,lo);return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="700" font-size="${sc*1.7}" fill="#9A958C">${esc(h)}</text>`}).join('') : '';
  return `<svg class="map2d" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" role="img" aria-label="Map of ${list.length} restaurants. Red circles meat, blue squares dairy, hollow circles category unconfirmed.">
    ${['west','east','longisland','staten','manhattan'].map(k=>poly(N.GEO[k],'#F4EDDC')).join('')}
    <ellipse cx="${jc[0]}" cy="${jc[1]}" rx="${(jb.rx*843).toFixed(1)}" ry="${(jb.ry*1105.7).toFixed(1)}" fill="#ACD9DD"/>
    ${N.GEO.parks.filter(p=>p.poly).map(p=>poly(p.poly,'#C5D5A1')).join('')}
    ${N.GEO.parks.filter(p=>p.circle).map(p=>{const [x,y]=pt(p.circle[0],p.circle[1]);return `<circle cx="${x}" cy="${y}" r="${(p.circle[2]*1000).toFixed(1)}" fill="#C5D5A1"/>`}).join('')}
    ${labels}${hoodLbl}${dots}${route}</svg>`;
};
const mapLegend = `<div class="legend"><span><i style="background:#C0392B;border-radius:50%"></i>Meat</span><span><i style="background:#4F86B5"></i>Dairy</span><span><i style="border:2px solid #69665F;border-radius:50%"></i>Category unconfirmed</span><span>Positions are approximate.</span></div>`;

const preview = r => { const o=N.openState(r); return `
  <div class="preview" role="dialog" aria-label="${esc(r.name)}">
    <button class="x" type="button" data-close-preview aria-label="Close preview">×</button>
    <div class="ph"><img src="${N.img(r)}" alt=""><span class="ph-note">Illustrative photo</span></div>
    <div class="in">
      <h3>${esc(r.name)}</h3>
      <div class="meta">${esc(r.neighborhood)}, ${esc(r.region)} · ${esc(r.cuisine_types.join(', '))} · ${esc(r.price_range)} <span class="small">(est.)</span></div>
      <div class="tags">${N.catTag(r)}${N.certTag(r)}${N.openTag(r)}</div>
      <div class="scores" style="padding:0">${N.nsBadge(r)}${N.dnaBadge(r)}${N.extBadge(r)}</div>
      <p class="small muted">${o?'Hours from a public listing.':'Opening hours are currently unavailable.'} ${esc(N.explain(r))}</p>
      <div class="row"><a class="btn btn-red btn-sm" href="#r-${esc(r.slug)}">Step inside</a><a class="btn btn-sm" href="${N.dirUrl(r)}" target="_blank" rel="noopener">Get directions</a><button class="btn btn-sm" type="button" data-save="${esc(r.slug)}" aria-pressed="${S.saved.includes(r.slug)}">Save for later</button></div>
    </div>
  </div>`; };

/* ======================= HOME ======================= */
function home(){
  const n = S.data.length, regions = new Set(S.data.map(r=>r.region)).size, cuisines = N.CRAVINGS.filter(c=>count(c.t)).length;
  const p = N.archetype(), mine = topMatches(4), sky = topMatches(18);
  const ny = N.nyNow(), friday = ny.day==='fri' || ny.day==='thu';
  const tod = ny.hour>=5&&ny.hour<11 ? 'Good morning, New York. Let’s nosh.' : ny.hour<16 ? 'Lunch looks good on you.' : ny.hour<21 ? 'Make tonight delicious.' : 'Still hungry? New York gets it.';
  const schlep = topMatches(8, r=>r.region!=='Manhattan').filter((r,i,a)=>a.findIndex(x=>x.region===r.region)===i).slice(0,4);
  const hoods = Object.entries(S.data.reduce((m,r)=>(m[r.neighborhood]=(m[r.neighborhood]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]);
  const fri = N.nextFriday(), cl = new Date(N.sunset(fri, 40.7128, -74.006) - 18*60000);
  const segs = ['Pizza','Sushi','Burgers','Steak','Deli','Falafel','Surprise'];
  return `
<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <p class="kicker">The kosher side of New York</p>
    <h1 class="display">New York is <em>your</em> menu.</h1>
    <p class="lede">Kosher spots from Manhattan to Monsey. Endless cravings. One delicious city.</p>
    <form class="search" id="home-search" role="search"><label class="sr" for="hq">Search restaurants</label><input id="hq" name="q" placeholder="Pizza in Brooklyn? Steak in Manhattan?" autocomplete="off"><button class="btn btn-red" type="submit">Search</button></form>
    <div class="pills quick" aria-label="Quick filters">
      <button class="pill" data-quick="near">Near me</button><button class="pill" data-quick="open">Open now</button><button class="pill" data-quick="meat">Meat</button><button class="pill" data-quick="dairy">Dairy</button><button class="pill" data-quick="pareve">Pareve</button><button class="pill" data-quick="rated">Top rated</button>
    </div>
    <div class="hero-ctas"><a class="btn btn-ink" href="#city">Explore Nosh City</a><a class="btn" href="#dna">Discover my Nosh DNA</a></div>
    <div class="stats"><div><b>${n}</b><span>spots in this example set</span></div><div><b>${regions}</b><span>regions</span></div><div><b>${cuisines}</b><span>cravings covered</span></div></div>
    <p class="small muted" style="margin-top:14px">${tod} Your next great bite is just around the corner.</p>
  </div>
  <div class="hero-stage" id="hero-stage"><img class="poster" src="img/hero-city.webp" alt="A miniature architectural model of Manhattan and Brooklyn"><div class="live" id="hero-live" style="position:absolute;inset:0"></div><span class="stage-note">Live 3D model · click to enter</span></div>
</div></section>

<section class="band"><div class="wrap split">
  <div><p class="kicker">Nosh City</p><h2 style="font-size:clamp(32px,4.6vw,52px)">Every neighborhood has a flavor.</h2><p class="lede" style="margin:14px 0 22px">A handcrafted miniature of New York you can spin, zoom and fly through — with every spot in our database on the map.</p>
    <div class="pills" style="margin-bottom:22px">${N.GEO.regions.map(r=>({r, c:count(x=>x.region===r.name)})).filter(x=>x.c).map(x=>`<button class="pill" data-region-go="${esc(x.r.name)}">${esc(x.r.name)} <span class="muted">${x.c}</span></button>`).join('')}</div>
    <a class="btn btn-red" href="#city">Explore the city</a></div>
  <div class="frame" style="padding:10px;background:#DDEEEC">${N.map2d(S.data,{full:true})}</div>
</div></section>

<section class="band band-sage"><div class="wrap split r">
  <div><p class="kicker">Nosh DNA</p><h2 style="font-size:clamp(32px,4.6vw,52px)">What’s your Nosh DNA?</h2><p class="lede" style="margin:14px 0 18px">Move a dial. Watch your personality — and your restaurant matches — change instantly.</p>
    <div class="dials" id="mini-dials">${[0,2,4].map(i=>dial(i,true)).join('')}</div>
    <div class="row" style="margin-top:18px"><a class="btn btn-green" href="#dna">Find food that gets me</a><span class="small muted">Two more dials inside.</span></div></div>
  <div class="persona" id="mini-persona">${personaInner(p, true)}</div>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head"><div><p class="kicker">Rated by us. Matched to you.</p><h2>Your perfect bites.</h2><p class="lede">Ranked by your Nosh DNA. ${S.dnaTouched?'':'Set your dials for sharper matches.'}</p></div><a class="btn" href="#explore">See all matches</a></div>
  <div class="grid" id="home-mine">${mine.map(r=>N.card(r)).join('')}</div>
</div></section>

<section class="band band-white"><div class="wrap split">
  <div><p class="kicker">Nosh Skyline</p><h2 style="font-size:clamp(32px,4.6vw,52px)">Good taste rises to the top.</h2><p class="lede" style="margin:14px 0 22px">Every restaurant becomes a miniature building. The better it fits you, the taller it stands.</p><a class="btn btn-ink" href="#skyline">Explore the skyline</a></div>
  <div><div class="mini-sky" id="mini-sky" aria-label="Mini skyline of your top matches">${sky.map((r,i)=>`<div class="b${i===0?' top':''}" style="height:${N.match(r)}%" title="${esc(r.name)} ≈${N.match(r)}%">${i<3?`<span>${esc(r.name.split(' ')[0])}</span>`:''}</div>`).join('')}</div><p class="small muted" style="margin-top:8px">Height = your estimated DNA match, on a 0–100 scale.</p></div>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head"><div><p class="kicker">Start with whatever makes your mouth water</p><h2>What’s your craving?</h2></div></div>
  ${cravingTiles()}
</div></section>

<section class="band band-stone"><div class="wrap">
  <div class="sec-head"><div><p class="kicker">Some meals are worth going a little further for</p><h2>Worth the schlep.</h2></div><div class="pills">${N.COLLECTIONS.filter(c=>count(c.t)).slice(0,6).map(c=>`<a class="pill" href="#c-${c.id}">${esc(c.title)}</a>`).join('')}</div></div>
  <div class="grid">${schlep.map(r=>N.card(r)).join('')}</div>
  <h3 style="font-size:28px;margin:46px 0 16px">Find your kind of nosh.</h3>
  <div class="pills">${OCCASIONS.map(o=>`<button class="pill" data-occasion="${o.id}">${esc(o.label)}</button>`).join('')}</div>
</div></section>

<section class="band"><div class="wrap split r">
  <div><p class="kicker">Nosh Roulette</p><h2 style="font-size:clamp(36px,5vw,60px)">Can’t decide?</h2><p class="serif" style="font-size:28px;font-style:italic;margin:6px 0 12px">Let fate pick your plate.</p><p class="lede" style="margin-bottom:22px">Because nobody wants another twenty-minute conversation about where to eat.</p><a class="btn btn-red" href="#roulette">Spin the Nosh Wheel</a></div>
  <div style="max-width:380px;margin:0 auto;width:100%">${wheelSvg(segs, 'home-wheel')}</div>
</div></section>

<section class="band band-water"><div class="wrap split">
  <div class="frame" style="aspect-ratio:3/2"><img src="img/taxi.webp" alt="A miniature yellow New York taxi in front of a brownstone model" loading="lazy"></div>
  <div><p class="kicker">Hop in</p><h2 style="font-size:clamp(32px,4.6vw,52px)">Take me somewhere delicious.</h2><p class="lede" style="margin:14px 0 22px">We’ll pick your best match and send a miniature yellow taxi across Nosh City to get you there. It’s the scenic route — for real directions, we’ll hand you off to your maps app.</p><button class="btn btn-ink" data-taxi-best>Next stop: something delicious</button></div>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head"><div><p class="kicker">Nosh Trails</p><h2>One city. A thousand bites.</h2><p class="lede">Turn your next meal into a little adventure.</p></div><a class="btn" href="#trails">All trails</a></div>
  <div class="trail-cards">${N.TRAILS.slice(0,3).map(trailCard).join('')}</div>
</div></section>

<section class="band band-white"><div class="wrap">
  <div class="sec-head"><div><p class="kicker">Every neighborhood has a flavor</p><h2>Find your flavor of New York.</h2></div></div>
  <div class="chips-big">${hoods.map(([h,c])=>`<a href="#explore" data-hood="${esc(h)}">${esc(h)} <small>${c} spot${c>1?'s':''}</small></a>`).join('')}</div>
</div></section>

<section class="band" style="background:linear-gradient(180deg,#F6E3C2,#F8F1E3)"><div class="wrap split">
  <div><p class="kicker">${friday?'It’s almost Friday':'Shabbat mode'}</p><h2 style="font-size:clamp(32px,4.6vw,52px)">Shabbat is coming. What’s cooking?</h2><p class="lede" style="margin:14px 0 18px">Candle lighting in New York this Friday, ${esc(N.fmtDate(fri))}: <b>${esc(N.fmtTime(cl))}</b> <span class="small">(calculated: sunset − 18 min)</span>. Challah, check.</p><a class="btn btn-red" href="#shabbat">Get Shabbat ready</a></div>
  <div class="frame" style="aspect-ratio:3/2"><img src="img/shabbat.webp" alt="A miniature Brooklyn street at golden hour with a bakery" loading="lazy"></div>
</div></section>

<section class="band band-green"><div class="wrap split">
  <div><p class="kicker">Good taste is worth sharing</p><h2 style="font-size:clamp(32px,4.6vw,52px)">My friends need to try this.</h2><p class="lede" style="margin:14px 0 22px">Share your Nosh DNA card, a trail you love or your personal skyline. Community reviews are on the way — we’re building moderation first, so every review you read is real.</p>
  <div class="row"><a class="btn btn-red" href="#dna">Make my DNA card</a><a class="btn" style="border-color:#F8F1E3;color:#F8F1E3" href="#trails">Share a trail</a></div></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${['street-legend','bubbe-approved','fusion-fanatic'].map(id=>`<img src="img/dna-${id}.webp" alt="" style="border-radius:16px;aspect-ratio:4/5;object-fit:cover" loading="lazy">`).join('')}</div>
</div></section>
${footer()}`;
}
function mountHome(){
  const stage = $('#hero-stage');
  const boot = () => { if(N.City.mount($('#hero-live'), {mode:'hero'})) setTimeout(()=>stage.classList.add('ready'), 700); };
  if(innerWidth >= 820 || !N.reduced) setTimeout(boot, 60);
  $('#home-search').onsubmit = e => { e.preventDefault(); goExplore({q:$('#hq').value}); };
  bindDials($('#mini-dials'), () => {
    $('#mini-persona').innerHTML = personaInner(N.archetype(), true);
    const sky = topMatches(18);
    $('#mini-sky').innerHTML = sky.map((r,i)=>`<div class="b${i===0?' top':''}" style="height:${N.match(r)}%" title="${esc(r.name)}">${i<3?`<span>${esc(r.name.split(' ')[0])}</span>`:''}</div>`).join('');
    $('#home-mine').innerHTML = topMatches(4).map(r=>N.card(r)).join('');
  });
  $$('[data-region-go]').forEach(b=>b.onclick=()=>{ S.pendingRegion=b.dataset.regionGo; location.hash='city'; });
}

const OCCASIONS = [
  {id:'date', label:'Date night', f:{sort:'match'}, dna:[85,45,75,15,55]},
  {id:'family', label:'Family time', f:{}, dna:[30,25,35,65,25]},
  {id:'cheap', label:'Cheap eats', f:{price:1}},
  {id:'business', label:'Business lunch', f:{region:'Manhattan'}, dna:[70,30,70,35,35]},
  {id:'friends', label:'Friends night out', f:{}, dna:[45,60,50,95,55]},
  {id:'quick', label:'Quick bite', f:{price:2}, dna:[10,25,15,60,25]},
  {id:'special', label:'Special occasion', f:{price:4}},
  {id:'shabbat', label:'Shabbat ready', go:'shabbat'},
];

function cravingTiles(){
  const layout = ['big','','','wide','','','','','','wide','','','','','',''];
  return `<div class="cravings">${N.CRAVINGS.map((c,i)=>{ const k=count(c.t); return `<button class="crave ${layout[i]||''} ${k?'':'zero'}" data-craving="${c.id}" type="button"><img src="img/${c.img}.webp" alt="" loading="lazy"><span><b>${esc(c.label)}</b><small>${k?esc(c.quip)+' · '+k+' spot'+(k>1?'s':''):'None in this sample yet'}</small></span></button>`; }).join('')}</div>`;
}

/* ---------- DNA pieces ---------- */
function dial(i, mini){
  const d = N.DIMS[i], v = S.dna[i];
  return `<div class="dial"><div class="dial-top"><h3>${d.name}</h3><output id="o${mini?'m':''}${i}">${v}</output></div>${mini?'':`<q>${esc(d.q)}</q>`}
    <label class="sr" for="d${mini?'m':''}${i}">${d.name}: ${d.lo} to ${d.hi}</label>
    <input type="range" min="0" max="100" value="${v}" id="d${mini?'m':''}${i}" data-dim="${i}" style="--p:${v}%" aria-valuetext="${v} — ${v<40?d.lo:v>60?d.hi:'in between'}">
    <div class="ends"><span>${d.lo}</span><span>${d.hi}</span></div></div>`;
}
function personaInner(p, mini){
  return `<div class="art"><img src="img/dna-${p.id}.webp" alt="Illustration for ${esc(p.name)}"></div>
  <div class="txt"><p class="kicker" style="margin:0">Your Nosh Personality</p><h2>${esc(p.name)}</h2><p class="q">“${esc(p.quote)}”</p>
  ${mini ? `<div class="match-list">${topMatches(2).map(r=>N.mrow(r)).join('')}</div>` : `${N.radar(S.dna, 260, p.p)}<p class="small muted">Solid line: you. Dashed: the ${esc(p.name.replace('The ',''))} archetype.</p><div class="tags">${p.likes.map(l=>`<span class="tag">${esc(l)}</span>`).join('')}</div>`}</div>`;
}
const DNA_LINES = [['A little more casual.','Feeling fancy?'],['Comfort is king.','A little more adventurous.'],['Smart spending.','Making it an occasion.'],['Cozy corner it is.','That’s your kind of vibe.'],['Bubbe would be proud.','Something completely unexpected.']];
function bindDials(root, onChange){
  let raf, lastLine=0;
  root.addEventListener('input', e => {
    const el = e.target; if(!el.dataset.dim) return;
    const i = +el.dataset.dim, v = +el.value, prev = S.dna[i];
    S.dna[i] = v; S.dnaTouched = true;
    el.style.setProperty('--p', v+'%');
    const d=N.DIMS[i]; el.setAttribute('aria-valuetext', `${v} — ${v<40?d.lo:v>60?d.hi:'in between'}`);
    const o = root.querySelector('#o'+(el.id.includes('m')?'m':'')+i); if(o) o.textContent = v;
    if(Date.now()-lastLine>1400 && Math.abs(v-50)>25){ lastLine=Date.now(); const line=$('#dna-line'); if(line) line.textContent = DNA_LINES[i][v>prev?1:0]; }
    cancelAnimationFrame(raf); raf = requestAnimationFrame(()=>{ onChange(i); N.persist(); });
  });
}

/* ======================= NOSH DNA ======================= */
function dna(param){
  if(param){ const v=param.split('-').map(Number); if(v.length===5 && v.every(x=>x>=0&&x<=100)){ S.dna=v; S.dnaTouched=true; N.persist(); } }
  const p = N.archetype();
  return `${head('Nosh DNA', 'What’s your Nosh DNA?', 'Five dials. Every spot in our database. One very personal appetite.')}
  <div class="dna-sticky" id="dna-sticky" aria-hidden="true"></div>
  <section class="wrap" style="padding-bottom:50px"><div class="dna-grid">
    <div>
      <div class="dials" id="dials">${[0,1,2,3,4].map(i=>dial(i)).join('')}
        <div class="row" style="padding:10px 0 16px;justify-content:space-between"><button class="btn btn-sm" type="button" id="dna-reset">Reset my appetite</button><button class="btn btn-sm btn-ink" type="button" id="dna-random">Surprise my taste buds</button></div>
      </div>
      <p class="small muted" style="margin-top:12px" id="dna-line" aria-live="polite">Not a diagnosis. Just delicious.</p>
    </div>
    <div>
      <div class="persona" id="persona">${personaInner(p)}</div>
      <div class="row" style="margin-top:16px"><a class="btn btn-red" href="#explore" id="dna-find">Find restaurants that get me</a><button class="btn" type="button" id="dna-share">Share my Nosh DNA</button></div>
    </div>
  </div></section>
  <section class="band band-white"><div class="wrap">
    <div class="sec-head"><div><p class="kicker">Your own skyline</p><h2>Same city. Different appetites.</h2><p class="lede">Watch New York reshape itself around your taste. Move a dial above — buildings grow and shrink with your match.</p></div></div>
    <div class="city-layout"><div class="stage" id="dna-sky" style="height:min(64vh,600px)"></div>
    <div class="side"><h3>Restaurants that get you</h3><div class="match-list" id="dna-matches"></div></div></div>
    <p class="small muted" style="margin-top:12px">Restaurant profiles are estimated from cuisine type and price level, so matches are approximate (≈).</p>
  </div></section>${footer()}`;
}
function renderMatches(el, n=8){ el.innerHTML = topMatches(n).map(r=>N.mrow(r, `<small style="color:#214A42">${esc(N.explain(r))}</small>`)).join(''); }
function mountDna(){
  let cur = N.archetype().id;
  const upd = () => {
    const p = N.archetype();
    if(p.id !== cur){ cur = p.id; $('#persona').innerHTML = personaInner(p); $('#dna-line').textContent = pick(['This is so you.','Your taste buds have spoken.','Apparently, you’re a little fancy.','You’ve got excellent nosh instincts.','Your skyline is changing.']); }
    else { const r=$('#persona .radar'); if(r) r.outerHTML = N.radar(S.dna, 260, p.p); }
    renderMatches($('#dna-matches')); N.Sky.refresh(); sticky();
  };
  const sticky = () => { const p=N.archetype(), t=topMatches(1)[0]; $('#dna-sticky').innerHTML = `<img src="img/dna-${p.id}.webp" alt=""><span><small>You’re</small><b>${esc(p.name)}</b></span><span class="pct">${t?esc(t.name.split(' ').slice(0,2).join(' '))+' ≈'+N.match(t)+'%':''}</span>`; };
  sticky();
  bindDials($('#dials'), upd);
  const setAll = v => { S.dna=v; S.dnaTouched=true; v.forEach((x,i)=>{ const el=$('#d'+i); el.value=x; el.style.setProperty('--p',x+'%'); $('#o'+i).textContent=x; }); N.persist(); upd(); };
  $('#dna-reset').onclick = () => { setAll([50,50,50,50,50]); $('#dna-line').textContent='Fresh start. Your taste, your rules.'; };
  $('#dna-random').onclick = () => { const a=pick(N.ARCH); setAll(a.p.map(x=>N.clamp(Math.round(x+(Math.random()-.5)*24),0,100))); $('#dna-line').textContent='Your appetite is feeling lucky.'; };
  $('#dna-find').onclick = e => { e.preventDefault(); goExplore({sort:'match'}); };
  $('#dna-share').onclick = shareDna;
  renderMatches($('#dna-matches'));
  N.Sky.configure({value:r=>N.match(r), fmt:v=>'≈'+Math.round(v)+'%', topLabel:'Your #1'});
  N.Sky.onSelect = s => { location.hash = 'r-'+s; };
  N.Sky.onLayout = null;
  N.Sky.mount($('#dna-sky'), {compact:true});
}
async function shareDna(){
  const p = N.archetype(), hash = 'dna-'+S.dna.join('-'), url = N.shareUrl(hash);
  N.dialog(`<h2 id="dialog-title" style="font-size:32px;margin-bottom:6px">Share my Nosh DNA</h2><p class="muted" style="margin-bottom:14px">Finding something delicious…</p><div id="share-out" class="loading" style="padding:30px"><span class="dot"></span></div>`);
  const fmt = { square:[1080,1080], story:[1080,1920] };
  const imgs = {};
  const load = src => new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
  try { [imgs.logo, imgs.art] = await Promise.all([load('img/logo-transparent.png'), load(`img/dna-${p.id}.webp`)]); await document.fonts.ready; } catch(e){}
  const draw = ([W,H]) => {
    const c = document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
    g.fillStyle='#F8F1E3'; g.fillRect(0,0,W,H);
    const story = H>W, artH = story ? 760 : 520;
    if(imgs.art){ const s=Math.max(W/imgs.art.width, artH/imgs.art.height), w=imgs.art.width*s, h=imgs.art.height*s; g.save(); g.beginPath(); g.rect(0,0,W,artH); g.clip(); g.drawImage(imgs.art,(W-w)/2,(artH-h)/2,w,h); g.restore(); }
    let y = artH + 70;
    g.fillStyle='#D7472D'; g.font='700 30px Manrope, sans-serif'; g.fillText('MY NOSH DNA', 70, y);
    g.fillStyle='#242C29'; g.font=`600 ${story?92:76}px Fraunces, Georgia, serif`; g.fillText(p.name, 70, y+= story?100:84);
    g.font='italic 400 36px Fraunces, Georgia, serif'; g.fillStyle='#3a403d';
    const words = ('“'+p.quote+'”').split(' '); let line=''; y += 62;
    for(const w of words){ const t=line+w+' '; if(g.measureText(t).width > (story?940:500)){ g.fillText(line, 70, y); line=w+' '; y+=48; } else line=t; } g.fillText(line,70,y);
    // radar
    const cx = story ? W/2 : W-200, cy = story ? y+275 : artH+250, R = story?170:125;
    const ptA = (v,i)=>{ const a=-Math.PI/2+i*2*Math.PI/5; return [cx+R*v/100*Math.cos(a), cy+R*v/100*Math.sin(a)]; };
    g.strokeStyle='#DED6C8'; g.lineWidth=2; [25,50,75,100].forEach(k=>{ g.beginPath(); for(let i=0;i<5;i++){ const [x,yy]=ptA(k,i); i?g.lineTo(x,yy):g.moveTo(x,yy);} g.closePath(); g.stroke(); });
    g.beginPath(); S.dna.forEach((v,i)=>{ const [x,yy]=ptA(v,i); i?g.lineTo(x,yy):g.moveTo(x,yy); }); g.closePath(); g.fillStyle='rgba(215,71,45,.25)'; g.fill(); g.strokeStyle='#D7472D'; g.lineWidth=5; g.stroke();
    g.fillStyle='#69665F'; g.font='700 22px Manrope, sans-serif'; g.textAlign='center'; N.DIMS.forEach((d,i)=>{ const [x,yy]=ptA(128,i); g.fillText(d.name, x, yy+8); }); g.textAlign='left';
    if(story){ y = cy + R + 95; g.fillStyle='#242C29'; g.font='700 30px Manrope, sans-serif'; g.fillText('My top matches', 70, y); g.font='600 40px Fraunces, serif'; topMatches(3).forEach((r,i)=>{ y+=64; g.fillText(`${i+1}. ${r.name}`, 70, y); }); }
    if(imgs.logo){ const lw = story?360:300, lh = lw*imgs.logo.height/imgs.logo.width; g.drawImage(imgs.logo, 70-14, H-lh-40, lw, lh); }
    g.fillStyle='#69665F'; g.font='600 24px Manrope, sans-serif'; g.textAlign='right'; g.fillText('Find food that gets you.', W-70, H-70); g.textAlign='left';
    return c.toDataURL('image/png');
  };
  const sq = draw(fmt.square), st = draw(fmt.story);
  $('#dialog-body').innerHTML = `<h2 id="dialog-title" style="font-size:32px;margin-bottom:6px">Your Nosh Personality</h2><p class="muted" style="margin-bottom:16px">Press and hold (or right-click) an image to save it. Then post it wherever your friends nosh.</p>
    <div class="split" style="align-items:start;gap:16px"><figure style="margin:0"><img class="dna-card-cv" src="${sq}" alt="Square share card: ${esc(p.name)}"><figcaption class="small muted">Square · 1080×1080</figcaption></figure><figure style="margin:0"><img class="dna-card-cv" src="${st}" alt="Story share card: ${esc(p.name)}" style="max-height:420px;margin:auto"><figcaption class="small muted">Story · 1080×1920</figcaption></figure></div>
    <div class="row" style="margin-top:16px"><button class="btn btn-red" type="button" id="copy-dna">Copy my DNA link</button><span class="small muted">The link opens Nosh DNA with your dials set.</span></div>`;
  $('#copy-dna').onclick = () => N.copy(url, 'Link copied. Your taste buds have spoken.');
}

/* ======================= NOSH CITY ======================= */
S.cityF = S.cityF || {region:'', cat:'', open:false, saved:false, minMatch:0};
function city(){
  const F = S.cityF;
  const regs = N.GEO.regions.map(r=>({n:r.name, c:count(x=>x.region===r.name)})).filter(r=>r.c);
  return `${head('Nosh City', 'New York is your menu.', 'Pick a neighborhood. Discover your next favorite bite.')}
  <section class="wrap" style="padding-bottom:60px">
    <div class="filters" aria-label="Regions">${regs.map(r=>`<button class="pill" data-cr="${esc(r.n)}" aria-pressed="${F.region===r.n}">${esc(r.n)} <span class="${F.region===r.n?'':'muted'}">${r.c}</span></button>`).join('')}</div>
    <div class="filters">
      <div class="seg" role="group" aria-label="Kosher category">${['','meat','dairy','pareve'].map(c=>`<button type="button" data-ccat="${c}" aria-pressed="${F.cat===c}">${c?N.CAT_LABEL[c]:'All'}</button>`).join('')}</div>
      <button class="pill" data-ct="open" aria-pressed="${F.open}">Open now</button>
      <button class="pill" data-ct="saved" aria-pressed="${F.saved}">Saved</button>
      <button class="pill" data-ct="minMatch" aria-pressed="${F.minMatch>0}">Strong DNA match</button>
      <span class="small muted" style="margin-left:auto">Light:</span>
      <div class="seg" role="group" aria-label="Time of day">${['auto','morning','lunch','evening','late'].map(t=>`<button type="button" data-tod="${t}" aria-pressed="${S.tod===t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>
    </div>
    <div class="city-layout">
      <div class="stage" id="city-stage">
        <div class="hud"><button class="pill" type="button" id="c-home">Whole map</button><button class="pill" type="button" id="c-near">Near me</button><a class="pill" href="#explore" id="c-list">List view</a><button class="pill" type="button" id="c-2d">Geographic map</button></div>
        <div class="zoom"><button type="button" id="z-in" aria-label="Zoom in">+</button><button type="button" id="z-out" aria-label="Zoom out">−</button><button type="button" id="r-l" aria-label="Rotate left">↺</button><button type="button" id="r-r" aria-label="Rotate right">↻</button></div>
        <div id="city-preview"></div><div id="taxi-ui"></div>
      </div>
      <aside class="side" aria-label="Restaurants in view"><h3 id="city-count"></h3><p class="small muted" id="city-line" style="margin-bottom:10px"></p><div class="match-list" id="city-list"></div></aside>
    </div>
    <p class="small muted" style="margin-top:12px">Stylized miniature: shorelines are simplified and nearby buildings are nudged apart so you can tap them. Use “Get directions” for real navigation. Drag to pan · right-drag or two fingers to rotate · scroll or pinch to zoom.</p>
  </section>${footer()}`;
}
function cityPred(){ const F=S.cityF; return r => (!F.region||r.region===F.region) && (!F.cat||r.kosher_category===F.cat) && (!F.open||N.openState(r)?.open) && (!F.saved||S.saved.includes(r.slug)) && (!F.minMatch||N.match(r)>=F.minMatch); }
function mountCity(){
  const C = N.City, F = S.cityF;
  const ok = C.mount($('#city-stage'), {mode:'full'});
  const list = () => { const fn=cityPred(), l=S.data.filter(fn).sort((a,b)=>N.match(b)-N.match(a)); $('#city-count').textContent = `${l.length} spot${l.length===1?'':'s'}${F.region?' in '+F.region:''}`; $('#city-list').innerHTML = l.length ? l.map(r=>N.mrow(r)).join('') : `<p class="muted">Nothing cooking here just yet. Try widening your filters.</p>`; C.setFilter && C.setFilter(fn); };
  $('#city-line').textContent = pick(['The city is yours to taste.','Let’s get lost. Deliciously.','Take the delicious route.','Somewhere delicious is waiting.','A whole city of good decisions.','Around the corner. Beyond expectations.']);
  const showPreview = slug => { const r=S.bySlug[slug]; if(!r) return; $('#city-preview').innerHTML = preview(r); S.recent = [slug, ...S.recent.filter(s=>s!==slug)].slice(0,12); N.persist(); };
  C.onSelect = showPreview;
  C.onRegion = name => { F.region = name; $$('[data-cr]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.cr===name)); list(); };
  list();
  $('#city-list').addEventListener('click', e => { const a=e.target.closest('.mrow'); if(!a) return; e.preventDefault(); C.select(a.dataset.slug); showPreview(a.dataset.slug); if(innerWidth<1020) $('#city-stage').scrollIntoView({behavior:N.reduced?'auto':'smooth'}); });
  $$('[data-cr]').forEach(b=>b.onclick=()=>{ const n=b.dataset.cr; F.region = F.region===n?'':n; $$('[data-cr]').forEach(x=>x.setAttribute('aria-pressed', x.dataset.cr===F.region)); if(F.region) C.flyRegion(F.region); else C.home(); list(); });
  $$('[data-ccat]').forEach(b=>b.onclick=()=>{ F.cat=b.dataset.ccat; $$('[data-ccat]').forEach(x=>x.setAttribute('aria-pressed', x===b)); list(); });
  $$('[data-ct]').forEach(b=>b.onclick=()=>{ const k=b.dataset.ct; F[k] = k==='minMatch' ? (F.minMatch?0:75) : !F[k]; b.setAttribute('aria-pressed', !!F[k]); list(); if(k==='open' && F.open && !S.data.some(r=>N.openState(r)?.open)) N.toast('Opening hours are only known for a few spots so far.'); });
  $$('[data-tod]').forEach(b=>b.onclick=()=>{ C.setTod(b.dataset.tod); $$('[data-tod]').forEach(x=>x.setAttribute('aria-pressed', x===b)); N.toast({morning:'Good morning, New York. Let’s nosh.',lunch:'Lunch looks good on you.',evening:'Make tonight delicious.',late:'Still hungry? New York gets it.',auto:'Following New York time.'}[b.dataset.tod]); });
  $('#c-home').onclick = () => C.home(); $('#z-in').onclick = () => C.zoomBy(1.5); $('#z-out').onclick = () => C.zoomBy(1/1.5);
  $('#r-l').onclick = () => C.rotate(.35); $('#r-r').onclick = () => C.rotate(-.35);
  $('#c-near').onclick = () => nearMe(p => C.focusHere(p.latitude, p.longitude));
  $('#c-2d').onclick = () => { S.filters = Object.assign({}, DEF_F, {region:F.region, cat:F.cat, open:F.open, view:'map'}); N.persist(); location.hash='explore'; };
  $('#c-list').onclick = e => { e.preventDefault(); S.filters = Object.assign({}, DEF_F, {region:F.region, cat:F.cat, open:F.open, view:'list'}); N.persist(); location.hash='explore'; };
  $('#city-stage').addEventListener('click', e => { if(e.target.closest('[data-close-preview]')) $('#city-preview').innerHTML=''; });
  if(!ok) return;
  if(S.pendingRegion || S.pendingFocus || S.pendingTrail || S.pendingTaxi) $('#city-stage').scrollIntoView({block:'center'});
  if(S.pendingRegion){ F.region = S.pendingRegion; S.pendingRegion=null; $$('[data-cr]').forEach(x=>x.setAttribute('aria-pressed', x.dataset.cr===F.region)); list(); setTimeout(()=>C.flyRegion(F.region), 200); }
  if(S.pendingFocus){ const s=S.pendingFocus; S.pendingFocus=null; setTimeout(()=>{ C.select(s); showPreview(s); }, 200); }
  C.showTrail(S.pendingTrail || null); S.pendingTrail = null;
  if(S.pendingTaxi){ const s=S.pendingTaxi; S.pendingTaxi=null; const r=S.bySlug[s];
    $('#taxi-ui').innerHTML = `<div class="taxi-bar" role="status">Hop in. Next stop: ${esc(r.name)} <button class="btn btn-sm" style="background:var(--cream);color:var(--ink)" id="skip-taxi">Skip</button></div>`;
    $('#skip-taxi').onclick = () => C.skipTaxi();
    C.taxiTo(s, () => { $('#taxi-ui').innerHTML=''; showPreview(s); N.toast(pick(['You’ve arrived.','That was worth the ride.','Your nosh is waiting.'])); });
  }
}
function nearMe(done){
  const manual = () => N.dialog(`<h2 id="dialog-title" style="font-size:30px;margin-bottom:8px">Where are you?</h2><p class="muted" style="margin-bottom:16px">Pick a neighborhood — we don’t need your exact location.</p><div class="pills">${N.GEO.hoods.map(([h,la,lo])=>`<button class="pill" data-here="${la},${lo}">${esc(h)}</button>`).join('')}</div>`);
  const onPick = e => { const b=e.target.closest('[data-here]'); if(!b) return; const [la,lo]=b.dataset.here.split(',').map(Number); N.closeSheets(); document.removeEventListener('click', onPick); done({latitude:la, longitude:lo}); };
  document.addEventListener('click', onPick);
  if(!navigator.geolocation) return manual();
  let settled=false; const to = setTimeout(()=>{ if(!settled){ settled=true; manual(); } }, 3500);
  try { navigator.geolocation.getCurrentPosition(p=>{ if(settled) return; settled=true; clearTimeout(to); document.removeEventListener('click', onPick); done({latitude:p.coords.latitude, longitude:p.coords.longitude}); }, ()=>{ if(settled) return; settled=true; clearTimeout(to); manual(); }, {timeout:3000}); } catch(e){ settled=true; clearTimeout(to); manual(); }
}

/* ======================= SKYLINE ======================= */
S.skyMode = S.skyMode || 'match'; S.skyRegion = S.skyRegion || ''; S.skyCuisine = S.skyCuisine || 'steak';
const SKY_MODES = [['match','My Match'],['rated','Top Rated'],['external','External ratings'],['hood','By Neighborhood'],['cuisine','By Cuisine'],['open','Open Now']];
function skyline(){
  return `${head('Nosh Skyline', 'Good taste rises to the top.', 'See how New York’s kosher restaurants stack up. Taller means better — for whatever “better” means in the mode you pick.')}
  <section class="wrap" style="padding-bottom:60px">
    <div class="filters"><div class="seg" role="group" aria-label="Skyline mode" style="flex-wrap:wrap">${SKY_MODES.map(([k,l])=>`<button type="button" data-sky="${k}" aria-pressed="${S.skyMode===k}">${l}</button>`).join('')}</div>
      <label class="sr" for="sky-region">Region</label><select class="select" id="sky-region"><option value="">All regions</option>${N.REGIONS.filter(r=>count(x=>x.region===r)).map(r=>`<option ${S.skyRegion===r?'selected':''}>${r}</option>`).join('')}</select>
      <label class="sr" for="sky-cuisine">Cuisine</label><select class="select" id="sky-cuisine" ${S.skyMode==='cuisine'?'':'hidden'}>${N.CRAVINGS.filter(c=>count(c.t)).map(c=>`<option value="${c.id}" ${S.skyCuisine===c.id?'selected':''}>${c.label}</option>`).join('')}</select></div>
    <div class="city-layout">
      <div class="stage" id="sky-stage"><div id="sky-empty"></div><div id="sky-preview"></div></div>
      <aside class="side"><h3 id="sky-title"></h3><p class="small muted" id="sky-note" style="margin-bottom:10px"></p><ol class="match-list" id="sky-list" style="padding:0;list-style:none;margin:0"></ol></aside>
    </div>
    <div class="legend" id="sky-legend"></div>
    <div class="split" style="margin-top:40px;align-items:start">
      <div class="panel"><p class="kicker">King of the Skyline</p><h2>Who rules the neighborhood?</h2><p class="muted">The golden rooftop crown goes to the highest <b>official NoshScore</b> in a region or category — never to an estimate, an external rating or a match percentage. No official scores have been published in this example dataset yet, so the throne is empty. For now.</p></div>
      <div class="panel"><p class="kicker">Reading the skyline</p><h2>An honest scale.</h2><p class="muted">Heights start from zero on a 0–100 scale, so small differences look small. Translucent buildings are outside your current filter. External ratings come from the named provider and are never converted into a NoshScore.</p></div>
    </div>
  </section>${footer()}`;
}
function skyConfig(){
  const reg = r => !S.skyRegion || r.region===S.skyRegion;
  const m = S.skyMode, cz = N.CRAVINGS.find(c=>c.id===S.skyCuisine);
  const C = {
    match:{value:r=>reg(r)?N.match(r):null, fmt:v=>'≈'+Math.round(v)+'%', title:'Your match skyline', note:'Height = your estimated DNA match.', topLabel:'Your #1'},
    rated:{value:r=>reg(r)&&r.official_noshscore!=null?r.official_noshscore*10:null, fmt:v=>(v/10).toFixed(1)+' / 10', title:'Official NoshScore ranking', note:'Only restaurants with an official NoshScore appear here.', topLabel:'King of the Skyline'},
    external:{value:r=>reg(r)&&r.external_rating!=null?r.external_rating/r.external_rating_scale*100:null, fmt:(v,r)=>`${r.external_rating}/${r.external_rating_scale} ${r.external_rating_provider}`, title:'External ratings', note:'Ratings published by third-party platforms (provider named on each). Not NoshScores, and providers aren’t directly comparable.', topLabel:''},
    hood:{value:r=>reg(r)?N.match(r):null, fmt:v=>'≈'+Math.round(v)+'%', group:r=>r.region, title:'By region', note:'Rows are regions, ranked by your match.', topLabel:''},
    cuisine:{value:r=>reg(r)&&cz&&cz.t(r)?N.match(r):null, fmt:v=>'≈'+Math.round(v)+'%', title:(cz?cz.label:'')+' skyline', note:'Restaurants in this category, ranked by your match.', topLabel:'Your #1'},
    open:{value:r=>reg(r)?N.match(r):null, fmt:v=>'≈'+Math.round(v)+'%', dim:r=>!N.openState(r)?.open, title:'Open now', note:'Solid buildings are open now (New York time). Translucent ones are closed or have no published hours — most spots in this dataset don’t have hours yet.', topLabel:''},
  }[m];
  return C;
}
function mountSkyline(){
  const Sky = N.Sky;
  const apply = () => {
    const c = skyConfig(); Sky.configure(c);
    $('#sky-title').textContent = c.title; $('#sky-note').textContent = c.note;
    $('#sky-legend').innerHTML = `<span><i style="background:#E8C9A1"></i>Building height = ${S.skyMode==='rated'?'official NoshScore':S.skyMode==='external'?'external rating (as % of its scale)':'estimated DNA match'}</span><span><i style="background:#D7472D"></i>Meat awning</span><span><i style="background:#214A42"></i>Dairy awning</span><span><i style="background:#C9B79A"></i>Category unconfirmed</span><span>Scale lines at 0, 25, 50, 75, 100.</span>`;
    const ranked = Sky.ranked();
    $('#sky-empty').innerHTML = ranked.length ? '' : `<div class="fallback" style="position:absolute;inset:0;display:grid;place-items:center;z-index:5;background:rgba(244,236,220,.85)"><div><h3 class="serif" style="font-size:30px">${S.skyMode==='rated'?'Not yet rated by Noshscore':'Nothing cooking here just yet.'}</h3><p class="muted" style="max-width:44ch;margin:8px auto 16px">${S.skyMode==='rated'?'Official reviewer scores will rise here once they’re published. Until then, try My Match — it’s all about you anyway.':'Try another region or category.'}</p><button class="btn btn-red" data-sky="match">Show My Match</button></div></div>`;
    $('#sky-list').innerHTML = ranked.map((x,i)=>`<li><a class="mrow" href="#r-${esc(x.r.slug)}" data-slug="${esc(x.r.slug)}" style="${c.dim&&c.dim(x.r)?'opacity:.55':''}"><img src="${N.img(x.r)}" alt=""><span><b>${i+1}. ${esc(x.r.name)}</b><small>${esc(x.r.neighborhood)}${c.dim&&c.dim(x.r)?' · '+(N.openState(x.r)?'closed now':'hours unknown'):''}</small></span><span class="pct" style="font-size:13px">${esc(c.fmt(x.v,x.r))}</span></a></li>`).join('');
  };
  Sky.onSelect = s => { Sky.select(s); Sky.refresh(); $('#sky-preview').innerHTML = preview(S.bySlug[s]); };
  Sky.onLayout = null;
  N.skyApply = () => { $$('.seg [data-sky]').forEach(x=>x.setAttribute('aria-pressed', x.dataset.sky===S.skyMode)); $('#sky-cuisine').hidden = S.skyMode!=='cuisine'; apply(); };
  $('#sky-region').onchange = e => { S.skyRegion = e.target.value; apply(); };
  $('#sky-cuisine').onchange = e => { S.skyCuisine = e.target.value; apply(); };
  $('#sky-stage').addEventListener('click', e => { if(e.target.closest('[data-close-preview]')) $('#sky-preview').innerHTML=''; });
  $('#sky-list').addEventListener('mouseover', e => { const a=e.target.closest('.mrow'); if(a){ Sky.select(a.dataset.slug); } });
  apply();
  Sky.mount($('#sky-stage'));
}

/* ======================= EXPLORE ======================= */
function explore(){
  const f = S.filters;
  const cuisines = N.CRAVINGS.filter(c=>count(c.t));
  return `${head('Explore', 'What are you noshing today?', 'Search a place, craving or neighborhood. Good food is closer than you think.')}
  <div class="explore-bar"><div class="wrap">
    <form class="search" id="ex-form" role="search"><label class="sr" for="ex-q">Search restaurants</label><input id="ex-q" value="${esc(f.q)}" placeholder="Search a place, craving or neighborhood" autocomplete="off"><button class="btn btn-red" type="submit">Search</button></form>
    <div class="filters" style="margin:12px 0 0">
      <label class="sr" for="ex-region">Region</label><select class="select" id="ex-region"><option value="">All regions</option>${N.REGIONS.map(r=>`<option ${f.region===r?'selected':''}>${r}</option>`).join('')}</select>
      <div class="seg" role="group" aria-label="Kosher category">${['','meat','dairy','pareve'].map(c=>`<button type="button" data-xcat="${c}" aria-pressed="${f.cat===c}">${c?N.CAT_LABEL[c]:'Any'}</button>`).join('')}</div>
      <label class="sr" for="ex-cuisine">Cuisine</label><select class="select" id="ex-cuisine"><option value="">Any cuisine</option>${cuisines.map(c=>`<option value="${c.id}" ${f.cuisine===c.id?'selected':''}>${c.label}</option>`).join('')}</select>
      <label class="sr" for="ex-price">Max price</label><select class="select" id="ex-price"><option value="0">Any price</option>${[1,2,3].map(p=>`<option value="${p}" ${f.price==p?'selected':''}>Up to ${'$'.repeat(p)}</option>`).join('')}</select>
      <button class="pill" type="button" data-xt="open" aria-pressed="${!!f.open}">Open now</button>
      <button class="pill" type="button" data-xt="cert" aria-pressed="${!!f.cert}">Certification listed</button>
      <label class="sr" for="ex-sort">Sort</label><select class="select" id="ex-sort">${[['match','Best DNA match'],['rating','Best official rating'],['external','External rating'],['near','Nearest'],['price','Price'],['az','A–Z'],['verified','Certification info first'],['open','Currently open']].map(([k,l])=>`<option value="${k}" ${f.sort===k?'selected':''}>${l}</option>`).join('')}</select>
    </div></div></div>
  <section class="wrap" style="padding-bottom:70px">
    <div class="result-line"><p id="ex-count" aria-live="polite" class="serif" style="font-size:22px"></p>
      <div class="seg" role="group" aria-label="View">${[['list','List'],['map','Map'],['city','Nosh City'],['skyline','Skyline']].map(([k,l])=>`<button type="button" data-view="${k}" aria-pressed="${f.view===k}">${l}</button>`).join('')}</div></div>
    <div id="ex-out"></div>
  </section>${footer()}`;
}
function mountExplore(){
  const f = S.filters;
  const run = () => {
    N.persist();
    const l = N.applyFilters(S.data);
    const active = [f.q&&`“${f.q}”`, f.region, f.cat&&N.CAT_LABEL[f.cat], f.cuisine&&N.CRAVINGS.find(c=>c.id===f.cuisine)?.label, f.price&&'up to '+'$'.repeat(f.price), f.open&&'open now', f.cert&&'certification listed'].filter(Boolean);
    $('#ex-count').textContent = `${l.length} spot${l.length===1?'':'s'}${active.length?' · '+active.join(' · '):''}`;
    const extra = f.sort==='rating' ? `<p class="notice" style="margin-bottom:16px">No official NoshScores are published in this example dataset yet, so “Best official rating” falls back to your DNA match.</p>` : f.sort==='near' && !f.here ? `<p class="notice" style="margin-bottom:16px">Pick your neighborhood to sort by distance. <button class="btn btn-sm" id="ex-here">Set my location</button></p>` : f.open ? `<p class="notice" style="margin-bottom:16px">“Open now” only includes spots with published hours. Opening hours are currently unavailable for most places in this dataset.</p>` : '';
    if(!l.length){ $('#ex-out').innerHTML = extra + `<div class="empty"><h3>${pick(['Nothing cooking here just yet.','Your filters are a little too picky.'])}</h3><p class="muted" style="margin-bottom:18px">Try widening your search. There’s plenty more to nosh.</p><button class="btn btn-red" id="ex-reset">Reset filters</button></div>`; }
    else if(f.view==='map'){ $('#ex-out').innerHTML = extra + `<div class="frame" style="padding:8px;background:#DDEEEC">${N.map2d(l,{big:true})}</div>${mapLegend}<div class="grid" style="margin-top:28px">${l.map(r=>N.card(r)).join('')}</div>`; }
    else $('#ex-out').innerHTML = extra + `<div class="grid">${l.map(r=>N.card(r)).join('')}</div>`;
    $('#ex-reset') && ($('#ex-reset').onclick = () => { Object.assign(f, DEF_F); location.hash='explore'; render(); });
    $('#ex-here') && ($('#ex-here').onclick = () => nearMe(p=>{ f.here=p; run(); }));
  };
  $('#ex-form').onsubmit = e => { e.preventDefault(); f.q=$('#ex-q').value; run(); };
  let deb; $('#ex-q').oninput = e => { clearTimeout(deb); deb=setTimeout(()=>{ f.q=e.target.value; run(); }, 180); };
  $('#ex-region').onchange = e => { f.region=e.target.value; run(); };
  $('#ex-cuisine').onchange = e => { f.cuisine=e.target.value; run(); };
  $('#ex-price').onchange = e => { f.price=+e.target.value; run(); };
  $('#ex-sort').onchange = e => { f.sort=e.target.value; if(f.sort==='near'&&!f.here) nearMe(p=>{ f.here=p; run(); }); run(); };
  $$('[data-xcat]').forEach(b=>b.onclick=()=>{ f.cat=b.dataset.xcat; $$('[data-xcat]').forEach(x=>x.setAttribute('aria-pressed',x===b)); run(); });
  $$('[data-xt]').forEach(b=>b.onclick=()=>{ f[b.dataset.xt]=!f[b.dataset.xt]; b.setAttribute('aria-pressed',f[b.dataset.xt]); run(); });
  $$('[data-view]').forEach(b=>b.onclick=()=>{ const v=b.dataset.view;
    if(v==='city'){ Object.assign(S.cityF, {region:f.region, cat:f.cat, open:f.open}); N.persist(); location.hash='city'; return; }
    if(v==='skyline'){ S.skyRegion=f.region; if(f.cuisine){ S.skyMode='cuisine'; S.skyCuisine=f.cuisine; } location.hash='skyline'; return; }
    f.view=v; $$('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b)); run(); });
  run();
}

/* ======================= RESTAURANT ======================= */
function restaurant(slug){
  const r = S.bySlug[slug];
  if(!r) return `${head('Hmm', 'We couldn’t find that spot.', 'It may have moved, or the link is off by a bite.', '<p style="margin-top:20px"><a class="btn btn-red" href="#explore">Explore restaurants</a></p>')}${footer()}`;
  S.recent = [slug, ...S.recent.filter(s=>s!==slug)].slice(0,12); N.persist();
  const hours = N.hoursText(r), o = N.openState(r), v = N.rDna(r), m = N.match(r);
  const similar = S.data.filter(x=>x.slug!==slug && x.dna_fancy!=null).map(x=>[x, v[0]==null ? N.km(r,x) : N.dist(N.rDna(x), v)]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]);
  const nearby = S.data.filter(x=>x.slug!==slug).map(x=>[x, N.km(r,x)]).sort((a,b)=>a[1]-b[1]).slice(0,4);
  const visited = S.visited.includes(slug);
  return `<article>
  <section class="wrap r-hero">
    <div><p class="kicker">${esc(r.neighborhood)} · ${esc(r.region)}</p><h1>${esc(r.name)}</h1>
      <div class="tags" style="margin-bottom:14px">${N.catTag(r)}${N.certTag(r)}${N.openTag(r)}<span class="tag">${esc(r.cuisine_types.join(' · '))}</span><span class="tag" title="Estimated">${esc(r.price_range)} · est.</span></div>
      <div class="scores" style="margin-bottom:18px">${N.nsBadge(r)}${N.dnaBadge(r)}${N.extBadge(r)}</div>
      ${r.description?`<p class="lede" style="margin-bottom:18px">${esc(r.description)}</p>`:''}
      <div class="row"><a class="btn btn-red" href="${N.dirUrl(r)}" target="_blank" rel="noopener">Get directions</a>
        ${r.menu_url?`<a class="btn" href="${esc(r.menu_url)}" target="_blank" rel="noopener">View menu</a>`:''}${r.website_url?`<a class="btn" href="${esc(r.website_url)}" target="_blank" rel="noopener">Visit website</a>`:''}${r.phone?`<a class="btn" href="tel:${esc(r.phone)}">Call ${esc(r.phone)}</a>`:''}
        <button class="btn" type="button" data-save="${esc(r.slug)}" aria-pressed="${S.saved.includes(slug)}">Save</button><button class="btn" type="button" id="r-share">Share</button></div>
      <p class="small muted" style="margin-top:10px">${r.address_precision==='street'?esc(`${r.address}, ${r.city}, ${r.state} ${r.postal_code||''}`):'Exact street address not yet collected — directions search by name and town.'}</p>
    </div>
    <div class="frame"><img src="${N.img(r)}" alt="Illustrative ${esc(r.cuisine_types[0])} dish — not a photo of this restaurant"></div>
  </section>
  <section class="wrap" style="padding-bottom:30px"><dl class="facts">
    <div class="fact"><dt>Kosher category</dt><dd>${esc(N.CAT_LABEL[r.kosher_category])}${r.kosher_category_basis?` <span class="small muted">(${esc(r.kosher_category_basis)})</span>`:''}</dd></div>
    <div class="fact"><dt>Certification</dt><dd>${r.kosher_certification?esc(r.kosher_certification):'Not verified'}</dd></div>
    <div class="fact"><dt>Hours</dt><dd>${o?(o.open?'Open now':'Closed now'):'Opening hours are currently unavailable.'}</dd></div>
    <div class="fact"><dt>Typical meal</dt><dd>${esc(r.average_meal_cost)}</dd></div>
  </dl></section>
  <section class="wrap r-cols" style="padding-bottom:70px">
    <div style="display:grid;gap:20px">
      <div class="panel"><p class="kicker">Why you’ll love it</p><h2>${m>=80?'Looks like your kind of place.':m>=65?'Worth a closer look.':'Good taste is personal.'}</h2><p class="lede">${esc(N.explain(r))}</p>
        <p class="small muted" style="margin-top:10px">${m>=80?'Not the highest rated. Just highly you.':'Rated by us. Matched to you.'} <a href="#dna">Tune your Nosh DNA</a></p></div>
      <div class="panel"><p class="kicker">The official review</p><h2>Not yet rated by Noshscore.</h2><p class="muted">Our reviewers haven’t published a verdict on this one yet. When they do, the official NoshScore will appear here — clearly separate from community reviews and external ratings.</p>
        ${r.external_rating!=null?`<p style="margin-top:12px">${N.extBadge(r)} <span class="small muted">${r.external_rating_count?esc(r.external_rating_count)+' ratings · ':''}<a href="${esc(r.external_rating_source)}" target="_blank" rel="noopener">source</a> · not a NoshScore</span></p>`:''}</div>
      <div class="panel"><p class="kicker">What people are saying</p><h2>No community reviews yet.</h2><p class="muted" style="margin-bottom:14px">Be the first. Published reviews need an account and go through moderation — accounts aren’t switched on in this example build, so here’s a private note just for you.</p>
        <label class="sr" for="note">Private note</label><textarea id="note" rows="3" class="select" style="width:100%;border-radius:16px;background-image:none;padding:12px 14px;font-size:16px" placeholder="What did you order? Would you go back?">${esc(S.notes[slug]||'')}</textarea>
        <div class="row" style="margin-top:10px"><button class="btn btn-sm" type="button" id="save-note">Save private note</button><button class="btn btn-sm ${visited?'btn-green':''}" type="button" id="visited" aria-pressed="${visited}">${visited?'✓ Been here':'Mark as visited'}</button><span class="small muted">Stored on this device only.</span></div></div>
      <div class="panel"><p class="kicker">The kosher details</p><h2>Check before you go.</h2>
        <table class="t"><tr><th>Category</th><td>${esc(N.CAT_LABEL[r.kosher_category])}${r.kosher_category_basis?' — '+esc(r.kosher_category_basis):''}</td></tr>
        <tr><th>Certifying agency</th><td>${r.kosher_certification?esc(r.kosher_certification):'—'}</td></tr>
        <tr><th>Status</th><td>${r.kosher_certification?'Reported by a third-party listing; not yet confirmed with the agency':'We couldn’t verify this certification. Please check with the restaurant.'}</td></tr>
        <tr><th>Source</th><td>${r.certification_source?`<a href="${esc(r.certification_source)}" target="_blank" rel="noopener">Listing</a>`:'—'}</td></tr>
        <tr><th>Last verified</th><td>${r.certification_last_verified||'Not yet verified'}</td></tr></table>
        <p class="small muted" style="margin-top:10px">Kosher status can change. Confirm with the restaurant or the certifying agency when it matters.</p></div>
      <div class="panel"><p class="kicker">On the menu</p><h2>A little more about the nosh.</h2><p class="muted">${r.menu_url?'':'We haven’t collected a menu link for this spot yet.'} Cuisine: ${esc(r.cuisine_types.join(', '))}.</p>${hours?`<table class="t" style="margin-top:12px">${hours.map(([d,h])=>`<tr><th>${d}</th><td>${esc(h)}</td></tr>`).join('')}</table><p class="small muted" style="margin-top:6px">Hours from <a href="${esc(r.opening_hours_source)}" target="_blank" rel="noopener">a public listing</a>; may be out of date.</p>`:''}</div>
    </div>
    <div style="display:grid;gap:20px">
      <div class="panel"><p class="kicker">The vibe</p><h2>Its culinary profile</h2>${v[0]==null?'<p class="muted">Profile incomplete — we don’t have enough information about this spot to estimate its vibe or a match percentage yet.</p>':''}<div class="bars" ${v[0]==null?'hidden':''}>${N.DIMS.map((d,i)=>`<div class="bar-row"><span>${d.name}</span><span class="bar" title="Restaurant ${v[i]} · you ${S.dna[i]}"><i style="width:${v[i]}%"></i><b style="left:calc(${S.dna[i]}% - 2px)"></b></span><span class="small">${v[i]}</span></div>`).join('')}</div>
        <p class="small muted" style="margin-top:12px">Bar: restaurant (estimated from cuisine type and price level — ${esc(r.dna_confidence)}). Green tick: you.</p></div>
      <div class="panel"><p class="kicker">Find it in Nosh City</p><div style="border-radius:16px;overflow:hidden;background:#DDEEEC">${N.map2d([r, ...nearby.map(x=>x[0])])}</div><button class="btn btn-ink btn-sm" style="margin-top:12px" type="button" id="find-city">Show me in 3D</button></div>
      <div class="panel"><p class="kicker">More your style</p><div class="match-list">${similar.map(x=>N.mrow(x)).join('')}</div></div>
      <div class="panel"><p class="kicker">Nearby bites</p><div class="match-list">${nearby.map(([x,d])=>N.mrow(x, `<small>${d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km'} away</small>`)).join('')}</div></div>
      <div class="panel"><p class="kicker">Sources</p><ul class="src-list">${r.data_sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul>
        ${r.data_conflicts.length?`<p class="notice" style="margin-top:12px">Flagged: ${esc(r.data_conflicts.join(' '))}</p>`:''}<p class="small muted" style="margin-top:10px">Location ${esc(r.geocode)}. Last updated ${esc(r.last_updated)}.</p></div>
    </div>
  </section></article>${footer()}`;
}
function mountRestaurant(slug){
  const r = S.bySlug[slug]; if(!r) return;
  $('#r-share').onclick = () => N.copy(N.shareUrl('r-'+slug), 'Link copied. Make it their next stop.');
  $('#find-city').onclick = () => { S.pendingFocus = slug; S.cityF.region=''; location.hash='city'; };
  $('#save-note').onclick = () => { S.notes[slug] = $('#note').value; N.persist(); N.toast('Saved on this device.'); };
  $('#visited').onclick = e => { const i=S.visited.indexOf(slug); i>=0?S.visited.splice(i,1):S.visited.unshift(slug); N.persist(); const on=S.visited.includes(slug); e.target.textContent = on?'✓ Been here':'Mark as visited'; e.target.classList.toggle('btn-green',on); e.target.setAttribute('aria-pressed',on); if(on) N.toast('That was worth the ride.'); };
  document.title = `${r.name} — noshscore.`;
}

/* ======================= ROULETTE ======================= */
S.rf = S.rf || {region:'', price:0, cat:'', cert:false, open:false, minMatch:0, useDna:true};
function wheelSvg(segs, id){
  const n = segs.length, cols = ['#F2E6CF','#DDB65D','#E6A17D','#C5D5A1','#E8C9A1','#FFFCF6','#D9CDB6','#ACD9DD'];
  const R = 200, c = 210;
  const arcs = segs.map((s,i)=>{ const a0=(i/n)*2*Math.PI-Math.PI/2, a1=((i+1)/n)*2*Math.PI-Math.PI/2, mid=(a0+a1)/2;
    const x0=c+R*Math.cos(a0), y0=c+R*Math.sin(a0), x1=c+R*Math.cos(a1), y1=c+R*Math.sin(a1);
    const tx=c+R*.62*Math.cos(mid), ty=c+R*.62*Math.sin(mid), deg=mid*180/Math.PI, rot = (Math.cos(mid) < -0.01) ? deg+180 : deg;
    return `<path d="M${c},${c} L${x0},${y0} A${R},${R} 0 ${n<2?1:0} 1 ${x1},${y1} Z" fill="${s==='Surprise'?'#D7472D':cols[i%cols.length]}" stroke="#FFFCF6" stroke-width="3"/>
      <text x="${tx}" y="${ty}" transform="rotate(${rot} ${tx} ${ty})" text-anchor="middle" dominant-baseline="middle" font-family="Fraunces,serif" font-weight="600" font-size="${n>7?17:20}" fill="${s==='Surprise'?'#fff':'#242C29'}">${esc(s)}</text>`; }).join('');
  return `<div class="wheel-wrap"><div class="pointer" aria-hidden="true"></div><svg class="wheel" id="${id}" viewBox="0 0 420 420" role="img" aria-label="Nosh Wheel with ${n} segments: ${esc(segs.join(', '))}"><circle cx="210" cy="210" r="206" fill="#242C29"/>${arcs}<circle cx="210" cy="210" r="34" fill="#FFFCF6" stroke="#242C29" stroke-width="3"/><circle cx="210" cy="210" r="9" fill="#D7472D"/></svg></div>`;
}
const rEligible = () => { const f=S.rf; return S.data.filter(r => (!f.region||r.region===f.region) && (!f.price||r.price_level<=f.price) && (!f.cat||r.kosher_category===f.cat) && (!f.cert||r.kosher_certification) && (!f.open||N.openState(r)?.open) && (!f.minMatch||N.match(r)>=f.minMatch)); };
const WHEEL_GROUPS = ['pizza','sushi','burgers','steak','delis','falafel','israeli','bbq','asian','bagels'];
function rSegs(list){ const segs=[]; for(const id of WHEEL_GROUPS){ const c=N.CRAVINGS.find(x=>x.id===id); if(list.some(c.t)) segs.push(c); if(segs.length>=7) break; } return segs; }
function roulette(){
  const f = S.rf;
  return `${head('Nosh Roulette', 'Can’t decide?', '<span class="serif" style="font-style:italic;font-size:1.25em;color:var(--ink)">Let fate pick your plate.</span> Because nobody wants another twenty-minute conversation about where to eat.')}
  <section class="wrap" style="padding-bottom:70px"><div class="split" style="align-items:start">
    <div>
      <div id="wheel-holder"></div>
      <div style="text-align:center;margin-top:22px"><button class="btn btn-red" type="button" id="spin" style="font-size:17px;padding:14px 30px">Spin the Nosh Wheel</button></div>
    </div>
    <div>
      <div class="panel" style="margin-bottom:18px"><h2 style="font-size:26px">House rules</h2><p class="small muted" style="margin-bottom:12px">The wheel only lands on real spots that pass every rule.</p>
        <div class="filters" style="margin:0">
          <select class="select" id="rf-region" aria-label="Region"><option value="">Anywhere</option>${N.REGIONS.filter(r=>count(x=>x.region===r)).map(r=>`<option ${f.region===r?'selected':''}>${r}</option>`).join('')}</select>
          <select class="select" id="rf-price" aria-label="Maximum budget"><option value="0">Any budget</option>${[1,2,3].map(p=>`<option value="${p}" ${f.price==p?'selected':''}>Up to ${'$'.repeat(p)} (est.)</option>`).join('')}</select>
          <select class="select" id="rf-cat" aria-label="Kosher category"><option value="">Meat, dairy or pareve</option>${['meat','dairy','pareve'].map(c=>`<option value="${c}" ${f.cat===c?'selected':''}>${N.CAT_LABEL[c]} only</option>`).join('')}</select>
          <button class="pill" type="button" data-rt="cert" aria-pressed="${f.cert}">Certification listed</button>
          <button class="pill" type="button" data-rt="open" aria-pressed="${f.open}">Open now</button>
          <button class="pill" type="button" data-rt="minMatch" aria-pressed="${f.minMatch>0}">DNA match 70%+</button>
          <button class="pill" type="button" data-rt="useDna" aria-pressed="${f.useDna}">Lean toward my DNA</button>
        </div><p class="small muted" style="margin-top:10px" id="r-elig"></p></div>
      <div id="reveal" aria-live="polite"></div>
    </div>
  </div></section>${footer()}`;
}
function mountRoulette(){
  let rot = 0, spinning = false, segs = [];
  const draw = () => { const l = rEligible(); segs = rSegs(l); const labels = [...segs.map(s=>s.label), 'Surprise']; $('#wheel-holder').innerHTML = wheelSvg(labels, 'wheel'); $('#wheel').style.transform=`rotate(${rot}deg)`; $('#r-elig').textContent = `${l.length} eligible spot${l.length===1?'':'s'}.`; $('#spin').disabled = !l.length;
    if(!l.length) $('#reveal').innerHTML = `<div class="empty"><h3>Your filters are a little too picky.</h3><p class="muted">No spot passes every rule${S.rf.open?' — and very few places have published hours yet':''}. Loosen one and spin again.</p></div>`; };
  const set = () => { N.persist(); draw(); };
  $('#rf-region').onchange = e => { S.rf.region=e.target.value; set(); };
  $('#rf-price').onchange = e => { S.rf.price=+e.target.value; set(); };
  $('#rf-cat').onchange = e => { S.rf.cat=e.target.value; set(); };
  $$('[data-rt]').forEach(b=>b.onclick=()=>{ const k=b.dataset.rt; S.rf[k] = k==='minMatch' ? (S.rf.minMatch?0:70) : !S.rf[k]; b.setAttribute('aria-pressed', !!S.rf[k]); set(); });
  draw();
  $('#spin').onclick = () => {
    if(spinning) return; const l = rEligible(); if(!l.length) return;
    spinning = true; $('#reveal').innerHTML = `<p class="serif muted" style="font-size:22px">${pick(['Your appetite is feeling lucky.','A very good kind of gamble.','This could be delicious.'])}</p>`;
    // choose a real restaurant first, then land the wheel on its segment
    const w = l.map(r => S.rf.useDna ? Math.max(1, N.match(r)-40)**2 : 1), tot = w.reduce((a,b)=>a+b,0); let x = Math.random()*tot, r = l[0];
    for(let i=0;i<l.length;i++){ x-=w[i]; if(x<=0){ r=l[i]; break; } }
    let si = segs.findIndex(s=>s.t(r)); if(si<0 || Math.random()<.12) si = segs.length; // "Surprise"
    const n = segs.length+1, segAngle = 360/n, target = 360 - (si+.5)*segAngle + (Math.random()-.5)*segAngle*.6;
    rot = rot - (rot%360) + 360*5 + target;
    const wheel = $('#wheel'); wheel.style.transitionDuration = N.reduced ? '0s' : '4.6s'; wheel.style.transform = `rotate(${rot}deg)`;
    setTimeout(() => { spinning=false; reveal(r, si===segs.length ? 'Surprise' : segs[si].label); }, N.reduced ? 50 : 4700);
  };
  $('#reveal').addEventListener('click', e => { const b=e.target.closest('[data-act]'); if(!b) return; const s=b.dataset.slug;
    if(b.dataset.act==='again') $('#spin').click();
    if(b.dataset.act==='taxi'){ S.pendingTaxi=s; S.cityF.region=''; location.hash='city'; }
    if(b.dataset.act==='in'){ N.toast('Dinner destiny unlocked.'); location.hash='r-'+s; } });
}
function reveal(r, seg){
  $('#reveal').innerHTML = `<div class="reveal"><p class="kicker">${esc(seg)} · The wheel has spoken.</p>
  <div class="reveal-card"><img src="${N.img(r)}" alt=""><div class="in"><h3 class="serif" style="font-size:28px">${esc(r.name)}</h3><div class="meta">${esc(r.neighborhood)}, ${esc(r.region)} · ${esc(r.cuisine_types.join(', '))} · ${esc(r.price_range)}</div><div class="tags">${N.catTag(r)}${N.certTag(r)}${N.openTag(r)}</div><div class="scores" style="padding:0">${N.nsBadge(r)}${N.dnaBadge(r)}</div></div></div>
  <div class="row" style="margin-top:14px"><button class="btn btn-red" data-act="in" data-slug="${esc(r.slug)}">I’m in!</button><button class="btn" data-act="again">Spin again</button><button class="btn" data-save="${esc(r.slug)}" aria-pressed="${S.saved.includes(r.slug)}">Save for later</button><button class="btn btn-ink" data-act="taxi" data-slug="${esc(r.slug)}">Take me there</button></div>
  <p class="small muted" style="margin-top:8px">Not feeling it? Spin again. “Take me there” rides the miniature taxi through Nosh City.</p></div>`;
}

/* ======================= TRAILS ======================= */
function trailStats(t){
  const st = trailStops(t); let km=0, mins=st.length*50; const legs=[];
  for(let i=1;i<st.length;i++){ const d=N.km(st[i-1],st[i]); km+=d; const walk = d<1.6, m = walk ? Math.round(d/4.8*60) : Math.round(d/25*60)+10; mins+=m; legs.push({d, m, walk}); }
  return {st, km, mins, legs};
}
const fmtDur = m => m<90 ? `${Math.round(m/5)*5} min` : `${(m/60).toFixed(1).replace('.0','')} hours`;
function trailCard(t){ const {st, mins} = trailStats(t); return `<a class="trail" href="#t-${t.id}"><div class="ph"><img src="img/${t.img}.webp" alt="" loading="lazy"></div><div class="in"><p class="kicker" style="margin:0">${esc(t.area)}</p><h3>${esc(t.title)}</h3><p class="muted small">${st.length} stops · about ${fmtDur(mins)} (estimate)</p><p class="muted">${esc(t.blurb)}</p></div></a>`; }
function trails(){
  const mine = S.saved.map(s=>S.bySlug[s]).filter(Boolean);
  return `${head('Nosh Trails', 'One city. A thousand bites.', 'Turn your next meal into a little adventure. Come hungry.')}
  <section class="wrap" style="padding-bottom:40px"><div class="frame" style="aspect-ratio:21/8;margin-bottom:40px"><img src="img/trails.webp" alt="A miniature city model with a dotted culinary walking route"></div>
  <div class="trail-cards">${N.TRAILS.map(trailCard).join('')}</div></section>
  <section class="band band-sage"><div class="wrap split"><div><p class="kicker">Make a day of it</p><h2 style="font-size:clamp(30px,4vw,46px)">Build your own trail.</h2><p class="lede" style="margin-top:12px">Save two or more spots and we’ll string them into a route — in the order you saved them.</p></div>
  <div>${mine.length>=2?`<div class="match-list" style="margin-bottom:14px">${mine.slice(0,5).map(r=>N.mrow(r)).join('')}</div><a class="btn btn-red" href="#t-mine">Open my trail</a>`:`<p class="muted" style="margin-bottom:14px">You’ve saved ${mine.length} spot${mine.length===1?'':'s'} so far.</p><a class="btn btn-ink" href="#explore">Find spots to save</a>`}</div></div></section>${footer()}`;
}
function trail(id){
  const t = id==='mine' ? {id:'mine', title:'My Nosh Trail', img:'trails', area:'Your saved spots', blurb:'Your saved restaurants, in the order you saved them.', stops:S.saved.slice(0,6), notes:[]} : trailById(id);
  if(!t) return `${head('Trails','That trail went cold.','<a href="#trails">See all trails</a>')}${footer()}`;
  const {st, km, mins, legs} = trailStats(t);
  if(st.length<2) return `${head('Nosh Trails', esc(t.title), 'Save at least two spots to build a trail.', '<p style="margin-top:18px"><a class="btn btn-red" href="#explore">Find spots</a></p>')}${footer()}`;
  const saved = S.savedTrails.includes(t.id);
  const dirs = 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(st[0].latitude+','+st[0].longitude)+'&destination='+encodeURIComponent(st.at(-1).latitude+','+st.at(-1).longitude)+(st.length>2?'&waypoints='+encodeURIComponent(st.slice(1,-1).map(r=>r.latitude+','+r.longitude).join('|')):'');
  return `<section class="wrap r-hero"><div><p class="kicker">Nosh Trail · ${esc(t.area)}</p><h1>${esc(t.title)}</h1><p class="lede" style="margin-bottom:18px">${esc(t.blurb)}</p>
    <div class="row" style="margin-bottom:18px"><span class="tag">${st.length} stops</span><span class="tag">≈ ${fmtDur(mins)} incl. eating (estimate)</span><span class="tag">${km.toFixed(1)} km between stops</span></div>
    <div class="row"><button class="btn btn-ink" type="button" id="t-city">Explore the route in Nosh City</button><a class="btn" href="${dirs}" target="_blank" rel="noopener">Directions</a><button class="btn" type="button" id="t-save" aria-pressed="${saved}">${saved?'Trail saved':'Save trail'}</button><button class="btn" type="button" id="t-share">Share trail</button></div></div>
    <div class="frame" style="padding:8px;background:#DDEEEC">${N.map2d(st,{route:st})}</div></section>
  <section class="wrap" style="padding-bottom:70px"><h2 style="font-size:34px;margin-bottom:20px">${pick(['Come hungry.','Every stop is a good decision.','Follow your appetite.','The scenic route tastes better.'])}</h2>
  <ol class="stops">${st.map((r,i)=>`<li><div class="card" style="flex-direction:row;align-items:stretch"><img src="${N.img(r)}" alt="" style="width:clamp(100px,22vw,180px);object-fit:cover"><div class="body"><h3><a href="#r-${esc(r.slug)}">${esc(r.name)}</a></h3>${t.notes[i]?`<p class="serif" style="font-style:italic">${esc(t.notes[i])}</p>`:''}<div class="meta">${esc(r.neighborhood)} · ${esc(r.cuisine_types.join(', '))}</div><div class="tags">${N.catTag(r)}${N.certTag(r)}${N.openTag(r)||'<span class="tag closed">Hours unavailable</span>'}</div></div></div></li>${legs[i]?`<div class="leg">${legs[i].walk?'Walk':'Drive or transit'} · ${legs[i].d<1?Math.round(legs[i].d*1000)+' m':legs[i].d.toFixed(1)+' km'} · ≈${legs[i].m} min (straight-line estimate)</div>`:''}`).join('')}</ol>
  <p class="small muted" style="margin-top:20px">Durations and distances are rough straight-line estimates. Check opening hours before you head out — and keep meat and dairy stops in an order that works for you.</p></section>${footer()}`;
}
function mountTrail(id){
  const t = id==='mine' ? {id:'mine', stops:S.saved.slice(0,6)} : trailById(id); if(!t || !$('#t-city')) return;
  $('#t-city').onclick = () => { S.pendingTrail = t.stops; S.cityF = {region:'', cat:'', open:false, saved:false, minMatch:0}; location.hash='city'; };
  $('#t-share').onclick = () => N.copy(N.shareUrl('t-'+t.id), 'Trail link copied. Good food is a journey.');
  $('#t-save').onclick = e => { const i=S.savedTrails.indexOf(t.id); i>=0?S.savedTrails.splice(i,1):S.savedTrails.unshift(t.id); N.persist(); const on=S.savedTrails.includes(t.id); e.target.textContent=on?'Trail saved':'Save trail'; e.target.setAttribute('aria-pressed',on); if(on) N.toast('One more bite won’t hurt.'); };
}

/* ======================= COLLECTION ======================= */
function collection(id){
  const c = N.COLLECTIONS.find(x=>x.id===id);
  if(!c) return `${head('Collections','Collection not found.','<a href="#explore">Explore instead</a>')}${footer()}`;
  const l = S.data.filter(c.t).sort((a,b)=>N.match(b)-N.match(a));
  return `<section class="wrap r-hero"><div><p class="kicker">Collection</p><h1>${esc(c.title)}</h1><p class="lede">${esc(c.blurb)}</p><p class="small muted" style="margin-top:12px">${l.length} spot${l.length===1?'':'s'}, sorted by your DNA match. Collections only include restaurants our data supports.</p></div><div class="frame" style="aspect-ratio:3/2"><img src="img/${c.img}.webp" alt=""></div></section>
  <section class="wrap" style="padding-bottom:70px">${l.length?`<div class="grid">${l.map(r=>N.card(r)).join('')}</div>`:`<div class="empty"><h3>Nothing cooking here just yet.</h3></div>`}
  <div class="pills" style="margin-top:40px">${N.COLLECTIONS.filter(x=>x.id!==id&&count(x.t)).map(x=>`<a class="pill" href="#c-${x.id}">${esc(x.title)}</a>`).join('')}</div></section>${footer()}`;
}

/* ======================= MY NOSH ======================= */
function myNosh(){
  const p = N.archetype(), saved = S.saved.map(s=>S.bySlug[s]).filter(Boolean), recent = S.recent.map(s=>S.bySlug[s]).filter(Boolean).slice(0,6), visited = S.visited.map(s=>S.bySlug[s]).filter(Boolean);
  const favHoods = Object.entries(saved.reduce((m,r)=>(m[r.neighborhood]=(m[r.neighborhood]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const recs = topMatches(4, r=>!S.saved.includes(r.slug));
  const notes = Object.entries(S.notes).filter(([s,v])=>v && S.bySlug[s]);
  return `${head('My Nosh', 'Your little black book of great food.', 'Good taste deserves to be remembered. Everything here is saved on this device — sign-in to sync across devices is coming.')}
  <section class="wrap" style="padding-bottom:70px;display:grid;gap:28px">
    <div class="persona">${personaInner(p)}</div>
    <div class="row"><a class="btn btn-green" href="#dna">Tune my Nosh DNA</a><a class="btn" href="#skyline">See my personal skyline</a>${S.saved.length>=2?'<a class="btn" href="#t-mine">My trail</a>':''}</div>
    <div><h2 style="font-size:34px;margin-bottom:16px">Places to go.</h2>${saved.length?`<div class="grid">${saved.map(r=>N.card(r)).join('')}</div>`:`<div class="empty"><h3>Your list is hungry.</h3><p class="muted" style="margin-bottom:16px">Tap the heart on any spot to save it for your next nosh.</p><a class="btn btn-red" href="#explore">Find something delicious</a></div>`}</div>
    ${S.savedTrails.length?`<div><h2 style="font-size:30px;margin-bottom:16px">Saved trails</h2><div class="trail-cards">${S.savedTrails.map(trailById).filter(Boolean).map(trailCard).join('')}</div></div>`:''}
    <div class="split" style="align-items:start">
      <div class="panel"><h2>Recently explored</h2>${recent.length?`<div class="match-list">${recent.map(r=>N.mrow(r)).join('')}</div>`:'<p class="muted">Nothing yet. Somewhere delicious is waiting.</p>'}</div>
      <div class="panel"><h2>Picked for you</h2><div class="match-list">${recs.map(r=>N.mrow(r)).join('')}</div></div>
    </div>
    <div class="split" style="align-items:start">
      <div class="panel"><h2>Bites to remember</h2>${visited.length?`<div class="match-list">${visited.map(r=>N.mrow(r)).join('')}</div>`:'<p class="muted">Mark spots as visited from their page.</p>'}${notes.length?`<h3 style="margin:18px 0 8px;font-size:20px">Your private notes</h3>${notes.map(([s,v])=>`<p class="small"><a href="#r-${esc(s)}"><b>${esc(S.bySlug[s].name)}</b></a> — ${esc(v)}</p>`).join('')}`:''}</div>
      <div class="panel"><h2>Favorite neighborhoods</h2>${favHoods.length?`<div class="chips-big">${favHoods.map(([h,c])=>`<a href="#explore" data-hood="${esc(h)}">${esc(h)} <small>${c} saved</small></a>`).join('')}</div>`:'<p class="muted">Save a few spots and your favorite corners of New York will show up here.</p>'}
        <p class="small muted" style="margin-top:16px">Your preferences stay private. We never infer anything about you beyond what you tell us about food.</p><button class="btn btn-sm" style="margin-top:10px" id="wipe">Clear my data on this device</button></div>
    </div>
  </section>${footer()}`;
}
function mountMyNosh(){ $('#wipe').onclick = () => { N.dialog(`<h2 id="dialog-title" style="font-size:28px;margin-bottom:10px">Clear everything?</h2><p class="muted" style="margin-bottom:16px">This removes your saved spots, trails, notes and Nosh DNA from this device.</p><button class="btn btn-red" id="wipe-yes">Yes, start fresh</button>`); $('#wipe-yes').onclick=()=>{ Object.assign(S,{saved:[],savedTrails:[],recent:[],visited:[],notes:{},dna:[50,50,50,50,50],dnaTouched:false}); N.persist(); N.updateSavedCount(); N.closeSheets(); render(); N.toast('Fresh start.'); }; }; }

/* ======================= SHABBAT ======================= */
const SH_LOC = [['Manhattan',40.7580,-73.9855],['Brooklyn',40.6500,-73.9500],['Kew Gardens Hills',40.7270,-73.8220],['Teaneck',40.8880,-74.0130],['Monsey',41.1110,-74.0680],['Five Towns',40.6280,-73.7180],['Great Neck',40.7890,-73.7270]];
S.shLoc = S.shLoc || 0;
function shabbat(){
  const [name, la, lo] = SH_LOC[S.shLoc], fri = N.nextFriday(), set = N.sunset(fri, la, lo), cl = new Date(set - 18*60000);
  const ready = S.data.filter(r=>r.shabbat_food_available || N.has(r,'takeout','catering','bakery','challah'));
  const bakes = S.data.filter(r=>N.has(r,'bakery','bagel','dessert'));
  return `<section class="hero" style="background:linear-gradient(180deg,#F6E3C2,#F8F1E3)"><div class="wrap split" style="padding:50px 0">
    <div><p class="kicker">Shabbat mode</p><h1 class="display" style="font-size:clamp(40px,6vw,76px)">Shabbat is coming. What’s cooking?</h1><p class="lede" style="margin:18px 0">Good food. Good company. Shabbat shalom.</p>
      <label class="small muted" for="sh-loc" style="display:block;margin-bottom:6px">Location</label><select class="select" id="sh-loc">${SH_LOC.map((l,i)=>`<option value="${i}" ${i==S.shLoc?'selected':''}>${l[0]}</option>`).join('')}</select>
      <div class="candle" style="margin-top:18px"><div><span class="small muted">Candle lighting · ${esc(name)}</span><b>${esc(N.fmtTime(cl))}</b><span class="small">${esc(N.fmtDate(fri))}</span></div><div><span class="small muted">Countdown</span><b id="sh-count">—</b><span class="small">New York time</span></div></div>
      <p class="small muted" style="margin-top:12px">Calculated on this device from astronomical sunset minus 18 minutes for the selected location (daylight saving handled by your browser’s time zone data). Jewish holidays aren’t included — confirm with your community’s calendar.</p>
      <button class="btn btn-red" type="button" id="sh-go" style="margin-top:16px">Get Shabbat ready</button></div>
    <div class="frame" style="aspect-ratio:4/3"><img src="img/shabbat.webp" alt="A miniature Brooklyn street in golden-hour light, with challah in a bakery window"></div>
  </div></section>
  <section class="wrap band" id="sh-list" style="padding-top:50px">
    <div class="sec-head"><div><p class="kicker">One less thing to worry about</p><h2>Your Shabbat table starts here.</h2><p class="lede">Takeout, catering and prepared-food counters. Friday hours vary — we don’t assume everyone closes at the same time, and we only show “open now” where hours are published.</p></div><button class="btn btn-ink" id="sh-city">See them in golden-hour Nosh City</button></div>
    <div class="grid">${ready.map(r=>N.card(r)).join('')}</div>
    <h3 style="font-size:30px;margin:46px 0 16px">Challah, check. Something sweet?</h3>
    <div class="grid">${bakes.map(r=>N.card(r)).join('')}</div>
    <p class="notice" style="margin-top:24px">“Likely” Shabbat food means a spot is listed as takeout or catering — not a confirmation that it offers Shabbat orders. Call ahead.</p>
  </section>${footer()}`;
}
let shTimer;
function mountShabbat(){
  $('#sh-go').onclick = () => $('#sh-list').scrollIntoView({behavior:N.reduced?'auto':'smooth'});
  $('#sh-loc').onchange = e => { S.shLoc = +e.target.value; render(); };
  $('#sh-city').onclick = () => { N.City.setTod('evening'); S.cityF={region:'',cat:'',open:false,saved:false,minMatch:0}; location.hash='city'; };
  const [, la, lo] = SH_LOC[S.shLoc]; const cl = new Date(N.sunset(N.nextFriday(), la, lo) - 18*60000);
  clearInterval(shTimer);
  const tick = () => { const el=$('#sh-count'); if(!el) return clearInterval(shTimer); const d = cl - Date.now(); if(d<0){ el.textContent='Shabbat shalom'; return; } const h=Math.floor(d/3.6e6), m=Math.floor(d%3.6e6/6e4); el.textContent = h>=24 ? `${Math.floor(h/24)}d ${h%24}h` : `${h}h ${m}m`; };
  tick(); shTimer = setInterval(tick, 30000);
}

/* ======================= STATIC PAGES ======================= */
function about(){
  return `${head('About', 'Life’s too short for bad nosh.', 'Noshscore is a kosher restaurant discovery platform for New York City and the places New Yorkers schlep to for dinner: New Jersey, Long Island, Rockland and Westchester.')}
  <section class="wrap prose" style="padding-bottom:70px">
    <p>We built Noshscore because finding a great kosher meal shouldn’t feel like homework. Some nights you want a pastrami sandwich the size of your head. Some nights you want white tablecloths. Most nights you just want something that gets you.</p>
    <h2>Five ways in</h2><p><a href="#city">Nosh City</a> turns the region into a miniature model you can explore. <a href="#dna">Nosh DNA</a> discovers your culinary personality. <a href="#skyline">Nosh Skyline</a> shows how restaurants stack up. <a href="#roulette">Nosh Roulette</a> settles the “where should we eat” debate. <a href="#trails">Nosh Trails</a> turns a meal into an adventure.</p>
    <h2>What this build is</h2><p>This is an example build. The restaurant list comes from public web guides and listings, summarized in <a href="#data-sources">Data sources</a>. Nothing here has been checked with certifying agencies yet, and no official Noshscore ratings have been published in it.</p>
    <h2 id="privacy">Privacy</h2><p>Your Nosh DNA, saved spots, trails and notes live in your browser on this device. We ask for location only when you tap “Near me”, and you can always pick a neighborhood instead. Nosh DNA is a fun preference-matching tool, not a psychological assessment, and we never infer religious practice or any other sensitive attribute from what you like to eat.</p>
    <h2>Terms, in short</h2><p>Restaurant details can change. Kosher status especially can change — always confirm with the restaurant or certifying agency. External ratings belong to their providers.</p>
    <h2>Contact</h2><p>Have a correction, a new spot or a kashrut update? We’d love to hear it. A contact form is coming with accounts.</p>
  </section>${footer()}`;
}
function methodology(){
  return `${head('Methodology', 'Rated by us. Matched to you.', 'How the numbers on Noshscore work — and what they don’t claim.')}
  <section class="wrap prose" style="padding-bottom:70px">
    <h2>Four different things, never mixed</h2>
    <p><span class="score score-ns"><b>8.4</b>/ 10 NoshScore</span> <b>Official NoshScore.</b> A quality rating published by Noshscore reviewers. Shown only when it exists. No official scores are published in this example dataset, so every spot shows “Not yet rated by Noshscore”.</p>
    <p><b>Community rating.</b> Reviews from signed-in users after moderation. Not active in this build; we will never seed fake reviews.</p>
    <p><span class="score score-ext"><b>4.6</b>/ 5 on Uber Eats</span> <b>External rating.</b> A rating published by another platform, always labeled with its provider and scale, and never converted into a NoshScore.</p>
    <p><span class="score score-dna"><b>≈97%</b> Your DNA Match</span> <b>Your DNA Match.</b> How well a restaurant fits the five dials you set. It’s about fit, not quality: a lower-rated spot can be a better match for you.</p>
    <h2>Official rating methodology</h2><p class="notice">Proposed — requires approval. If Noshscore has an existing reviewer methodology, it replaces this section.</p>
    <p>Proposed criteria: food quality (40%), consistency across visits (20%), service (15%), atmosphere (10%), value (15%). Scores from 0–10, one decimal, from at least two anonymous, paid visits.</p>
    <h2>How matching works</h2>
    <p>You and every restaurant have five values from 0 to 100: Dress Code, Adventure, Budget, Atmosphere and Tradition. We compute a weighted Euclidean distance, then turn it into a match:</p>
    <p><code>distance = √( Σ wᵢ · (youᵢ − restaurantᵢ)² / Σ wᵢ )</code><br><code>match = clamp(100 − distance, 0, 100)</code></p>
    <p>Weights are equal. The calculation runs on your device, instantly, every time you move a dial — no AI call, no server round trip. Your personality archetype is simply the nearest of twelve archetype profiles.</p>
    <h2>Where restaurant profiles come from</h2>
    <p>In this build, profiles are <b>estimated</b> from each restaurant’s type (steakhouse, deli, pizza…) and an estimated price level, with a small deterministic variation. They are marked “low confidence”, and matches are shown with “≈”. The data model stores the evidence and confidence for every value so reviewers can correct them.</p>
    <h2>Hard filters come first</h2><p>Kosher category, certification, budget, region and “open now” are applied before any ranking. A high match can never override an explicit kosher requirement. If nothing passes, we tell you — we don’t quietly loosen your rules.</p>
    <h2>Kosher category</h2><p>Meat, dairy or pareve is inferred from cuisine type where the listing makes it clear (a steakhouse is meat, a pizza counter is dairy). Where it isn’t clear, we say “Category unconfirmed”.</p>
  </section>${footer()}`;
}
function dataSources(){
  const d = S.data, pct = fn => Math.round(d.filter(fn).length/d.length*100);
  const srcCount = {}; d.forEach(r=>r.data_sources.forEach(s=>srcCount[s.url]=(srcCount[s.url]||0)+1));
  const byRegion = N.REGIONS.map(r=>[r, d.filter(x=>x.region===r).length]);
  return `${head('Data sources', 'Where it all comes from.', 'Every restaurant on Noshscore links back to where we found it. Here’s the full picture, including what’s missing.')}
  <section class="wrap prose" style="padding-bottom:30px;max-width:none">
    <p class="notice">${esc(S.meta.notice)} Generated ${esc(S.meta.generated)}.</p>
    <h2>Coverage in this dataset</h2>
    <div class="facts" style="margin:16px 0 8px">
      <div class="fact"><dt>Restaurants</dt><dd class="serif" style="font-size:30px">${d.length}</dd></div>
      <div class="fact"><dt>With a street address</dt><dd class="serif" style="font-size:30px">${pct(r=>r.address_precision==='street')}%</dd></div>
      <div class="fact"><dt>With certification reported</dt><dd class="serif" style="font-size:30px">${pct(r=>r.kosher_certification)}%</dd></div>
      <div class="fact"><dt>With opening hours</dt><dd class="serif" style="font-size:30px">${pct(r=>r.opening_hours)}%</dd></div>
      <div class="fact"><dt>With external rating</dt><dd class="serif" style="font-size:30px">${pct(r=>r.external_rating!=null)}%</dd></div>
      <div class="fact"><dt>Official NoshScores</dt><dd class="serif" style="font-size:30px">${d.filter(r=>r.official_noshscore!=null).length}</dd></div>
    </div>
    <div class="bars" style="max-width:560px;margin:24px 0">${byRegion.map(([r,c])=>`<div class="bar-row"><span>${r}</span><span class="bar"><i style="width:${c/Math.max(...byRegion.map(x=>x[1]))*100}%"></i></span><span class="small">${c}</span></div>`).join('')}</div>
    <p class="small muted">The Bronx, Staten Island and Westchester have no listings in this sample yet — not because there are none, but because we haven’t collected them.</p>
    <h2>Sources used</h2>
    <div class="scroll"><table class="t"><thead><tr><th>Source</th><th>Restaurants</th></tr></thead><tbody>${S.meta.sources.filter(s=>srcCount[s.url]).map(s=>`<tr><td><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></td><td>${srcCount[s.url]}</td></tr>`).join('')}</tbody></table></div>
    <h2>Known limitations</h2>
    <ul><li>Listings come from editorial guides, delivery apps and directories found on the public web. Some may be closed, moved or out of date.</li>
    <li>Coordinates are approximate and were placed manually from listed addresses or neighborhoods.</li>
    <li>Certification is shown only where a listing named an agency, and is labeled “reported”, not “verified”.</li>
    <li>Price level, kosher category (where inferred) and Nosh DNA profiles are estimates.</li>
    <li>Photos are illustrative, generated for this build — not photos of the listed restaurants.</li>
    <li>Candle-lighting times are calculated locally (sunset − 18 min); holidays are not included.</li></ul>
    <h2>The ingestion pipeline</h2>
    <p>The repository includes a reproducible pipeline: <code>pipeline/seed_listings.json</code> (sources + raw listings) → <code>pipeline/build_dataset.py</code> (normalize, slug, dedupe, estimate DNA with confidence, attach sources) → <code>site/data/restaurants.json</code>. An OpenStreetMap importer (<code>pipeline/osm_ingest.py</code>, ODbL-licensed data via the Overpass API) is ready to run once network access to the API is allowed. A full relational schema with reviews, certification records, ingestion logs and verification tables is in <code>pipeline/schema.sql</code>.</p>
    <h2>Next sources to connect</h2><p>Official certification directories (OU, OK, STAR-K, Kof-K, local Vaads) — only through official exports or written permission; Google Places API (needs a key and must respect its display and retention terms); and the existing noshscore.com database, if available, as the primary source.</p>
  </section>${footer()}`;
}

/* ======================= ROUTER ======================= */
const ROUTES = {
  home:[home, mountHome, 'noshscore. — New York is your menu'], city:[city, mountCity, 'Nosh City — noshscore.'], skyline:[skyline, mountSkyline, 'Nosh Skyline — noshscore.'],
  dna:[dna, mountDna, 'Nosh DNA — noshscore.'], explore:[explore, mountExplore, 'Explore — noshscore.'], roulette:[roulette, mountRoulette, 'Nosh Roulette — noshscore.'],
  trails:[trails, ()=>{}, 'Nosh Trails — noshscore.'], 'my-nosh':[myNosh, mountMyNosh, 'My Nosh — noshscore.'], shabbat:[shabbat, mountShabbat, 'Shabbat — noshscore.'],
  about:[about, ()=>{}, 'About — noshscore.'], methodology:[methodology, ()=>{}, 'Methodology — noshscore.'], 'data-sources':[dataSources, ()=>{}, 'Data sources — noshscore.'],
};
let lastRoute = null;
function render(){
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let view, mount, title, param, navKey = h;
  if(ROUTES[h]) [view, mount, title] = ROUTES[h];
  else if(h.startsWith('r-')){ param=h.slice(2); view=()=>restaurant(param); mount=()=>mountRestaurant(param); navKey='explore'; }
  else if(h.startsWith('t-')){ param=h.slice(2); view=()=>trail(param); mount=()=>mountTrail(param); title='Nosh Trail — noshscore.'; navKey='trails'; }
  else if(h.startsWith('c-')){ param=h.slice(2); view=()=>collection(param); mount=()=>{}; title='Collection — noshscore.'; navKey='explore'; }
  else if(h.startsWith('dna-')){ param=h.slice(4); view=()=>dna(param); mount=mountDna; title='Nosh DNA — noshscore.'; navKey='dna'; }
  else { [view, mount, title] = ROUTES.home; navKey='home'; }
  app.innerHTML = view(param);
  if(title) document.title = title;
  $$('[data-nav]').forEach(a => a.dataset.nav===navKey ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  if(lastRoute !== h) window.scrollTo(0,0);
  lastRoute = h;
  N.closeSheets(); $('#tip').hidden = true;
  try { mount(param); } catch(e){ console.error(e); }
}
N.render = render;

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const sk = t.closest('[data-sky]'); if(sk && N.skyApply && $('#sky-stage')){ S.skyMode = sk.dataset.sky; N.skyApply(); return; }
  const sv = t.closest('[data-save]'); if(sv){ e.preventDefault(); e.stopPropagation(); N.toggleSave(sv.dataset.save); return; }
  if(t.closest('[data-close]') || t.classList.contains('sheet')){ N.closeSheets(); return; }
  const cr = t.closest('[data-craving]'); if(cr){ goExplore({cuisine:cr.dataset.craving}); return; }
  const hd = t.closest('[data-hood]'); if(hd){ e.preventDefault(); goExplore({q:hd.dataset.hood}); return; }
  const oc = t.closest('[data-occasion]'); if(oc){ const o=OCCASIONS.find(x=>x.id===oc.dataset.occasion); if(o.go){ location.hash=o.go; return; } if(o.dna){ S.dna=o.dna.slice(); S.dnaTouched=true; } goExplore(Object.assign({sort:'match'}, o.f)); N.toast(o.dna?'Matched to the occasion. Tweak your dials anytime.':'Good taste is personal.'); return; }
  const q = t.closest('[data-quick]'); if(q){ const k=q.dataset.quick;
    if(k==='near') return nearMe(p => { S.filters = Object.assign({}, DEF_F, {sort:'near', here:p}); N.persist(); location.hash='explore'; });
    if(k==='open') return goExplore({open:true});
    if(k==='rated') return goExplore({sort:'rating'});
    return goExplore({cat:k}); }
  if(t.closest('[data-taxi-best]')){ S.pendingTaxi = topMatches(1)[0].slug; S.cityF={region:'',cat:'',open:false,saved:false,minMatch:0}; location.hash='city'; return; }
  if(t.closest('#menu-btn')){ $('#menu-btn').setAttribute('aria-expanded','true'); N.openSheet('menu-sheet'); return; }
  if(t.closest('#signin-btn')){ N.dialog(`<h2 id="dialog-title" style="font-size:30px;margin-bottom:10px">Accounts are on the way.</h2><p class="muted" style="margin-bottom:12px">You don’t need one to discover restaurants. Everything you save, your Nosh DNA and your notes are kept on this device for now.</p><p class="muted">Accounts will let you sync devices, publish reviews and share personal collections.</p>`); return; }
  if(t.closest('#menu-sheet a')) N.closeSheets();
});
document.addEventListener('keydown', e => { if(e.key==='Escape') N.closeSheets(); });
addEventListener('hashchange', render);

/* ---------- boot ---------- */
N.load().then(() => { N.updateSavedCount(); render(); })
  .catch(() => { app.innerHTML = `<div class="loading"><p>We couldn’t load the restaurant information.</p><p style="margin-top:16px"><button class="btn btn-red" onclick="location.reload()">Try again</button></p></div>`; });
})();
