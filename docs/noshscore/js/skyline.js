/* noshscore. Nosh Skyline — an illustrated street where height = score (CSS, no WebGL) */
(function(){
const N = window.N, esc = N.esc;
const STYLE = { steakhouse:'steak', bbq:'steak', deli:'deli', sandwich:'deli', takeout:'deli', 'fast-casual':'deli', pizza:'pizza', 'pizza-bar':'pizza', 'fine-italian':'pizza', 'italian-dairy':'pizza', sushi:'sushi', fish:'sushi', chinese:'sushi', bagels:'bagel', bakery:'bagel', cafe:'bagel', juice:'bagel', burgers:'burger', gastropub:'burger', israeli:'falafel', 'middle-eastern':'falafel', falafel:'falafel', persian:'falafel', general:'deli' };
const crown = `<svg class="crown" viewBox="0 0 40 26" aria-hidden="true"><path d="M3 22 L6 6 L14 15 L20 3 L26 15 L34 6 L37 22 Z" fill="#E9B949" stroke="#242C29" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="3" r="2.6" fill="#D7472D" stroke="#242C29" stroke-width="1.4"/><circle cx="6" cy="6" r="2.2" fill="#E9B949" stroke="#242C29" stroke-width="1.4"/><circle cx="34" cy="6" r="2.2" fill="#E9B949" stroke="#242C29" stroke-width="1.4"/><rect x="3" y="20" width="34" height="4" fill="#D7472D" stroke="#242C29" stroke-width="1.6"/></svg>`;
const tower = `<svg class="wt" viewBox="0 0 24 30" aria-hidden="true"><path d="M4 10 Q12 2 20 10 Z" fill="#9E7A5A" stroke="#242C29" stroke-width="1.4"/><rect x="4" y="10" width="16" height="11" fill="#B88A63" stroke="#242C29" stroke-width="1.4"/><path d="M6 21 L4 29 M18 21 L20 29 M8 25 H16" stroke="#242C29" stroke-width="1.4"/></svg>`;

/* items: [{r, v (0..100 height), label, sub}] */
function building(it, i){
  const r = it.r, sty = STYLE[r.restaurant_type] || 'deli';
  return `<button type="button" class="bld s-${sty} k-${esc(r.kosher_category)}" data-slug="${esc(r.slug)}" style="--h:0" aria-label="${esc(r.name)}: ${esc(it.label)}">
    <span class="roof"><b class="score">${esc(it.label)}</b>${i%3===1?tower:''}</span>
    <span class="body"><span class="cornice"></span><span class="wins"></span><span class="awn"></span><span class="front"><img src="${N.cut(r)}" alt="" loading="lazy"><i class="door"></i></span></span>
    <span class="sign"><b>${esc(r.name)}</b><small>${esc(it.sub || r.neighborhood)}</small></span>
  </button>`;
}

const Street = {};
/* render or update with FLIP so buildings slide to their new rank and grow/shrink */
Street.render = (el, items, opts={}) => {
  let row = el.querySelector('.street-row');
  if(!row){
    el.innerHTML = `<div class="street"><div class="ruler" aria-hidden="true"></div><div class="street-row" role="list"></div><div class="sidewalk" aria-hidden="true"></div></div><p class="street-empty" hidden></p>`;
    row = el.querySelector('.street-row');
  }
  el.querySelector('.ruler').innerHTML = (opts.ticks || [[0,'0'],[25,'25'],[50,'50'],[75,'75'],[100,'100']]).map(([v,l])=>`<span style="bottom:${v}%"><i>${esc(l)}</i></span>`).join('');
  const old = {}; row.querySelectorAll('.bld').forEach(b => old[b.dataset.slug] = {el:b, x:b.getBoundingClientRect().left});
  const keep = new Set(items.map(it=>it.r.slug));
  Object.entries(old).forEach(([s,o]) => { if(!keep.has(s)) o.el.remove(); });
  const top = items.length ? Math.max(...items.map(it=>it.v)) : 0;
  const frag = [];
  items.forEach((it,i) => {
    let b = old[it.r.slug]?.el;
    if(!b){ const t=document.createElement('div'); t.innerHTML = building(it,i).trim(); b = t.firstChild; b.classList.add('new'); }
    b.querySelector('.score').textContent = it.label;
    b.setAttribute('aria-label', `${i+1}. ${it.r.name}: ${it.label}`);
    b.querySelector('.sign small').textContent = it.sub || it.r.neighborhood;
    const wasCrowned = b.classList.contains('king');
    const king = opts.crown !== false && it.v === top && top > 0 && i===0;
    b.classList.toggle('king', king);
    const c = b.querySelector('.crown'); if(king && !c){ b.querySelector('.roof').insertAdjacentHTML('afterbegin', crown); } if(!king && c) c.remove();
    if(king && !wasCrowned) b.classList.add('crowning');
    b.dataset.v = it.v; frag.push(b);
  });
  frag.forEach(b => row.appendChild(b));
  // FLIP
  frag.forEach(b => { const o = old[b.dataset.slug]; if(o){ const dx = o.x - b.getBoundingClientRect().left; if(Math.abs(dx)>1){ b.style.transition='none'; b.style.translate = `${dx}px 0`; } } });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    frag.forEach(b => { b.style.transition=''; b.style.translate = '0 0'; b.style.setProperty('--h', b.dataset.v); b.classList.remove('new'); });
    setTimeout(()=>frag.forEach(b=>b.classList.remove('crowning')), 1200);
  }));
  const em = el.querySelector('.street-empty'); em.hidden = !!items.length; em.innerHTML = items.length ? '' : (opts.empty || 'Nothing on this block yet.');
  if(!el._bound){ el._bound = true; el.addEventListener('click', e => { const b=e.target.closest('.bld'); if(b && el._onPick) el._onPick(b.dataset.slug, b); }); }
  el._onPick = opts.onPick;
  if(opts.selected) row.querySelectorAll('.bld').forEach(b=>b.classList.toggle('sel', b.dataset.slug===opts.selected));
};
N.Street = Street;
})();
