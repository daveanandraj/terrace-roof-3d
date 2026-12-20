'use strict';
/* SketchUp download: a COLLADA (.dae) model plus its textures, packed in a zip.
   SketchUp Pro and SketchUp Make open it with File > Import, in metres, grouped by part. */

const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function makeZip(files) { // files: [{name, data: Uint8Array}] stored without compression
  const enc = new TextEncoder(), parts = [], dir = []; let off = 0;
  const d = new Date(), dosT = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dosD = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length, h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dosT, true); h.setUint16(12, dosD, true);
    h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, dosT, true); c.setUint16(14, dosD, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    dir.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + sz;
  }
  const dirLen = dir.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dirLen, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...dir, new Uint8Array(e.buffer)], { type: 'application/zip' });
}

function buildExportScene() {
  scene.updateMatrixWorld(true);
  const root = new THREE.Group(); root.name = 'Terrace';
  const shift = new THREE.Matrix4().makeTranslation(W / 2, 0, D / 2);   // plan corner (back-left parapet, terrace floor) becomes the origin
  const matCache = new Map(), texCache = new Map(), glowSet = new Set(GLOWS.map(g => g[0]));
  const safe = s => s.replace(/[^a-z0-9]+/gi, '_');
  const texFor = map => { const img = map.image; if (!texCache.has(img)) { const t = new THREE.Texture(img); t.name = 'tex' + (texCache.size + 1); texCache.set(img, t); } return texCache.get(img); };
  const byKey = new Map();
  const matFor = m => {
    if (matCache.has(m)) return matCache.get(m);
    const glowing = glowSet.has(m) && m.emissive, col = glowing ? m.emissive.clone().lerp(new THREE.Color('#ffffff'), .25) : (m.color ? m.color.clone() : new THREE.Color('#cccccc'));
    const hasMap = m.map && m.map.image && m.map.image.width, tex = hasMap ? texFor(m.map) : null;
    const trans = hasMap ? (m.alphaTest > 0 || m.transparent) : (m.transparent && m.opacity < 1);
    const key = col.getHexString() + '|' + (tex ? tex.name : '') + '|' + (trans ? m.opacity.toFixed(2) : '1');
    let e = byKey.get(key);
    if (!e) { e = new THREE.MeshLambertMaterial({ color: col }); e.name = (tex ? tex.name + '_' : '') + col.getHexString();
      if (tex) e.map = tex; if (trans) { e.transparent = true; if (!tex) e.opacity = m.opacity; } byKey.set(key, e); }
    matCache.set(m, e); return e;
  };
  const roundAttr = (geo, name, step) => { const a = geo.attributes[name]; if (!a) return; const out = new Float64Array(a.count * a.itemSize);
    for (let i = 0; i < out.length; i++) out[i] = Math.round(a.array[i] / step) * step; for (let i = 0; i < out.length; i++) out[i] = +out[i].toFixed(6);
    geo.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize)); };
  const visible = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const parts = [['Building', [siteG]], ['Floor and walls', [floor, finishG]], ['Steel frame', [frameG]], ['Roof sheets and ceiling', [skinG]], ['Furniture', [furnG]], ['Scale figure 1.75 m', [person]]];
  for (const [name, objs] of parts) {
    const g = new THREE.Group(); g.name = safe(name);
    objs.forEach(obj => obj.traverse(o => {
      if (!o.isMesh || !visible(o) || !o.geometry.attributes.position) return;
      const src = Array.isArray(o.material) ? o.material[0] : o.material;
      const geo = o.geometry.clone();
      ['color', 'uv2', 'tangent'].forEach(a => geo.deleteAttribute(a));
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(shift, o.matrixWorld));
      if (src.map && geo.attributes.uv) { src.map.updateMatrix(); const uv = geo.attributes.uv, v = new THREE.Vector2();
        for (let i = 0; i < uv.count; i++) { v.set(uv.getX(i), uv.getY(i)).applyMatrix3(src.map.matrix); uv.setXY(i, v.x, v.y); } }
      roundAttr(geo, 'position', 1e-4); roundAttr(geo, 'normal', 1e-3); roundAttr(geo, 'uv', 1e-4);
      geo.clearGroups();
      const m = new THREE.Mesh(geo, matFor(src)); m.name = g.name + '_' + g.children.length; g.add(m);
    }));
    if (g.children.length) root.add(g);
  }
  return root;
}

let skUrl = null, skOpener = null;
async function downloadSketchUp(btn) {
  const label = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing model…';
  await new Promise(r => setTimeout(r, 30));
  try {
    const root = buildExportScene(), res = new THREE.ColladaExporter().parse(root, null, { textureDirectory: 'textures' });
    const dae = res.data.replace('<up_axis>Y_UP</up_axis>', '<unit name="meter" meter="1"/><up_axis>Y_UP</up_axis>');
    const base = `terrace-${S.roof}-${S.interior}`, enc = new TextEncoder();
    const readme = `Rooftop terrace: ${ROOFS[S.roof].name} roof with the ${INTERIORS[S.interior].name} interior\r\n\r\n` +
      `Open in SketchUp:\r\n1. Unzip this folder. Keep ${base}.dae next to the "textures" folder.\r\n2. In SketchUp, choose File > Import, set the file type to COLLADA (*.dae), and pick ${base}.dae.\r\n` +
      `3. Units are metres. The origin is the inside corner of the back and left parapets, at terrace floor level.\r\n\r\n` +
      `The model is grouped into Building, Floor and walls, Steel frame, Roof sheets and ceiling, Furniture, and a 1.75 m scale figure.\r\n` +
      `Ridge ${S.hi.toFixed(2)} m, edges ${S.lo.toFixed(2)} m (${S.shape === 'gable' ? 'ridge in the middle' : 'lean-to'}).\r\n\r\n` +
      `This is a concept model scaled from a plan, not a structural drawing. Treat sizes as +/- 0.2 m.\r\n`;
    const files = [{ name: `${base}/${base}.dae`, data: enc.encode(dae) }, { name: `${base}/README.txt`, data: enc.encode(readme) },
      ...res.textures.map(t => ({ name: `${base}/textures/${t.name}.${t.ext}`, data: t.data }))];
    const zip = makeZip(files), url = URL.createObjectURL(zip);
    if (skUrl) URL.revokeObjectURL(skUrl); skUrl = url;
    $('skSave').href = url; $('skSave').download = `${base}-sketchup.zip`;
    $('skSave').textContent = `Save the zip (${(zip.size / 1e6).toFixed(1)} MB)`;
    $('skWhat').textContent = `${ROOFS[S.roof].name} roof with the ${INTERIORS[S.interior].name} interior, as ${base}-sketchup.zip.`;
    skOpener = btn; $('skDlg').hidden = false; $('skSave').focus();
    btn.textContent = label; btn.disabled = false; return;
  } catch (err) { console.error(err); btn.textContent = 'Could not make the model'; }
  setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 2500);
}
