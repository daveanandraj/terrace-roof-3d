'use strict';
/* App: controls, camera views, evening light, high-quality render, saving state, render loop. */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- small section icons for the roof cards ---------- */
function roofIcon(k) {
  const roofLine = '<path d="M4 34 L40 14 L76 34" fill="none" stroke="currentColor" stroke-width="2.5"/>';
  const yAt = x => x < 40 ? 34 - (x - 4) * 20 / 36 : 14 + (x - 40) * 20 / 36;
  let inner = '';
  const xs = n => Array.from({ length: n }, (_, i) => 8 + i * 64 / (n - 1));
  if (k === 'pub') inner = '<path d="M22 24 H58 M40 15 V24 M40 24 L28 21 M40 24 L52 21" stroke="currentColor" stroke-width="2" fill="none"/>' + [28, 52].map(x => `<line x1="${x}" y1="24" x2="${x}" y2="31" stroke="currentColor"/><circle cx="${x}" cy="33" r="2.4" fill="#ff9d4d"/>`).join('');
  if (k === 'baffles') inner = xs(12).map(x => { const y = yAt(x) + 1.5, d = Math.max(1, 9 - Math.abs(x - 40) / 4.5); return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + d}" stroke="#9a6a3e" stroke-width="3"/>`; }).join('');
  if (k === 'boxes') inner = [20, 34, 48].map(x => `<rect x="${x}" y="22" width="12" height="7" fill="none" stroke="currentColor" stroke-width="1.6"/>`).join('') + '<rect x="35" y="23" width="10" height="5" fill="#9a6a3e"/>';
  if (k === 'clouds') inner = '<rect x="16" y="24" width="20" height="3" rx="1.5" fill="currentColor"/><rect x="40" y="22" width="22" height="3" rx="1.5" fill="currentColor"/><path d="M18 23 H34 M42 21 H60" stroke="#ffcf8a" stroke-width="2"/>';
  if (k === 'slats') inner = xs(18).map(x => `<line x1="${x}" y1="${yAt(x) + 1.5}" x2="${x}" y2="${yAt(x) + 4}" stroke="#9a6a3e" stroke-width="2.4"/>`).join('');
  if (k === 'louvres') inner = xs(12).map(x => `<line x1="${x - 2}" y1="${yAt(x) + 4}" x2="${x + 2}" y2="${yAt(x) + 1}" stroke="#9a6a3e" stroke-width="2"/>`).join('') + '<path d="M4 34 L40 14 L76 34" fill="none" stroke="#bfe0ea" stroke-width="2.5"/>';
  if (k === 'origami') inner = '<path d="M8 32 L16 26 L24 28 L32 22 L40 24 L48 22 L56 28 L64 26 L72 32" fill="none" stroke="currentColor" stroke-width="2"/>';
  if (k === 'sails') inner = '<path d="M12 26 Q26 32 36 22 Q24 24 12 26 Z M44 22 Q56 30 68 28 Q56 24 44 22 Z" fill="currentColor" opacity=".55"/>';
  if (k === 'kerala') inner = '<path d="M4 34 L40 14 L76 34" fill="none" stroke="#b4562f" stroke-width="4"/>' + xs(9).map(x => `<circle cx="${x}" cy="${yAt(x) + 3.5}" r="1.4" fill="#5a3620"/>`).join('');
  if (k === 'cane') inner = '<path d="M4 34 L40 14 L76 34" fill="none" stroke="#c49a62" stroke-width="4" stroke-dasharray="2 1.5"/>' + [26, 40, 54].map(x => `<line x1="${x}" y1="${yAt(x)}" x2="${x}" y2="26" stroke="currentColor"/><path d="M${x - 4} 29 Q${x} 23 ${x + 4} 29 Z" fill="#c49a62"/>`).join('');
  return `<svg viewBox="0 0 80 40" aria-hidden="true"><line x1="4" y1="38" x2="76" y2="38" stroke="currentColor" opacity=".35"/>${roofLine}${inner}</svg>`;
}

/* ---------- UI ---------- */
$('roofs').innerHTML = Object.entries(ROOFS).map(([k, r], i) => `<button type="button" class="card" data-roof="${k}" aria-pressed="false"><span class="ico">${roofIcon(k)}</span><b><i>${i + 1}</i> ${esc(r.name)}</b><span>${esc(r.line)}</span></button>`).join('');
$('interiors').innerHTML = Object.entries(INTERIORS).map(([k, r]) => `<button type="button" class="card" data-int="${k}" aria-pressed="false"><span class="sw">${r.swatch.map(c => `<i style="background:${c}"></i>`).join('')}</span><b>${esc(r.name)}</b><span>${esc(r.line)}</span></button>`).join('');

function syncUI() {
  document.querySelectorAll('[data-roof]').forEach(b => b.setAttribute('aria-pressed', b.dataset.roof === S.roof));
  document.querySelectorAll('[data-int]').forEach(b => b.setAttribute('aria-pressed', b.dataset.int === S.interior));
  document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('dusk').setAttribute('aria-pressed', S.dusk); $('dusk').textContent = S.dusk ? 'Daytime' : 'Evening';
  $('peek').setAttribute('aria-pressed', S.peek); $('peek').textContent = S.peek ? 'Show roof' : 'Hide roof';
  const R = ROOFS[S.roof], I = INTERIORS[S.interior], z = SZ[R.size];
  $('combo').textContent = `${R.name} + ${I.name}`;
  $('rNote').textContent = R.note; $('iNote').textContent = I.note;
  $('rSpec').innerHTML = R.spec.map(s => `<li>${esc(s)}</li>`).join(''); $('iSpec').innerHTML = I.spec.map(s => `<li>${esc(s)}</li>`).join('');
  $('rName').textContent = R.name; $('iName').textContent = I.name;
  const lo = Math.min(S.lo, S.hi), hi = Math.max(S.lo, S.hi), pitch = Math.atan((hi - lo) / (S.shape === 'gable' ? RG : D)) * 180 / Math.PI;
  $('sLow').textContent = (lo - z.pd - z.rd).toFixed(2) + ' m'; $('sHigh').textContent = (hi - z.pd - z.rd).toFixed(2) + ' m'; $('sPitch').textContent = pitch.toFixed(1) + '°';
  $('lo').value = S.lo; $('hi').value = S.hi; $('loV').textContent = S.lo.toFixed(2) + ' m'; $('hiV').textContent = S.hi.toFixed(2) + ' m';
  $('shape-' + S.shape).checked = true;
}
let roofLights = 0;
function rebuildAll() { GLOWS.length = 1; rebuildRoof(); roofLights = LIGHTS.length; rebuildInterior(); applyLights(); invalidate(); }
function rebuildInt() { LIGHTS.length = roofLights; GLOWS.length = 1; rebuildRoof(); roofLights = LIGHTS.length; rebuildInterior(); applyLights(); invalidate(); }
function save() {
  try { localStorage.setItem('terrace-v2', JSON.stringify({ roof: S.roof, interior: S.interior, lo: S.lo, hi: S.hi, shape: S.shape, dusk: S.dusk })); } catch (e) { }
  const hsh = '#' + S.roof + '-' + S.interior; if (location.hash !== hsh) history.replaceState(null, '', hsh);
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-roof]'); if (r) { S.roof = r.dataset.roof; rebuildAll(); syncUI(); save(); }
  const i = e.target.closest('[data-int]'); if (i) { S.interior = i.dataset.int; rebuildInt(); syncUI(); save(); }
  const v = e.target.closest('[data-v]'); if (v) { goView(v.dataset.v); syncUI(); }
});
$('dusk').addEventListener('click', () => { S.dusk = !S.dusk; setDusk(); syncUI(); save(); });
$('peek').addEventListener('click', () => { S.peek = !S.peek; skinG.visible = !S.peek; invalidate(); syncUI(); });
$('lo').addEventListener('input', e => { S.lo = +e.target.value; rebuildAll(); syncUI(); save(); });
$('hi').addEventListener('input', e => { S.hi = +e.target.value; rebuildAll(); syncUI(); save(); });
document.querySelectorAll('input[name=shape]').forEach(r => r.addEventListener('change', e => { S.shape = e.target.value; rebuildAll(); syncUI(); save(); }));
$('shuffle').addEventListener('click', () => { const rk = Object.keys(ROOFS), ik = Object.keys(INTERIORS); S.roof = rk[Math.random() * rk.length | 0]; S.interior = ik[Math.random() * ik.length | 0]; rebuildAll(); syncUI(); save(); });

/* ---------- evening ---------- */
const lightG = new THREE.Group(); scene.add(lightG);
function applyLights() {
  lightG.clear();
  if (!S.dusk) return;
  const chosen = [], list = LIGHTS.slice().sort((a, b) => b.pri - a.pri);
  for (const l of list) { if (chosen.length >= Q.lights) break; if (chosen.every(c => c.p.distanceTo(l.p) > 1.0)) chosen.push(l); }
  chosen.forEach(l => { const pl = new THREE.PointLight(l.c, l.i * 1.5, l.d * 1.3, 2); pl.position.copy(l.p); lightG.add(pl); });
}
function setDusk() {
  const on = S.dusk;
  if (on) { paintSky('#1b2a4a', '#e8a06a'); scene.fog.color.set('#6d6a78'); sun.color.set('#ffb36b'); sun.intensity = .3; sun.position.set(-16, 3.5, 6); hemi.intensity = .08; renderer.toneMappingExposure = 1.0; scene.environment = null; }
  else { paintSky('#7fb2d6', HZ); scene.fog.color.set(HZ); sun.color.set('#fff1d6'); sun.intensity = 1.9; sun.position.set(-10, 17, 9); hemi.intensity = .3; renderer.toneMappingExposure = .72; scene.environment = ENV; }
  GLOWS.forEach(([m, d, n]) => { m.emissiveIntensity = on ? n : d; });
  applyLights(); invalidate();
}

/* ---------- camera views ---------- */
const VIEWS = {
  over: { fov: 40, pos: [-5.5, D + 8.5, 8], tgt: [4.6, 4, 1.1] },
  eye: { fov: 64, pos: [8.9, 7.3, 1.6], tgt: [1.4, 2.4, 1.75] },
  bar: { fov: 60, pos: [.9, 7.4, 1.6], tgt: [4.6, 2.2, 1.7] },
  section: { fov: 6, pos: [-55, D / 2 + .3, 1.6], tgt: [W / 2, D / 2 + .3, 1.45], near: 57 },
  top: { fov: 35, pos: [W / 2 - 1, D / 2 + .01, 19], tgt: [W / 2 - 1, D / 2, 0] }
};
if (MOBILE) { VIEWS.over.pos = [-8, D + 12, 11]; VIEWS.over.fov = 50; VIEWS.section.fov = 17; VIEWS.top.pos[2] = 26; VIEWS.eye.fov = 72; VIEWS.bar.fov = 70; }
let tw = null;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function goView(name, instant) {
  const was = S.view; S.view = name;
  const v = VIEWS[name], to = { pos: P(...v.pos), tgt: P(...v.tgt), fov: v.fov };
  treesG.visible = name !== 'section'; cam.near = v.near || .05;
  if (instant || reduce.matches || name === 'section' || was === 'section') { cam.position.copy(to.pos); ctl.target.copy(to.tgt); cam.fov = to.fov; cam.updateProjectionMatrix(); tw = null; invalidate(); return; }
  tw = { t0: performance.now(), from: { pos: cam.position.clone(), tgt: ctl.target.clone(), fov: cam.fov }, to };
}
function size() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(r.height, 1); cam.updateProjectionMatrix(); invalidate(); }
new ResizeObserver(size).observe(host);
function loop(now) {
  requestAnimationFrame(loop);
  if (tw) { const k = Math.min((now - tw.t0) / 700, 1), e = k < .5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
    cam.position.lerpVectors(tw.from.pos, tw.to.pos, e); ctl.target.lerpVectors(tw.from.tgt, tw.to.tgt, e); cam.fov = tw.from.fov + (tw.to.fov - tw.from.fov) * e; cam.updateProjectionMatrix(); if (k === 1) tw = null; dirty = true; }
  if (ctl.update()) dirty = true;
  if (dirty && !rendering) { renderer.render(scene, cam); dirty = false; }
}

/* ---------- high-quality render ---------- */
let rendering = false;
async function renderStill() {
  if (rendering) return; rendering = true;
  if (tw) { cam.position.copy(tw.to.pos); ctl.target.copy(tw.to.tgt); cam.fov = tw.to.fov; cam.updateProjectionMatrix(); tw = null; }
  ctl.update();
  const dlg = $('shot'); $('shotImg').removeAttribute('src'); $('shotMsg').textContent = 'Rendering at high quality…'; dlg.hidden = false; $('shotClose').focus();
  await new Promise(r => setTimeout(r, 60));
  const w = host.clientWidth, hh = host.clientHeight, scale = Math.min(MOBILE ? 2 : 3, 3600 / Math.max(w, hh));
  const prevPR = renderer.getPixelRatio(), prevShadow = sun.shadow.mapSize.x;
  try {
    renderer.setPixelRatio(scale); renderer.setSize(w, hh, false);
    sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 4;
    let url;
    if (THREE.EffectComposer && THREE.SAOPass) {
      const rt = new THREE.WebGLRenderTarget(w * scale, hh * scale, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, encoding: THREE.sRGBEncoding });
      const comp = new THREE.EffectComposer(renderer, rt); comp.setPixelRatio(scale); comp.setSize(w, hh);
      comp.addPass(new THREE.RenderPass(scene, cam));
      const sao = new THREE.SAOPass(scene, cam, false, true, new THREE.Vector2(w * scale, hh * scale));
      Object.assign(sao.params, { saoBias: .5, saoIntensity: S.view === 'section' ? .004 : .014, saoScale: S.view === 'section' ? 60 : 6, saoKernelRadius: 28, saoMinResolution: 0, saoBlur: true, saoBlurRadius: 6, saoBlurStdDev: 3, saoBlurDepthCutoff: .01 });
      comp.addPass(sao); comp.render(); url = renderer.domElement.toDataURL('image/jpeg', .92);
      rt.dispose(); comp.renderTarget2.dispose();
    } else { renderer.render(scene, cam); url = renderer.domElement.toDataURL('image/jpeg', .92); }
    $('shotImg').src = url; $('shotImg').alt = `Render of ${ROOFS[S.roof].name} with the ${INTERIORS[S.interior].name} interior`;
    $('shotSave').href = url; $('shotSave').download = `terrace-${S.roof}-${S.interior}${S.dusk ? '-evening' : ''}.jpg`;
    $('shotMsg').textContent = `${ROOFS[S.roof].name} + ${INTERIORS[S.interior].name}${S.dusk ? ', evening' : ''}`;
  } catch (err) { $('shotMsg').textContent = 'This device could not make the high-quality render. Try a smaller window.'; }
  finally {
    renderer.setPixelRatio(prevPR); renderer.setSize(w, hh, false);
    sun.shadow.mapSize.set(prevShadow, prevShadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 3;
    rendering = false; invalidate();
  }
}
$('render').addEventListener('click', renderStill);
$('sketchup').addEventListener('click', e => downloadSketchUp(e.currentTarget));
$('sketchup2').addEventListener('click', e => downloadSketchUp(e.currentTarget));
$('skClose').addEventListener('click', () => { $('skDlg').hidden = true; if (skOpener) skOpener.focus(); });
$('shotClose').addEventListener('click', () => { $('shot').hidden = true; $('render').focus(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('shot').hidden) $('shotClose').click(); if (e.key === 'Escape' && !$('skDlg').hidden) $('skClose').click(); });
$('copyLink').addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); $('copyLink').textContent = 'Link copied'; } catch (e) { $('copyLink').textContent = location.href; } setTimeout(() => { $('copyLink').textContent = 'Copy link to this design'; }, 2500); });

/* ---------- start ---------- */
(function start() {
  try { const d = JSON.parse(localStorage.getItem('terrace-v2') || 'null'); if (d) { if (ROOFS[d.roof]) S.roof = d.roof; if (INTERIORS[d.interior]) S.interior = d.interior; S.lo = +d.lo || S.lo; S.hi = +d.hi || S.hi; S.shape = d.shape === 'lean' ? 'lean' : 'gable'; S.dusk = !!d.dusk; } } catch (e) { }
  const m = location.hash.match(/^#([a-z]+)-([a-z]+)$/); if (m && ROOFS[m[1]] && INTERIORS[m[2]]) { S.roof = m[1]; S.interior = m[2]; }
  rebuildAll(); setDusk(); syncUI(); size(); goView('bar', true);
  $('loading').remove(); requestAnimationFrame(loop);
  addEventListener('hashchange', () => { const mm = location.hash.match(/^#([a-z]+)-([a-z]+)$/); if (mm && ROOFS[mm[1]] && INTERIORS[mm[2]] && (mm[1] !== S.roof || mm[2] !== S.interior)) { S.roof = mm[1]; S.interior = mm[2]; rebuildAll(); syncUI(); } });
})();
