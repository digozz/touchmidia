// Transforma as cenas em arquivos: um cenário por jogo e uma folha com os objetos recortados.
import { THREE, foto, camProduto } from "./luz.js";
import { BR, poe3 } from "./modelos.js";
export const L3 = 1080, A3 = 1920, RES = 0.5;
export const camCena = (de, para, fov = 40) => { const c = new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 400); c.position.set(...de); c.lookAt(...para); c.updateMatrixWorld(); return c; };

function apara(c, ox, oy, u) {
  const w = c.width, h = c.height, d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { c, x: x0, y: y0, w: Math.max(1, x1 - x0 + 1), h: Math.max(1, y1 - y0 + 1), ox: ox - x0, oy: oy - y0, u };
}
// Objeto solto: r = pixels (na tela de 1080) por unidade 3D.
export const solto = (obj, { campo = 2.9, r = 160, lado = -24, alto = 14, px, prop = 1, ...o } = {}) => { const u = r * RES * 1.1, h = Math.round(campo * u), w = Math.round(h * prop), c = foto(poe3(obj, [0, 0, 0], [0, (lado * Math.PI) / 180, 0]), { w, h, camera: camProduto(campo, prop, { alto }), raio: Math.max(1.8, campo * 0.72), ...o }); return apara(c, w / 2, h / 2, u); };
export const emCena = (obj, camera, o = {}) => apara(foto(obj, { w: L3 * RES, h: A3 * RES, camera, ...o }), 0, 0, RES);
export const desenho = (c, u = RES, ox = c.width / 2, oy = c.height / 2) => apara(c, ox, oy, u);

function empacota(itens) {
  const W = 1024, ord = Object.entries(itens).sort((a, b) => b[1].h - a[1].h), pos = {}; let x = 0, y = 0, alt = 0;
  for (const [n, p] of ord) { if (p.w > W) throw new Error("peça larga demais: " + n); if (x + p.w > W) { x = 0; y += alt + 2; alt = 0; } pos[n] = [x, y]; x += p.w + 2; alt = Math.max(alt, p.h); }
  const c = document.createElement("canvas"); c.width = W; c.height = y + alt; const g = c.getContext("2d"), meta = {};
  for (const [n, p] of ord) { const [a, b] = pos[n]; g.drawImage(p.c, p.x, p.y, p.w, p.h, a, b, p.w, p.h); meta[n] = [a, b, p.w, p.h, +p.ox.toFixed(1), +p.oy.toFixed(1), +p.u.toFixed(2)]; }
  return { c, meta };
}
const url = (c, q) => (q ? c.toDataURL("image/jpeg", q) : c.toDataURL("image/png"));
export function brindes(th) { const itens = {}; for (const k in BR) itens[k] = solto(BR[k](th), { r: 165 }); const { c, meta } = empacota(itens); return { pecas: url(c), meta: { p: meta } }; }
export function jogo(def) {
  const { fundo, camera, pecas = {}, pontos } = def, r = { meta: {} };
  if (fundo) r.fundo = url(fundo, 0.97);
  if (camera) { camera.updateMatrixWorld(); const m = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); r.meta.m = m.elements.map((v) => +v.toFixed(5)); r.meta.f = A3 / 2 / Math.tan((camera.fov * Math.PI) / 360); }
  if (Object.keys(pecas).length) { const { c, meta } = empacota(pecas); r.pecas = url(c); r.meta.p = meta; }
  if (pontos) r.meta.q = pontos; return r;
}
// Cenário com um pouco de luz no centro e cantos mais escuros, como numa lente.
export function cenario(obj, camera, { vinheta = 0.34, brilho = 0.1, ...o } = {}) {
  const c = foto(obj, { w: L3 * RES, h: A3 * RES, camera, passes: 96, ...o }), g = c.getContext("2d"), d = g.createRadialGradient(c.width / 2, c.height * 0.45, c.width * 0.3, c.width / 2, c.height * 0.5, c.height * 0.62);
  d.addColorStop(0, `rgba(255,250,235,${brilho})`); d.addColorStop(0.45, "rgba(120,110,120,0)"); d.addColorStop(1, `rgba(8,4,20,${vinheta})`); g.fillStyle = d; g.fillRect(0, 0, c.width, c.height); return c;
}
