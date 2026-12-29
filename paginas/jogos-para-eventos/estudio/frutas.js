import { THREE } from "./luz.js";
import { plastico, fosco, tela2d, textura, pinta2d, nuvens, peca3, grupo, poe3, curva, esfera, extruda } from "./modelos.js";
const PI = Math.PI;
const cascas = {
  laranja: { cor: "#ff8408", r: 0.42, ruga: 0.5, f: (x, y, z) => [x, y * 0.96, z] },
  limao: { cor: "#63b80a", r: 0.32, ruga: 0.35, f: (x, y, z) => { const k = Math.pow(Math.abs(y), 7) * 0.24; return [x * 0.88, y * (0.98 + k), z * 0.88]; } },
  siciliano: { cor: "#ffd814", r: 0.36, ruga: 0.4, f: (x, y, z) => { const k = Math.pow(Math.abs(y), 7) * 0.28; return [x * 0.86, y * (0.98 + k), z * 0.86]; } },
  maca: { cor: "#d5121f", r: 0.18, f: (x, y, z) => { const q = Math.exp(-(x * x + z * z) * 7), l = 1 - 0.14 * Math.max(0, -y); return [x * l * 1.03, y * 0.93 - Math.sign(y) * q * (y > 0 ? 0.34 : 0.16), z * l * 1.03]; } },
  melancia: { cor: "#ffffff", r: 0.3, f: (x, y, z) => [x * 1.12, y * 0.98, z * 0.98] },
  kiwi: { cor: "#8a6235", r: 0.95, ruga: 1.4, f: (x, y, z) => [x * 0.86, y, z * 0.86] },
  morango: { cor: "#e3101f", r: 0.24, f: (x, y, z) => { const l = 0.62 + 0.36 * Math.sin(((y + 1) / 2) * PI * 0.72); return [x * l, y * 1.02, z * l]; } },
};
function pele(k) {
  const c = cascas[k];
  if (k === "melancia") return plastico("#ffffff", 0.3, { map: textura(pinta2d(768, 384, (u, v) => { const n = nuvens(u * 14, v * 9, 4), s = Math.abs(Math.sin(u * PI * 11 + (n - 0.5) * 2.6)), t = s < 0.36 + 0.2 * nuvens(u * 40, v * 26, 2) ? 0 : 1, b = 0.85 + 0.3 * n; return t ? [98 * b, 168 * b, 52 * b] : [16 * b, 76 * b, 28 * b]; })) });
  if (k === "maca") return plastico("#ffffff", 0.16, { map: textura(pinta2d(512, 256, (u, v) => { const n = nuvens(u * 46, v * 3, 3), a = limite((v < 0.16 ? (0.16 - v) * 5 : 0) + (n - 0.56) * 1.5 * (1 - v), 0, 1); return [entre(196, 246, a), entre(12, 178, a), entre(24, 52, a)]; })) });
  if (k === "morango") return plastico("#ffffff", 0.22, { map: textura(tela2d(1024, 512, (g) => { const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#ff6a4a"); d.addColorStop(0.24, "#ea1a24"); d.addColorStop(1, "#cc0a1c"); g.fillStyle = d; g.fillRect(0, 0, 1024, 512); for (let l = 0; l < 11; l++) { const n = 18; for (let i = 0; i < n; i++) { const x = ((i + (l % 2) * 0.5) * 1024) / n, y = 60 + l * 40; g.fillStyle = "rgba(110,0,10,.55)"; g.beginPath(); g.ellipse(x, y, 11, 13, 0, 0, 7); g.fill(); g.fillStyle = "#ffd76a"; g.beginPath(); g.ellipse(x, y + 1, 5, 8, 0, 0, 7); g.fill(); } } })) });
  const b = c.ruga ? textura(pinta2d(512, 256, (u, v) => [255 * nuvens(u * 90, v * 45, 2)]), { dado: true }) : null;
  return plastico(c.cor, c.r, { ...(b && { bumpMap: b, bumpScale: c.ruga * 2.4 }), ...(k === "kiwi" && { clearcoat: 0 }) });
}
const polpa = (k) => tela2d(512, 512, (g) => {
  const R = 256, cx = 256; g.translate(cx, cx); const disco2 = (r, c) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); };
  if (["laranja", "limao", "siciliano"].includes(k)) { const [cas, bra, pol, esc] = { laranja: ["#ff8a12", "#ffe9c2", "#ffa21f", "#ff7a00"], limao: ["#5aa80c", "#eef7c8", "#b5dd3e", "#8cc21c"], siciliano: ["#ffd21a", "#fff6cf", "#ffe768", "#fbcf2a"] }[k]; g.fillStyle = cas; g.fillRect(-R, -R, 512, 512); disco2(226, bra); for (let i = 0; i < 10; i++) { g.save(); g.rotate((i * PI) / 5); const d = g.createRadialGradient(0, 0, 20, 0, 0, 210); d.addColorStop(0, bra); d.addColorStop(0.3, pol); d.addColorStop(1, esc); g.fillStyle = d; g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(66, -150, 48, -196); g.quadraticCurveTo(0, -214, -48, -196); g.quadraticCurveTo(-66, -150, 0, -22); g.fill(); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; for (let j = -2; j < 3; j++) { g.beginPath(); g.moveTo(j * 5, -70); g.lineTo(j * 15, -180); g.stroke(); } g.restore(); } }
  else if (k === "melancia") { g.fillStyle = "#1f7a34"; g.fillRect(-R, -R, 512, 512); disco2(238, "#d9f0b4"); const d = g.createRadialGradient(0, 0, 20, 0, 0, 222); d.addColorStop(0, "#ff4a52"); d.addColorStop(0.88, "#f3202f"); d.addColorStop(1, "#ff9a8c"); disco2(222, d); g.fillStyle = "#24120e"; for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 70 + ((i * 37) % 110); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 13, 7, 0, 0, 7); g.fill(); g.restore(); } }
  else if (k === "kiwi") { g.fillStyle = "#76532c"; g.fillRect(-R, -R, 512, 512); const d = g.createRadialGradient(0, 0, 30, 0, 0, 236); d.addColorStop(0, "#f4f3cf"); d.addColorStop(0.24, "#d8e58a"); d.addColorStop(0.42, "#8fc52a"); d.addColorStop(1, "#6aa814"); disco2(236, d); g.strokeStyle = "rgba(240,250,190,.35)"; g.lineWidth = 3; for (let i = 0; i < 44; i++) { g.save(); g.rotate((i * PI) / 22); g.beginPath(); g.moveTo(0, -80); g.lineTo(0, -220); g.stroke(); g.restore(); } g.fillStyle = "#1b1408"; for (let i = 0; i < 40; i++) { g.save(); g.rotate((i * PI) / 20); g.beginPath(); g.ellipse(0, -96 - (i % 3) * 16, 5, 11, 0, 0, 7); g.fill(); g.restore(); } }
  else { g.fillStyle = k === "maca" ? "#c91220" : "#e3172a"; g.fillRect(-R, -R, 512, 512); disco2(240, k === "maca" ? "#fff3d2" : "#ff6d6b"); disco2(k === "maca" ? 90 : 150, k === "maca" ? "#f8e4b0" : "#ffb9ac"); if (k === "maca") { g.fillStyle = "#4a2412"; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * 28, 4, 11, 24, s * 0.3, 0, 7); g.fill(); }); } }
});
const folha = () => extruda([[0, 0], [0.12, 0.13], [0.34, 0.16], [0.6, 0.02], [0.34, -0.12], [0.12, -0.1]], 0.015, 0.012);
function enfeite(k) {
  if (k === "maca") return [peca3(curva([[0, 0.5, 0], [0.02, 0.78, 0], [0.1, 1.02, 0]], 0.035), fosco("#5b3a1c")), peca3(folha(), plastico("#3f9a2a", 0.4), [0.06, 0.82, 0], [0.4, 0, 0.35])];
  if (k === "laranja") return [peca3(esfera(0.08, 12), fosco("#4c7a22"), [0, 0.95, 0], [0, 0, 0], [1, 0.5, 1]), peca3(folha(), plastico("#3c8f2a", 0.4), [0.03, 0.95, 0], [0.5, 0, 0.3])];
  if (k === "morango") return [...Array.from({ length: 7 }, (_, i) => peca3(folha(), plastico("#3f9e2c", 0.45), [0, 0.96, 0], [PI / 2, 0, (i * PI * 2) / 7], 0.95)), peca3(curva([[0, 0.94, 0], [0.02, 1.12, 0], [0.09, 1.25, 0]], 0.035), fosco("#4f9a35"))];
  return [];
}
function corpo(k, meia) { const g = new THREE.SphereGeometry(1, 64, 44, 0, meia ? PI : PI * 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...cascas[k].f(a.getX(i), a.getY(i), a.getZ(i))); g.computeVertexNormals(); return g; }
export const fruta = (k) => k === "uva" ? uva() : k === "mirtilo" ? mirtilo() : grupo(peca3(corpo(k), pele(k)), ...enfeite(k));
// Metade cortada, com a polpa virada para a câmera.
export function metade(k) {
  const pts = []; for (let i = 0; i <= 60; i++) { const t = (i / 60) * PI * 2, [x, y] = cascas[k].f(Math.sin(t), Math.cos(t), 0); pts.push(new THREE.Vector2(x, y)); }
  const face = new THREE.ShapeGeometry(new THREE.Shape(pts)), p = face.attributes.position, u = face.attributes.uv; let mx = 0, my = 0; for (const q of pts) { mx = Math.max(mx, Math.abs(q.x)); my = Math.max(my, Math.abs(q.y)); } for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / mx / 2 + 0.5, p.getY(i) / my / 2 + 0.5);
  const casca = peca3(corpo(k, true), pele(k)); casca.rotation.y = PI;
  return grupo(casca, peca3(face, plastico("#ffffff", 0.2, { map: textura(polpa(k)) })));
}
function uva() { const f = []; for (let l = 0; l < 5; l++) { const n = [6, 6, 5, 3, 1][l], r = [0.5, 0.52, 0.4, 0.24, 0][l]; for (let i = 0; i < n; i++) f.push(peca3(esfera(0.3, 28), plastico(i % 3 ? "#6d1fb0" : "#8a35cf", 0.18), [Math.cos((i / n) * PI * 2 + l) * r, 0.5 - l * 0.34, Math.sin((i / n) * PI * 2 + l) * r])); } return grupo(...f, peca3(curva([[0, 0.55, 0], [0.02, 0.9, 0], [0.12, 1.1, 0]], 0.05), fosco("#6b7a2c")), peca3(folha(), plastico("#4aa32f", 0.4), [0, 0.86, 0.15], [0.3, 0, 0.2], 1.1)); }
function mirtilo() { return grupo(peca3(esfera(0.92, 48), plastico("#2447c9", 0.4), [0, 0, 0], [0, 0, 0], [1, 0.92, 1]), ...Array.from({ length: 5 }, (_, i) => peca3(new THREE.ConeGeometry(0.13, 0.24, 4), fosco("#16296f"), [Math.cos(i * 1.257) * 0.2 + 0.1, 0.8, Math.sin(i * 1.257) * 0.2 + 0.34], [0.5, 0, 0]))); }
