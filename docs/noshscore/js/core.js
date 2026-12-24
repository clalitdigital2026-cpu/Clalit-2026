/* noshscore. core — state, data service, matching, geography, components */
(function(){
const N = window.N = {};
const $ = N.$ = (s, r=document) => r.querySelector(s);
const $$ = N.$$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = N.esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = N.clamp = (v,a,b) => Math.max(a, Math.min(b, v));
N.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- persistence (guest, this device only) ---------- */
const store = {
  get(k, d){ try { const v = localStorage.getItem('nosh.'+k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem('nosh.'+k, JSON.stringify(v)); } catch(e){} }
};
N.store = store;
const S = N.S = {
  data: [], meta: null, bySlug: {},
  dna: store.get('dna', [50,50,50,50,50]),
  dnaTouched: store.get('dnaTouched', false),
  saved: store.get('saved', []),
  savedTrails: store.get('savedTrails', []),
  recent: store.get('recent', []),
  visited: store.get('visited', []),
  notes: store.get('notes', {}),
  filters: Object.assign({q:'', region:'', cat:'', price:0, open:false, cert:false, cuisine:'', sort:'match', view:'list'}, store.get('filters', {})),
  tod: 'auto',
};
N.persist = () => { store.set('dna', S.dna); store.set('dnaTouched', S.dnaTouched); store.set('saved', S.saved); store.set('savedTrails', S.savedTrails); store.set('recent', S.recent); store.set('visited', S.visited); store.set('filters', S.filters); store.set('notes', S.notes); };

/* ---------- Nosh DNA ---------- */
N.DIMS = [
  {key:'fancy', name:'Dress Code', lo:'Street Food', hi:'Fine Dining', q:'Paper napkins or white tablecloths?', loW:'casual dining', hiW:'a dressed-up room'},
  {key:'adventure', name:'Adventure', lo:'Comfort Food', hi:'Surprise Me', q:'Your usual order or something you’ve never tried?', loW:'comfort classics', hiW:'adventurous menus'},
  {key:'budget', name:'Budget', lo:'Cheap Eats', hi:'Big Spender', q:'Save the cash or make it an occasion?', loW:'friendly prices', hiW:'a splurge-worthy night'},
  {key:'energy', name:'Atmosphere', lo:'Quiet & Cozy', hi:'Loud & Buzzing', q:'A little corner table or the middle of the action?', loW:'a quiet, cozy vibe', hiW:'a lively buzz'},
  {key:'fusion', name:'Tradition', lo:'Old School', hi:'Modern Fusion', q:'Bubbe’s favorites or something completely unexpected?', loW:'traditional flavors', hiW:'contemporary cooking'},
];
N.ARCH = [
  {id:'street-legend', name:'The Street Legend', p:[10,45,15,80,40], quote:'No white tablecloths. No nonsense. Just ridiculously good food.', likes:['Counter seats','Burgers & BBQ','Late-night bites']},
  {id:'kosher-royalty', name:'The Kosher Royalty', p:[95,60,95,40,65], quote:'You don’t just go out for dinner. You make an entrance.', likes:['Tasting menus','Steakhouses','Wine lists']},
  {id:'bubbe-approved', name:'The Bubbe Approved', p:[25,10,35,25,5], quote:'If it tastes like home, you’re already halfway there.', likes:['Delis','Challah','Soup that heals']},
  {id:'flavor-rebel', name:'The Flavor Rebel', p:[45,100,55,80,95], quote:'You came for something you’ve never tasted before.', likes:['Gastropubs','Smoke & spice','Chef’s specials']},
  {id:'downtown-foodie', name:'The Downtown Foodie', p:[50,50,50,50,50], quote:'Good vibes, great plates and a little bit of everything.', likes:['Pizza','Cafes','A bit of everything']},
  {id:'secret-spot-hunter', name:'The Secret Spot Hunter', p:[15,95,20,25,65], quote:'The best meals are usually hiding somewhere unexpected.', likes:['Hole-in-the-wall','Neighborhood gems','Off the main drag']},
  {id:'date-night', name:'The Date Night Specialist', p:[85,40,75,5,55], quote:'Ambience matters almost as much as what’s on the plate.', likes:['Candlelight','Quiet rooms','Dessert for two']},
  {id:'bagel-boss', name:'The Bagel Boss', p:[20,20,20,45,15], quote:'Some people start their day with coffee. You start with a masterpiece.', likes:['Bagels','Coffee','Appetizing']},
  {id:'steakholder', name:'The Steakholder', p:[85,25,90,55,20], quote:'You take your steaks and your dinner plans very seriously.', likes:['Dry-aged cuts','Steakhouses','Big reservations']},
  {id:'budget-mensch', name:'The Budget Mensch', p:[15,35,5,40,35], quote:'Great taste doesn’t need a great big bill.', likes:['Falafel','Pizza slices','Smart lunch deals']},
  {id:'fusion-fanatic', name:'The Fusion Fanatic', p:[65,95,70,65,100], quote:'Why choose one cuisine when you can mix three?', likes:['Sushi','Asian fusion','Inventive plates']},
  {id:'social-nosh', name:'The Social Nosh', p:[45,60,55,100,50], quote:'Good food is even better with a full table of friends.', likes:['Shared plates','Lively rooms','Big tables']},
];
N.rDna = r => [r.dna_fancy, r.dna_adventure, r.dna_budget, r.dna_energy, r.dna_fusion];
N.dist = (a, b, w=[1,1,1,1,1]) => { let s=0, ws=0; for(let i=0;i<5;i++){ s += w[i]*(a[i]-b[i])**2; ws += w[i]; } return Math.sqrt(s/ws); };
N.match = (r, u=S.dna) => { if(r.dna_fancy == null) return null; return Math.round(clamp(100 - N.dist(u, N.rDna(r)), 0, 100)); };
N.archetype = (u=S.dna) => { let best=null, bd=1e9; for(const a of N.ARCH){ const d=N.dist(u,a.p); if(d<bd){bd=d;best=a;} } return best; };
N.explain = (r, u=S.dna) => {
  const v = N.rDna(r); if(v[0]==null) return 'We don’t have enough information to explain this match yet.';
  const close = N.DIMS.map((d,i)=>({d, i, gap:Math.abs(u[i]-v[i]), hi:v[i]>=50})).sort((a,b)=>a.gap-b.gap).slice(0,3);
  const words = close.map(c => c.hi ? c.d.hiW : c.d.loW);
  const m = N.match(r,u);
  const lead = m>=85 ? 'Right up your alley:' : m>=70 ? 'Your kind of place:' : m>=55 ? 'Worth a closer look:' : 'A bit outside your usual:';
  return `${lead} ${words[0]}, ${words[1]} and ${words[2]}.`;
};

/* ---------- open now (New York time) ---------- */
const DAYS = ['sun','mon','tue','wed','thu','fri','sat'];
N.nyNow = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  return { day: p.weekday.toLowerCase().slice(0,3), mins: (+p.hour)*60 + (+p.minute), hour:+p.hour };
};
const toM = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
N.openState = r => {
  if(!r.opening_hours) return null;
  const {day, mins} = N.nyNow();
  for(const [a,b] of (r.opening_hours[day]||[])) if(mins>=toM(a) && mins<toM(b)) return {open:true, until:b};
  return {open:false};
};
N.hoursText = r => {
  if(!r.opening_hours) return null;
  const f = t => { let [h,m]=t.split(':').map(Number); if(h===24) return 'midnight'; const ap=h>=12?'pm':'am'; h=h%12||12; return h+(m?':'+String(m).padStart(2,'0'):'')+ap; };
  return ['mon','tue','wed','thu','fri','sat','sun'].map(d => { const s=r.opening_hours[d]||[]; return [d[0].toUpperCase()+d.slice(1), s.length ? s.map(([a,b])=>f(a)+'–'+f(b)).join(', ') : 'Closed']; });
};

/* ---------- categories / images ---------- */
const TYPE_IMG = {steakhouse:'steak','fine-italian':'italian',deli:'deli',bbq:'steak',burgers:'burger',pizza:'pizza','pizza-bar':'pizza',bagels:'bagel',bakery:'bakery',israeli:'israeli','middle-eastern':'israeli',falafel:'falafel',sushi:'sushi',chinese:'fusion',gastropub:'fusion',persian:'israeli','italian-dairy':'italian',fish:'sushi',juice:'brunch','fast-casual':'pastrami',takeout:'deli',cafe:'coffee',sandwich:'pastrami',general:'brunch'};
N.img = r => 'img/' + (TYPE_IMG[r.restaurant_type] || 'brunch') + '.webp';
N.has = (r, ...words) => { const hay = (r.cuisine_types.join(' ')+' '+r.restaurant_type).toLowerCase(); return words.some(w => hay.includes(w)); };
N.CRAVINGS = [
  {id:'burgers', label:'Burgers', quip:'Burger me up', img:'burger', t:r=>N.has(r,'burger')},
  {id:'pizza', label:'Pizza', quip:'A slice of heaven', img:'pizza', t:r=>N.has(r,'pizza')},
  {id:'steak', label:'Steak', quip:'Meat your match', img:'steak', t:r=>N.has(r,'steak')},
  {id:'sushi', label:'Sushi', quip:'Let’s roll', img:'sushi', t:r=>N.has(r,'sushi','japanese')},
  {id:'bagels', label:'Bagels', quip:'Hole lotta love', img:'bagel', t:r=>N.has(r,'bagel')},
  {id:'delis', label:'Delis', quip:'A little taste of home', img:'pastrami', t:r=>N.has(r,'deli')},
  {id:'falafel', label:'Falafel', quip:'Pita perfect', img:'falafel', t:r=>N.has(r,'falafel')},
  {id:'israeli', label:'Israeli', quip:'A taste of Tel Aviv', img:'israeli', t:r=>N.has(r,'israeli','middle eastern','mediterranean')},
  {id:'italian', label:'Italian', quip:'Pasta la vista', img:'italian', t:r=>N.has(r,'italian','roman')},
  {id:'asian', label:'Asian Fusion', quip:'East meets feast', img:'fusion', t:r=>N.has(r,'chinese','asian','japanese')},
  {id:'bbq', label:'Barbecue', quip:'Low, slow, wow', img:'steak', t:r=>N.has(r,'barbecue','bbq')},
  {id:'bakeries', label:'Bakeries', quip:'Something sweet?', img:'bakery', t:r=>N.has(r,'bakery')},
  {id:'desserts', label:'Desserts', quip:'Save room', img:'dessert', t:r=>N.has(r,'dessert')},
  {id:'coffee', label:'Coffee & Cafes', quip:'Good mornings start here', img:'coffee', t:r=>N.has(r,'cafe','coffee')},
  {id:'breakfast', label:'Breakfast', quip:'Rise and nosh', img:'breakfast', t:r=>N.has(r,'breakfast','bagel')},
  {id:'brunch', label:'Brunch', quip:'Comfort food looks good on you', img:'brunch', t:r=>N.has(r,'brunch')},
];
N.REGIONS = ['Manhattan','Brooklyn','Queens','Bronx','Staten Island','New Jersey','Long Island','Rockland','Westchester'];
N.CAT_LABEL = {meat:'Meat', dairy:'Dairy', pareve:'Pareve', unknown:'Category unconfirmed'};

/* ---------- collections & trails (populated only by matching data) ---------- */
N.COLLECTIONS = [
  {id:'the-manhattan-hot-list', title:'The Manhattan Hot List', blurb:'Midtown classics to downtown burgers.', img:'pastrami', t:r=>r.region==='Manhattan'},
  {id:'brooklyns-best-bites', title:'Brooklyn’s Best Bites', blurb:'From Kingston Avenue smoke to Midwood steak.', img:'steak', t:r=>r.region==='Brooklyn'},
  {id:'steak-your-claim', title:'Steak Your Claim', blurb:'For when dinner plans are serious business.', img:'steak', t:r=>N.has(r,'steak')},
  {id:'a-slice-of-nyc', title:'A Slice of NYC', blurb:'Kosher pizza, fold included.', img:'pizza', t:r=>N.has(r,'pizza')},
  {id:'big-flavor-small-bill', title:'Big Flavor, Small Bill', blurb:'Spots our estimate puts at the friendliest price level.', img:'falafel', t:r=>r.price_level===1},
  {id:'date-night-done-right', title:'Date Night Done Right', blurb:'Dressier rooms, by estimated profile.', img:'italian', t:r=>r.dna_fancy>=70},
  {id:'bubbe-would-approve', title:'Bubbe Would Approve', blurb:'Delis, bagels, bakeries and takeout that taste like home.', img:'deli', t:r=>N.has(r,'deli','bagel','bakery','takeout')},
  {id:'the-bagel-edit', title:'The Bagel Edit', blurb:'Hole lotta love.', img:'bagel', t:r=>N.has(r,'bagel')},
  {id:'a-taste-of-israel', title:'A Taste of Israel', blurb:'Grills, pitas and salads with Tel Aviv energy.', img:'israeli', t:r=>N.has(r,'israeli','falafel','middle eastern')},
  {id:'worth-crossing-the-bridge', title:'Worth Crossing the Bridge', blurb:'New Jersey, Long Island and Rockland are calling.', img:'brunch', t:r=>['New Jersey','Long Island','Rockland','Westchester'].includes(r.region)},
];
N.TRAILS = [
  {id:'the-ultimate-manhattan-nosh', title:'The Ultimate Manhattan Nosh', img:'pastrami', area:'Midtown, Manhattan', blurb:'An early deli breakfast, a classic pastrami lunch and a steakhouse dinner — all within a few avenues.', stops:['kosher-deluxe','ben-s-kosher-delicatessen','la-brochette'], notes:['Opens early on weekdays (per listed hours)','The pastrami pilgrimage','Dress up a little']},
  {id:'kingston-avenue-afternoon', title:'Kingston Avenue Afternoon', img:'bagel', area:'Crown Heights, Brooklyn', blurb:'Bagels, a bakery stop, a pizza-and-wine break and Brooklyn smoke to finish. Note: dairy and meat stops — plan your order accordingly.', stops:['bunch-o-bagels','kingston-bake-shop','basil-pizza-wine-bar','izzy-s-brooklyn-smokehouse'], notes:['Hole lotta love','Grab something sweet for later','Dairy stop','Meat stop — the grand finale']},
  {id:'main-street-pizza-crawl', title:'The Main Street Pizza Crawl', img:'pizza', area:'Kew Gardens Hills, Queens', blurb:'Three kosher pizza counters on one Queens street. Fold, compare, repeat.', stops:['naomi-s-kosher-pizza','the-upper-crust','shimon-s-pizza'], notes:['Start classic','The cafe slice','Crown your favorite']},
  {id:'a-taste-of-israel-in-nyc', title:'A Taste of Israel in NYC', img:'israeli', area:'Manhattan → Brooklyn → Queens', blurb:'Israeli grills and pita across three boroughs. Best done over a weekend, not an afternoon.', stops:['mr-broadway','wall-street-grill','grill-point','queens-pita'], notes:['Midtown institution','Israeli grilled meats in Midwood','Mediterranean grill','End with a pita']},
  {id:'friday-before-shabbat', title:'Friday Before Shabbat', img:'bakery', area:'Monsey, Rockland', blurb:'Prepared food and takeout counters on Route 59. Call ahead about Shabbat orders and Friday closing times.', stops:['mechels-takeout','nussy-s-cuisine-deli-takeout'], notes:['Deli & takeout','Takeout & prepared dishes']},
  {id:'the-bagel-run', title:'The Bagel Run', img:'bagel', area:'Queens → Brooklyn', blurb:'Two boroughs, two bagel counters, one very good morning.', stops:['main-street-bagels-and-appetizing','bunch-o-bagels'], notes:['Appetizing included','Kingston Avenue classic']},
  {id:'cedar-lane-stroll', title:'The Cedar Lane Stroll', img:'falafel', area:'Teaneck, New Jersey', blurb:'Teaneck’s Cedar Lane strip: sushi, Israeli grills and a steakhouse finale.', stops:['chopstix','meshugana-grill','middle-feast','etc-steakhouse'], notes:['Start light','Hearty Israeli-American','Middle Eastern feast','Steak to finish']},
  {id:'five-towns-weekend', title:'A Five Towns Weekend', img:'brunch', area:'Cedarhurst & Woodmere, Long Island', blurb:'A brunch, a smokehouse lunch and a Newsday-listed dinner.', stops:['capri','graze-smokehouse','doma-land-sea'], notes:['Brunch, as reviewed','Smoke break','Dinner, dressed up']},
];

/* ---------- geography (approximate shorelines for the stylized model) ---------- */
const LAT0 = 40.80, LON0 = -73.93, KX = Math.cos(LAT0*Math.PI/180)*111.32*10, KZ = 110.57*10; // 1 unit = 100 m
N.proj = (lat, lon) => ({ x: (lon-LON0)*KX, z: -(lat-LAT0)*KZ });
N.unproj = (x, z) => ({ lat: LAT0 - z/KZ, lon: LON0 + x/KX });
N.GEO = {
  manhattan:[[40.701,-74.016],[40.709,-74.019],[40.73,-74.012],[40.755,-74.008],[40.77,-73.995],[40.80,-73.972],[40.83,-73.951],[40.86,-73.936],[40.878,-73.925],[40.873,-73.911],[40.835,-73.934],[40.805,-73.931],[40.795,-73.929],[40.78,-73.942],[40.758,-73.959],[40.742,-73.972],[40.727,-73.971],[40.712,-73.977],[40.709,-73.999]],
  west:[[40.45,-74.4],[40.50,-74.26],[40.56,-74.22],[40.64,-74.19],[40.65,-74.085],[40.67,-74.05],[40.70,-74.04],[40.73,-74.03],[40.76,-74.02],[40.80,-73.99],[40.83,-73.97],[40.87,-73.945],[40.92,-73.915],[41.00,-73.905],[41.05,-73.92],[41.08,-73.93],[41.25,-73.95],[41.25,-74.4]],
  east:[[41.25,-73.885],[41.10,-73.875],[41.00,-73.885],[40.93,-73.902],[40.88,-73.918],[40.872,-73.905],[40.84,-73.926],[40.81,-73.924],[40.80,-73.912],[40.805,-73.88],[40.81,-73.84],[40.82,-73.80],[40.85,-73.79],[40.87,-73.78],[40.905,-73.765],[40.94,-73.72],[40.98,-73.66],[41.0,-73.55],[41.25,-73.55]],
  longisland:[[40.703,-73.996],[40.71,-73.97],[40.73,-73.962],[40.75,-73.953],[40.77,-73.936],[40.78,-73.925],[40.79,-73.913],[40.78,-73.89],[40.775,-73.86],[40.79,-73.84],[40.795,-73.80],[40.80,-73.78],[40.81,-73.745],[40.835,-73.735],[40.82,-73.70],[40.86,-73.65],[40.90,-73.55],[40.55,-73.55],[40.585,-73.65],[40.59,-73.74],[40.58,-73.80],[40.565,-73.88],[40.55,-73.94],[40.575,-73.965],[40.573,-74.0],[40.58,-74.015],[40.61,-74.04],[40.64,-74.03],[40.66,-74.02],[40.68,-74.012],[40.69,-74.002]],
  staten:[[40.645,-74.075],[40.64,-74.11],[40.635,-74.19],[40.56,-74.215],[40.50,-74.255],[40.495,-74.235],[40.54,-74.12],[40.58,-74.065],[40.61,-74.055]],
  jamaicaBay:{c:[40.615,-73.835], rx:0.055, ry:0.022},
  parks:[
    {name:'Central Park', poly:[[40.7644,-73.9730],[40.7681,-73.9818],[40.8006,-73.9582],[40.7969,-73.9493]]},
    {name:'Prospect Park', circle:[40.6602,-73.9690,0.0075]},
    {name:'Flushing Meadows', circle:[40.7400,-73.8407,0.010]},
    {name:'Van Cortlandt Park', circle:[40.8970,-73.8860,0.010]},
    {name:'Pelham Bay Park', circle:[40.8650,-73.8100,0.010]},
    {name:'Forest Park', circle:[40.7030,-73.8530,0.008]},
  ],
  bridges:[
    {name:'Brooklyn Bridge', a:[40.7083,-74.0005], b:[40.7020,-73.9905]},
    {name:'Manhattan Bridge', a:[40.7140,-73.9935], b:[40.7020,-73.9870]},
    {name:'Williamsburg Bridge', a:[40.7160,-73.9800], b:[40.7110,-73.9620]},
    {name:'Queensboro Bridge', a:[40.7600,-73.9620], b:[40.7550,-73.9420]},
    {name:'George Washington Bridge', a:[40.8517,-73.9440], b:[40.8530,-73.9620]},
    {name:'Verrazzano-Narrows Bridge', a:[40.6000,-74.0600], b:[40.6110,-74.0310]},
    {name:'Tappan Zee crossing', a:[41.0720,-73.9330], b:[41.0680,-73.8780]},
    {name:'Throgs Neck Bridge', a:[40.8180,-73.7980], b:[40.7960,-73.7930]},
  ],
  regions:[
    {name:'Manhattan', lat:40.775, lon:-73.968, zoom:5.2},
    {name:'Brooklyn', lat:40.645, lon:-73.950, zoom:4.2},
    {name:'Queens', lat:40.728, lon:-73.822, zoom:6},
    {name:'Bronx', lat:40.845, lon:-73.875, zoom:4},
    {name:'Staten Island', lat:40.58, lon:-74.15, zoom:4},
    {name:'New Jersey', lat:40.889, lon:-74.000, zoom:5.5},
    {name:'Long Island', lat:40.70, lon:-73.715, zoom:3.4},
    {name:'Rockland', lat:41.11, lon:-74.06, zoom:6},
    {name:'Westchester', lat:40.99, lon:-73.80, zoom:3.5},
  ],
  hoods:[
    ['Upper West Side',40.787,-73.976],['Upper East Side',40.773,-73.956],['Midtown',40.756,-73.983],['Murray Hill',40.748,-73.977],['Greenwich Village',40.731,-73.999],['Financial District',40.707,-74.010],['Garment District',40.753,-73.990],
    ['Crown Heights',40.669,-73.943],['Midwood',40.620,-73.962],['Flatbush',40.640,-73.958],['Borough Park',40.634,-73.993],['Williamsburg',40.708,-73.957],
    ['Kew Gardens Hills',40.727,-73.822],['Forest Hills',40.718,-73.845],['Great Neck',40.789,-73.727],['Five Towns',40.628,-73.718],['Teaneck',40.888,-74.013],['Englewood',40.893,-73.973],['Monsey',41.111,-74.068],['New Rochelle',40.911,-73.782],['Riverdale',40.890,-73.912],
  ],
};
N.inPoly = (pt, poly) => { let c=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const [yi,xi]=poly[i],[yj,xj]=poly[j]; if(((yi>pt[0])!==(yj>pt[0])) && (pt[1] < (xj-xi)*(pt[0]-yi)/(yj-yi)+xi)) c=!c; } return c; };
N.km = (a, b) => { const R=6371, dLat=(b.latitude-a.latitude)*Math.PI/180, dLon=(b.longitude-a.longitude)*Math.PI/180; const h=Math.sin(dLat/2)**2+Math.cos(a.latitude*Math.PI/180)*Math.cos(b.latitude*Math.PI/180)*Math.sin(dLon/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };

/* ---------- candle lighting: NOAA sunset, minus 18 minutes ---------- */
N.sunset = (date, lat, lon) => {
  const rad=Math.PI/180, d=new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const jd = d/86400000 + 2440587.5, n = jd - 2451545.0 + 0.0008;
  const Js = n - lon/360, M = (357.5291 + 0.98560028*Js) % 360;
  const C = 1.9148*Math.sin(M*rad)+0.02*Math.sin(2*M*rad)+0.0003*Math.sin(3*M*rad);
  const L = (M + C + 180 + 102.9372) % 360;
  const Jt = 2451545 + Js + 0.0053*Math.sin(M*rad) - 0.0069*Math.sin(2*L*rad);
  const dec = Math.asin(Math.sin(L*rad)*Math.sin(23.44*rad));
  const w = Math.acos((Math.sin(-0.833*rad) - Math.sin(lat*rad)*Math.sin(dec)) / (Math.cos(lat*rad)*Math.cos(dec)));
  const Jset = Jt + w/(2*Math.PI);
  return new Date((Jset - 2440587.5)*86400000);
};
N.nextFriday = () => { const now=new Date(); const ny=N.nyNow(); const dow=DAYS.indexOf(ny.day); let add=(5-dow+7)%7; const d=new Date(now); d.setDate(d.getDate()+add); return d; };
N.fmtTime = d => d.toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
N.fmtDate = d => d.toLocaleDateString('en-US',{timeZone:'America/New_York',weekday:'long',month:'long',day:'numeric'});

/* ---------- filters ---------- */
const STOP = new Set(['in','the','a','an','near','at','and','of','for','on','me','to','with','some','spot','spots','food','kosher','restaurant','restaurants','place','places','nyc']);
N.applyFilters = (list, f=S.filters) => {
  const q = f.q.trim().toLowerCase();
  let out = list.filter(r => {
    if(q){ const hay = [r.name, r.neighborhood, r.region, r.city, r.address, ...r.cuisine_types, r.restaurant_type, N.CAT_LABEL[r.kosher_category], r.kosher_certification].join(' ').toLowerCase(); const words = q.replace(/[^a-z0-9' -]/g,' ').split(/\s+/).filter(w => w && !STOP.has(w)); if(!words.every(w => hay.includes(w.length>3 ? w.replace(/(es|s)$/,'') : w))) return false; }
    if(f.region && r.region !== f.region) return false;
    if(f.cat && r.kosher_category !== f.cat) return false;
    if(f.price && r.price_level > f.price) return false;
    if(f.cert && !r.kosher_certification) return false;
    if(f.cuisine){ const c = N.CRAVINGS.find(c=>c.id===f.cuisine); if(c && !c.t(r)) return false; }
    if(f.open){ const o = N.openState(r); if(!o || !o.open) return false; }
    if(f.saved && !S.saved.includes(r.slug)) return false;
    return true;
  });
  const by = {
    match: (a,b) => N.match(b)-N.match(a),
    rating: (a,b) => (b.official_noshscore??-1)-(a.official_noshscore??-1) || N.match(b)-N.match(a),
    external: (a,b) => (b.external_rating??-1)-(a.external_rating??-1),
    price: (a,b) => a.price_level-b.price_level,
    az: (a,b) => a.name.localeCompare(b.name),
    open: (a,b) => (N.openState(b)?.open?1:0)-(N.openState(a)?.open?1:0),
    near: (a,b) => (f.here ? N.km(f.here,a)-N.km(f.here,b) : 0),
    verified: (a,b) => (b.kosher_certification?1:0)-(a.kosher_certification?1:0),
  }[f.sort] || ((a,b)=>0);
  return out.sort(by);
};

/* ---------- components ---------- */
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
N.saveBtn = r => `<button class="save" type="button" data-save="${esc(r.slug)}" aria-pressed="${S.saved.includes(r.slug)}" aria-label="Save ${esc(r.name)} for later">${heart}</button>`;
N.nsBadge = r => r.official_noshscore != null
  ? `<span class="score score-ns" title="Official NoshScore"><b>${r.official_noshscore.toFixed(1)}</b>/ 10 NoshScore</span>`
  : `<span class="score score-ns none" title="No official Noshscore rating yet">Not yet rated by Noshscore</span>`;
N.dnaBadge = r => { const m = N.match(r); return m==null ? '' : `<span class="score score-dna" title="Your DNA Match — based on an estimated restaurant profile"><b>≈${m}%</b> Your DNA Match</span>`; };
N.extBadge = r => r.external_rating != null ? `<span class="score score-ext" title="Rating from ${esc(r.external_rating_provider)}, not a NoshScore"><b>${r.external_rating}</b>/ ${r.external_rating_scale} on ${esc(r.external_rating_provider)}</span>` : '';
N.catTag = r => `<span class="tag k-${esc(r.kosher_category)}"><i></i>${esc(N.CAT_LABEL[r.kosher_category]||r.kosher_category)}</span>`;
N.certTag = r => r.kosher_certification
  ? `<span class="tag" title="Reported by a third-party listing; not yet confirmed with the agency">Cert. reported: ${esc(r.kosher_certification.replace(/\s*\(.*\)/,''))}</span>`
  : `<span class="tag warn" title="We couldn't verify this certification. Please check with the restaurant.">Certification unverified</span>`;
N.openTag = r => { const o = N.openState(r); if(!o) return ''; return o.open ? `<span class="tag open">● Open now</span>` : `<span class="tag closed">○ Closed now</span>`; };
N.card = (r, opts={}) => `
  <article class="card">
    <div class="ph"><img src="${N.img(r)}" alt="" loading="lazy"><span class="ph-note">Illustrative photo</span></div>
    ${N.saveBtn(r)}
    <div class="body">
      <h3><a href="#r-${esc(r.slug)}">${esc(r.name)}</a></h3>
      <div class="meta">${esc(r.neighborhood)} · ${esc(r.cuisine_types.slice(0,2).join(', '))} · <span title="Estimated price level">${esc(r.price_range)}</span></div>
      <div class="tags">${N.catTag(r)}${N.openTag(r)}${opts.noCert?'':N.certTag(r)}</div>
      <div class="scores">${N.nsBadge(r)}${N.dnaBadge(r)}${N.extBadge(r)}</div>
    </div>
  </article>`;
N.mrow = (r, extra='') => { const m=N.match(r); return `<a class="mrow" href="#r-${esc(r.slug)}" data-slug="${esc(r.slug)}"><img src="${N.img(r)}" alt=""><span><b>${esc(r.name)}</b><small>${esc(r.neighborhood)} · ${esc(r.cuisine_types[0])} · ${esc(N.CAT_LABEL[r.kosher_category])}</small>${extra}</span><span class="pct">${m==null?'—':'≈'+m+'%'}<small><br>match</small></span></a>`; };
N.dirUrl = r => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.address_precision==='street' ? `${r.name}, ${r.address}, ${r.city}, ${r.state}` : `${r.name} kosher ${r.city} ${r.state}`);
N.radar = (vals, size=260, compare) => {
  const c=size/2, R=size/2-50, pt=(v,i)=>{ const a=-Math.PI/2+i*2*Math.PI/5, rr=R*v/100; return [c+rr*Math.cos(a), c+rr*Math.sin(a)]; };
  const ring = k => N.DIMS.map((_,i)=>pt(k,i).join(',')).join(' ');
  const labels = N.DIMS.map((d,i)=>{ const [x,y]=pt(122,i); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="#69665F" font-family="Manrope,sans-serif">${d.name}</text>`; }).join('');
  return `<svg class="radar" viewBox="-24 -4 ${size+48} ${size+8}" role="img" aria-label="Nosh DNA radar: ${N.DIMS.map((d,i)=>d.name+' '+Math.round(vals[i])).join(', ')}">
    ${[25,50,75,100].map(k=>`<polygon points="${ring(k)}" fill="none" stroke="#DED6C8"/>`).join('')}
    ${N.DIMS.map((_,i)=>{const [x,y]=pt(100,i);return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#DED6C8"/>`}).join('')}
    ${compare?`<polygon points="${compare.map((v,i)=>pt(v,i).join(',')).join(' ')}" fill="rgba(33,74,66,.10)" stroke="#214A42" stroke-dasharray="4 3" stroke-width="1.5"/>`:''}
    <polygon class="shape" points="${vals.map((v,i)=>pt(v,i).join(',')).join(' ')}" fill="rgba(215,71,45,.22)" stroke="#D7472D" stroke-width="2.5" stroke-linejoin="round"/>
    ${vals.map((v,i)=>{const [x,y]=pt(v,i);return `<circle cx="${x}" cy="${y}" r="4" fill="#D7472D"/>`}).join('')}
    ${labels}</svg>`;
};

/* ---------- toast / dialog ---------- */
let tt;
N.toast = msg => { const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('on'), 2400); };
let lastFocus;
N.openSheet = (id, html) => { lastFocus=document.activeElement; const s=$('#'+id); if(html!=null) $('#dialog-body').innerHTML=html; s.hidden=false; $('[data-close]', s).focus(); };
N.closeSheets = () => { $$('.sheet').forEach(s=>s.hidden=true); $('#menu-btn').setAttribute('aria-expanded','false'); lastFocus?.focus?.(); };
N.dialog = html => N.openSheet('dialog', html);
N.copy = async (text, ok='Link copied') => { try { await navigator.clipboard.writeText(text); N.toast(ok); } catch(e){ N.dialog(`<h2 id="dialog-title" style="font-size:28px;margin-bottom:12px">Copy this link</h2><input class="select" style="width:100%;background-image:none" value="${esc(text)}" readonly onfocus="this.select()">`); } };
N.shareUrl = hash => location.href.split('#')[0] + '#' + hash;

/* ---------- saving ---------- */
N.toggleSave = slug => {
  const i = S.saved.indexOf(slug);
  if(i>=0){ S.saved.splice(i,1); N.toast('Removed from your list'); }
  else { S.saved.unshift(slug); N.toast(['Saved for your next nosh.','Good choice.','One for the list.','Your future self says thanks.'][S.saved.length%4]); }
  N.persist(); N.updateSavedCount();
  $$(`[data-save="${CSS.escape(slug)}"]`).forEach(b=>b.setAttribute('aria-pressed', S.saved.includes(slug)));
  N.emit('saved');
};
N.updateSavedCount = () => { $('#saved-count').textContent = S.saved.length || ''; };

/* tiny event bus */
const subs = {};
N.on = (e, f) => (subs[e] ||= []).push(f);
N.emit = (e, d) => (subs[e]||[]).forEach(f=>f(d));

/* ---------- data load ---------- */
N.load = async () => {
  const res = await fetch('data/restaurants.json');
  if(!res.ok) throw new Error('load');
  const j = await res.json();
  S.meta = j; S.data = j.restaurants; S.data.forEach(r => S.bySlug[r.slug] = r);
};
})();
