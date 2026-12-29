// Demonstrações animadas dos jogos, desenhadas em canvas (1080 × 1920) e
// projetadas em perspectiva na tela da foto do totem de 43".
// Cada jogo (partidas.js) é uma função (g, t, th, a, b): contexto, segundos, tema da marca, arte do jogo e arte dos brindes.
// São animações: ninguém joga nem aposta nada aqui.
"use strict";

const L = 1080, A = 1920, VOLTA = Math.PI * 2;
const limite = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const entre = (a, b, p) => a + (b - a) * p;
const fase = (t, a, b) => limite((t - a) / (b - a));
const suave = (x) => x * x * (3 - 2 * x);
const freia = (x) => 1 - Math.pow(1 - x, 3);
const mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2));
const acaso = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- cor ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mistura = (a, b, p) => {
  const x = rgb(a), y = rgb(b);
  return "#" + x.map((v, i) => Math.round(entre(v, y[i], p)).toString(16).padStart(2, "0")).join("");
};
const alfa = (h, a) => `rgba(${rgb(h).join(",")},${a})`;
const luz = (h) => {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const sobre = (h) => (luz(h) > 0.19 ? "#111111" : "#ffffff");

function criaTema(nome, c, a, simbolo) {
  return {
    nome, c, a, simbolo,
    s: mistura(c, "#000000", 0.28), e: mistura(c, "#07070d", 0.72),
    l: mistura(c, "#ffffff", 0.28), p: mistura(c, "#ffffff", 0.9),
    em: sobre(c), emA: sobre(a),
  };
}

// Marcas fictícias, só para demonstração.
const MARCAS = {
  solara: criaTema("Solara", "#1b3df5", "#ffc81a", "sol"),
  popfruta: criaTema("Popfruta", "#ff5b1f", "#ffe45c", "gota"),
  verdejo: criaTema("Verdejo", "#0a6b3d", "#f4e04d", "folha"),
  nuvie: criaTema("Nuvie", "#f9b9d4", "#d6156c", "gota"),
  kombo: criaTema("Kombo", "#5a22d6", "#3df0c4", "raio"),
  mare: criaTema("Maré Alta", "#0791b0", "#ff6b4a", "onda"),
  grao: criaTema("Grão Norte", "#7a2e1d", "#ffc98a", "grao"),
  arena: criaTema("Arena 10", "#d7192a", "#ffd400", "alvo"),
  ligeiro: criaTema("Ligeiro", "#16213e", "#ff4d2e", "seta"),
};
for (const k in MARCAS) MARCAS[k].chave = k;

/* ---------- traços básicos ---------- */
const caixa = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const disco = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, VOLTA); };
const pinta = (g, cor) => { g.fillStyle = cor; g.fill(); };
const com = (g, fn) => { g.save(); fn(); g.restore(); };
const degrade = (g, x0, y0, x1, y1, ...p) => {
  const d = g.createLinearGradient(x0, y0, x1, y1);
  p.forEach(([o, c]) => d.addColorStop(o, c));
  return d;
};
const halo = (g, x, y, r0, r1, ...p) => {
  const d = g.createRadialGradient(x, y, r0, x, y, r1);
  p.forEach(([o, c]) => d.addColorStop(o, c));
  return d;
};
const fundo = (g, f) => { g.fillStyle = f; g.fillRect(0, 0, L, A); };
const sombra = (g, y = 18, b = 40, a = 0.3) => { g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = b; g.shadowOffsetY = y; };

function texto(g, s, x, y, tam, cor, o = {}) {
  g.textAlign = o.al || "center";
  g.textBaseline = "middle";
  const f = (n) => { g.font = `${o.peso || 900} ${n}px Inter, system-ui, sans-serif`; };
  f(tam);
  const w = g.measureText(s).width;
  if (o.max && w > o.max) f((tam * o.max) / w);
  g.fillStyle = cor;
  g.fillText(s, x, y);
}

function linhas(g, s, max, tam, peso) {
  g.font = `${peso} ${tam}px Inter, system-ui, sans-serif`;
  const r = [""];
  for (const p of s.split(" ")) {
    const teste = (r[r.length - 1] + " " + p).trim();
    if (g.measureText(teste).width > max && r[r.length - 1]) r.push(p); else r[r.length - 1] = teste;
  }
  return r;
}

function simbolo(g, tipo, x, y, r, cor, vazado) {
  com(g, () => {
    g.translate(x, y); g.scale(r, r);
    g.fillStyle = g.strokeStyle = cor; g.lineCap = "round"; g.lineJoin = "round";
    if (tipo === "sol") {
      disco(g, 0, 0, 0.46); g.fill(); g.lineWidth = 0.2;
      for (let i = 0; i < 8; i++) { const a = (i * VOLTA) / 8; g.beginPath(); g.moveTo(Math.cos(a) * 0.72, Math.sin(a) * 0.72); g.lineTo(Math.cos(a) * 0.92, Math.sin(a) * 0.92); g.stroke(); }
    } else if (tipo === "gota") {
      g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(0.25, -0.5, 0.72, -0.1, 0.72, 0.3); g.arc(0, 0.28, 0.72, 0, Math.PI); g.bezierCurveTo(-0.72, -0.1, -0.25, -0.5, 0, -1); g.fill();
    } else if (tipo === "folha") {
      g.beginPath(); g.moveTo(-0.8, 0.8); g.bezierCurveTo(-1, -0.5, 0, -1, 0.9, -0.9); g.bezierCurveTo(1, 0.1, 0.4, 1, -0.8, 0.8); g.fill();
      g.strokeStyle = vazado || "rgba(0,0,0,.35)"; g.lineWidth = 0.13; g.beginPath(); g.moveTo(-0.55, 0.55); g.lineTo(0.42, -0.42); g.stroke();
    } else if (tipo === "raio") {
      g.beginPath(); [[0.25, -1], [-0.62, 0.15], [-0.06, 0.15], [-0.25, 1], [0.62, -0.22], [0.06, -0.22]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill();
    } else if (tipo === "onda") {
      g.lineWidth = 0.27; [-0.45, 0.05, 0.55].forEach((k) => { g.beginPath(); g.moveTo(-0.85, k); g.bezierCurveTo(-0.45, k - 0.5, -0.2, k + 0.45, 0.15, k); g.bezierCurveTo(0.45, k - 0.35, 0.6, k, 0.85, k - 0.1); g.stroke(); });
    } else if (tipo === "grao") {
      g.rotate(0.6); g.beginPath(); g.ellipse(0, 0, 0.66, 0.95, 0, 0, VOLTA); g.fill();
      g.strokeStyle = vazado || "rgba(0,0,0,.4)"; g.lineWidth = 0.14; g.beginPath(); g.moveTo(0, -0.9); g.bezierCurveTo(-0.4, -0.3, 0.4, 0.3, 0, 0.9); g.stroke();
    } else if (tipo === "seta") {
      g.lineWidth = 0.32; [-0.5, 0.18].forEach((k) => { g.beginPath(); g.moveTo(k, -0.65); g.lineTo(k + 0.5, 0); g.lineTo(k, 0.65); g.stroke(); });
    } else if (tipo === "alvo") {
      g.lineWidth = 0.26; disco(g, 0, 0, 0.8); g.stroke(); disco(g, 0, 0, 0.32); g.fill();
    } else {
      caixa(g, -0.85, -0.85, 1.7, 1.7, 0.5); g.fill();
      texto(g, tipo.slice(1) || "M", 0, 0.07, 1.25, vazado || "#111111");
    }
  });
}

// Logo da marca: símbolo e nome.
function marca(g, th, x, y, max, alt, cor, vazado) {
  g.font = `900 ${alt}px Inter, system-ui, sans-serif`;
  let w = g.measureText(th.nome).width + alt * 1.25;
  const k = Math.min(1, max / w); w *= k; const h = alt * k;
  simbolo(g, th.simbolo, x - w / 2 + h * 0.48, y - h * 0.03, h * 0.46, cor, vazado);
  texto(g, th.nome, x - w / 2 + h * 1.18, y, h, cor, { al: "left" });
}

const BRINDES = [["squeeze", "Squeeze"], ["sacola", "Ecobag"], ["bone", "Boné"], ["caneca", "Caneca"], ["camiseta", "Camiseta"], ["presente", "Surpresa"], ["fone", "Fone"], ["caderno", "Caderno"]];

/* ---------- arte: cenários e objetos fotografados em 3D (pasta estudio/) ---------- */
const ARTE = {}, prontas = {}; // nome -> { fundo, pecas, p: recortes, m e f: câmera, q: pontos do cenário }
function arte(nome) {
  const agora = performance.now(); if (prontas[nome]) { prontas[nome].uso = agora; return prontas[nome]; }
  // Guarda as últimas e devolve a memória das que saíram da tela: são 25 jogos.
  const velhas = Object.entries(prontas).filter(([, v]) => v.ok && agora - v.uso > 3000).sort((x, y) => x[1].uso - y[1].uso);
  for (let n = Object.keys(prontas).length - 11; n > 0 && velhas.length; n--) { const [k, v] = velhas.shift(); v.fundo?.close(); v.pecas?.close(); delete prontas[k]; }
  const a = prontas[nome] = { ...ARTE[nome], ok: false, uso: agora };
  Promise.all(["fundo", "pecas"].filter((k) => a[k]).map(async (k) => { a[k] = await createImageBitmap(await (await fetch(a[k])).blob()); })).then(() => { a.ok = true; Totem.todos.forEach((o) => { o.sujo = true; if (parado.matches && o.espera) o.desenha(); }); }, () => {});
  return a;
}
// Objeto recortado: r = pixels por unidade do modelo.
function peca(g, a, n, x, y, r, giro = 0, sx = 1, sy = 1) {
  const [px, py, w, h, ox, oy, u] = a.p[n], k = r / u; if (w * k * Math.abs(sx) < 1) return;
  g.save(); g.translate(x, y); if (giro) g.rotate(giro); g.scale(k * sx, k * sy); g.drawImage(a.pecas, px, py, w, h, -ox, -oy, w, h); g.restore();
}
const cena = (g, a, n, x = 0, y = 0) => peca(g, a, n, x, y, 1); // peça fotografada no lugar, com deslocamento
const cenaEm = (g, a, n, x, y, k = 1, ky = k) => com(g, () => { g.translate(x, y); g.scale(k, ky); cena(g, a, n, -L / 2, -A / 2); });
// Ponto do cenário 3D na tela: [x, y, pixels por unidade].
function ponto({ m, f }, x, y, z) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w / 2 + 0.5) * L, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w / 2) * A, f / w]; }
let borrao;
function mancha(g, x, y, rx, ry, a = 0.4) {
  if (!borrao) { borrao = document.createElement("canvas"); borrao.width = borrao.height = 64; const q = borrao.getContext("2d"); q.fillStyle = halo(q, 32, 32, 4, 32, [0, "rgba(10,5,20,1)"], [0.5, "rgba(10,5,20,.5)"], [1, "rgba(10,5,20,0)"]); q.fillRect(0, 0, 64, 64); }
  g.globalAlpha = a; g.drawImage(borrao, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1;
}
const clarao = (g, x, y, r, cor, a = 1) => { g.fillStyle = halo(g, x, y, 0, r, [0, alfa(cor, a)], [0.4, alfa(cor, a * 0.4)], [1, alfa(cor, 0)]); g.fillRect(x - r, y - r, r * 2, r * 2); };

/* ---------- interface dos jogos ---------- */
function toque(g, x, y, p) {
  if (p <= 0 || p >= 1) return;
  g.lineWidth = 12 * (1 - p); g.strokeStyle = `rgba(255,255,255,${1 - p})`; disco(g, x, y, 50 + p * 130); g.stroke();
  mancha(g, x, y + 10, 74, 74, 0.4 * (1 - p)); disco(g, x, y, 46 - 10 * Math.sin(p * Math.PI)); pinta(g, `rgba(255,255,255,${0.92 * (1 - p * p)})`);
}
function confete(g, t, th, n = 80) {
  const cores = [th.a, "#ffffff", th.l, th.s];
  for (let i = 0; i < n; i++) {
    const q = t * (0.55 + acaso(i) * 0.5) - acaso(i + 90) * 0.35; if (q < 0 || q > 1.4) continue;
    const v = Math.cos(t * 6 + i); g.save(); g.translate(acaso(i + 7) * L + Math.sin(t * 3 + i) * 40, -60 + q * 1500); g.rotate(t * 5 * (acaso(i + 3) - 0.5) + i); g.scale(1, v); g.fillStyle = cores[i % 4]; g.fillRect(-16, -9, 32, 18); g.fillStyle = v > 0 ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.2)"; g.fillRect(-16, -9, 32, 18); g.restore();
  }
}
// Placa com volume: sombra, aresta e brilho em cima.
function placa2(g, x, y, w, h, r, cor) {
  caixa(g, x, y + 12, w, h, r); pinta(g, "rgba(10,5,20,.28)"); caixa(g, x, y + 5, w, h, r); pinta(g, mistura(cor, "#000000", 0.28));
  caixa(g, x, y, w, h, r); pinta(g, degrade(g, 0, y, 0, y + h, [0, mistura(cor, "#ffffff", 0.3)], [0.5, cor], [1, mistura(cor, "#000000", 0.08)]));
}
function placar(g, x, y, w, rotulo, valor, cor, tinta) { placa2(g, x, y, w, 118, 34, cor); texto(g, rotulo, x + w / 2, y + 34, 30, tinta, { peso: 600 }); texto(g, valor, x + w / 2, y + 80, 54, tinta, { max: w - 30 }); }
function botao(g, s, y, th, t) { const k = 1 + Math.sin(t * 5) * 0.018; com(g, () => { g.translate(L / 2, y); g.scale(k, k); placa2(g, -390, -82, 780, 164, 82, th.a); texto(g, s, 0, 4, 64, th.emA, { max: 680 }); }); }
function faixa(g, s, sub, y, th, v) { if (v <= 0) return; com(g, () => { g.translate(L / 2, y); const z = mola(v); g.scale(z, z); g.rotate(-0.04); placa2(g, -450, -160, 900, 320, 60, th.a); texto(g, s, 0, sub ? -38 : 0, 104, th.emA, { max: 800 }); if (sub) texto(g, sub, 0, 74, 54, th.emA, { peso: 700, max: 800 }); }); }
function premio(g, u, t, th, b, i, v, titulo = "Você ganhou!") {
  if (v <= 0) return; const pr = BRINDES[i];
  g.fillStyle = `rgba(8,6,24,${0.66 * v})`; g.fillRect(0, 0, L, A); clarao(g, 540, 900, 900, th.a, 0.5 * v); confete(g, u, th);
  com(g, () => { g.translate(540, 960); const z = mola(v); g.scale(z, z); placa2(g, -420, -470, 840, 940, 70, "#ffffff"); g.fillStyle = halo(g, 0, -80, 20, 270, [0, "#ffffff"], [1, th.p]); disco(g, 0, -80, 250); g.fill(); mancha(g, 0, 118, 190, 40, 0.4); peca(g, b, pr[0], 0, -90 + Math.sin(t * 3) * 10, 190); texto(g, titulo, 0, -385, 84, "#111111", { max: 760 }); texto(g, pr[1], 0, 245, 112, "#111111", { max: 720 }); texto(g, "Retire no balcão", 0, 365, 50, "#555555", { peso: 600 }); });
}
const pontos2 = (g, s, x, y, v, cor = "#ffffff") => { if (v <= 0 || v >= 1) return; g.globalAlpha = 1 - v ** 4; texto(g, s, x + 4, y - v * 140 + 6, 92, "rgba(10,5,20,.45)"); texto(g, s, x, y - v * 140, 92, cor); g.globalAlpha = 1; };

const JOGOS = {}, COM_BRINDES = new Set(["roleta", "caixas", "chuva", "corrida", "trinca", "plinko", "raspadinha"]);

/* ---------- totem: projeta o jogo na foto do equipamento ---------- */
function matriz(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  // Homografia do retângulo (0,0)-(w,h) para os cantos TE, TD, BD, BE.
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
  const G = (dx3 * dy2 - dx2 * dy3) / det, HH = (dx1 * dy3 - dx3 * dy1) / det;
  return `matrix3d(${[(x1 - x0 + G * x1) / w, (y1 - y0 + G * y1) / w, 0, G / w, (x3 - x0 + HH * x3) / h, (y3 - y0 + HH * y3) / h, 0, HH / h, 0, 0, 1, 0, x0, y0, 0, 1].join(",")})`;
}
const espelha = (q) => { const m = q.map(([x, y]) => [648 - x, y]); return [m[1], m[0], m[3], m[2]]; };
const TELA = [[179, 89], [460, 37.5], [460, 662], [179, 643]], PAINEL = [[172, 661], [474, 681.5], [474, 1063], [172, 981]];
const parado = matchMedia("(prefers-reduced-motion: reduce)");

// Quadro da imagem pronta; a animação começa dele, e é o que vê quem prefere menos movimento.
const CARTAZ = {};
let pausado = false, relogio = 0, ultimo = 0, vez = 0;

class Totem {
  static todos = [];
  static de = new WeakMap();
  static visto = new IntersectionObserver((es) => es.forEach((e) => { const o = Totem.de.get(e.target); o.visivel = e.isIntersecting; o.sujo = true; }), { rootMargin: "80px" });
  static medida = new ResizeObserver((es) => es.forEach((e) => Totem.de.get(e.target).mede(e.contentRect.width)));
  constructor(el) {
    const { jogo, marca: m } = el.dataset;
    Object.assign(this, { el, jogo, tema: MARCAS[m], espelhado: "espelhado" in el.dataset, base: null, feito: 0, visivel: false, sujo: true, troca: -9 });
    Totem.todos.push(this); Totem.de.set(el, this); Totem.visto.observe(el);
  }
  acende() {
    const cria = (classe, w, h, q) => { const c = document.createElement("canvas"); c.className = classe; c.width = w; c.height = h; c.style.transform = matriz(w, h, this.espelhado ? espelha(q) : q); this.corpo.append(c); return c; };
    this.corpo = document.createElement("div"); this.corpo.className = "corpo";
    this.painel = cria("painel", 420, 500, PAINEL); this.tela = cria("tela", 540, 960, TELA);
    this.mede(this.el.clientWidth); this.pintaPainel();
  }
  mede(w) {
    if (!w) return;
    this.corpo.style.transform = `scale(${w / 648})`;
    const nw = Math.round(540 * limite((w * 0.44 * Math.min(2, devicePixelRatio)) / 540, 0.4, 1));
    if (this.tela.width !== nw) { this.tela.width = nw; this.tela.height = Math.round(nw * 16 / 9); }
    this.sujo = true;
  }
  muda(jogo, tema) {
    Object.assign(this, { jogo, tema, espera: true, sujo: true }); if (parado.matches) this.desenha();
  }
  pintaPainel() {
    this.pintado = this.tema.chave;
    const g = this.painel.getContext("2d"), th = this.tema, w = 420, h = 500; g.clearRect(0, 0, w, h);
    com(g, () => { caixa(g, 0, 0, w, h, [0, 0, 16, 16]); g.clip(); g.fillStyle = th.c; g.fillRect(0, 0, w, h); disco(g, w * 0.86, h * 0.98, 230); pinta(g, th.a); disco(g, w * 0.86, h * 0.98, 140); pinta(g, th.s); marca(g, th, w / 2, 150, 330, 62, th.em, th.c); g.fillStyle = degrade(g, 0, 0, this.espelhado ? -w : w, h, [0, "rgba(255,255,255,.16)"], [0.45, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.3)"]); g.fillRect(0, 0, w, h); g.fillStyle = degrade(g, 0, 0, 0, 60, [0, "rgba(0,0,0,.4)"], [1, "rgba(0,0,0,0)"]); g.fillRect(0, 0, w, 60); });
  }
  desenha() {
    const nome = this.tema.chave, a = arte(this.jogo + "-" + nome), b = COM_BRINDES.has(this.jogo) ? arte("brindes-" + nome) : null;
    if (!a.ok || (b && !b.ok)) { this.sujo = false; return false; } // enquanto a arte não chega, fica o que já está na tela
    const novo = !this.corpo, agora = relogio; if (novo) this.acende(); else if (this.pintado !== nome) this.pintaPainel();
    if (this.espera) { this.espera = false; this.base = CARTAZ[this.jogo] - 0.5 - agora; this.troca = pausado ? -9 : agora; }
    this.base ??= CARTAZ[this.jogo] - agora;
    const g = this.tela.getContext("2d", { alpha: false }), k = this.tela.width / L; g.setTransform(k, 0, 0, k, 0, 0);
    com(g, () => { if (a.fundo) g.drawImage(a.fundo, 0, 0, L, A); JOGOS[this.jogo](g, parado.matches ? CARTAZ[this.jogo] : Math.max(0, agora + this.base), this.tema, a, b); });
    const p = fase(agora, this.troca, this.troca + 0.7); if (p < 1 && !parado.matches) { g.fillStyle = this.tema.c; const y = suave(p) * (A + 200); g.fillRect(0, y, L, A); g.fillStyle = this.tema.a; g.fillRect(0, y - 40, L, 40); }
    g.fillStyle = degrade(g, 0, 0, this.espelhado ? -700 : 1000, 1100, [0, "rgba(255,255,255,.13)"], [0.42, "rgba(255,255,255,.03)"], [0.43, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]); g.fillRect(0, 0, L, A);
    this.sujo = false; if (novo) { this.el.append(this.corpo); Totem.medida.observe(this.el); }
    return true;
  }
}

// Até 30 quadros por segundo, com teto de trabalho por quadro: em aparelho lento os totens se revezam e a página não trava.
function quadro(ms) {
  requestAnimationFrame(quadro);
  if (!pausado) relogio += Math.min(100, ms - ultimo) / 1000;
  ultimo = ms;
  const fila = Totem.todos.filter((o) => o.visivel), inicio = performance.now();
  for (let n = 0; n < fila.length; n++) {
    const o = fila[vez++ % fila.length];
    if (!o.sujo && (!o.corpo || pausado || ms - o.feito < 32)) continue;
    o.desenha(); o.feito = ms;
    if (performance.now() - inicio > 6) break;
  }
}
