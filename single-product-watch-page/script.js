
/* ================= Palette, state, data ================= */
const C = { mist: '#eaeeee', silver: '#bcc4cb', navy: '#253038', tang: '#ff964b', ink: '#161d22' };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) document.documentElement.classList.add('rm');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* localStorage, guarded */
const KEY = 'waatch:state', mem = {};
let state = { view: 'landing', ed: 'men', strap: 0, qty: 1, order: null };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { } };
const ED = {
    men: { name: 'Men’s 44mm', sub: 'Titanium / Slate', price: 449, rows: [['Case', '44 mm titanium'], ['Thickness', '12.4 mm'], ['Weight', '52 g'], ['Strap sizing', 'Fits 150–220 mm wrists'], ['Battery', '14 days'], ['Included SaaS', 'waatch OS Pro · 12 months']] },
    women: { name: 'Women’s 38mm', sub: 'Brushed steel / Mist', price: 399, rows: [['Case', '38 mm brushed steel'], ['Thickness', '10.8 mm'], ['Weight', '41 g'], ['Strap sizing', 'Fits 120–190 mm wrists'], ['Battery', '10 days'], ['Included SaaS', 'waatch OS Plus · 12 months']] }
};
const STRAPS = { men: [['Slate silicone', 0, '#3d4a54'], ['Titanium link', 60, '#9aa5ad'], ['Tangerine sport', 0, C.tang]], women: [['Mist silicone', 0, '#cfd6da'], ['Steel mesh', 50, '#b3bcc3'], ['Tangerine sport', 0, C.tang]] };
const strapHex = () => STRAPS[state.ed][state.strap][2];

/* ================= SVG illustrations (gallery / slider / fallback) ================= */
function face(mode, ed, strap) {
    const w = ed === 'women', dial = mode === 'night' ? C.navy : (w ? C.mist : C.navy), ink = dial === C.mist ? C.navy : C.mist, r = w ? 62 : 70; let s = `<svg viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${mode} dial, ${w ? 'women’s' : 'men’s'} edition"><rect x="${w ? 78 : 72}" y="0" width="${w ? 44 : 56}" height="95" rx="10" fill="${strap}"/><rect x="${w ? 78 : 72}" y="165" width="${w ? 44 : 56}" height="95" rx="10" fill="${strap}"/><circle cx="100" cy="130" r="${r + 7}" fill="${w ? '#d5dbe0' : '#8f9aa3'}"/><circle cx="100" cy="130" r="${r}" fill="${dial}"/>`;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = Math.sin(a), y = -Math.cos(a); s += `<line x1="${100 + x * r * .84}" y1="${130 + y * r * .84}" x2="${100 + x * r * .94}" y2="${130 + y * r * .94}" stroke="${ink}" stroke-width="${i % 3 ? 1.5 : 3}"/>` }
    if (mode === 'chrono') s += [[80, 130], [120, 130], [100, 153]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="none" stroke="${ink}" stroke-opacity=".5"/>`).join('') + `<path d="M100 ${130 - r + 8} A${r - 8} ${r - 8} 0 0 1 ${100 + (r - 8) * .87} ${130 + (r - 8) * .5}" fill="none" stroke="${C.tang}" stroke-width="4"/>`;
    if (mode === 'health') s += `<circle cx="100" cy="130" r="${r - 12}" fill="none" stroke="${ink}" stroke-opacity=".2" stroke-width="5"/><circle cx="100" cy="130" r="${r - 12}" fill="none" stroke="${C.tang}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(r - 12) * 4.4} 999" transform="rotate(-90 100 130)"/><text x="100" y="158" text-anchor="middle" font-family="JetBrains Mono" font-size="14" fill="${ink}">72 bpm</text>`;
    const hc = mode === 'night' ? C.tang : ink;
    s += `<line x1="100" y1="130" x2="100" y2="${130 - r * .5}" stroke="${hc}" stroke-width="4" stroke-linecap="round" transform="rotate(300 100 130)"/><line x1="100" y1="130" x2="100" y2="${130 - r * .78}" stroke="${hc}" stroke-width="3" stroke-linecap="round" transform="rotate(60 100 130)"/><line x1="100" y1="140" x2="100" y2="${130 - r * .82}" stroke="${C.tang}" stroke-width="1.5" transform="rotate(170 100 130)"/><circle cx="100" cy="130" r="4" fill="${C.tang}"/></svg>`; return s;
}
const side = (ed, st) => `<svg viewBox="0 0 300 200" role="img" aria-label="Side profile"><rect x="0" y="86" width="105" height="28" rx="8" fill="${st}"/><rect x="195" y="86" width="105" height="28" rx="8" fill="${st}"/><rect x="104" y="58" width="92" height="${ed === 'women' ? 78 : 84}" rx="10" fill="${ed === 'women' ? '#d5dbe0' : '#8f9aa3'}"/><rect x="108" y="52" width="84" height="8" rx="4" fill="${C.mist}" fill-opacity=".5"/><rect x="196" y="84" width="10" height="18" rx="3" fill="${C.tang}"/><rect x="116" y="${ed === 'women' ? 136 : 142}" width="68" height="8" rx="3" fill="${C.ink}"/><text x="150" y="182" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="${C.silver}">${ed === 'women' ? '10.8' : '12.4'} mm</text></svg>`;
const band = st => `<svg viewBox="0 0 200 260" role="img" aria-label="Strap detail"><rect x="62" y="8" width="76" height="244" rx="14" fill="${st}"/>${[60, 90, 120, 150, 180].map(y => `<circle cx="100" cy="${y}" r="5" fill="${C.ink}" fill-opacity=".45"/>`).join('')}<rect x="54" y="214" width="92" height="12" rx="4" fill="${C.silver}"/></svg>`;
const back = ed => `<svg viewBox="0 0 200 260" role="img" aria-label="Caseback"><circle cx="100" cy="130" r="${ed === 'women' ? 66 : 74}" fill="${ed === 'women' ? '#d5dbe0' : '#8f9aa3'}"/><circle cx="100" cy="130" r="${ed === 'women' ? 50 : 58}" fill="${C.ink}"/>${[[88, 118], [112, 118], [88, 142], [112, 142]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${C.tang}"/>`).join('')}<text x="100" y="236" text-anchor="middle" font-family="JetBrains Mono" font-size="11" fill="${C.silver}">HR · SpO₂ · ECG</text></svg>`;
const MODES = [['chrono', 'Chrono'], ['health', 'Health'], ['minimal', 'Minimal'], ['night', 'Night']];

/* ================= Three.js watch (procedural, layered for explode) ================= */
function fresh(sel) { const o = $(sel), n = o.cloneNode(false); o.replaceWith(n); return n }
function makeWatch(cv, ed, strapColor) {
    let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { return null }
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
    sc.add(new THREE.AmbientLight(0xffffff, .75));
    const dl = new THREE.DirectionalLight(0xffffff, 1.2); dl.position.set(3, 4, 6); sc.add(dl);
    const pl = new THREE.PointLight(0xff964b, 1.6, 25); pl.position.set(-5, -3, 4); sc.add(pl);
    const root = new THREE.Group(); sc.add(root);
    const S = { ed, strap: strapColor, ex: 0, ry: -.45, rx: .18, scr: 0 }; let L, hh, mh, sh, run = true, raf, dead = false;
    const ac = new AbortController(), sig = { signal: ac.signal };
    const M = (c, m = .85, r = .3) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
    function dialTex() {
        const w = S.ed === 'women', c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), ink = w ? C.navy : C.mist;
        x.fillStyle = w ? C.mist : C.navy; x.fillRect(0, 0, 512, 512); x.strokeStyle = ink; x.fillStyle = ink; x.textAlign = 'center';
        for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, l = i % 5 ? 12 : 28; x.lineWidth = i % 5 ? 2 : 5; x.beginPath(); x.moveTo(256 + Math.sin(a) * (236 - l), 256 - Math.cos(a) * (236 - l)); x.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); x.stroke() }
        x.font = '700 22px sans-serif'; x.fillText('W A A T C H', 256, 170); x.font = '500 20px monospace'; x.fillText('CHRONO', 256, 200);
        x.lineWidth = 3;[[170, 290], [342, 290], [256, 368]].forEach(p => { x.globalAlpha = .5; x.beginPath(); x.arc(p[0], p[1], 42, 0, 7); x.stroke() }); x.globalAlpha = 1;
        x.strokeStyle = C.tang; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.arc(256, 256, 206, -Math.PI / 2, Math.PI * .35); x.stroke();
        const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
    }
    function build() {
        while (root.children.length) { const o = root.children.pop(); o.traverse(n => { n.geometry && n.geometry.dispose(); if (n.material) { n.material.map && n.material.map.dispose(); n.material.dispose() } }) }
        const w = S.ed === 'women', r = w ? .864 : 1, cc = w ? 0xd5dbe0 : 0x8f9aa3; L = {};
        const G = n => (L[n] = new THREE.Group(), root.add(L[n]), L[n]), rx = m => (m.rotation.x = Math.PI / 2, m);
        G('back').add(rx(new THREE.Mesh(new THREE.CylinderGeometry(r * .9, r * .9, .08, 48), M(0x161d22, .6, .5))));
        G('case').add(rx(new THREE.Mesh(new THREE.CylinderGeometry(r, r, .4, 64), M(cc))));
        [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, y]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.16, .5, .28), M(cc)); l.position.set(x * r * .5, y * r * .95, 0); L.case.add(l) });
        const cw = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .16, 16), M(cc)); cw.rotation.z = Math.PI / 2; cw.position.set(r + .06, .2, 0); L.case.add(cw);
        const dm = new THREE.Mesh(new THREE.CircleGeometry(r * .88, 64), new THREE.MeshStandardMaterial({ map: dialTex(), roughness: .6 })); dm.position.z = .205; G('dial').add(dm);
        const H = G('hands'), hc = w ? 0x253038 : 0xeaeeee, mk = (wd, len, col) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(wd, len, .02), M(col, .4, .4)); m.position.y = len / 2 - .06; p.add(m); p.position.z = .26; H.add(p); return p };
        hh = mk(.07, r * .5, hc); mh = mk(.05, r * .76, hc); sh = mk(.018, r * .82, 0xff964b);
        const bz = new THREE.Mesh(new THREE.TorusGeometry(r * .94, .07, 16, 80), M(w ? 0xbcc4cb : 0x253038, .8, .3)); bz.position.z = .22; G('bezel').add(bz);
        const ar = new THREE.Mesh(new THREE.TorusGeometry(r * .87, .013, 8, 80), new THREE.MeshBasicMaterial({ color: 0xff964b })); ar.position.z = .27; L.bezel.add(ar);
        const cr = rx(new THREE.Mesh(new THREE.CylinderGeometry(r * .9, r * .9, .04, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .14, roughness: 0, metalness: 0, clearcoat: 1 }))); cr.position.z = .32; G('glass').add(cr);
        const sw = w ? .62 : .82, sm = new THREE.MeshStandardMaterial({ color: S.strap, roughness: .7, metalness: .05 });
        [1, -1].forEach(d => { const s = new THREE.Mesh(new THREE.BoxGeometry(sw, 1.6, .1), sm); s.position.set(0, d * (r + .72), -.16); s.rotation.x = -d * .32; G(d > 0 ? 'st1' : 'st2').add(s) });
        root.scale.setScalar(1); setEx(S.ex);
    }
    function setEx(e) {
        S.ex = e; const o = { case: -.35, dial: .25, hands: .7, bezel: 1.15, glass: 1.7 };
        L.back.position.z = -.24 - e; Object.keys(o).forEach(k => L[k].position.z = o[k] * e); L.st1.position.set(0, .55 * e, -.5 * e); L.st2.position.set(0, -.55 * e, -.5 * e)
    }
    function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, w / h < 1 ? 9 / (w / h) * .82 : 9); cam.updateProjectionMatrix() }
    function frame(t) {
        if (dead) return; raf = requestAnimationFrame(frame); if (!run) return;
        const sway = reduce ? 0 : Math.sin(t * .0007) * .18, d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, mi = d.getMinutes() + sec / 60, hr = d.getHours() % 12 + mi / 60;
        root.rotation.y += (S.ry + S.scr + sway - root.rotation.y) * .1; root.rotation.x += (S.rx - root.rotation.x) * .1;
        hh.rotation.z = -hr / 12 * 6.2832; mh.rotation.z = -mi / 60 * 6.2832; sh.rotation.z = -sec / 60 * 6.2832; R.render(sc, cam);
    }
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId) }, sig);
    cv.addEventListener('pointermove', e => { if (!drag) return; S.ry += (e.clientX - drag[0]) * .01; S.rx = Math.max(-.9, Math.min(.9, S.rx + (e.clientY - drag[1]) * .008)); drag = [e.clientX, e.clientY] }, sig);
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => drag = null, sig));
    cv.addEventListener('dblclick', () => { S.ry = -.45; S.rx = .18 }, sig);
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key]; if (k) { e.preventDefault(); S.ry += k[0]; S.rx = Math.max(-.9, Math.min(.9, S.rx + k[1])) } }, sig);
    const ro = new ResizeObserver(size); ro.observe(cv); const io = new IntersectionObserver(a => run = a[0].isIntersecting); io.observe(cv);
    build(); size(); raf = requestAnimationFrame(frame);
    return {
        setEdition(e) { S.ed = e; build() }, setStrap(c) { S.strap = c; build() }, setExplode: setEx, setScroll(v) { S.scr = v },
        dispose() { dead = true; cancelAnimationFrame(raf); ac.abort(); ro.disconnect(); io.disconnect(); R.dispose() }
    };
}

/* ================= Landing view ================= */
let W1, sw1, ctx;
const CALL = [[0, () => 'Assembled — ' + (state.ed === 'men' ? '44 mm titanium' : '38 mm brushed steel')], [.18, () => 'Sapphire crystal · domed, scratch-proof'], [.36, () => 'Bezel · tangerine tachymeter ring'], [.52, () => 'Dial & hands · 1.5" AMOLED, 1,000 nits'], [.7, () => 'Case · optical HR, SpO₂ & ECG sensors'], [.86, () => 'Caseback · wireless charging, 14-day battery']];
function initLanding() {
    const cv = fresh('#cv1'); W1 = makeWatch(cv, state.ed, strapHex());
    if (!W1) { cv.classList.add('hidden'); const f = $('#fb1'); f.classList.remove('hidden'); f.innerHTML = `<div class="w-56">${face('chrono', state.ed, strapHex())}</div>` }
    /* slider */
    const sl = [...MODES.map(m => [m[1] + ' dial', face(m[0], state.ed, strapHex())]), ['Men’s edition', face('chrono', 'men', STRAPS.men[0][2])], ['Women’s edition', face('health', 'women', STRAPS.women[0][2])], ['Profile', side(state.ed, strapHex())],
    ['Studio · recovery', `<div class="text-center text-mist p-6"><p class="mono text-6xl font-semibold">86</p><p class="text-silver text-sm">recovery score</p><div class="flex items-end gap-1 h-16 mt-4 justify-center">${[40, 55, 35, 70, 60, 85, 86].map(h => `<i style="height:${h}%;width:12px;background:${C.tang};border-radius:3px"></i>`).join('')}</div></div>`],
    ['Studio · cloud backup', `<div class="text-mist p-6 w-full">${[['Watch faces', 100], ['Health data', 94], ['Settings', 100]].map(r => `<p class="text-xs mt-3">${r[0]} <span class="mono float-right">${r[1]}%</span></p><div class="h-2 rounded bg-white/15 mt-1"><div class="h-full rounded bg-tang" style="width:${r[1]}%"></div></div>`).join('')}</div>`]];
    // $('#sw1w').innerHTML = sl.map(s => `<div class="swiper-slide"><div class="card overflow-hidden"><div class="bg-navy h-64 grid place-items-center"><div class="${s[1].startsWith('<svg') ? 'h-56' : 'w-full'}">${s[1]}</div></div><p class="p-4 font-semibold">${s[0]}</p></div></div>`).join('');
    sw1 = new Swiper('#sw1', { slidesPerView: 1.15, spaceBetween: 16, speed: 600, breakpoints: { 640: { slidesPerView: 2.2 }, 1024: { slidesPerView: 3.2 } }, pagination: { el: '#sw1pg', clickable: true }, navigation: { prevEl: '#s1p', nextEl: '#s1n' }, a11y: { enabled: false } });
   
    $('#presets').innerHTML = MODES.map((m, i) => `<button class="chip" data-pre="${m[0]}" aria-pressed="${!i}">${m[1]}</button>`).join('');
    paintSaas();
    ctx = gsap.context(() => {
        if (reduce) return;
        gsap.utils.toArray('#v-landing [data-r]').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
        gsap.from('#spark', { strokeDashoffset: 1, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: '#spark', start: 'top 90%', once: true } });
        gsap.utils.toArray('#v-landing [data-count]').forEach(el => { const to = +el.dataset.count, o = { v: 0 }; ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.5, onUpdate: () => el.textContent = Math.round(o.v) }) }) });
        gsap.from('#show h1', { y: 40, opacity: 0, duration: 1 });
        ScrollTrigger.create({
            trigger: '#show', start: 'top top', end: '+=250%', pin: true, scrub: .6, onUpdate: s => {
                const p = s.progress; W1 && (W1.setScroll(p * Math.PI * 1.4), W1.setExplode(Math.min(1, Math.max(0, (p - .12) / .6))));
                let i = 0; CALL.forEach((c, k) => { if (p >= c[0]) i = k }); $('#callout').textContent = CALL[i][1](); $('#pbar').style.width = p * 100 + '%';
            }
        });
    });
    if (reduce) $('#callout').textContent = CALL[0][1]();
}
function paintSaas() {
    const days = state.ed === 'men' ? 14 : 10; $('#batNote').textContent = '≈ ' + (days - 2) + ' days left';
    $('#batBars').innerHTML = Array.from({ length: 14 }, (_, i) => { const h = Math.max(4, 100 - i * (100 / days)); return `<i style="flex:1;height:${h}%;background:${i < days ? C.tang : C.silver};opacity:${i < days ? 1 : .3};border-radius:3px"></i>` }).join('');
    const m = ($('#presets .chip[aria-pressed=true]') || { dataset: { pre: 'chrono' } }).dataset.pre; $('#presetFace').innerHTML = face(m, state.ed, strapHex());
}
function teardownLanding() { ctx && ctx.revert(); W1 && W1.dispose(); sw1 && sw1.destroy(true, true); W1 = sw1 = ctx = null }

/* ================= Product view ================= */
let W2, gal, tab = 'gal';
const VIEWS = ['Front', 'Health', 'Profile', 'Strap', 'Caseback'];
const galSlides = () => { const e = state.ed, s = strapHex(); return [face('chrono', e, s), face('health', e, s), side(e, s), band(s), back(e)] };
function initProduct() {
    gal = new Swiper('#gal', { speed: 600, spaceBetween: 10, navigation: { prevEl: '#gp', nextEl: '#gn' }, on: { slideChange: s => $$('#thumbs .chip').forEach((b, i) => b.setAttribute('aria-pressed', i === s.activeIndex)) } });
    tab = 'gal'; setTab('gal'); renderProduct();
}
function setTab(t) {
    tab = t; $$('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === t));
    $('#galBox').classList.toggle('hidden', t !== 'gal'); $('#p3dBox').classList.toggle('hidden', t !== 'p3d');
    if (t === 'p3d' && !W2) { const cv = fresh('#cv2'); W2 = makeWatch(cv, state.ed, strapHex()); if (!W2) { $('#p3dBox').innerHTML = `<div class="h-full grid place-items-center"><div class="w-48">${face('chrono', state.ed, strapHex())}</div></div>` } }
    if (t === 'gal') gal && gal.update();
}
function renderProduct() {
    const e = ED[state.ed], st = STRAPS[state.ed][state.strap];
    $('#crumb').textContent = e.name; $('#pTitle').textContent = e.name; $('#pSub').textContent = e.sub; $('#pPrice').textContent = money(e.price);
    $('#specs').innerHTML = e.rows.map(r => `<div class="flex justify-between gap-4 py-2 border-b border-navy/20"><dt class="text-navy/70">${r[0]}</dt><dd class="mono text-right">${r[1]}</dd></div>`).join('');
    $('#straps').innerHTML = STRAPS[state.ed].map((s, i) => `<button class="chip flex items-center gap-2" data-strap="${i}" aria-pressed="${i === state.strap}"><span class="w-4 h-4 rounded-full border border-navy/40" style="background:${s[2]}"></span>${s[0]}${s[1] ? ` <span class="mono text-xs">+$${s[1]}</span>` : ''}</button>`).join('');
    $('#qv').textContent = state.qty;
    // $('#galW').innerHTML = galSlides().map((s, i) => `<div class="swiper-slide"><div class="h-[400px] grid place-items-center p-6"><div class="h-full">${s}</div></div></div>`).join(''); gal.update();
    $('#thumbs').innerHTML = VIEWS.map((v, i) => `<button class="chip !px-3 !py-1 text-sm" data-th="${i}" aria-pressed="${i === gal.activeIndex}">${v}</button>`).join('');
    W2 && (W2.setEdition(state.ed), W2.setStrap(st[2]));
    renderOrder();
}
const calc = () => { const e = ED[state.ed], st = STRAPS[state.ed][state.strap], unit = e.price + st[1], sub = unit * state.qty, tax = Math.round(sub * .07 * 100) / 100; return { e, st, unit, sub, tax, total: sub + tax } };
function renderOrder() {
    const o = state.order, c = calc();
    if (o) {
        const oe = ED[o.ed], os = STRAPS[o.ed][o.strap];
        $('#order').innerHTML = `<p class="mono text-xs text-tang uppercase tracking-widest">✓ Reservation confirmed</p><h2 class="text-2xl font-bold mt-1">Thank you — #<span class="mono">${o.id}</span></h2>
    <p class="text-silver text-sm mt-1">${o.qty} × ${oe.name} · ${os[0]} · includes ${oe.rows[5][1]}</p><p class="mono text-3xl font-semibold mt-3">${money(o.total)}</p><p class="text-xs text-silver mt-1">Reserved ${new Date(o.date).toLocaleDateString()}. No payment taken in this demo.</p>
    <button id="editOrder" class="btn btn-o mt-4 !py-2 text-mist">Edit / cancel reservation</button>`; return
    }
    $('#order').innerHTML = `<h2 class="text-xl font-bold">Order summary</h2><dl class="mt-3 text-sm space-y-1.5">
    <div class="flex justify-between"><dt>${c.e.name} × ${state.qty}</dt><dd class="mono">${money(c.e.price * state.qty)}</dd></div>
    <div class="flex justify-between"><dt>${c.st[0]}</dt><dd class="mono">${c.st[1] ? money(c.st[1] * state.qty) : 'Included'}</dd></div>
    <div class="flex justify-between"><dt>${c.e.rows[5][1]}</dt><dd class="mono">Included</dd></div>
    <div class="flex justify-between"><dt>Shipping</dt><dd class="mono">Free</dd></div>
    <div class="flex justify-between"><dt>Est. tax (7%)</dt><dd class="mono">${money(c.tax)}</dd></div>
    <div class="flex justify-between text-lg font-bold border-t border-white/20 pt-2 mt-2"><dt>Total</dt><dd class="mono">${money(c.total)}</dd></div></dl>
    <button id="reserve" class="btn btn-t w-full mt-4">Reserve now</button>`;
}
function teardownProduct() { W2 && W2.dispose(); gal && gal.destroy(true, true); W2 = gal = null }

/* ================= View switching & events ================= */
let cur = null;
function show(v, sec) {
    if (!['landing', 'product'].includes(v)) v = 'landing';
    if (cur !== v) {
        cur === 'landing' ? teardownLanding() : cur === 'product' && teardownProduct();
        $('#v-landing').classList.toggle('hidden', v !== 'landing'); $('#v-product').classList.toggle('hidden', v !== 'product');
        cur = v; state.view = v; save(); if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
        v === 'landing' ? initLanding() : initProduct();
        $('#cta').textContent = v === 'landing' ? 'Explore Editions' : 'Order Now'; scrollTo(0, 0); syncEd();
    }
    if (sec) setTimeout(() => { const t = $('#' + sec); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) }, 120);
    $('#mnav').classList.add('hidden'); $('#mnav').classList.remove('flex');
}
function syncEd() { $$('[data-ed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ed === state.ed)) }
function setEd(ed) {
    state.ed = ed; state.strap = Math.min(state.strap, 2); save(); syncEd();
    if (cur === 'landing') { W1 && W1.setEdition(ed); W1 && W1.setStrap(strapHex()); paintSaas(); $('#callout').textContent = CALL[0][1]() } else renderProduct();
}
document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.pick) { state.ed = t.dataset.pick; state.strap = 0; save() }
    if (t.dataset.go) { show(t.dataset.go, t.dataset.sec); if (t.dataset.go === 'product' && cur === 'product') { syncEd(); renderProduct() } return }
    if (t.dataset.ed) return setEd(t.dataset.ed);
    if (t.dataset.strap) { state.strap = +t.dataset.strap; save(); renderProduct(); W1 && W1.setStrap(strapHex()) }
    if (t.dataset.tab) setTab(t.dataset.tab);
    if (t.dataset.th) gal.slideTo(+t.dataset.th);
    if (t.dataset.pre) { $$('#presets .chip').forEach(b => b.setAttribute('aria-pressed', b === t)); paintSaas() }
    if (t.id === 'qm') { state.qty = Math.max(1, state.qty - 1); save(); renderProduct() }
    if (t.id === 'qp') { state.qty = Math.min(5, state.qty + 1); save(); renderProduct() }
    if (t.id === 'reserve') { const c = calc(); state.order = { id: 'WT-' + Date.now().toString(36).toUpperCase().slice(-6), ed: state.ed, strap: state.strap, qty: state.qty, total: c.total, date: Date.now() }; save(); renderOrder(); $('#order').scrollIntoView({ block: 'center' }) }
    if (t.id === 'editOrder') { state.order = null; save(); renderOrder() }
    if (t.id === 'exBtn') { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on); W1 && W1.setExplode(on ? 1 : 0) }
    if (t.id === 'cta') cur === 'landing' ? $('#editions').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) : $('#order').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (t.id === 'burger') { const h = $('#mnav').classList.toggle('hidden'); $('#mnav').classList.toggle('flex', !h); t.setAttribute('aria-expanded', !h) }
});
addEventListener('hashchange', () => show(location.hash.slice(1)));
show(['landing', 'product'].includes(location.hash.slice(1)) ? location.hash.slice(1) : state.view);
