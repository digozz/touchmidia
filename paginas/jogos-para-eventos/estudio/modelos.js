// Modelos 3D usados nos jogos (só na geração). Uma unidade = "raio" do objeto na tela.
import { THREE, RoundedBoxGeometry } from "./luz.js";
const PI = Math.PI, v2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y)), v3 = (a) => a.map(([x, y, z]) => new THREE.Vector3(x, y, z || 0));

/* ---------- materiais ---------- */
export const plastico = (c, r = 0.32, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.6, clearcoatRoughness: 0.18, ...o });
export const fosco = (c, r = 0.85, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
export const metal = (c, r = 0.22, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 1, envMapIntensity: 2.2, ...o });
export const tela2d = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
export const textura = (c, o = {}) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = o.dado ? THREE.NoColorSpace : THREE.SRGBColorSpace; if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); } return t; };
const ruido = (() => { const p = Array.from({ length: 4096 }, (_, i) => acaso(i + 0.37)); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j), n = (a, b) => p[(((a * 73 + b * 179) % 4096) + 4096) % 4096]; return entre(entre(n(i, j), n(i + 1, j), u), entre(n(i, j + 1), n(i + 1, j + 1), u), v); }; })();
export const nuvens = (x, y, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * ruido(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };
export const pinta2d = (w, h, fn) => tela2d(w, h, (g) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x / w, y / h, x, y), q = (y * w + x) * 4; d.data[q] = c[0]; d.data[q + 1] = c[1] ?? c[0]; d.data[q + 2] = c[2] ?? c[0]; d.data[q + 3] = 255; } g.putImageData(d, 0, 0); });
export const trama = (n = 40) => textura(pinta2d(256, 256, (u, v) => { const a = Math.sin(u * PI * 2 * n), b = Math.sin(v * PI * 2 * n); return [128 + 60 * (a * b > 0 ? a : b)]; }), { dado: true, rep: [1, 1] });
export const tecido = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.92, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ffffff"), bumpMap: trama(), bumpScale: 0.6, ...o });
export function madeira(claro, escuro, w = 512, h = 512, tabuas = 0) {
  return pinta2d(w, h, (u, v) => { const t = tabuas ? Math.floor(u * tabuas) : 0, n = nuvens(u * 26 + t * 13.7, v * 2.2 + t * 7.1, 4), veio = 0.5 + 0.5 * Math.sin((n * 9 + u * 60) * 1.3), k = 0.25 * veio + 0.6 * nuvens(u * 90 + t * 5, v * 3, 3) + (tabuas ? (acaso(t + 3) - 0.5) * 0.5 : 0), borda = tabuas ? Math.min(1, Math.abs((u * tabuas) % 1 - 0.5) * -2 * 14 + 14.4) : 1, a = rgb(claro), b = rgb(escuro); return a.map((x, i) => limite(entre(x, b[i], k) * limite(borda, 0.45, 1), 0, 255)); });
}

/* ---------- montagem ---------- */
export const peca3 = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...(Array.isArray(esc) ? esc : [esc, esc, esc])); m.castShadow = m.receiveShadow = true; return m; };
export const grupo = (...f) => { const g = new THREE.Group(); g.add(...f.flat()); return g; };
export const poe3 = (o, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1) => { const g = new THREE.Group(); g.add(o); g.position.set(...pos); g.rotation.set(...rot); g.scale.setScalar(esc); return g; };
export const torno = (pts, n = 72) => new THREE.LatheGeometry(v2(pts), n);
export const curva = (pts, r, n = 60, fecha = false, m = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v3(pts), fecha), n, r, m, fecha);
export const bloco = (w, h, d, r = 0.08, n = 5) => new RoundedBoxGeometry(w, h, d, n, r);
export const esfera = (r = 1, n = 48) => new THREE.SphereGeometry(r, n, Math.round(n * 0.66));
export const cilindro = (a, b, h, n = 56, ab = false) => new THREE.CylinderGeometry(a, b, h, n, 1, ab);
export const extruda = (pts, d, b = 0.04, o = {}) => { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(v2(pts)); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 28, ...o }); g.translate(0, 0, -d / 2); return g; };
export const adesivo = (c, o = {}) => new THREE.MeshPhysicalMaterial({ map: textura(c), transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, ...o });
export const selo = (th, cor, vaz, w = 512, h = 256, so = false) => tela2d(w, h, (g) => (so ? simbolo(g, th.simbolo, w / 2, h / 2, h * 0.42, cor, vaz) : marca(g, th, w / 2, h / 2, w * 0.94, h * 0.42, cor, vaz)));
export const colado = (geo, mat, ...r) => { const m = peca3(geo, mat, ...r); m.castShadow = false; return m; };
// Cor de fundo que contrasta com a marca
export const duas = (th) => (luz(th.c) > 0.6 ? { p: th.a, d: th.c } : { p: th.c, d: th.a });

/* ---------- brindes ---------- */
export const BR = {
  caneca(th) {
    const { p, d } = duas(th), tinta = sobre(p) === "#ffffff" ? "#ffffff" : p;
    return grupo(
      peca3(torno([[0, -0.78], [0.56, -0.78], [0.62, -0.72], [0.64, -0.5], [0.64, 0.7], [0.625, 0.76], [0.595, 0.76], [0.58, 0.7], [0.575, -0.55], [0, -0.6]]), plastico(p, 0.18, { side: THREE.DoubleSide })),
      peca3(torno([[0, -0.59], [0.565, -0.54], [0.572, 0.7]]), plastico(d, 0.25, { side: THREE.DoubleSide })),
      peca3(curva([[0.6, 0.45], [0.86, 0.47], [1.04, 0.3], [1.06, 0], [0.98, -0.3], [0.78, -0.46], [0.6, -0.42]], 0.085), plastico(p, 0.18)),
      colado(new THREE.CylinderGeometry(0.646, 0.646, 0.8, 48, 1, true, -0.95, 1.9), adesivo(selo(th, sobre(p), p, 640, 420)), [0, -0.02, 0], [0, 0.36, 0]));
  },
  squeeze(th) {
    const { p, d } = duas(th);
    return grupo(
      peca3(torno([[0, -1.02], [0.36, -1.02], [0.42, -0.96], [0.43, -0.5], [0.4, -0.3], [0.37, -0.12], [0.4, 0.06], [0.43, 0.24], [0.42, 0.44], [0.34, 0.56], [0, 0.58]]), plastico(p, 0.36, { sheen: 0.2 })),
      peca3(torno([[0, 0.54], [0.36, 0.54], [0.37, 0.58], [0.37, 0.76], [0.33, 0.8], [0.16, 0.84], [0.13, 0.9], [0, 0.9]]), plastico(d, 0.4)),
      ...Array.from({ length: 26 }, (_, i) => peca3(bloco(0.02, 0.18, 0.03, 0.008, 2), plastico(d, 0.4), [Math.sin((i * PI) / 13) * 0.372, 0.66, Math.cos((i * PI) / 13) * 0.372], [0, (i * PI) / 13, 0])),
      peca3(torno([[0, 0.88], [0.12, 0.88], [0.12, 1.0], [0.09, 1.08], [0, 1.09]]), plastico(mistura(p, "#ffffff", 0.75), 0.3)),
      colado(new THREE.CylinderGeometry(0.437, 0.437, 0.42, 40, 1, true, -1.15, 2.3), adesivo(selo(th, sobre(p), p, 640, 280)), [0, -0.7, 0], [0, 0.4, 0]));
  },
  sacola(th) {
    const { p, d } = duas(th), cru = "#f3ead8", g = new THREE.BoxGeometry(1.46, 1.5, 0.34, 40, 40, 6), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + (0.75 - y) * 0.05, rug = (nuvens(x * 2.2 + 9, y * 2 + 3) - 0.47) * 0.16; a.setXYZ(i, x * k, y, z * (0.62 + 0.38 * Math.cos(x * 1.5)) * (0.62 + 0.3 * (0.75 - y)) + (Math.abs(z) > 0.16 ? Math.sign(z) * rug : 0)); }
    g.computeVertexNormals(); const f = new THREE.PlaneGeometry(1.05, 0.62, 24, 14), fa = f.attributes.position; for (let i = 0; i < fa.count; i++) { const x = fa.getX(i), y = fa.getY(i) - 0.12, rug = (nuvens(x * 2.2 + 9, y * 2 + 3) - 0.47) * 0.16; fa.setZ(i, 0.17 * (0.62 + 0.38 * Math.cos(x * 1.5)) * (0.62 + 0.3 * (0.75 - y)) + rug + 0.012); } f.computeVertexNormals();
    const alca = (z) => peca3(curva([[-0.4, 0.45, z], [-0.4, 0.8, z], [-0.36, 1.18, z * 0.8], [-0.18, 1.42, z * 0.6], [0.18, 1.42, z * 0.6], [0.36, 1.18, z * 0.8], [0.4, 0.8, z], [0.4, 0.45, z]], 0.05), tecido(p), [0, 0, 0], [0, 0, 0], [1, 1, 1]);
    return poe3(grupo(peca3(g, tecido(cru)), alca(0.13), alca(-0.12), colado(f, adesivo(selo(th, p, cru, 640, 380), { roughness: 0.9 }), [0, -0.12, 0]), peca3(bloco(0.16, 0.12, 0.05, 0.02), tecido(d), [-0.4, 0.5, 0.14]), peca3(bloco(0.16, 0.12, 0.05, 0.02), tecido(d), [0.4, 0.5, 0.14])), [0, -0.3, 0], [0, 0, 0], 0.86);
  },
  bone(th) {
    const { p, d } = duas(th), copa = new THREE.SphereGeometry(0.82, 72, 36, 0, PI * 2, 0, PI * 0.57), a = copa.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.atan2(z, x), costura = 1 - 0.018 * Math.exp(-Math.pow((((an / (PI / 3)) % 1) + 1) % 1 - 0.5, 2) * 900); a.setXYZ(i, x * costura, y * 0.98, z * 1.1 * costura); } copa.computeVertexNormals();
    const aba = new THREE.CircleGeometry(1, 60, PI, PI), pos = []; aba.dispose();
    const ab = new THREE.PlaneGeometry(1, 1, 48, 20), q = ab.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2, w = q.getY(i) + 0.5, an = u * 1.18, r0z = Math.cos(an) * 0.84, r0x = Math.sin(an) * 0.77, ext = 0.86 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 3.2))); q.setXYZ(i, r0x * (1 + w * 0.12), -0.06 - Math.pow(Math.abs(r0x), 2) * 0.3 - w * 0.12, r0z + w * ext); } { const ix = ab.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } } ab.computeVertexNormals();
    const baixo = ab.clone(); baixo.translate(0, -0.045, 0);
    const front = new THREE.SphereGeometry(0.832, 40, 20, PI / 2 - 0.62, 1.24, 0.72, 0.72); front.scale(1, 0.98, 1.1);
    const cf = tela2d(640, 400, (g) => { g.translate(640, 0); g.scale(-1, 1); g.translate(640, 0); g.scale(-1, 1); simbolo(g, th.simbolo, 320, 200, 150, d === "#ffffff" ? "#ffffff" : d, p); });
    return poe3(grupo(peca3(copa, tecido(p, { side: THREE.DoubleSide })), peca3(ab, tecido(d, { side: THREE.DoubleSide })), peca3(baixo, tecido(mistura(d, "#000000", 0.25), { side: THREE.DoubleSide })), peca3(esfera(0.075, 20), tecido(d), [0, 0.81, 0], [0, 0, 0], [1, 0.6, 1]), colado(front, adesivo(cf, { roughness: 0.85 }))), [0, -0.25, -0.15], [0, 0, 0], 0.95);
  },
  camiseta(th) {
    const { p } = duas(th), s = new THREE.Shape(); s.moveTo(-0.3, 0.82); s.lineTo(-0.52, 0.76); s.quadraticCurveTo(-0.8, 0.55, -1.02, 0.2); s.lineTo(-0.74, 0.02); s.lineTo(-0.56, 0.26); s.quadraticCurveTo(-0.52, -0.3, -0.56, -0.9); s.quadraticCurveTo(0, -0.96, 0.56, -0.9); s.quadraticCurveTo(0.52, -0.3, 0.56, 0.26); s.lineTo(0.74, 0.02); s.lineTo(1.02, 0.2); s.quadraticCurveTo(0.8, 0.55, 0.52, 0.76); s.lineTo(0.3, 0.82); s.quadraticCurveTo(0, 0.5, -0.3, 0.82);
    const dobra = pinta2d(512, 512, (u, v) => { const n = nuvens(u * 3 + v * 1.4, v * 1.1, 3); return [255 * limite(0.5 + 0.9 * (n - 0.45) + 0.05 * Math.sin((u + n * 0.5) * 26) * v)]; });
    const g = extruda(s, 0.1, 0.09, { bevelSegments: 8 }), uv = g.attributes.uv, a = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, a.getX(i) / 2.2 + 0.5, a.getY(i) / 2.2 + 0.5);
    return grupo(peca3(g, tecido(p, { bumpMap: textura(dobra, { dado: true }), bumpScale: 26 })), peca3(curva([[-0.3, 0.8, 0.11], [-0.18, 0.67, 0.13], [0, 0.61, 0.14], [0.18, 0.67, 0.13], [0.3, 0.8, 0.11]], 0.035), tecido(mistura(p, "#000000", 0.18))), colado(new THREE.PlaneGeometry(0.92, 0.52), adesivo(selo(th, sobre(p), p, 640, 360), { roughness: 0.9 }), [0, 0.12, 0.147]));
  },
  presente(th, aberto = 0) {
    const { p, d } = duas(th), laco = (s) => peca3(curva([[0, 0, 0], [s * 0.24, 0.22, 0.05], [s * 0.5, 0.2, 0], [s * 0.46, 0.0, -0.03], [s * 0.2, -0.03, 0], [0, 0, 0]], 0.062, 60, false, 10), plastico(d, 0.3), [0, 0.68, 0], [0, 0, 0], [1, 1, 1.9]);
    const tampa = grupo(peca3(bloco(1.5, 0.3, 1.5, 0.05), plastico(mistura(p, "#ffffff", 0.08), 0.42), [0, 0.46, 0]), peca3(bloco(0.25, 0.316, 1.516, 0.04), plastico(d, 0.3), [0, 0.46, 0]), peca3(bloco(1.516, 0.316, 0.25, 0.04), plastico(d, 0.3), [0, 0.46, 0]), laco(1), laco(-1), peca3(esfera(0.12, 24), plastico(d, 0.3), [0, 0.7, 0.02], [0, 0, 0], [1, 0.85, 1]));
    const corpo = grupo(peca3(bloco(1.36, 1.1, 1.36, 0.05), plastico(p, 0.42), [0, -0.22, 0]), peca3(bloco(0.23, 1.104, 1.376, 0.04), plastico(d, 0.3), [0, -0.22, 0]), peca3(bloco(1.376, 1.104, 0.23, 0.04), plastico(d, 0.3), [0, -0.22, 0]));
    if (aberto) { corpo.add(peca3(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: mistura(d, "#ffffff", 0.7) }), [0, 0.335, 0], [-PI / 2, 0, 0])); return aberto === 2 ? tampa : corpo; }
    return grupo(corpo, tampa);
  },
  fone(th) {
    const { p, d } = duas(th), arco = new THREE.TorusGeometry(0.76, 0.075, 18, 80, PI); arco.scale(1, 1.08, 1.9);
    const concha = (s) => poe3(grupo(peca3(torno([[0, 0.2], [0.3, 0.19], [0.4, 0.12], [0.42, 0], [0.4, -0.06], [0, -0.06]]), plastico(p, 0.22), [0, 0, 0]), peca3(new THREE.TorusGeometry(0.31, 0.12, 20, 48), fosco("#1d1e24", 0.6), [0, -0.1, 0], [PI / 2, 0, 0]), peca3(cilindro(0.25, 0.25, 0.02), metal(d === "#ffffff" ? "#dddddd" : d, 0.3), [0, 0.205, 0]), colado(new THREE.CircleGeometry(0.19, 40), adesivo(selo(th, sobre(d), d, 256, 256, true)), [0, 0.218, 0], [-PI / 2, 0, s * PI / 2])), [s * 0.8, -0.36, 0], [0, 0, -s * (PI / 2 - 0.1)]);
    return grupo(peca3(arco, plastico(p, 0.25), [0, 0.02, 0]), peca3(new THREE.TorusGeometry(0.69, 0.07, 14, 60, PI * 0.6), fosco("#24252c", 0.7), [0, 0.06, 0], [0, 0, PI * 0.2], [1, 1.02, 2.2]), concha(1), concha(-1), ...[1, -1].map((s) => peca3(bloco(0.07, 0.4, 0.16, 0.03), metal("#c9ccd4", 0.25), [s * 0.77, -0.05, 0])));
  },
  caderno(th) {
    const { p, d } = duas(th);
    return grupo(peca3(bloco(1.3, 1.7, 0.05, 0.02), fosco(p, 0.55), [0, 0, 0.12]), peca3(bloco(1.3, 1.7, 0.05, 0.02), fosco(p, 0.55), [0, 0, -0.12]), peca3(bloco(1.22, 1.62, 0.2, 0.01), fosco("#fbf8f0", 0.95), [-0.01, 0, 0]),
      ...Array.from({ length: 13 }, (_, i) => peca3(new THREE.TorusGeometry(0.17, 0.018, 10, 28), metal("#d8dbe2", 0.2), [-0.62, -0.72 + i * 0.12, 0], [PI / 2, 0, 0])),
      peca3(bloco(0.075, 1.715, 0.31, 0.015), tecido(d), [0.48, 0, 0]), colado(new THREE.PlaneGeometry(0.98, 0.64), adesivo(selo(th, sobre(p), p, 640, 416)), [-0.08, 0.12, 0.147]));
  },
};
