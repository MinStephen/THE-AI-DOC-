(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, hover = matchMedia('(hover: hover)').matches;
const small = () => innerWidth <= 900, phone = () => innerWidth <= 600;
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const src = k => `img/p/${k}.webp`, FL = '<svg class="fl" aria-hidden="true"><use href="#fl"/></svg>';
gsap.registerPlugin(ScrollTrigger);

/* ---------- products ---------- */
let lenis; const pick = {}; // chosen option per product
const opts = id => P[id].o ? `<div class="opts" role="group" aria-label="Choose an option for ${esc(P[id].n)}">${P[id].o.map((o, i) => `<button data-opt="${id}" data-i="${i}" aria-pressed="${!i}">${esc(o[0])}</button>`).join('')}</div>` : '';
const add = (id, cls = '') => `<button class="btn sm ${cls}" data-add="${id}" aria-label="Add ${esc(P[id].n)} to bag"><span>Add to bag</span> ${FL}</button>`;
const img = (id, lazy = 1) => `<img data-img="${id}" src="${src(P[id].img)}" alt="${esc(P[id].n)}"${lazy ? ' loading="lazy"' : ''}>`;
const text = (id, cls) => `<h3>${esc(P[id].n)}</h3><p>${esc(P[id].d)}</p>${opts(id)}${add(id, cls)}`;
const FIT = {'selfie':'--w:88%;--b:22%','mic-k9':'--w:74%;--b:14%','mic-f11':'--w:112%;--b:16%','ring':'--w:124%;--b:20%','stick-trio':'--w:74%;--b:9%','led':'--w:112%;--b:16%','stick-r1s':'--w:86%;--b:9%','tripod':'--w:42%;--b:8%'};

$('#rail').innerHTML = RAIL.map(([id, h, c], i) => `<li class="it"><div class="pill" style="--h:clamp(${Math.round(h * .74)}px,${(h / 14.4).toFixed(1)}vw,${h * 1.12 | 0}px);--hm:${336 + i * 5}px;--pc:${c};${FIT[id] || ''};--tilt:${i % 2 ? 3 : -3}deg">${img(id)}</div><div class="tx">${text(id, 'inv')}</div></li>`).join('');
$('#list').innerHTML = FANS.map(id => `<li data-id="${id}"><button class="nm" aria-expanded="false">${esc(P[id].n)} ${FL}</button><div class="more"><div><div class="row"><div class="c"><p>${esc(P[id].d)}</p>${opts(id)}</div>${add(id)}</div></div></div></li>`).join('');
$('#tbl').innerHTML = `
<article class="cx c-belt"><div data-t="bow">${img('belt')}</div><div class="tx">${text('belt')}</div></article>
<article class="cx c-comb"><div class="tx">${text('comb')}</div>${img('comb')}</article>
<article class="cx c-dry">${img('dryer')}<div class="tx">${text('dryer')}</div></article>
<article class="cx c-str">${img('straightener')}<div class="tx">${text('straightener')}</div></article>`;
// scalloped badge outline
const scallop = (n, r, a) => { let d = ''; for (let i = 0; i <= 360; i += 2) { const t = i * Math.PI / 180, q = r + a * Math.cos(n * t); d += (i ? 'L' : 'M') + (250 + q * Math.cos(t)).toFixed(1) + ' ' + (250 + q * Math.sin(t)).toFixed(1); } return d + 'Z'; };
$('#kit').innerHTML = `<div class="badge"><svg class="shape" viewBox="0 0 500 500" aria-hidden="true"><path d="${scallop(10, 232, 13)}"/></svg>${img('juicer')}</div>
<div class="side"><h2 class="head"><span class="ln"><span class="s">Blend it</span></span><span class="ln"><span class="b">anywhere</span></span></h2>
<article class="tx">${text('juicer')}</article><article class="crest">${img('crest')}<div class="tx">${text('crest')}</div></article></div>`;

document.addEventListener('click', e => {
  const o = e.target.closest('[data-opt]');
  if (o) {
    const id = o.dataset.opt, i = +o.dataset.i; pick[id] = i;
    $$(`[data-opt="${id}"]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
    const k = P[id].o[i][1]; if (k) $$(`[data-img="${id}"]`).forEach(m => swap(m, k));
    return;
  }
  const a = e.target.closest('[data-add]'); if (a) addToBag(a.dataset.add, a);
});
function swap(m, k) {
  if (m.getAttribute('src') === src(k)) return;
  if (calm) { m.src = src(k); return; }
  const n = new Image(); n.src = src(k);
  gsap.killTweensOf(m);
  gsap.to(m, {yPercent: 12, scale: .86, rotate: -8, opacity: 0, duration: .22, ease: 'power2.in', onComplete() {
    (n.decode ? n.decode().catch(() => {}) : Promise.resolve()).then(() => { m.src = src(k); gsap.fromTo(m, {yPercent: 14, scale: .8, rotate: 10, opacity: 0}, {yPercent: 0, scale: 1, rotate: 0, opacity: 1, duration: .75, ease: 'back.out(1.7)'}); });
  }});
}

/* ---------- fans: name list drives the stage ---------- */
const rows = $$('#list li'), stage = $('#stage'), sImg = $('#stageimg'); let cur = null;
const show = li => { const id = li.dataset.id, p = P[id]; sImg.dataset.img = id; sImg.alt = p.n; stage.style.setProperty('--pc', p.c); swap(sImg, (p.o && p.o[pick[id] || 0][1]) || p.img); };
function fan(li) { // open one name; keep it still on screen while the one above closes
  if (li === cur) return; const b = $('.nm', li), y = b.getBoundingClientRect().top, first = !cur; cur = li;
  rows.forEach(r => { const on = r === li; r.classList.toggle('on', on); r.classList.toggle('peek', false); $('.nm', r).setAttribute('aria-expanded', on); }); show(li);
  const d = b.getBoundingClientRect().top - (small() && !first ? Math.max(y, stage.getBoundingClientRect().bottom + 10) : y); if (!first && Math.abs(d) > 1) lenis ? lenis.scrollTo(scrollY + d, {immediate: true, force: true}) : scrollBy({top: d, behavior: 'instant'});
}
let pk; const peek = li => { clearTimeout(pk); pk = setTimeout(() => { rows.forEach(r => r.classList.toggle('peek', r === li && r !== cur)); show(li || cur); }, 90); };
rows.forEach(r => { $('.nm', r).addEventListener('click', () => { clearTimeout(pk); fan(r); }); if (hover) $('.nm', r).addEventListener('pointerenter', () => peek(r)); });
if (hover) $('#list').addEventListener('pointerleave', () => peek(null));

/* ---------- bag ---------- */
const KEY = 'schoolcrush-bag'; let bag = {items: [], n: '', w: '', x: ''};
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.items)) bag = {...bag, ...s, items: s.items.filter(i => P[i.id] && i.q > 0)}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} };
const optName = i => P[i.id].o ? P[i.id].o[i.o || 0]?.[0] || '' : '';
const photo = i => src((P[i.id].o && P[i.id].o[i.o || 0]?.[1]) || P[i.id].img);
const total = () => bag.items.reduce((s, i) => s + i.q, 0);
const dBag = $('#bag'), dMenu = $('#menu'), bagb = $('#bagb');
function message() {
  const L = ['Hello SchoolCrush! I would like to order:', '', ...bag.items.map(i => `${i.q} x ${P[i.id].n}${optName(i) ? ` (${optName(i)})` : ''}`), ''];
  if (bag.n.trim()) L.push('Name: ' + bag.n.trim()); if (bag.w.trim()) L.push('Ship to: ' + bag.w.trim()); if (bag.x.trim()) L.push('Note: ' + bag.x.trim());
  return L.concat('', 'Please send me the price and delivery cost.').join('\n').replace(/\n{3,}/g, '\n\n');
}
const link = () => { $('#send').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`; };
function draw(keepFocus) {
  $('#count').textContent = total(); bagb.setAttribute('aria-label', `Open bag, ${total()} ${total() === 1 ? 'item' : 'items'}`);
  $('#lines').innerHTML = bag.items.map((i, k) => `<li class="li"><span class="pc"><img src="${photo(i)}" alt=""></span><div><b>${esc(P[i.id].n)}</b><small>${esc(optName(i))}</small></div><div class="qty"><button data-q="${k},-1" aria-label="One less ${esc(P[i.id].n)}">&minus;</button><span>${i.q}</span><button data-q="${k},1" aria-label="One more ${esc(P[i.id].n)}">+</button></div></li>`).join('');
  const has = bag.items.length > 0; $('#emp').hidden = has; $('#emp').style.display = has ? 'none' : ''; $('#form').hidden = !has; $('#bagf').style.display = has ? '' : 'none';
  link(); save(); if (keepFocus) ($(`[data-q="${keepFocus}"]`) || $('#bag [data-close]')).focus();
}
$('#lines').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const [k, d] = b.dataset.q.split(',').map(Number); bag.items[k].q += d; if (bag.items[k].q < 1) bag.items.splice(k, 1); draw(b.dataset.q); });
for (const [id, k] of [['fn', 'n'], ['fw', 'w'], ['fx2', 'x']]) { const el = $('#' + id); el.value = bag[k]; el.addEventListener('input', () => { bag[k] = el.value; link(); save(); }); }
fan(rows[0]);
const open = d => { if (d.open) return; d.showModal(); lenis?.stop(); document.documentElement.style.overflow = 'hidden'; requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in2'))); };
const close = (d, then) => { d.classList.remove('in2'); setTimeout(() => { d.close(); document.documentElement.style.overflow = ''; lenis?.start(); then?.(); }, calm ? 0 : 420); };
bagb.addEventListener('click', () => { $('#toast').classList.remove('on'); open(dBag); }); $('#menub').addEventListener('click', () => open(dMenu));
for (const d of [dBag, dMenu]) { d.addEventListener('cancel', e => { e.preventDefault(); close(d); }); d.addEventListener('click', e => { if (e.target === d) close(d); }); }
const go = h => { const t = $(h); if (!t) return; const y = h === '#top' ? 0 : t.getBoundingClientRect().top + scrollY + (phone() ? -16 : 4); lenis ? lenis.scrollTo(y, {duration: 1.5}) : scrollTo({top: y, behavior: calm ? 'auto' : 'smooth'}); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), c = e.target.closest('[data-close]'), d = e.target.closest('dialog');
  if (a) { e.preventDefault(); const h = a.getAttribute('href'); d ? close(d, () => go(h)) : go(h); } else if (c) close(d);
});
let tt; function toast(t) { $('#toastt').textContent = t; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 3800); }
$('#toastb').addEventListener('click', () => bagb.click());

/* product pops up, hangs for a beat, then flies into the bag */
function addToBag(id, btn) {
  const o = P[id].o ? pick[id] || 0 : 0, hit = bag.items.find(i => i.id === id && (i.o || 0) === o);
  hit ? hit.q++ : bag.items.push({id, o, q: 1}); save();
  const lab = $('span', btn); btn.classList.add('done'); if (lab) { lab.textContent = 'Added'; setTimeout(() => { lab.textContent = 'Add to bag'; btn.classList.remove('done'); }, 1900); }
  const say = () => toast(`${P[id].n}${P[id].o ? `, ${P[id].o[o][0]},` : ''} is in your bag`);
  const from = id === 'sunset' ? $('.disc img') : $$(`[data-img="${id}"]`).find(m => m.getBoundingClientRect().width) || btn;
  if (calm || !from.src) { draw(); say(); return; }
  const fx = $('#fx'), r = from.getBoundingClientRect(), b = $('svg', bagb).getBoundingClientRect(), m = new Image(); m.src = photo({id, o});
  const k = Math.min(r.width, r.height * (from.naturalWidth / from.naturalHeight || 1)), w = Math.min(k, innerWidth * .6), h = w * (from.naturalHeight / from.naturalWidth || 1);
  m.style.width = w + 'px'; fx.append(m);
  const x0 = r.left + r.width / 2, y0 = gsap.utils.clamp(-h * .2, innerHeight + h * .2, r.top + r.height / 2), x1 = b.left + b.width / 2, y1 = b.top + b.height * .42;
  const lift = Math.min(1.16, innerHeight * .62 / h), px = gsap.utils.clamp(w * .45, innerWidth - w * .45, x0 + (innerWidth / 2 - x0) * .28), py = gsap.utils.clamp(innerHeight * .3, innerHeight * .58, y0 - 90);
  const S = {x: x0, y: y0, s: w ? k / w : 1, r: 0}, put = () => { m.style.transform = `translate(${S.x - w / 2}px,${S.y - h / 2}px) rotate(${S.r}deg) scale(${S.s})`; }; put();
  // thread that trails behind the product
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const cx = (px + x1) / 2 + (x1 > px ? -60 : 60), cy = Math.min(py, y1) - innerHeight * .08 - 30;
  path.setAttribute('d', `M${px} ${py}Q${cx} ${cy} ${x1} ${y1}`); path.setAttribute('style', 'fill:none;stroke:#DA35F3;stroke-width:5;stroke-linecap:round'); svg.append(path); fx.prepend(svg);
  const len = path.getTotalLength(); path.style.strokeDasharray = `0 ${len * 2}`;
  burst(px, py, 11); gsap.fromTo(from, {scale: .8, opacity: .25}, {scale: 1, opacity: 1, duration: .9, delay: .25, ease: 'elastic.out(1,.6)', clearProps: 'scale,opacity'});
  const T = {t: 0};
  gsap.timeline({onComplete() { m.remove(); svg.remove(); }})
    .to(S, {x: px, y: py, s: lift, r: -7, duration: .5, ease: 'back.out(1.9)', onUpdate: put})
    .to(S, {y: py - 12, r: 5, duration: .26, ease: 'sine.inOut', onUpdate: put})
    .add(() => bagb.classList.add('open'))
    .to(T, {t: 1, duration: .66, ease: 'power2.in', onUpdate() {
      const t = T.t, u = 1 - t; S.x = u * u * px + 2 * u * t * cx + t * t * x1; S.y = u * u * (py - 12) + 2 * u * t * cy + t * t * y1; S.s = lift * u + .07 * t; S.r = 5 + t * 200; put();
      const a = Math.max(0, t - .34) * len; path.style.strokeDasharray = `0 ${a} ${Math.max(0, t * len - a - w * .2 * u)} ${len * 2}`; } })
    .add(() => { m.style.opacity = 0; draw(); burst(x1, y1, 7, .55); say(); bagb.classList.remove('open'); })
    .to(path, {opacity: 0, duration: .25}, '<')
    .fromTo(bagb, {scaleX: 1.18, scaleY: .8}, {scaleX: 1, scaleY: 1, duration: .8, ease: 'elastic.out(1.1,.42)', clearProps: 'transform', immediateRender: false}, '<')
    .fromTo('#count', {y: -16, scale: 1.7}, {y: 0, scale: 1, display: 'inline-block', duration: .6, ease: 'back.out(3)', immediateRender: false}, '<');
}
function burst(x, y, n, z = 1) {
  const fx = $('#fx'); for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.innerHTML = '<svg viewBox="-120 -120 240 240" style="position:static"><path d="' + $('#fl path').getAttribute('d') + '"/></svg>';
    const q = (14 + Math.random() * 24) * z; s.style.cssText = `position:absolute;left:${x - q / 2}px;top:${y - q / 2}px;width:${q}px;height:${q}px;color:${['#DA35F3', '#DD92ED', '#FDF5FF', '#1A0094'][i % 4]}`; s.firstChild.style.fill = 'currentColor'; fx.prepend(s);
    const a = i / n * 6.283 + Math.random() * .5, d = (110 + Math.random() * 130) * z;
    gsap.to(s, {x: Math.cos(a) * d, y: Math.sin(a) * d, rotate: 260 * (i % 2 ? 1 : -1), duration: .95, ease: 'power3.out'}); gsap.to(s, {scale: 0, duration: .45, delay: .45, onComplete: () => s.remove()});
  }
}
draw();

/* ---------- rail ---------- */
const rail = $('#rail'), step = d => rail.scrollBy({left: d * ($('.it').offsetWidth + 30) * (small() ? 1 : 2), behavior: calm ? 'auto' : 'smooth'});
$$('.rn').forEach(b => b.addEventListener('click', () => step(+b.dataset.d)));
rail.addEventListener('keydown', e => { if (e.target === rail && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } });
if (hover) { // drag with the mouse
  let x = null, l, moved; rail.style.cursor = 'grab';
  rail.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.pointerType !== 'mouse') return; x = e.clientX; l = rail.scrollLeft; moved = 0; e.preventDefault(); rail.style.scrollSnapType = 'none'; rail.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (x !== null) rail.scrollLeft = l - (e.clientX - x); }); addEventListener('pointerup', () => { if (x !== null) { x = null; rail.style.scrollSnapType = ''; rail.style.cursor = 'grab'; } });
}
const create = $('.create'); if (hover && !calm) create.addEventListener('pointermove', e => { const r = create.getBoundingClientRect(); gsap.to(create, {'--mx': (e.clientX - r.left) / r.width * 100 + '%', '--my': (e.clientY - r.top) / r.height * 100 + '%', duration: .9, ease: 'power3.out'}); });

/* ---------- sunset colours, ring light switch ---------- */
$$('.sw button').forEach(b => b.addEventListener('click', () => { $$('.sw button').forEach(q => q.setAttribute('aria-pressed', q === b)); const s = $('.sun').style; s.setProperty('--sunc', b.style.getPropertyValue('--b1')); s.setProperty('--sun2', b.style.getPropertyValue('--b2')); }));
$('#ring').addEventListener('click', () => $('#ring').classList.toggle('off'));

/* ---------- sunburst lines ---------- */
$$('[data-burst]').forEach(b => { let d = ''; for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, c = Math.cos(a), s = Math.sin(a), e = i % 2 ? 470 : 498; d += `M${500 + c * 120} ${500 + s * 120}L${500 + c * e} ${500 + s * e}`; } b.innerHTML = `<svg viewBox="0 0 1000 1000"><path d="${d}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`; });

/* ---------- the thread ---------- */
const SIG = [0.22,3.67,0.49,3.27,0.85,2.73,1.25,2.12,1.65,1.49,2.03,0.85,2.39,0.19,2.73,-0.47,3.07,-1.14,3.4,-1.81,3.72,-2.49,4.01,-3.18,4.28,-3.88,4.53,-4.59,4.77,-5.3,5.0,-6.01,5.24,-6.72,5.48,-7.43,5.71,-8.14,5.95,-8.86,6.19,-9.57,6.42,-10.26,6.62,-10.85,6.74,-11.21,6.73,-11.18,6.59,-10.77,6.38,-10.15,6.15,-9.45,5.91,-8.74,5.68,-8.03,5.44,-7.32,5.2,-6.61,4.96,-5.89,4.73,-5.18,4.49,-4.47,4.25,-3.76,4.02,-3.05,3.78,-2.34,3.54,-1.63,3.3,-0.91,3.07,-0.2,2.83,0.51,2.59,1.22,2.36,1.93,2.12,2.64,1.88,3.35,1.65,4.07,1.42,4.78,1.23,5.5,1.1,6.22,1.08,6.94,1.2,7.62,1.5,8.2,1.98,8.63,2.6,8.86,3.3,8.91,4.0,8.81,4.69,8.58,5.35,8.26,5.97,7.86,6.53,7.38,7.03,6.83,7.48,6.24,7.91,5.63,8.33,5.01,8.75,4.38,9.16,3.76,9.58,3.13,9.99,2.51,10.41,1.88,10.82,1.25,11.22,0.62,11.61,-0.02,12.0,-0.66,12.38,-1.3,12.77,-1.95,13.15,-2.59,13.53,-3.24,13.9,-3.89,14.26,-4.55,14.59,-5.22,14.9,-5.9,15.17,-6.6,15.42,-7.3,15.65,-8.01,15.82,-8.73,15.92,-9.46,15.9,-10.17,15.73,-10.81,15.38,-11.3,14.87,-11.54,14.28,-11.49,13.68,-11.22,13.14,-10.78,12.7,-10.22,12.34,-9.59,12.06,-8.9,11.82,-8.2,11.62,-7.47,11.44,-6.75,11.26,-6.02,11.09,-5.29,10.94,-4.56,10.81,-3.82,10.68,-3.08,10.56,-2.34,10.43,-1.6,10.31,-0.86,10.19,-0.12,10.07,0.62,9.96,1.36,9.86,2.11,9.77,2.85,9.68,3.59,9.58,4.34,9.49,5.08,9.4,5.83,9.3,6.57,9.22,7.28,9.16,7.88,9.16,8.21,9.25,8.13,9.43,7.68,9.66,7.04,9.92,6.35,10.21,5.66,10.53,4.99,10.87,4.33,11.25,3.68,11.65,3.04,12.06,2.42,12.5,1.83,12.99,1.29,13.55,0.83,14.19,0.48,14.87,0.23,15.57,0.1,16.27,0.12,16.91,0.32,17.42,0.71,17.76,1.26,17.91,1.93,17.91,2.64,17.8,3.37,17.62,4.09,17.41,4.8,17.22,5.52,17.1,6.25,17.08,6.97,17.21,7.64,17.51,8.22,18.0,8.61,18.6,8.78,19.27,8.71,19.94,8.47,20.58,8.12,21.18,7.69,21.72,7.18,22.2,6.62,22.64,6.02,23.06,5.4,23.47,4.77,23.86,4.13,24.24,3.49,24.61,2.84,25.01,2.22,25.48,1.65,26.02,1.16,26.63,0.75,27.28,0.43,27.98,0.2,28.69,0.08,29.41,0.09,30.13,0.23,30.8,0.48,31.42,0.84,31.94,1.3,32.34,1.81,32.59,2.2,32.63,2.28,32.47,2.01,32.14,1.53,31.67,1.03,31.09,0.62,30.43,0.32,29.74,0.14,29.01,0.07,28.29,0.13,27.59,0.31,26.92,0.6,26.28,0.97,25.71,1.42,25.21,1.96,24.79,2.56,24.46,3.21,24.22,3.9,24.09,4.61,24.09,5.34,24.21,6.05,24.44,6.73,24.8,7.36,25.26,7.89,25.82,8.32,26.47,8.64,27.16,8.84,27.88,8.93,28.6,8.88,29.31,8.72,29.97,8.44,30.57,8.05,31.07,7.55,31.47,6.95,31.81,6.29,32.1,5.6,32.36,4.9,32.6,4.19,32.84,3.48,33.08,2.77,33.31,2.07,33.53,1.41,33.71,0.92,33.8,0.77,33.78,1.03,33.68,1.59,33.54,2.29,33.4,3.02,33.26,3.76,33.14,4.49,33.06,5.24,33.02,5.98,33.04,6.72,33.14,7.42,33.39,8.04,33.81,8.5,34.39,8.75,35.04,8.76,35.72,8.57,36.37,8.25,36.98,7.84,37.54,7.36,38.04,6.82,38.49,6.22,38.92,5.61,39.34,4.99,39.76,4.37,40.17,3.74,40.59,3.12,41.01,2.5,41.45,1.9,41.93,1.35,42.48,0.89,43.08,0.57,43.69,0.45,44.23,0.59,44.62,1.01,44.82,1.61,44.83,2.3,44.72,3.02,44.56,3.75,44.38,4.48,44.19,5.2,43.99,5.93,43.77,6.64,43.55,7.33,43.36,7.91,43.26,8.23,43.28,8.15,43.43,7.71,43.65,7.07,43.91,6.38,44.19,5.69,44.51,5.02,44.86,4.35,45.23,3.71,45.63,3.07,46.04,2.45,46.48,1.85,46.97,1.31,47.53,0.85,48.16,0.49,48.84,0.24,49.54,0.1,50.24,0.12,50.88,0.3,51.4,0.68,51.75,1.23,51.9,1.9,51.91,2.61,51.81,3.34,51.63,4.06,51.42,4.77,51.23,5.49,51.1,6.22,51.08,6.94,51.2,7.61,51.49,8.19,51.97,8.6,52.58,8.77,53.24,8.72,53.91,8.48,54.56,8.14,55.15,7.71,55.69,7.21,56.18,6.64,56.62,6.04,57.05,5.43,57.46,4.8,57.88,4.18,58.3,3.56,58.71,2.93,59.13,2.31,59.54,1.68,59.95,1.05,60.34,0.42,60.73,-0.23,61.12,-0.87,61.51,-1.51,61.89,-2.15,62.28,-2.8,62.65,-3.45,63.02,-4.1,63.37,-4.76,63.69,-5.44,63.99,-6.12,64.26,-6.82,64.5,-7.53,64.71,-8.25,64.86,-8.97,64.92,-9.69,64.86,-10.39,64.63,-10.99,64.23,-11.41,63.69,-11.55,63.08,-11.43,62.5,-11.09,61.99,-10.61,61.58,-10.03,61.25,-9.37,60.98,-8.68,60.76,-7.96,60.56,-7.24,60.38,-6.51,60.21,-5.78,60.04,-5.05,59.9,-4.32,59.77,-3.58,59.64,-2.84,59.52,-2.1,59.39,-1.36,59.27,-0.62,59.15,0.12,59.04,0.86,58.93,1.6,58.83,2.35,58.74,3.09,58.65,3.83,58.55,4.58,58.46,5.32,58.37,6.07,58.28,6.8,58.19,7.5,58.15,8.03,58.18,8.23,58.3,8.02,58.5,7.49,58.74,6.82,59.01,6.13,59.31,5.44,59.63,4.77,59.99,4.12,60.37,3.47,60.78,2.84,61.2,2.23,61.65,1.64,62.16,1.13,62.75,0.71,63.4,0.38,64.09,0.17,64.8,0.09,65.49,0.16,66.09,0.42,66.55,0.87,66.81,1.46,66.86,2.1,66.68,2.7,66.28,3.19,65.71,3.55,65.04,3.8,64.33,3.93,63.63,3.99,63.05,4.05,62.76,4.16,62.86,4.37,63.26,4.7,63.73,5.14,64.13,5.71,64.43,6.36,64.72,7.04,65.04,7.69,65.46,8.24,65.99,8.62,66.62,8.78,67.29,8.7,67.96,8.46,68.6,8.11,69.19,7.68,69.73,7.17,70.21,6.6,70.65,6.0,71.08,5.4,71.54,4.84,72.05,4.4,72.66,4.14,73.35,4.03,74.09,4.0,74.84,4.0,75.59,4.0,76.34,4.0,77.09,4.0,77.84,4.0,78.59,4.0,79.34,4.0,80.09,4.0,80.84,4.0,81.59,4.0,82.34,4.0,83.09,4.0,83.84,4.0,84.59,4.0,85.34,4.0,86.08,3.99,86.8,3.95,87.46,3.8,88.01,3.47,88.45,2.97,88.81,2.35,89.15,1.71,89.44,1.13,89.65,0.78,89.7,0.79,89.6,1.18,89.4,1.79,89.17,2.48,88.94,3.19,88.7,3.9,88.47,4.62,88.27,5.33,88.13,6.06,88.08,6.78,88.16,7.47,88.41,8.08,88.86,8.54,89.45,8.82,90.13,8.91,90.84,8.84,91.54,8.64,92.21,8.34,92.84,7.96,93.42,7.51,93.97,7.0,94.49,6.47,94.98,5.9,95.43,5.31,95.86,4.7,96.27,4.07,96.65,3.43,96.99,2.77,97.28,2.09,97.52,1.44,97.69,0.93,97.75,0.75,97.67,0.98,97.5,1.51,97.27,2.18,97.04,2.89,96.8,3.6,96.56,4.31,96.33,5.02,96.09,5.73,95.85,6.44,95.61,7.16,95.38,7.87,95.14,8.58,94.9,9.29,94.67,10.0,94.43,10.71,94.19,11.42,93.95,12.14,93.72,12.85,93.48,13.56,93.24,14.27,93.01,14.98,92.77,15.69,92.53,16.4,92.28,17.11,92.02,17.81,91.71,18.49,91.36,19.13,90.93,19.7,90.41,20.16,89.81,20.46,89.21,20.55,88.69,20.35,88.31,19.9,88.12,19.27,88.08,18.57,88.16,17.84,88.33,17.12,88.55,16.41,88.82,15.72,89.16,15.08,89.59,14.49,90.08,13.93,90.61,13.4,91.14,12.87,91.69,12.37,92.26,11.89,92.86,11.44,93.48,11.02,94.11,10.61,94.74,10.21,95.39,9.83,96.05,9.47,96.7,9.11,97.35,8.74,97.98,8.34,98.61,7.92,99.22,7.5,99.82,7.05,100.39,6.56,100.94,6.05,101.47,5.53,101.99,4.99,102.49,4.44,102.95,3.86,103.35,3.24,103.75,2.61,104.17,2.0,104.66,1.46,105.23,1.0,105.86,0.62,106.53,0.33,107.21,0.14,107.81,0.04,108.17,0.01,108.13,0.01,107.7,0.05,107.07,0.17,106.39,0.38,105.73,0.69,105.11,1.09,104.56,1.57,104.08,2.12,103.69,2.74,103.38,3.41,103.17,4.1,103.08,4.82,103.11,5.54,103.26,6.25,103.53,6.92,103.92,7.52,104.41,8.03,105.0,8.42,105.66,8.71,106.37,8.88,107.09,8.93,107.81,8.85,108.51,8.65,109.18,8.36,109.8,7.97,110.37,7.51,110.85,6.96,111.26,6.35,111.58,5.69,111.81,5.0,111.92,4.28,111.9,3.56,111.77,2.85,111.51,2.17,111.15,1.56,110.67,1.04,110.1,0.66,109.5,0.46,108.93,0.52,108.47,0.86,108.19,1.41,108.09,2.08,108.15,2.79,108.34,3.48,108.65,4.13,109.07,4.71,109.6,5.18,110.22,5.53,110.9,5.78,111.62,5.92,112.35,5.97,113.09,5.95,113.81,5.85,114.51,5.65,115.18,5.35,115.81,4.97,116.37,4.5,116.86,3.96,117.27,3.35,117.64,2.7,117.98,2.04,118.3,1.41,118.56,0.92,118.7,0.73,118.67,0.94,118.51,1.45,118.29,2.12,118.06,2.82,117.82,3.53,117.59,4.25,117.37,4.96,117.19,5.68,117.09,6.41,117.1,7.12,117.26,7.78,117.61,8.33,118.13,8.7,118.77,8.89,119.47,8.89,120.18,8.76,120.86,8.51,121.52,8.17,122.12,7.75,122.69,7.27,123.22,6.75,123.73,6.2,124.2,5.62,124.64,5.02,125.06,4.4,125.46,3.77,125.82,3.12,126.14,2.44,126.4,1.77,126.61,1.17,126.73,0.8,126.73,0.82,126.6,1.21,126.39,1.83,126.16,2.52,125.92,3.23,125.69,3.94,125.46,4.65,125.26,5.37,125.12,6.1,125.08,6.82,125.17,7.51,125.43,8.11,125.88,8.55,126.47,8.76,127.13,8.74,127.8,8.53,128.45,8.2,129.06,7.78,129.61,7.29,130.1,6.74,130.55,6.15,130.98,5.55,131.41,5.0,131.88,4.63,132.4,4.55,132.97,4.75,133.57,5.11,134.18,5.53,134.79,5.95,135.41,6.38,136.03,6.77,136.67,7.07,137.34,7.22,138.04,7.2,138.76,7.08,139.49,6.91,140.22,6.74,140.94,6.56,141.63,6.37,142.18,6.11,142.47,5.75,142.42,5.26,142.1,4.71,141.64,4.16,141.12,3.63,140.57,3.13,140.01,2.63,139.46,2.12,138.93,1.59,138.44,1.03,138.01,0.43,137.68,-0.22,137.49,-0.9,137.45,-1.61,137.6,-2.29,137.92,-2.91,138.39,-3.43,138.98,-3.82,139.64,-4.04,140.34,-4.09,141.03,-3.95,141.66,-3.64,142.19,-3.21,142.61,-2.77,142.94,-2.54,143.25,-2.64,143.62,-3.01,144.11,-3.47,144.7,-3.83,145.36,-4.05,146.06,-4.08,146.75,-3.93,147.37,-3.61,147.9,-3.15,148.29,-2.56,148.51,-1.9,148.55,-1.2,148.42,-0.5,148.14,0.16,147.75,0.79,147.28,1.36,146.77,1.9,146.22,2.41,145.67,2.92,145.11,3.42,144.57,3.94,144.07,4.47,143.64,4.99,143.33,5.44]; // "thank you", one line
const main = $('main'), tsvg = $('#thread'), tp = $('#tp'), tbar = $('#tbar'), tip = $('#tip');
let TL = 0, tab = [], at = 0, sigAt = 1e9, spin = 0;
const cr = p => { // centripetal Catmull-Rom through points
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; const D = (a, b) => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])) || 1e-3;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, q = D(a, b), r = D(b, c), s = D(c, e);
    const f = (b0, k) => i ? (q * q * c[k] - r * r * a[k] + (2 * q * q + 3 * q * r + r * r) * b[k]) / (3 * q * (q + r)) : b[k], g = k => p[i + 2] ? (s * s * b[k] - r * r * e[k] + (2 * s * s + 3 * s * r + r * r) * c[k]) / (3 * s * (s + r)) : c[k];
    d += `C${f(0, 0).toFixed(1)} ${f(0, 1).toFixed(1)} ${g(0).toFixed(1)} ${g(1).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } return d; };
const rest = el => { const a = [el, el.closest('.ln>span')].filter(Boolean), s = a.map(e => e.style.transform); a.forEach(e => { e.style.transform = 'none'; }); const q = el.getBoundingClientRect(); a.forEach((e, i) => { e.style.transform = s[i]; }); return q; };
function weave() {
  const M = main.getBoundingClientRect(), W = M.width, H = main.offsetHeight, pts = []; let sigI = 0, bar = '';
  for (const el of $$('[data-t]', main)) {
    const r = el.dataset.t === 'ring' ? rest(el) : el.getBoundingClientRect(), x = r.left - M.left, y = r.top - M.top, w = r.width, h = r.height, X = x + w / 2, Y = y + h / 2;
    if (el.dataset.t === 'p') pts.push([X, Y]);
    if (el.dataset.t === 'ring') { const R = w * el.dataset.k, l = pts.at(-1), s = Math.atan2(l[1] - Y, l[0] - X) + .5; for (let i = 0; i <= 15; i++) { const a = s + i / 13 * 6.283; pts.push([X + Math.cos(a) * R * (1 + i * .006), Y + Math.sin(a) * R * (1 + i * .006)]); } }
    if (el.dataset.t === 'wave') for (let i = 0; i <= 6; i++) pts.push([W * (i % 2 ? .0 : .0) + W * (.97 - i * .157), Y + (i % 2 ? -1 : 1) * Math.min(80, W * .09)]);
    if (el.dataset.t === 'coil') { const R = phone() ? 9 : small() ? 14 : 23, n = 6; for (let i = 0; i <= n * 8; i++) { const a = -1.57 + i / 8 * 6.283; pts.push([X + Math.cos(a) * R * 1.5, Y + Math.sin(a) * R + i / 8 * R * 1.15]); } }
    if (el.dataset.t === 'bow') { const cx = x + w * .5, cy = y + h * -.02, q = Math.min(w * .17, 112); // two loops and two tails
      for (const [a, b] of [[1.5, -1.1], [.25, -.1], [-.9, -.95], [-1.45, -.35], [-1, .2], [0, 0], [1, -.95], [1.5, -.3], [.95, .25], [0, .02], [-.25, .2], [-.2, .5], [-.75, 1.1]]) pts.push([cx + a * q, cy + b * q]); }
    if (el.dataset.t === 'sig') { const k = w / 153, ox = x + k * 2, oy = y + k * 13; sigI = pts.length; for (let i = 0; i < SIG.length; i += 2) pts.push([ox + SIG[i] * k, oy + SIG[i + 1] * k]); bar = `M${ox + k} ${oy - 4 * k}L${ox + 8 * k} ${oy - 4 * k}`; }
  }
  tsvg.setAttribute('viewBox', `0 0 ${W} ${H}`); tsvg.style.height = H + 'px';
  if (sigI) { tp.setAttribute('d', cr(pts.slice(0, sigI + 1))); sigAt = tp.getTotalLength(); }
  tp.setAttribute('d', cr(pts)); tbar.setAttribute('d', bar); TL = tp.getTotalLength();
  const g = $('#tg'); g.setAttribute('y2', H); g.innerHTML = $$('[data-tc]').map(s => { const a = (s.offsetTop) / H, b = (s.offsetTop + s.offsetHeight) / H; return `<stop offset="${a}" stop-color="${s.dataset.tc}"/><stop offset="${b}" stop-color="${s.dataset.tc}"/>`; }).join('');
  tab = []; let m = -1; const N = 420; for (let i = 0; i <= N; i++) { const q = tp.getPointAtLength(TL * i / N); m = Math.max(m, q.y); tab.push(m); }
  tp.style.strokeDasharray = `${TL} ${TL + 10}`; const bl = tbar.getTotalLength(); tbar.style.strokeDasharray = `${bl} ${bl + 20}`; tbar.dataset.l = bl;
  if (calm) { tp.style.strokeDashoffset = 0; tip.style.display = 'none'; } else pull(0);
}
const reach = y => { let a = 0, b = tab.length - 1; while (a < b) { const m = (a + b + 1) >> 1; tab[m] <= y ? a = m : b = m - 1; } return TL * a / (tab.length - 1); };
let lastDraw = -1;
function pull(dt) {
  if (!TL) return; const M = main.getBoundingClientRect(), end = scrollY + innerHeight > document.documentElement.scrollHeight - innerHeight * .55;
  let to = end ? TL : Math.min(reach(innerHeight * .7 - M.top), sigAt);
  const gap = to - at, cap = (at >= sigAt - 2 && gap > 0 ? 1500 * Math.max(.5, innerWidth / 1100) : 5200) * dt; at += gsap.utils.clamp(-cap * 2, cap, gap * (1 - Math.exp(-dt * 5)));
  if (Math.abs(at - lastDraw) < .3) return; spin += (at - lastDraw) * .5; lastDraw = at;
  tp.style.strokeDashoffset = TL - at; const q = tp.getPointAtLength(at); tip.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${spin.toFixed(1)}) scale(${phone() ? .7 : 1})`);
  tip.style.fill = TIP.find(t => q.y < t[0])?.[1] || '#fff'; tbar.style.strokeDashoffset = at > TL - 60 ? 0 : tbar.dataset.l * 1.05; petals.forEach(f => { f.style.rotate = (scrollY * .12).toFixed(1) + 'deg'; });
}
const petals = $$('.logo .fl'); let TIP = []; const tips = () => { TIP = $$('[data-tc]').map(s => [s.offsetTop + s.offsetHeight, s.dataset.tc]); };
tbar.style.transition = 'stroke-dashoffset .5s';

/* ---------- drifting petals ---------- */
const cv = $('#air'), cx2 = cv.getContext('2d'), petal = new Path2D($('#fl path').getAttribute('d')); let bits = [], dpr = 1, secs = [], mouse = {x: -999, y: -999}, lastY = scrollY, vel = 0;
function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; const n = small() ? 13 : 26; bits = Array.from({length: n}, (_, i) => ({x: Math.random() * innerWidth, y: Math.random() * innerHeight, z: .35 + Math.random() * .9, r: Math.random() * 6.28, s: (Math.random() - .5) * .5, line: i % 3 === 0, p: Math.random() * 9})); secs = $$('[data-air]').map(s => [s.offsetTop, s.offsetTop + s.offsetHeight, s.dataset.air, !!s.dataset.wind]); }
function air(t, dt) {
  const sy = scrollY; vel += ((sy - lastY) - vel) * .12; lastY = sy; cx2.setTransform(dpr, 0, 0, dpr, 0, 0); cx2.clearRect(0, 0, innerWidth, innerHeight);
  for (const b of bits) {
    const s = secs.find(q => b.y + sy < q[1]) || secs.at(-1), wind = s[3];
    b.x += ((wind ? 150 : 10) * b.z + Math.sin(t * .5 + b.p) * 12) * dt; b.y += (wind ? 6 : 16) * b.z * dt - vel * b.z * .35; b.r += (b.s + (wind ? 2.2 : 0)) * dt + vel * .002;
    const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy); if (d < 130) { b.x += dx / d * (130 - d) * 3 * dt; b.y += dy / d * (130 - d) * 3 * dt; }
    if (b.x > innerWidth + 50) b.x = -50; if (b.x < -60) b.x = innerWidth + 40; if (b.y > innerHeight + 50) b.y = -50; if (b.y < -60) b.y = innerHeight + 40;
    const k = b.z * (phone() ? .12 : .17); cx2.save(); cx2.translate(b.x, b.y); cx2.rotate(b.r); cx2.scale(k, k); cx2.globalAlpha = .16 + b.z * .3; if (b.line) { cx2.strokeStyle = s[2]; cx2.lineWidth = 9; cx2.stroke(petal); } else { cx2.fillStyle = s[2]; cx2.fill(petal); } cx2.restore();
  }
}
addEventListener('pointermove', e => { mouse = {x: e.clientX, y: e.clientY}; }, {passive: true});

/* ---------- scroll: menu bar, headline reveals, parallax ---------- */
const nav = $('.nav'), stuck = () => nav.classList.toggle('stuck', scrollY > 60); addEventListener('scroll', stuck, {passive: true}); stuck();
$$('.links a').forEach(a => { const s = $(a.getAttribute('href')); ScrollTrigger.create({trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: q => q.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')}); });

function motion() {
  if (calm) return;
  gsap.set('.pill img, .cx img', {transition: 'none'});
  if (window.Lenis && hover) { lenis = new Lenis({lerp: .11}); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  // hero: lines rise, products drop in, ring light flickers on
  const ring = $('#ring'); ring.classList.add('off');
  gsap.timeline({defaults: {ease: 'power4.out'}}).from('.hero h1 .ln>span', {yPercent: 112, rotate: 5, transformOrigin: '0 100%', duration: 1.25, stagger: .11}, .1)
    .from('.fly img', {y: -innerHeight * .8, rotate: 50, duration: 1.3, stagger: .1, ease: 'bounce.out'}, .5).from('.hero .say>*', {y: 36, opacity: 0, duration: .9, stagger: .1}, .8)
    .add(() => ring.classList.remove('off'), 1.5).add(() => ring.classList.add('off'), 1.58).add(() => ring.classList.remove('off'), 1.74);
  $$('.fly').forEach(f => { const d = +f.dataset.depth; gsap.to(f, {y: d * -6, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}}); if (hover) addEventListener('pointermove', e => gsap.to($('img', f), {x: (e.clientX / innerWidth - .5) * d, rotate: (e.clientX / innerWidth - .5) * d * .25, duration: 1.1, ease: 'power3.out', overwrite: 'auto'}), {passive: true}); });
  // headlines: the soft line comes from the left, the bold line from below
  $$('.head').forEach(h => { const [a, b] = $$('.ln>span', h); gsap.timeline({scrollTrigger: {trigger: h, start: 'top 84%'}}).from(a, {xPercent: -104, duration: 1.15, ease: 'power4.out'}).from(b, {yPercent: 110, rotate: 4, transformOrigin: '0 100%', duration: 1.1, ease: 'power4.out'}, .14); });
  // pills grow, then the product pops out
  const its = $$('.it'); gsap.timeline({scrollTrigger: {trigger: rail, start: 'top 72%'}}).from($$('.pill'), {scaleY: .12, transformOrigin: '50% 100%', duration: 1, stagger: .08, ease: 'power4.out'}).from($$('.pill img'), {scale: .2, yPercent: 40, opacity: 0, transformOrigin: '50% 100%', duration: .9, stagger: .08, ease: 'back.out(1.8)', clearProps: 'transform,opacity,transition'}, .22).from($$('.it .tx'), {opacity: 0, y: 22, duration: .7, stagger: .08}, .4);
  // night opens like a sunrise
  gsap.fromTo('.nightbg', {clipPath: 'circle(8% at 30% 62%)'}, {clipPath: 'circle(142% at 30% 50%)', ease: 'power1.in', scrollTrigger: {trigger: '.sun', start: 'top 92%', end: 'top 12%', scrub: true}});
  gsap.from('.disc', {yPercent: 34, scale: .6, ease: 'none', scrollTrigger: {trigger: '.sun', start: 'top 90%', end: 'top 5%', scrub: true}}); gsap.from('.sun .tx>:not(h2)', {y: 40, opacity: 0, stagger: .09, duration: .8, ease: 'power3.out', scrollTrigger: {trigger: '.sun .tx', start: 'top 55%'}});
  gsap.from('#list li', {clipPath: 'inset(0 100% 0 0)', duration: 1, stagger: .06, ease: 'power4.out', clearProps: 'clipPath', scrollTrigger: {trigger: '#list', start: 'top 82%'}});
  gsap.from('#stage', {scaleY: .3, transformOrigin: '50% 100%', duration: 1.2, ease: 'power4.out', clearProps: 'transform', scrollTrigger: {trigger: '#stage', start: 'top 97%'}});
  // tabletop: each thing lands from its own side
  [['.c-belt img', {y: 130, rotate: -7}], ['.c-comb>img', {y: -170, rotate: 16}], ['.c-dry img', {x: -200, rotate: -30}], ['.c-str img', {x: 200, rotate: 24}]].forEach(([s, v]) => gsap.from(s, {...v, opacity: 0, duration: 1.3, ease: 'power4.out', clearProps: 'transform,opacity,transition', scrollTrigger: {trigger: s, start: 'top 86%'}}));
  gsap.to('.badge .shape', {rotate: 90, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: {trigger: '.badge', start: 'top bottom', end: 'bottom top', scrub: 1}}); gsap.from('.badge img', {yPercent: 42, rotate: -18, duration: 1.3, ease: 'back.out(1.5)', scrollTrigger: {trigger: '.badge', start: 'top 62%'}});
  $$('.how li').forEach(l => gsap.timeline({scrollTrigger: {trigger: l, start: 'top 74%'}}).from($('.bead', l), {scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.9)'}).from($('div', l), {x: 60, opacity: 0, duration: .9, ease: 'power3.out'}, .2));
  $$('.scal').forEach((s, i) => gsap.fromTo(s, {'--sx': i % 2 ? '-110px' : '110px'}, {'--sx': i % 2 ? '110px' : '-110px', ease: 'none', scrollTrigger: {trigger: s, start: 'top bottom', end: 'top top', scrub: true}}));
  // buttons lean towards the pointer
  if (hover) document.addEventListener('pointermove', e => { const b = e.target.closest?.('.btn'); if (!b) return; const r = b.getBoundingClientRect(); gsap.to(b, {x: (e.clientX - r.left - r.width / 2) * .16, y: (e.clientY - r.top - r.height / 2) * .26, duration: .4}); if (!b._m) { b._m = 1; b.addEventListener('pointerleave', () => gsap.to(b, {x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)'})); } });
}
function sunAt() { const b = $('.hero .burst'), r = rest($('#ring')), h = $('.hero').getBoundingClientRect(); b.style.left = r.left - h.left + r.width / 2 + 'px'; b.style.top = r.top - h.top + r.height / 2 + 'px'; }
function layout() { sunAt(); weave(); tips(); size(); }
let rz, lw = 0; new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { sunAt(); weave(); tips(); ScrollTrigger.refresh(); secs = $$('[data-air]').map(s => [s.offsetTop, s.offsetTop + s.offsetHeight, s.dataset.air, !!s.dataset.wind]); if (innerWidth !== lw) { lw = innerWidth; size(); } lastDraw = -1; }, 160); }).observe(main);
(document.fonts?.ready || Promise.resolve()).then(() => { layout(); motion(); ScrollTrigger.refresh(); if (calm) { air(0, 0); tbar.style.strokeDashoffset = 0; } else gsap.ticker.add((t, d) => { if (document.hidden) return; const dt = Math.min(d / 1000, .05); pull(dt); air(t, dt); }); });
window.__sc = {message, total: () => total(), thread: () => ({at, TL, sigAt})};
})();
