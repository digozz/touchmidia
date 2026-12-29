// Cenários e objetos de cada jogo.
import { THREE } from "./luz.js";
import * as M from "./modelos.js";
import { camCena, solto, emCena, desenho, cenario } from "./fabrica.js";
import { PI, X, Y, frente, LF, lamp, plano, varios, escreve, placa, letreiro, raios, ceu, nuvem3, gramaTex, arvore, membro, multidao, giros } from "./apoio.js";
const { BR, plastico, fosco, metal, tecido, tela2d, textura, pinta2d, nuvens, madeira, peca3, grupo, poe3, torno, curva, bloco, esfera, cilindro, extruda, selo, adesivo, colado } = M;
import { fruta, metade } from "./frutas.js";
import { MAIS } from "./cenas2.js";
import { OUTRAS } from "./cenas3.js";

export const CENAS = {
  /* ---------- Roleta de brindes ---------- */
  roleta: { marca: "solara", faz(th) {
    const cam = frente(), cy = -0.9, R = 4.15, n = 8, seg = (PI * 2) / n, ouro = metal("#ffc94d", 0.2), cores = ["#ffffff", th.a, th.c, mistura(th.c, "#ffffff", 0.62)];
    const tipos = Object.keys(BR), nomes = Object.fromEntries(BRINDES), ordemB = BRINDES.map((b) => b[0]);
    const disco2 = tela2d(1400, 1400, (g) => { g.translate(700, 700); for (let i = 0; i < n; i++) { const c = cores[i % 4]; g.save(); g.rotate(i * seg); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 700, -PI / 2 - seg / 2, -PI / 2 + seg / 2); g.closePath(); g.fillStyle = c; g.fill(); texto(g, nomes[ordemB[i]], 0, -632, 66, sobre(c), { peso: 800 }); g.restore(); } g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 5; for (let i = 0; i < n; i++) { g.save(); g.rotate((i + 0.5) * seg); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -700); g.stroke(); g.restore(); } });
    const roda = grupo(peca3(new THREE.CircleGeometry(R, 120), plastico("#ffffff", 0.3, { map: textura(disco2) })), ...ordemB.map((k, i) => { const inv = { ...th }; if (i % 4 === 2) [inv.c, inv.a] = [th.a, th.c]; return poe3(poe3(BR[k](inv), [0, 2.45, 0.4], [0.25, -0.3, 0], 0.84), [0, 0, 0], [0, 0, -i * seg]); }), ...varios(n, (i) => peca3(cilindro(0.09, 0.09, 0.5, 16), metal("#f4f4f8", 0.15), [Math.sin((i + 0.5) * seg) * (R - 0.16), Math.cos((i + 0.5) * seg) * (R - 0.16), 0.2], [PI / 2, 0, 0])));
    const aro = grupo(peca3(new THREE.TorusGeometry(R + 0.24, 0.34, 28, 140), ouro), peca3(torno([[1, 0], [0.95, 0.25], [0.75, 0.5], [0.3, 0.68], [0, 0.7]]), ouro, [0, 0, 0], [PI / 2, 0, 0]), colado(new THREE.CircleGeometry(0.56, 48), adesivo(selo(th, th.c, "#ffffff", 256, 256, true)), [0, 0, 0.72]),
      poe3(grupo(peca3(extruda([[0, -0.95], [-0.42, 0.1], [-0.42, 0.42], [-0.2, 0.62], [0.2, 0.62], [0.42, 0.42], [0.42, 0.1]], 0.24, 0.08), plastico("#e8202e", 0.2)), peca3(esfera(0.17, 24), metal("#ffffff", 0.15), [0, 0.22, 0.2])), [0, R + 0.35, 0.5]));
    const fundoObj = grupo(plano(70, 70, fosco("#ffffff", 0.7, { map: textura(raios(mistura(th.c, "#000000", 0.12), mistura(th.c, "#ffffff", 0.1), 20)) }), [0, 0, -7]), plano(70, 40, plastico(mistura(th.c, "#000000", 0.45), 0.15, { clearcoat: 1 }), [0, -8.1, 0], [-PI / 2, 0, 0]),
      ...[-1, 1].map((s) => peca3(bloco(0.55, 9, 0.5, 0.12), metal("#dfe3ec", 0.25), [s * 2.2, -4.6, -1.5], [0, 0, s * 0.42])), peca3(bloco(8.4, 0.6, 2.6, 0.2), plastico(th.a, 0.25), [0, -7.9, -1]), peca3(cilindro(R + 0.3, R + 0.3, 0.6, 90), plastico(th.s, 0.4), [0, cy, -0.5], [PI / 2, 0, 0]), poe3(letreiro(th, 7.6, 1.9, "#ffffff", th.c), [0, 7.7, -0.6]));
    const o = { ...LF, chave: [-2.5, 6, 10] };
    return { camera: cam, fundo: cenario(fundoObj, cam, o), pecas: { roda: emCena(poe3(roda, [0, cy, 0]), cam, o), aro: emCena(poe3(aro, [0, cy, 0]), cam, o) } };
  } },
  /* ---------- Caixa surpresa ---------- */
  caixas: { marca: "solara", faz(th) {
    const cam = camCena([0, 6.4, 20], [0, 2.7, 0]), th2 = { ...th, c: th.a, a: th.c }, th3 = { ...th, c: "#ffffff", a: th.c }, pos = []; for (let l = 0; l < 3; l++) for (let c = 0; c < 3; c++) pos.push([(c - 1) * 2.15, l * 1.75, -l * 1.5]);
    const o = { raio: 11, alvo: [0, 1, -1], chave: [-4, 9, 7], area: 3 };
    const obj = grupo(plano(80, 60, fosco("#ffffff", 0.8, { map: textura(raios(th.c, mistura(th.c, "#ffffff", 0.12), 18)) }), [0, 6, -9]), plano(80, 40, plastico(mistura(th.c, "#ffffff", 0.05), 0.22, { clearcoat: 1 }), [0, -1.4, 0], [-PI / 2, 0, 0]), ...varios(3, (l) => peca3(bloco(7.2, 1.75, 1.55, 0.1), plastico(l % 2 ? mistura(th.c, "#ffffff", 0.75) : "#ffffff", 0.3), [0, l * 1.75 - 0.78 - 0.875, -l * 1.5])), ...varios(3, (l) => peca3(bloco(7.24, 0.14, 0.06, 0.02), lamp(mistura(th.a, "#ffffff", 0.2)), [0, l * 1.75 - 0.95, -l * 1.5 + 0.78])), poe3(letreiro(th, 5.6, 1.5, "#ffffff", th.c), [0, 8.1, -3.4]), ...[-1, 1].map((s) => peca3(cilindro(0.09, 0.09, 6, 12), metal("#e8ebf2", 0.2), [s * 2.2, 5, -3.7])));
    const cx = (t, q) => solto(BR.presente(t, q), { campo: 3, r: 130, lado: -18, alto: 15 });
    return { camera: cam, fundo: cenario(obj, cam, o), pontos: pos, pecas: { a: cx(th2), b: cx(th3), a1: cx(th2, 1), b1: cx(th3, 1), a2: cx(th2, 2), b2: cx(th3, 2) } };
  } },
  /* ---------- Cesta de basquete ---------- */
  basquete: { marca: "solara", faz(th) {
    const cam = camCena([0, 3.2, 15.5], [0, 3.6, 0], 42), taco = textura(madeira("#e2b172", "#a86e36", 512, 512, 12)); taco.repeat.set(3, 3); taco.wrapS = taco.wrapT = THREE.RepeatWrapping;
    const y0 = 5.2, o = { raio: 13, alvo: [0, 3, 0], chave: [-4, 9, 8], area: 3 }, aro = [0, y0, 1.15];
    const tab = tela2d(1100, 760, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = th.c; g.lineWidth = 34; g.strokeRect(17, 17, w - 34, h - 34); g.lineWidth = 26; g.strokeRect(w / 2 - 170, h - 370, 340, 270); marca(g, th, w / 2, 190, 700, 150, th.c, "#ffffff"); });
    const anel = () => peca3(new THREE.TorusGeometry(0.98, 0.075, 18, 80), plastico("#ff4a12", 0.25), aro, [PI / 2, 0, 0]);
    const rede = (f) => { const l = [], n = 14, perfil = (t) => 0.96 - 0.44 * Math.sin(t * 1.35), mat = fosco("#ffffff", 0.7); for (let s = -1; s < 2; s += 2) for (let i = 0; i < n; i++) { const pts = varios(9, (j) => { const t = j / 8, a = ((i + s * t * 3) / n) * PI * 2; return [Math.cos(a) * perfil(t) + aro[0], aro[1] - t * 1.55, Math.sin(a) * perfil(t) + aro[2]]; }); const am = ((i + s * 1.5) / n) * PI * 2; if ((Math.sin(am) > 0) === f) l.push(peca3(curva(pts, 0.028, 22, false, 6), mat)); } return grupo(...l); };
    const meio = (f) => peca3(new THREE.TorusGeometry(0.98, 0.075, 18, 50, PI), plastico("#ff4a12", 0.25), aro, [PI / 2, 0, f ? 0 : PI]);
    const obj = grupo(plano(60, 40, fosco(mistura(th.c, "#ffffff", 0.05), 0.9), [0, 8, -7]), ...varios(9, (i) => peca3(bloco(1.9, 0.5, 0.2, 0.05), lamp(i % 2 ? mistura(th.a, "#ffffff", 0.3) : "#ffffff"), [(i - 4) * 2.4, 13 - Math.abs(i - 4) * 0.2, -6.6])), ...varios(4, (l) => peca3(bloco(40, 0.8, 1.2, 0.05), plastico(l % 2 ? th.s : mistura(th.c, "#ffffff", 0.15), 0.5), [0, -1.4 + l * 0.9, -6.4 + -l * 0.05])), plano(60, 50, plastico("#ffffff", 0.28, { map: taco, clearcoat: 1 }), [0, -2.2, 6], [-PI / 2, 0, 0]), peca3(new THREE.RingGeometry(3.4, 3.55, 80), fosco("#ffffff"), [0, -2.18, 3], [-PI / 2, 0, 0]),
      peca3(bloco(5.6, 3.9, 0.22, 0.12), plastico("#ffffff", 0.2), [0, y0 + 1.75, -0.1]), colado(new THREE.PlaneGeometry(5.5, 3.8), plastico("#ffffff", 0.2, { map: textura(tab) }), [0, y0 + 1.75, 0.02]), peca3(bloco(0.6, 9, 0.6, 0.1), metal("#c4cad6", 0.35), [0, 1.8, -1.3]), peca3(bloco(0.6, 0.4, 0.5, 0.06), plastico("#ff4a12", 0.3), [0, y0, 0.12]), anel(), rede(false), rede(true));
    const bt = textura(tela2d(1024, 512, (g) => { g.fillStyle = "#e8701f"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "rgba(90,30,0,.25)"; for (let y = 0; y < 512; y += 9) for (let x = (y % 2) * 5; x < 1024; x += 9) g.fillRect(x, y, 4, 4); g.strokeStyle = "#1c1512"; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 256); g.lineTo(1024, 256); [0, 512, 1024].forEach((x) => { g.moveTo(x, 0); g.lineTo(x, 512); }); g.stroke(); [256, 768].forEach((x) => { g.beginPath(); g.ellipse(x, 256, 130, 200, 0, 0, 7); g.stroke(); }); }));
    const bola = () => peca3(esfera(1, 64), plastico("#ffffff", 0.55, { map: bt, clearcoat: 0.2 }));
    return { camera: cam, fundo: cenario(obj, cam, o), pontos: { aro, chao: -2.2 }, pecas: { frente: emCena(grupo(meio(true), rede(true)), cam, o), ...giros(bola, { r: 200 }) } };
  } },
  /* ---------- Chuva de brindes ---------- */
  chuva: { marca: "popfruta", faz(th) {
    const cam = camCena([0, 4.4, 17], [0, 5.4, 0], 40), g1 = gramaTex("#5fb52c", "#a4dd4a", 80), morro = (x, y, z, r, c) => peca3(esfera(r, 64), fosco("#ffffff", 1, { map: gramaTex(c, mistura(c, "#ffffff", 0.3), 60) }), [x, y, z], [0, 0, 0], [1.5, 0.55, 0.8]);
    const obj = grupo(peca3(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: textura(ceu("#2f9df0", "#d4f1ff", [390, 330, 26, "rgba(255,240,170,.95)"])) }), [0, 6, -26]), nuvem3(-5.4, 13.2, -16, 1.5, 1), nuvem3(4.4, 9.4, -18, 1.25, 4), nuvem3(-1.5, 7.2, -21, 0.9, 7), morro(-7, -1.5, -15, 7, "#6fc13a"), morro(8, -2, -12, 7, "#59ad2f"), morro(0, -3.6, -6, 7.5, "#74c93a"), plano(60, 30, fosco("#ffffff", 1, { map: g1 }), [0, -0.4, 6], [-PI / 2, 0, 0]),
      arvore(-4.4, 0.5, -5, 1.5, "#3f9a2c", 2), arvore(4.9, 0.1, -3.6, 1.7, "#4aa832", 5), arvore(2.6, 1.1, -9, 1.2, "#3c9430", 9), ...varios(16, (i) => peca3(esfera(0.2, 16), plastico(i % 2 ? "#ff8410" : "#ffd21a", 0.35), [(i < 8 ? -4.4 : 4.9) + (acaso(i) - 0.5) * 2.3, (i < 8 ? 3 : 2.9) + acaso(i + 4) * 1.6, (i < 8 ? -4 : -2.5)])), ...varios(40, (i) => { const x = (acaso(i * 3) - 0.5) * 15, z = 1 + acaso(i * 5) * 8; return grupo(peca3(cilindro(0.015, 0.02, 0.4, 6), fosco("#3f8a22"), [x, -0.2, z]), peca3(esfera(0.1, 12), fosco(["#ffffff", th.c, "#ffd21a"][i % 3]), [x, 0.02, z])); }));
    return { camera: cam, fundo: cenario(obj, cam, { raio: 20, chave: [3, 8, 4], area: 1.5, amb: 0.5, forca: 3 }), pecas: { sacola: solto(BR.sacola(th), { campo: 2.9, r: 230, lado: -12, alto: 12 }), ...Object.fromEntries(["laranja", "maca", "limao", "morango"].map((k) => [k, solto(fruta(k), { campo: 2.7, r: 100 })])) } };
  } },
  /* ---------- Corta-frutas ---------- */
  frutas: { marca: "popfruta", faz(th) {
    const cam = frente(), t = textura(madeira("#a3683a", "#4a2712", 1024, 1024, 7)), obj = grupo(plano(16, 26, plastico("#ffffff", 0.45, { map: t, clearcoat: 0.3 }), [0, 0, -1]), poe3(placa(7.4, 1.7, 0.4, th.c, selo(th, th.em, th.c, 760, 170), 0.3), [0, 7.75, -0.6]), ...[-1, 1].flatMap((s) => [-1, 1].map((q) => peca3(cilindro(0.1, 0.1, 0.3, 20), metal("#e6c46a", 0.25), [s * 3.4, 7.75 + q * 0.55, -0.3], [PI / 2, 0, 0]))));
    const ks = ["melancia", "laranja", "kiwi", "maca", "limao"], p = {}; ks.forEach((k) => { const r = k === "melancia" ? 170 : 140; p[k] = solto(fruta(k), { campo: 2.7, r }); p[k + 1] = solto(poe3(metade(k), [0, 0, 0], [0, -0.35, 0]), { campo: 2.7, r, lado: 0 }); p[k + 2] = solto(poe3(metade(k), [0, 0, 0], [0, 0.5, 0]), { campo: 2.7, r, lado: 0 }); });
    return { camera: cam, fundo: cenario(obj, cam, { ...LF, chave: [-6, 9, 7] }), pecas: p };
  } },
  /* ---------- Combina 3 ---------- */
  combina: { marca: "popfruta", faz(th) {
    const cam = frente(), cor = mistura(th.c, "#000000", 0.35), obj = grupo(plano(40, 40, fosco("#ffffff", 0.9, { map: textura(raios(th.c, mistura(th.c, th.a, 0.35), 18)) }), [0, 0, -4]), peca3(bloco(10.1, 11.9, 1, 0.5), plastico(mistura(th.a, "#ffffff", 0.2), 0.25), [0, -1.5, -0.9]), peca3(bloco(9.4, 11.2, 0.4, 0.3), plastico(cor, 0.5), [0, -1.5, -0.45]), ...varios(42, (i) => peca3(bloco(1.42, 1.42, 0.24, 0.22), plastico(mistura(cor, "#ffffff", (i + Math.floor(i / 6)) % 2 ? 0.14 : 0.22), 0.4), [X(165 + (i % 6) * 150), Y(660 + Math.floor(i / 6) * 150), -0.2])), poe3(letreiro(th, 7.2, 1.7, "#ffffff", th.c), [0, 7.9, -0.8]));
    return { camera: cam, fundo: cenario(obj, cam, LF), pecas: Object.fromEntries(["laranja", "limao", "morango", "uva", "mirtilo", "siciliano"].map((k) => [k, solto(fruta(k), { campo: 2.7, r: 72, lado: -16 })])) };
  } },
  ...MAIS, ...OUTRAS,
};
