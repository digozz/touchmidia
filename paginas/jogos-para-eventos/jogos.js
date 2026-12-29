// Demonstrações animadas dos jogos, desenhadas em canvas (1080 × 1920) e
// projetadas em perspectiva na tela da foto do totem de 43".
// Cada jogo é uma função (g, t, th): contexto, segundos e tema da marca.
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

function criaTema(nome, c, a, simbolo, img) {
  return {
    nome, c, a, simbolo, img, chave: [nome, c, a, simbolo, img ? img.src.length : 0].join("|"),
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

// Logo da marca: imagem enviada pela pessoa ou símbolo + nome.
function marca(g, th, x, y, max, alt, cor, vazado) {
  if (th.img) {
    const k = Math.min(max / th.img.width, (alt * 1.5) / th.img.height);
    // Logo claro sobre fundo claro (ou escuro sobre escuro) ganha uma placa de contraste.
    const w = th.img.width * k, h = th.img.height * k, tom = th.img.tom, fundoClaro = luz(cor || "#ffffff") < 0.3;
    const placa = tom > 0.45 && fundoClaro ? (luz(th.c) < 0.3 ? th.c : "#111111") : tom != null && tom < 0.18 && !fundoClaro ? "#ffffff" : null;
    if (placa) { caixa(g, x - w / 2 - h * 0.25, y - h / 2 - h * 0.12, w + h * 0.5, h * 1.24, h * 0.24); pinta(g, placa); }
    g.drawImage(th.img, x - (th.img.width * k) / 2, y - (th.img.height * k) / 2, th.img.width * k, th.img.height * k);
    return;
  }
  g.font = `900 ${alt}px Inter, system-ui, sans-serif`;
  let w = g.measureText(th.nome).width + alt * 1.25;
  const k = Math.min(1, max / w); w *= k; const h = alt * k;
  simbolo(g, th.simbolo, x - w / 2 + h * 0.48, y - h * 0.03, h * 0.46, cor, vazado);
  texto(g, th.nome, x - w / 2 + h * 1.18, y, h, cor, { al: "left" });
}

/* ---------- brindes ---------- */
const BRINDES = [["squeeze", "Squeeze"], ["sacola", "Ecobag"], ["bone", "Boné"], ["caneca", "Caneca"], ["camiseta", "Camiseta"], ["presente", "Surpresa"], ["fone", "Fone"], ["caderno", "Caderno"]];

function brinde(g, tipo, x, y, r, cor, det, giro = 0) {
  com(g, () => {
    g.translate(x, y); g.rotate(giro); g.scale(r, r); g.lineJoin = g.lineCap = "round";
    const esc = mistura(cor, "#000000", 0.24), cla = mistura(cor, "#ffffff", 0.4);
    // Volume: cor base, plano de sombra à direita e filete de luz à esquerda.
    const peca = (fn, c = cor) => {
      fn(); g.fillStyle = c; g.fill();
      com(g, () => { fn(); g.clip(); g.fillStyle = "rgba(0,0,0,.17)"; g.fillRect(0.2, -1.4, 2, 3); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(-0.98 + 0.42, -1.4, 0.1, 3); });
    };
    if (tipo === "caneca") {
      g.strokeStyle = esc; g.lineWidth = 0.2; g.beginPath(); g.arc(0.5, 0.05, 0.33, -1.4, 1.4); g.stroke();
      peca(() => caixa(g, -0.7, -0.62, 1.16, 1.32, 0.18)); g.beginPath(); g.ellipse(-0.12, -0.6, 0.56, 0.13, 0, 0, VOLTA); pinta(g, mistura(cor, "#000000", 0.5));
      disco(g, -0.14, 0.12, 0.26); pinta(g, det);
    } else if (tipo === "sacola") {
      g.strokeStyle = esc; g.lineWidth = 0.11; g.beginPath(); g.moveTo(-0.32, -0.3); g.bezierCurveTo(-0.32, -1.15, 0.32, -1.15, 0.32, -0.3); g.stroke();
      peca(() => { g.beginPath(); g.moveTo(-0.6, -0.4); g.lineTo(0.6, -0.4); g.lineTo(0.72, 0.9); g.lineTo(-0.72, 0.9); g.closePath(); }); disco(g, 0, 0.25, 0.28); pinta(g, det);
    } else if (tipo === "squeeze") {
      peca(() => caixa(g, -0.4, -0.42, 0.8, 1.38, 0.2)); caixa(g, -0.32, -0.68, 0.64, 0.3, 0.08); pinta(g, det); caixa(g, -0.12, -0.96, 0.24, 0.32, 0.08); pinta(g, esc);
      g.fillStyle = det; g.fillRect(-0.4, 0.1, 0.8, 0.34);
    } else if (tipo === "bone") {
      peca(() => { g.beginPath(); g.moveTo(-0.72, 0.26); g.bezierCurveTo(-0.76, -0.85, 0.6, -0.85, 0.52, 0.26); g.closePath(); });
      g.beginPath(); g.moveTo(-0.1, 0.24); g.bezierCurveTo(0.4, 0.02, 1.1, 0.16, 1.05, 0.42); g.bezierCurveTo(0.8, 0.5, 0.3, 0.38, -0.1, 0.24); pinta(g, det); disco(g, -0.1, -0.62, 0.08); pinta(g, det);
    } else if (tipo === "camiseta") {
      peca(() => { g.beginPath(); [[-0.38, -0.8], [-1, -0.42], [-0.76, 0.02], [-0.5, -0.12], [-0.5, 0.85], [0.5, 0.85], [0.5, -0.12], [0.76, 0.02], [1, -0.42], [0.38, -0.8]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.quadraticCurveTo(0, -0.42, -0.38, -0.8); });
      disco(g, 0, 0.12, 0.24); pinta(g, det);
    } else if (tipo === "presente") {
      peca(() => caixa(g, -0.68, -0.2, 1.36, 1.06, 0.1)); peca(() => caixa(g, -0.8, -0.46, 1.6, 0.36, 0.09), cla); g.fillStyle = det; g.fillRect(-0.15, -0.46, 0.3, 1.32);
      g.strokeStyle = det; g.lineWidth = 0.15; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * 0.27, -0.66, 0.25, 0.15, s * -0.5, 0, VOLTA); g.stroke(); });
    } else if (tipo === "fone") {
      g.strokeStyle = cor; g.lineWidth = 0.17; g.beginPath(); g.arc(0, 0.12, 0.72, Math.PI, 0); g.stroke();
      peca(() => caixa(g, -0.94, 0, 0.42, 0.8, 0.17), det); peca(() => caixa(g, 0.52, 0, 0.42, 0.8, 0.17), det);
    } else {
      peca(() => caixa(g, -0.62, -0.85, 1.24, 1.7, 0.12)); g.fillStyle = esc; g.fillRect(-0.62, -0.75, 0.17, 1.5); g.fillStyle = det; g.fillRect(0.3, -0.85, 0.1, 1.7); caixa(g, -0.28, -0.42, 0.44, 0.3, 0.05); pinta(g, "#ffffff");
    }
  });
}

/* ---------- interface dos jogos ---------- */
function toque(g, x, y, p) {
  if (p <= 0 || p >= 1) return;
  g.lineWidth = 12 * (1 - p); g.strokeStyle = `rgba(255,255,255,${1 - p})`; disco(g, x, y, 50 + p * 130); g.stroke();
  com(g, () => { sombra(g, 10, 24, 0.35); disco(g, x, y, 46 - 10 * Math.sin(p * Math.PI)); pinta(g, `rgba(255,255,255,${0.92 * (1 - p * p)})`); });
}

function confete(g, t, th, n = 80) {
  const cores = [th.a, "#ffffff", th.l, th.s];
  for (let i = 0; i < n; i++) {
    const q = t * (0.55 + acaso(i) * 0.5) - acaso(i + 90) * 0.35;
    if (q < 0) continue;
    com(g, () => {
      g.translate(acaso(i + 7) * L + Math.sin(t * 3 + i) * 40, -60 + q * 1500); g.rotate(t * 5 * (acaso(i + 3) - 0.5) + i);
      g.scale(1, Math.cos(t * 6 + i)); g.fillStyle = cores[i % 4]; g.fillRect(-16, -9, 32, 18);
    });
  }
}

function placar(g, x, y, w, rotulo, valor, cor, tinta) {
  caixa(g, x, y, w, 118, 34); pinta(g, cor);
  texto(g, rotulo, x + w / 2, y + 34, 30, tinta, { peso: 600 });
  texto(g, valor, x + w / 2, y + 80, 54, tinta, { max: w - 30 });
}

function botao(g, s, y, th, t) {
  const k = 1 + Math.sin(t * 5) * 0.018;
  com(g, () => { g.translate(L / 2, y); g.scale(k, k); com(g, () => { sombra(g); caixa(g, -390, -82, 780, 164, 82); pinta(g, th.a); }); texto(g, s, 0, 4, 64, th.emA, { max: 680 }); });
}

/* ---------- 1. Roleta de brindes ---------- */
function roleta(g, t, th) {
  const T = 9.5, k = Math.floor(t / T), u = t - k * T, n = 8, seg = VOLTA / n, cx = 540, cy = 1010, R = 430;
  fundo(g, halo(g, cx, cy, 60, 1250, [0, th.l], [0.5, th.c], [1, th.s]));
  com(g, () => { g.translate(cx, cy); g.rotate(t * 0.07); g.fillStyle = alfa("#ffffff", 0.07); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1500, (i * VOLTA) / 12, ((i + 0.5) * VOLTA) / 12); g.fill(); } });
  marca(g, th, cx, 175, 640, 96, th.em, th.c);
  texto(g, "Gire e ganhe", cx, 365, 150, th.em, { max: 940 });
  const p = 1 - Math.pow(1 - fase(u, 1.1, 5.6), 4), ang = (k + p) * (4 * VOLTA + 3 * seg);
  com(g, () => { sombra(g, 40, 70, 0.4); disco(g, cx, cy, R + 34); pinta(g, th.s); });
  const cores = ["#ffffff", th.a, th.e, mistura(th.c, "#ffffff", 0.55)];
  for (let i = 0; i < n; i++) {
    const c = cores[i % 4], tinta = sobre(c);
    com(g, () => {
      g.translate(cx, cy); g.rotate(ang + i * seg);
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -Math.PI / 2 - seg / 2, -Math.PI / 2 + seg / 2); g.closePath();
      g.fillStyle = halo(g, 0, 0, 60, R, [0, mistura(c, "#000000", 0.12)], [0.75, c], [1, mistura(c, "#000000", 0.1)]); g.fill();
      texto(g, BRINDES[i][1], 0, -R + 52, 38, tinta, { peso: 800 });
      brinde(g, BRINDES[i][0], 0, -R + 158, 62, i % 4 === 1 ? th.c : i % 4 === 0 ? th.c : "#ffffff", i % 4 === 1 ? "#ffffff" : th.a);
    });
  }
  g.lineWidth = 46; g.strokeStyle = degrade(g, cx - R, cy - R, cx + R, cy + R, [0, "#ffffff"], [0.35, mistura(th.a, "#ffffff", 0.35)], [0.6, th.a], [1, mistura(th.a, "#000000", 0.35)]); disco(g, cx, cy, R + 14); g.stroke();
  for (let i = 0; i < 28; i++) { const a = (i * VOLTA) / 28, on = (i + Math.floor(t * 6)) % 2; disco(g, cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14), 10); pinta(g, on ? "#ffffff" : alfa(th.e, 0.65)); }
  com(g, () => { sombra(g, 10, 26, 0.4); disco(g, cx, cy, 98); pinta(g, halo(g, cx - 30, cy - 36, 6, 130, [0, "#ffffff"], [1, mistura(th.a, "#ffffff", 0.35)])); });
  simbolo(g, th.simbolo, cx, cy, 52, luz(th.c) > 0.6 ? th.e : th.c, "#ffffff");
  com(g, () => { sombra(g, 12, 22, 0.45); g.translate(cx, cy - R - 60); g.rotate(p > 0 && p < 1 ? -0.16 * Math.abs(Math.sin(ang * n / 2)) * (1 - p) : 0); g.beginPath(); g.moveTo(0, 112); g.bezierCurveTo(-24, 50, -60, 34, -60, -10); g.arc(0, -10, 60, Math.PI, 0); g.bezierCurveTo(60, 34, 24, 50, 0, 112); pinta(g, "#ffffff"); g.shadowColor = "transparent"; disco(g, 0, -10, 24); pinta(g, th.e); });
  if (u < 5.7) botao(g, u < 1.1 ? "Toque para girar" : "Boa sorte!", 1660, th, t);
  toque(g, cx, 1660, fase(u, 0.6, 1.4));
  const v = fase(u, 6.1, 6.6);
  if (v > 0) {
    const pr = BRINDES[(((-3 * (k + 1)) % n) + n) % n];
    g.fillStyle = alfa(th.e, 0.72 * v); g.fillRect(0, 0, L, A); confete(g, u - 6.1, th);
    com(g, () => { g.translate(cx, 960); const z = mola(v); g.scale(z, z); com(g, () => { sombra(g, 40, 80, 0.45); caixa(g, -420, -470, 840, 940, 70); pinta(g, "#ffffff"); }); disco(g, 0, -90, 230); pinta(g, th.p); brinde(g, pr[0], 0, -90, 150 + Math.sin(t * 5) * 6, luz(th.c) > 0.6 ? th.a : th.c, luz(th.c) > 0.6 ? th.c : th.a); texto(g, "Você ganhou!", 0, -375, 82, "#111111"); texto(g, pr[1], 0, 235, 118, "#111111", { max: 720 }); texto(g, "Retire no balcão", 0, 360, 50, "#555555", { peso: 600 }); });
  }
}

/* ---------- 2. Jogo da memória ---------- */
const MESA = [0, 1, 2, 3, 0, 4, 5, 2, 1, 4, 3, 5];
const JOGADAS = [[0, 1], [0, 4], [3, 2], [2, 7], [1, 8], [3, 10], [5, 9], [6, 11]];
function memoria(g, t, th) {
  const u = t % 14, clara = luz(th.c) > 0.6, base = clara ? th.a : th.c, det = clara ? th.c : th.a;
  fundo(g, degrade(g, 0, 0, 0, A, [0, mistura(base, "#ffffff", 0.86)], [1, mistura(base, "#ffffff", 0.66)]));
  marca(g, th, 540, 130, 600, 88, base, "#ffffff");
  let pares = 0;
  const aberta = Array(12).fill(0), feita = Array(12).fill(0);
  JOGADAS.forEach(([a, b], i) => {
    const s = 0.8 + i * 1.3, ok = MESA[a] === MESA[b];
    [[a, s], [b, s + 0.4]].forEach(([c, q]) => { const ab = fase(u, q, q + 0.28) * (ok ? 1 : 1 - fase(u, s + 1, s + 1.24)); aberta[c] = Math.max(aberta[c], ab); if (ok) feita[c] = fase(u, s + 0.7, s + 1.05); });
    if (ok && u > s + 0.7) pares++;
  });
  placar(g, 75, 225, 290, "Tempo", "0:" + String(Math.max(0, 40 - Math.floor(u))).padStart(2, "0"), "#ffffff", "#111111");
  placar(g, 395, 225, 290, "Pares", pares + " de 6", base, sobre(base));
  placar(g, 715, 225, 290, "Pontos", String(pares * 150), "#ffffff", "#111111");
  for (let i = 0; i < 12; i++) {
    const x = 75 + (i % 3) * 320 + 145, y = 390 + Math.floor(i / 3) * 372 + 170, ab = suave(aberta[i]), q = feita[i];
    com(g, () => {
      g.translate(x, y); g.scale(Math.max(0.02, Math.abs(Math.cos(ab * Math.PI))), 1); const z = 1 + Math.sin(q * Math.PI) * 0.1; g.scale(z, z);
      com(g, () => { sombra(g, 14, 26, 0.24); caixa(g, -145, -170, 290, 340, 42); pinta(g, ab > 0.5 ? "#ffffff" : base); });
      if (ab > 0.5) {
        const b = MESA[i]; disco(g, 0, -10, 108); pinta(g, [mistura(base, "#ffffff", 0.8), mistura(det, "#ffffff", 0.45)][b % 2]);
        brinde(g, BRINDES[b][0], 0, -10, 84, b % 2 ? base : mistura(base, "#000000", 0.1), det); texto(g, BRINDES[b][1], 0, 132, 32, "#111111", { peso: 800 });
        if (q > 0) { g.lineWidth = 14; g.strokeStyle = alfa(det === "#ffffff" ? base : det, q); caixa(g, -138, -163, 276, 326, 36); g.stroke(); }
      } else {
        g.save(); caixa(g, -145, -170, 290, 340, 42); g.clip(); g.fillStyle = alfa("#ffffff", 0.09); for (let d = -5; d < 6; d++) { g.save(); g.translate(d * 70, 0); g.rotate(0.6); g.fillRect(-12, -400, 24, 800); g.restore(); } g.restore();
        disco(g, 0, 0, 82); pinta(g, det); simbolo(g, th.simbolo, 0, 0, 46, sobre(det) === "#ffffff" ? "#ffffff" : base, det);
      }
    });
  }
  JOGADAS.forEach(([a, b], i) => [[a, 0], [b, 0.4]].forEach(([c, q]) => { const s = 0.72 + i * 1.3 + q; toque(g, 220 + (c % 3) * 320, 600 + Math.floor(c / 3) * 372, fase(u, s, s + 0.45)); }));
  const f = fase(u, 11.7, 12.1);
  if (f > 0) { confete(g, u - 11.7, th); com(g, () => { g.translate(540, 1080); const z = mola(f); g.scale(z, z); g.rotate(-0.05); com(g, () => { sombra(g, 30, 60, 0.4); caixa(g, -460, -190, 920, 380, 70); pinta(g, det); }); texto(g, "Memória de campeão!", 0, -50, 88, sobre(det), { max: 820 }); texto(g, "6 pares em 12 segundos", 0, 74, 56, sobre(det), { peso: 700 }); }); }
}

/* ---------- 3. Quiz ---------- */
const PERGUNTAS = [
  ["Qual é o maior órgão do corpo humano?", ["Fígado", "Pele", "Pulmão", "Coração"], 1],
  ["Qual é o maior bioma do Brasil?", ["Cerrado", "Caatinga", "Amazônia", "Pampa"], 2],
  ["Qual vitamina o corpo produz com a luz do sol?", ["Vitamina A", "Vitamina B12", "Vitamina C", "Vitamina D"], 3],
];
function quiz(g, t, th) {
  const T = 5.6, n = Math.floor(t / T), u = t - n * T, q = n % 3, [per, ops, certa] = PERGUNTAS[q];
  const tinta = th.em, forte = luz(th.c) > 0.6 ? th.a : th.c;
  fundo(g, degrade(g, 0, 0, L, A, [0, th.l], [0.5, th.c], [1, th.s]));
  g.fillStyle = alfa("#ffffff", 0.16); [[130, 420, 330], [1010, 980, 420], [160, 1700, 380]].forEach(([x, y, r], i) => { disco(g, x + Math.sin(t * 0.5 + i) * 30, y + Math.cos(t * 0.4 + i) * 30, r); g.fill(); });
  marca(g, th, 540, 140, 620, 92, tinta, th.c);
  for (let i = 0; i < 3; i++) { caixa(g, 90 + i * 310, 250, 280, 22, 11); pinta(g, alfa(tinta, 0.22)); const f = i < q ? 1 : i === q ? fase(u, 0, 4.4) : 0; if (f > 0.04) { caixa(g, 90 + i * 310, 250, 280 * f, 22, 11); pinta(g, th.a); } }
  const e = mola(fase(u, 0, 0.45));
  com(g, () => {
    g.translate(540, 600); g.scale(e, e); com(g, () => { sombra(g, 26, 60, 0.25); caixa(g, -460, -240, 920, 480, 64); pinta(g, "#ffffff"); });
    const ls = linhas(g, per, 800, 78, 900); ls.forEach((l, i) => texto(g, l, 0, 24 + (i - (ls.length - 1) / 2) * 92, 78, "#111111"));
  });
  const resta = 1 - fase(u, 0.4, 5.2);
  com(g, () => { disco(g, 540, 352, 84); pinta(g, "#ffffff"); g.lineWidth = 16; g.lineCap = "round"; g.strokeStyle = forte; g.beginPath(); g.arc(540, 352, 68, -Math.PI / 2, -Math.PI / 2 + VOLTA * resta); g.stroke(); texto(g, String(Math.ceil(resta * 15)), 540, 356, 62, "#111111"); });
  const resp = u > 3.1;
  ops.forEach((o, i) => {
    const p = mola(fase(u, 0.35 + i * 0.12, 0.8 + i * 0.12)), y = 960 + i * 190, ok = resp && i === certa;
    com(g, () => {
      g.translate(540 + (1 - p) * 900, y); if (ok) { const z = 1 + Math.sin(fase(u, 3.1, 3.5) * Math.PI) * 0.05; g.scale(z, z); }
      g.globalAlpha = resp && !ok ? 0.45 : 1;
      com(g, () => { sombra(g, 12, 26, 0.18); caixa(g, -460, -78, 920, 156, 46); pinta(g, ok ? "#12a150" : "#ffffff"); });
      disco(g, -372, 0, 48); pinta(g, ok ? "#ffffff" : forte); texto(g, "ABCD"[i], -372, 4, 50, ok ? "#12a150" : sobre(forte)); texto(g, o, -290, 4, 62, ok ? "#ffffff" : "#111111", { al: "left", peso: 800, max: 560 });
      if (ok) { g.strokeStyle = "#ffffff"; g.lineWidth = 17; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(338, 2); g.lineTo(366, 30); g.lineTo(416, -28); g.stroke(); }
    });
  });
  toque(g, 700, 960 + certa * 190, fase(u, 2.85, 3.45));
  if (resp) { const p = fase(u, 3.2, 4); com(g, () => { g.globalAlpha = 1 - fase(u, 4.6, 5.2); const z = mola(p); g.translate(540, 1775); g.scale(z, z); caixa(g, -250, -62, 500, 124, 62); pinta(g, th.a); texto(g, "+100 pontos", 0, 4, 62, th.emA); }); }
}

/* ---------- 4. Chuva de brindes ---------- */
function chuva(g, t, th) {
  const px = (j) => 540 + 370 * Math.sin(j * 1.15) * (0.6 + 0.4 * acaso(j)), dt = 0.62, voo = 2.3;
  fundo(g, degrade(g, 0, 0, 0, 1500, [0, th.c], [0.6, th.l], [1, mistura(th.a, "#ffffff", 0.45)]));
  disco(g, 830, 560, 190); pinta(g, alfa(th.a, 0.9)); disco(g, 830, 560, 270); pinta(g, alfa(th.a, 0.22));
  const nuvem = (x, y, k) => com(g, () => { g.translate(x, y); g.scale(k, k); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(-90, 0, 60, 0, VOLTA); g.arc(-10, -40, 86, 0, VOLTA); g.arc(85, -5, 64, 0, VOLTA); g.roundRect(-150, 0, 300, 60, 30); g.fill(); });
  nuvem(((t * 18) % 1500) - 200, 470, 1); nuvem(((t * 11 + 800) % 1500) - 200, 760, 0.75); nuvem(((t * 25 + 400) % 1500) - 200, 980, 0.55);
  const morro = (y, h, c, f) => { g.beginPath(); g.moveTo(0, A); g.lineTo(0, y); for (let x = 0; x <= L; x += 60) g.lineTo(x, y - Math.sin(x / 210 + f) * h - Math.sin(x / 90 + f * 2) * h * 0.2); g.lineTo(L, A); pinta(g, c); };
  morro(1370, 90, mistura(th.c, th.a, 0.35), 1); morro(1510, 70, th.c, 3); morro(1690, 34, th.s, 5);
  const j0 = Math.floor((t - voo) / dt), v = (t - voo) / dt - j0, cx = entre(px(j0), px(j0 + 1), suave(v));
  for (let j = j0; j < j0 + 6; j++) {
    const q = (t - j * dt) / voo; if (q < 0 || q > 1) continue;
    const y = entre(330, 1480, q * q * 0.7 + q * 0.3), x = px(j), b = BRINDES[(j + 80) % 8][0];
    g.fillStyle = degrade(g, 0, y - 260, 0, y, [0, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,.3)"]); g.fillRect(x - 50, y - 260, 100, 230);
    com(g, () => { sombra(g, 14, 20, 0.25); brinde(g, b, x, y, 92, j % 2 ? "#ffffff" : th.e, th.a, Math.sin(t * 3 + j) * 0.4); });
  }
  const pulo = Math.sin(fase(v, 0, 0.5) * Math.PI) * 14;
  com(g, () => {
    g.translate(cx, 1560 + pulo); g.rotate((px(j0 + 1) - px(j0)) * 0.00025 * Math.sin(v * Math.PI)); sombra(g, 24, 30, 0.35);
    g.strokeStyle = th.e; g.lineWidth = 20; g.beginPath(); g.moveTo(-80, -90); g.bezierCurveTo(-80, -260, 80, -260, 80, -90); g.stroke();
    g.beginPath(); g.moveTo(-168, -110); g.lineTo(168, -110); g.lineTo(200, 200); g.lineTo(-200, 200); g.closePath(); pinta(g, "#ffffff"); g.shadowColor = "transparent";
    g.beginPath(); g.moveTo(40, -110); g.lineTo(168, -110); g.lineTo(200, 200); g.lineTo(70, 200); g.closePath(); pinta(g, "rgba(0,0,0,.07)");
    marca(g, th, 0, 50, 300, 62, luz(th.c) > 0.6 ? th.a : th.c, "#ffffff");
  });
  if (v < 0.75 && j0 > 0) { g.globalAlpha = 1 - v / 0.75; texto(g, "+10", px(j0) + 10, 1290 - v * 130, 90, "#ffffff"); g.globalAlpha = 1; }
  marca(g, th, 540, 135, 600, 92, th.em, th.c);
  placar(g, 75, 225, 440, "Pontos", String((((j0 % 60) + 60) % 60) * 10), "#ffffff", "#111111"); placar(g, 565, 225, 440, "Tempo", "0:" + String(45 - (Math.floor(t) % 45)).padStart(2, "0"), th.e, "#ffffff");
}

/* ---------- 5. Pênalti ---------- */
function goleiro(g, x, y, k, p, th) {
  com(g, () => {
    g.translate(x + k * p * 235, y - Math.sin(p * Math.PI * 0.8) * 90); g.rotate(k * p * 1.15); g.lineCap = "round"; g.lineJoin = "round";
    const membro = (c, w, ...ps) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); ps.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); };
    membro("#8a5536", 30, [-28, 90], [-44, 160], [-40, 205]); membro("#8a5536", 30, [28, 90], [44, 160], [40, 205]); membro("#ffffff", 32, [-41, 180], [-40, 205]); membro("#ffffff", 32, [41, 180], [40, 205]);
    membro("#17181c", 28, [-44, 224], [-58, 226]); membro("#17181c", 28, [44, 224], [58, 226]);
    caixa(g, -58, 50, 116, 74, 24); pinta(g, "#17181c");
    const b = entre(0, 1, p), m = [[-52, -52], [entre(-112, -86, b), entre(-8, -128, b)], [entre(-128, -66, b), entre(-86, -205, b)]], n = m.map(([a, c]) => [-a, c]);
    membro(th.a, 38, ...m); membro(th.a, 38, ...n); caixa(g, -64, -82, 128, 160, 34); pinta(g, th.a); caixa(g, 14, -82, 50, 160, 30); pinta(g, "rgba(0,0,0,.14)"); texto(g, "1", 0, 0, 84, th.emA);
    [m[2], n[2]].forEach(([a, c]) => { disco(g, a, c, 29); pinta(g, "#ffffff"); }); caixa(g, -17, -104, 34, 34, 8); pinta(g, "#8a5536"); disco(g, 0, -130, 43); pinta(g, "#a3683f"); g.beginPath(); g.arc(0, -138, 44, Math.PI * 1.02, -0.06); pinta(g, "#23160f");
  });
}
function penalti(g, t, th) {
  const T = 5.4, n = Math.floor(t / T), u = t - n * T, lado = n % 2 ? 1 : -1, ch = fase(u, 1.7, 2.4), gol = u > 2.4;
  fundo(g, degrade(g, 0, 0, 0, 760, [0, th.e], [1, th.s]));
  for (let l = 0; l < 9; l++) for (let i = 0; i < 27; i++) { const s = l * 40 + i, salto = gol ? Math.abs(Math.sin(t * 8 + s)) * 14 : Math.sin(t * 2 + s) * 2; disco(g, i * 41 + (l % 2) * 20, 430 + l * 37 - salto, 15); pinta(g, [alfa(th.c, 0.95), alfa(th.a, 0.8), "rgba(255,255,255,.6)", alfa(th.l, 0.8)][Math.floor(acaso(s) * 4)]); }
  g.fillStyle = degrade(g, 0, 400, 0, 770, [0, alfa(th.e, 0.75)], [1, alfa(th.e, 0.1)]); g.fillRect(0, 400, L, 370);
  [[130, 330], [950, 330]].forEach(([x, y]) => { g.fillStyle = halo(g, x, y, 10, 430, [0, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]); g.fillRect(x - 430, y - 430, 860, 860); for (let i = 0; i < 6; i++) { disco(g, x - 50 + (i % 3) * 50, y - 22 + Math.floor(i / 3) * 46, 19); pinta(g, "#ffffff"); } });
  g.fillStyle = th.c; g.fillRect(0, 742, L, 88); for (let i = -1; i < 4; i++) marca(g, th, ((i * 400 + t * 45) % 1600) + 20, 788, 330, 48, th.em, th.c);
  fundoGrama(g);
  // Gol e rede
  const gx = 170, gy = 640, gw = 740, gh = 440, bal = gol ? Math.sin((u - 2.4) * 16) * 24 * Math.exp(-(u - 2.4) * 3) : 0;
  g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i <= 18; i++) { const x = gx + (i * gw) / 18; g.moveTo(x, gy); g.quadraticCurveTo(x + bal * lado, gy + gh / 2, entre(x, 540, 0.08), gy + gh - 26); }
  for (let i = 0; i <= 11; i++) { const y = gy + (i * gh) / 11; g.moveTo(gx, y); g.quadraticCurveTo(540, y + bal * 0.6 - i * 2, gx + gw, y); } g.stroke();
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 24; g.strokeStyle = "#c9ced6"; g.beginPath(); g.moveTo(gx + 5, gy + gh); g.lineTo(gx + 5, gy + 5); g.lineTo(gx + gw + 5, gy + 5); g.lineTo(gx + gw + 5, gy + gh); g.stroke(); g.lineWidth = 20; g.strokeStyle = "#ffffff"; g.beginPath(); g.moveTo(gx, gy + gh); g.lineTo(gx, gy); g.lineTo(gx + gw, gy); g.lineTo(gx + gw, gy + gh); g.stroke();
  goleiro(g, 540 + Math.sin(t * 3) * 26 * (1 - ch), 872, -lado, suave(fase(u, 1.8, 2.5)), th);
  const ax = 540 + lado * 265, ay = 740, mx = 540 + Math.sin(u * 3.4) * 265 * (1 - fase(u, 1.2, 1.6)) + lado * 265 * fase(u, 1.2, 1.6);
  if (u < 1.75) { g.lineWidth = 9; g.strokeStyle = th.a; g.setLineDash([24, 16]); disco(g, mx, ay, 66); g.stroke(); g.setLineDash([]); disco(g, mx, ay, 13); pinta(g, th.a); }
  const q = freia(ch), bx = entre(540, ax, q) + Math.sin(ch * Math.PI) * lado * 80, by = entre(1520, ay, q) + (gol ? Math.min(300, Math.pow(u - 2.4, 2) * 900) : 0), br = entre(112, 46, q);
  g.beginPath(); g.ellipse(bx, entre(1628, 1095, q), br * 0.95, br * 0.24, 0, 0, VOLTA); pinta(g, "rgba(0,0,0,.28)");
  com(g, () => {
    g.translate(bx, by); g.rotate(ch * 9); disco(g, 0, 0, br); g.fillStyle = "#ffffff"; g.fill(); g.clip(); g.fillStyle = "#17181c";
    const pent = (x, y, r, a) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(x + Math.cos(a + (i * VOLTA) / 5) * r, y + Math.sin(a + (i * VOLTA) / 5) * r); g.fill(); };
    pent(0, 0, br * 0.34, -Math.PI / 2); g.strokeStyle = "#17181c"; g.lineWidth = br * 0.05;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * VOLTA) / 5; pent(Math.cos(a) * br * 0.95, Math.sin(a) * br * 0.95, br * 0.32, a); g.beginPath(); g.moveTo(Math.cos(a) * br * 0.34, Math.sin(a) * br * 0.34); g.lineTo(Math.cos(a) * br * 0.65, Math.sin(a) * br * 0.65); g.stroke(); }
    g.rotate(-ch * 9); g.fillStyle = halo(g, -br * 0.35, -br * 0.4, br * 0.2, br * 1.5, [0, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.5)"]); g.fillRect(-br, -br, br * 2, br * 2);
  });
  marca(g, th, 540, 125, 560, 86, "#ffffff", th.e); caixa(g, 290, 205, 500, 118, 59); pinta(g, "rgba(255,255,255,.14)");
  for (let i = 0; i < 5; i++) { disco(g, 370 + i * 85, 264, 29); pinta(g, i < (n % 5) + (gol ? 1 : 0) ? th.a : "rgba(255,255,255,.25)"); }
  if (u < 1.9) { texto(g, "Escolha o canto e toque", 540, 1790, 60, "#ffffff", { peso: 800 }); toque(g, 540, 1520, fase(u, 1.45, 2)); }
  if (gol) { const p = mola(fase(u, 2.45, 2.85)); confete(g, u - 2.4, th, 70); com(g, () => { g.translate(540, 1330); g.scale(p, p); g.rotate(-0.07); g.lineJoin = "round"; g.font = "900 330px Inter, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 46; g.strokeStyle = th.e; g.strokeText("GOL!", 0, 0); texto(g, "GOL!", 0, 0, 330, th.a); }); }
}
function fundoGrama(g) {
  for (let i = 0; i < 9; i++) { const y0 = 830 + 1090 * Math.pow(i / 9, 1.6), y1 = 830 + 1090 * Math.pow((i + 1) / 9, 1.6); g.fillStyle = i % 2 ? "#2f9e4f" : "#278c44"; g.fillRect(0, y0, L, y1 - y0 + 1); }
  g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 1082); g.lineTo(L, 1082); g.moveTo(80, 1082); g.lineTo(-60, 1330); g.lineTo(1140, 1330); g.lineTo(1000, 1082); g.stroke(); g.beginPath(); g.ellipse(540, 1638, 26, 9, 0, 0, VOLTA); pinta(g, "#ffffff");
}

/* ---------- 6. Quebra-cabeça ---------- */
const PW = 310, PH = 310, FOLGA = 80, guardaPecas = new Map();
const novaTela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
function cena(th) {
  const c = novaTela(930, 1240), g = c.getContext("2d"), quente = mistura(th.a, "#ffffff", 0.35);
  g.fillStyle = degrade(g, 0, 0, 0, 760, [0, th.c], [0.55, mistura(th.c, "#ffffff", 0.5)], [1, quente]); g.fillRect(0, 0, 930, 1240);
  disco(g, 640, 560, 130); pinta(g, "#fff6dc"); disco(g, 640, 560, 210); pinta(g, "rgba(255,246,220,.3)");
  const serra = (cor, y, pts) => { g.beginPath(); g.moveTo(0, 1240); g.lineTo(0, y); pts.forEach(([a, b, d, e]) => g.quadraticCurveTo(a, b, d, e)); g.lineTo(930, 1240); pinta(g, cor); };
  serra(mistura(th.c, "#ffffff", 0.38), 690, [[90, 430, 210, 640], [330, 520, 470, 700], [700, 640, 930, 710]]); serra(mistura(th.c, "#ffffff", 0.12), 640, [[60, 520, 170, 700], [260, 740, 330, 745], [700, 750, 930, 745]]);
  g.fillStyle = degrade(g, 0, 740, 0, 1060, [0, mistura(th.c, "#ffffff", 0.3)], [1, th.s]); g.fillRect(0, 740, 930, 500);
  g.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 46; i++) { const y = 755 + acaso(i) * 260, w = 30 + acaso(i + 5) * 120; caixa(g, 640 - w / 2 + (acaso(i + 9) - 0.5) * (y - 700) * 1.9, y, w, 7, 4); g.fill(); }
  g.beginPath(); g.moveTo(0, 1130); g.quadraticCurveTo(300, 1000, 930, 1070); g.lineTo(930, 1240); g.lineTo(0, 1240); pinta(g, "#ffe3b0"); g.beginPath(); g.moveTo(0, 1180); g.quadraticCurveTo(360, 1060, 930, 1130); g.lineTo(930, 1240); g.lineTo(0, 1240); pinta(g, "#f5cd8b");
  g.beginPath(); g.moveTo(330, 860); g.lineTo(540, 860); g.quadraticCurveTo(500, 925, 440, 925); g.quadraticCurveTo(365, 925, 330, 860); pinta(g, "#ffffff"); g.beginPath(); g.moveTo(432, 845); g.lineTo(432, 610); g.quadraticCurveTo(560, 730, 545, 845); pinta(g, th.a); g.beginPath(); g.moveTo(416, 845); g.lineTo(416, 650); g.quadraticCurveTo(330, 750, 335, 845); pinta(g, "#ffffff");
  g.strokeStyle = "#5a3520"; g.lineCap = "round"; g.lineWidth = 30; g.beginPath(); g.moveTo(790, 1200); g.quadraticCurveTo(840, 900, 760, 560); g.stroke();
  for (let i = 0; i < 7; i++) com(g, () => { g.translate(760, 560); g.rotate(-2.9 + i * 0.53); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(130, -95, 285, 24); g.quadraticCurveTo(130, -26, 0, 0); pinta(g, i % 2 ? "#17683f" : "#22875a"); });
  marca(g, th, 465, 180, 760, 130, th.em, th.c);
  return c;
}
function pecas(th) {
  if (guardaPecas.has(th.chave)) return guardaPecas.get(th.chave);
  const img = cena(th), v = (c, l) => (acaso(c * 7 + l * 13) > 0.5 ? 1 : -1), h = (c, l) => (acaso(c * 5 + l * 17 + 50) > 0.5 ? 1 : -1), r = [];
  for (let l = 0; l < 4; l++) for (let c = 0; c < 3; c++) {
    const tela = novaTela(PW + FOLGA * 2, PH + FOLGA * 2), g = tela.getContext("2d"), cam = new Path2D();
    const lado = (x0, y0, x1, y1, s) => { const dx = x1 - x0, dy = y1 - y0, p = (a, b) => [x0 + dx * a + dy * b * s, y0 + dy * a - dx * b * s]; if (s) { cam.lineTo(...p(0.4, 0)); cam.bezierCurveTo(...p(0.47, 0.03), ...p(0.3, 0.23), ...p(0.5, 0.23)); cam.bezierCurveTo(...p(0.7, 0.23), ...p(0.53, 0.03), ...p(0.6, 0)); } cam.lineTo(x1, y1); };
    const a = FOLGA, b = FOLGA + PW, d = FOLGA + PH; cam.moveTo(a, a);
    lado(a, a, b, a, l ? -h(c, l) : 0); lado(b, a, b, d, c < 2 ? v(c + 1, l) : 0); lado(b, d, a, d, l < 3 ? h(c, l + 1) : 0); lado(a, d, a, a, c ? -v(c, l) : 0); cam.closePath();
    g.save(); g.clip(cam); g.drawImage(img, FOLGA - c * PW, FOLGA - l * PH); g.restore(); g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.55)"; g.stroke(cam); g.lineWidth = 2; g.strokeStyle = "rgba(0,0,0,.35)"; g.stroke(cam);
    r.push({ tela, cam, x: 75 + c * PW, y: 380 + l * PH });
  }
  if (guardaPecas.size > 12) guardaPecas.delete(guardaPecas.keys().next().value);
  guardaPecas.set(th.chave, r); return r;
}
const ORDEM = [4, 0, 8, 2, 11, 6, 1, 9, 5, 3, 10, 7];
function quebra(g, t, th) {
  const u = t % 12.5, ps = pecas(th);
  fundo(g, degrade(g, 0, 0, 0, A, [0, mistura(th.c, "#ffffff", 0.88)], [1, mistura(th.c, "#ffffff", 0.7)]));
  const tinta = luz(th.c) > 0.6 ? th.a : th.c; marca(g, th, 300, 140, 440, 78, tinta, "#ffffff");
  const feitas = ORDEM.filter((_, i) => u > 1.1 + i * 0.78).length; placar(g, 610, 80, 190, "Peças", feitas + "/12", "#ffffff", "#111111"); placar(g, 820, 80, 190, "Tempo", "0:" + String(Math.floor(u) + 8).padStart(2, "0"), tinta, sobre(tinta));
  texto(g, "Monte a imagem antes do tempo acabar", 540, 286, 46, "#111111", { peso: 700 });
  com(g, () => { sombra(g, 24, 50, 0.22); caixa(g, 55, 360, 970, 1280, 36); pinta(g, "#ffffff"); }); g.fillStyle = mistura(tinta, "#ffffff", 0.86); g.fillRect(75, 380, 930, 1240);
  g.strokeStyle = alfa(tinta, 0.25); g.lineWidth = 4; ps.forEach((p) => com(g, () => { g.translate(p.x - FOLGA, p.y - FOLGA); g.stroke(p.cam); }));
  const voando = [];
  ORDEM.forEach((i, n) => {
    const s = 0.5 + n * 0.78, q = freia(fase(u, s, s + 0.6)), p = ps[i];
    if (q >= 1) g.drawImage(p.tela, p.x - FOLGA, p.y - FOLGA);
    else if (u > s - 2.4) voando.push([p, q, n, s]);
  });
  voando.reverse().forEach(([p, q, n, s]) => com(g, () => {
    const vaga = limite((s - u) / 0.78, 0, 3), ox = 220 + vaga * 300, x = entre(ox, p.x + PW / 2, q), y = entre(1775, p.y + PH / 2, q) - Math.sin(q * Math.PI) * 70, k = entre(0.52, 1, q);
    g.translate(x, y); g.rotate((1 - q) * (acaso(n) - 0.5) * 0.9); g.scale(k, k); sombra(g, 20, 26, 0.35); g.drawImage(p.tela, -PW / 2 - FOLGA, -PH / 2 - FOLGA);
  }));
  ORDEM.forEach((i, n) => { const s = 0.5 + n * 0.78, p = ps[i], q = freia(fase(u, s, s + 0.6)); toque(g, entre(220, p.x + PW / 2, q), entre(1775, p.y + PH / 2, q), fase(u, s - 0.05, s + 0.66)); });
  const f = fase(u, 10.5, 11); if (f > 0) { com(g, () => { g.beginPath(); g.rect(75, 380, 930, 1240); g.clip(); const x = entre(-500, 1500, fase(u, 10.4, 11.3)); g.fillStyle = degrade(g, x - 200, 0, x + 200, 160, [0, "rgba(255,255,255,0)"], [0.5, "rgba(255,255,255,.75)"], [1, "rgba(255,255,255,0)"]); g.fillRect(0, 380, L, 1240); }); confete(g, u - 10.5, th); com(g, () => { g.translate(540, 1775); const z = mola(f); g.scale(z, z); caixa(g, -400, -78, 800, 156, 78); pinta(g, th.a); texto(g, "Imagem completa!", 0, 4, 70, th.emA); }); }
}

/* ---------- 7. Corrida ---------- */
function corrida(g, t, th) {
  const hz = 800, K = 1120, vel = 7.5, d = t * vel, dt = 7, proj = (x, z) => [540 + (x * 620) / z, hz + K / z, 1 / z], faixa = (j) => [-0.62, 0, 0.62][Math.floor(acaso(j * 3 + 1) * 3)];
  const ceu = luz(th.c) > 0.6 ? th.a : th.c;
  fundo(g, degrade(g, 0, 0, 0, hz, [0, mistura(ceu, "#05060f", 0.45)], [0.55, mistura(ceu, th.a, 0.4)], [1, mistura(th.a, "#ffffff", 0.35)]));
  disco(g, 540, 700, 210); pinta(g, degrade(g, 0, 490, 0, 800, [0, "#fff3c9"], [1, th.a]));
  const predio = (seed, base, cor, w) => { g.fillStyle = cor; for (let i = 0; i < L / w + 1; i++) { const h = base * (0.35 + acaso(i + seed) * 0.65); g.fillRect(i * w, hz - h, w - 4, h); } };
  predio(3, 260, alfa(mistura(ceu, "#05060f", 0.35), 0.75), 76); predio(40, 160, mistura(ceu, "#05060f", 0.65), 54);
  g.fillStyle = degrade(g, 0, hz, 0, A, [0, mistura(ceu, "#05060f", 0.55)], [1, mistura(ceu, "#05060f", 0.3)]); g.fillRect(0, hz, L, A);
  const faixaChao = (x0, x1, z0, z1, cor) => { const a = proj(x0, z0), b = proj(x1, z0), c = proj(x1, z1), e = proj(x0, z1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(e[0], e[1]); pinta(g, cor); };
  faixaChao(-1.12, 1.12, 0.8, 60, "#2b2d38");
  for (let i = 40; i >= 0; i--) { const z = 0.75 + i * 0.9 - (d % 1.8), z2 = z + 0.9; if (z2 < 0.8) continue; const zz = Math.max(0.75, z); faixaChao(-1.24, -1.12, zz, z2, i % 2 ? "#ffffff" : th.a); faixaChao(1.12, 1.24, zz, z2, i % 2 ? "#ffffff" : th.a); if (i % 2) { faixaChao(-0.33, -0.29, zz, z2, "rgba(255,255,255,.75)"); faixaChao(0.29, 0.33, zz, z2, "rgba(255,255,255,.75)"); } }
  const itens = [];
  for (let j = Math.floor(d / 14); j < d / 14 + 4; j++) { const z = j * 14 - d + 14; if (z > 0.9) itens.push([z, "portal", j]); }
  for (let j = Math.floor(d / dt); j < d / dt + 7; j++) { const z = j * dt - d + 4; if (z > 1.45) itens.push([z, "caixa", j]); }
  itens.sort((a, b) => b[0] - a[0]).forEach(([z, tipo, j]) => {
    if (tipo === "portal") { const [x, y, k] = proj(0, z); com(g, () => { g.translate(x, y); g.scale(k, k); g.fillStyle = "#e8eaf0"; g.fillRect(-850, -1050, 46, 1050); g.fillRect(804, -1050, 46, 1050); caixa(g, -880, -1240, 1760, 330, 40); pinta(g, th.a); marca(g, { ...th, img: th.img }, 0, -1075, 1300, 210, th.emA, th.a); }); }
    else { const [x, y, k] = proj(faixa(j), z), s = 250 * k, sobe = Math.abs(Math.sin(t * 4 + j)) * 40 * k; g.beginPath(); g.ellipse(x, y, s * 0.55, s * 0.13, 0, 0, VOLTA); pinta(g, "rgba(0,0,0,.35)"); brinde(g, "presente", x, y - s * 0.6 - sobe, s * 0.6, j % 2 ? "#ffffff" : th.a, j % 2 ? th.a : "#ffffff"); }
  });
  const jj = (d - 4 + 1.45) / dt, j0 = Math.floor(jj), v = jj - j0, cx = 540 + entre(faixa(j0), faixa(j0 + 1), suave(fase(v, 0.25, 0.75))) * 430, inc = (faixa(j0 + 1) - faixa(j0)) * Math.sin(fase(v, 0.25, 0.75) * Math.PI) * 0.13;
  com(g, () => {
    g.translate(cx, 1590 + Math.sin(t * 30) * 2); g.beginPath(); g.ellipse(0, 122, 225, 36, 0, 0, VOLTA); pinta(g, "rgba(0,0,0,.45)"); g.rotate(inc);
    const corpo = th.a; caixa(g, -200, 40, 78, 98, 20); pinta(g, "#101116"); caixa(g, 122, 40, 78, 98, 20); pinta(g, "#101116");
    g.beginPath(); g.moveTo(-132, -88); g.quadraticCurveTo(-112, -178, -70, -182); g.lineTo(70, -182); g.quadraticCurveTo(112, -178, 132, -88); pinta(g, mistura(corpo, "#000000", 0.22)); g.beginPath(); g.moveTo(-108, -92); g.quadraticCurveTo(-92, -158, -60, -160); g.lineTo(60, -160); g.quadraticCurveTo(92, -158, 108, -92); pinta(g, degrade(g, 0, -160, 0, -90, [0, "#9fb4d6"], [1, "#2a3247"]));
    caixa(g, -206, -96, 412, 188, 56); pinta(g, degrade(g, 0, -96, 0, 92, [0, mistura(corpo, "#ffffff", 0.35)], [0.35, corpo], [1, mistura(corpo, "#000000", 0.3)])); caixa(g, -226, -134, 452, 30, 14); pinta(g, th.e);
    [-1, 1].forEach((s) => { caixa(g, s * 146 - 42, -44, 84, 38, 18); pinta(g, "#ff2d3d"); caixa(g, s * 146 - 26, -36, 52, 10, 5); pinta(g, "#ffc2c7"); }); caixa(g, -92, -30, 184, 70, 14); pinta(g, "#ffffff"); marca(g, th, 0, 6, 160, 40, luz(th.c) > 0.6 ? th.a : th.c, "#ffffff"); caixa(g, -170, 62, 340, 34, 17); pinta(g, "#1a1c25");
  });
  if (v < 0.3) { g.globalAlpha = 1 - v / 0.3; texto(g, "+1", 540 + faixa(j0) * 430, 1290 - v * 300, 110, "#ffffff"); g.globalAlpha = 1; }
  marca(g, th, 540, 125, 600, 90, "#ffffff", ceu); placar(g, 75, 215, 440, "Distância", Math.floor(d * 6 % 2000) + " m", "rgba(255,255,255,.16)", "#ffffff"); placar(g, 565, 215, 440, "Brindes", String(((j0 % 30) + 30) % 30), th.a, th.emA);
}

/* ---------- 8. Toque rápido ---------- */
function reflexo(g, t, th) {
  const dt = 0.62, n = Math.floor(t / dt), v = t / dt - n, fila = (k) => (((k * 5 + Math.floor(k / 12) * 3) % 12) + 12) % 12, escuro = luz(th.c) > 0.6 ? mistura(th.a, "#05060f", 0.35) : th.s;
  fundo(g, halo(g, 540, 1080, 100, 1350, [0, mistura(escuro, "#ffffff", 0.12)], [1, mistura(escuro, "#05060f", 0.55)]));
  marca(g, th, 540, 135, 620, 96, "#ffffff", escuro); placar(g, 75, 235, 440, "Pontos", String(((n % 48) + 48) % 48 * 25), "#ffffff", "#111111"); placar(g, 565, 235, 440, "Combo", "×" + (1 + (n % 9)), th.a, th.emA);
  caixa(g, 75, 392, 930, 28, 14); pinta(g, "rgba(255,255,255,.18)"); caixa(g, 75, 392, Math.max(28, 930 * (1 - (t % 20) / 20)), 28, 14); pinta(g, th.a);
  for (let i = 0; i < 12; i++) {
    const x = 215 + (i % 3) * 325, y = 610 + Math.floor(i / 3) * 325, atual = fila(n) === i, ant = fila(n - 1) === i, ac = atual ? (v < 0.62 ? mola(fase(v, 0, 0.3)) : 1 - fase(v, 0.62, 0.9)) : 0, press = atual && v > 0.55 && v < 0.8 ? 16 : 0;
    if (ac > 0.05) { g.fillStyle = halo(g, x, y, 60, 260, [0, alfa(th.a, 0.6 * ac)], [1, alfa(th.a, 0)]); g.fillRect(x - 260, y - 260, 520, 520); }
    disco(g, x, y + 26, 134); pinta(g, "rgba(0,0,0,.4)"); disco(g, x, y + 14, 130); pinta(g, mistura(mistura(escuro, "#ffffff", 0.1), mistura(th.a, "#000000", 0.4), limite(ac)));
    const topo = mistura(mistura(escuro, "#ffffff", 0.24), th.a, limite(ac)); disco(g, x, y - 8 + press, 126); pinta(g, degrade(g, x, y - 130, x, y + 120, [0, mistura(topo, "#ffffff", 0.35)], [0.5, topo], [1, mistura(topo, "#000000", 0.18)]));
    if (ac > 0.3) simbolo(g, th.simbolo, x, y - 8 + press, 58 * limite(ac), th.emA, th.a); else { disco(g, x, y - 8, 84); g.lineWidth = 6; g.strokeStyle = "rgba(255,255,255,.12)"; g.stroke(); }
    if (atual) toque(g, x, y - 8, fase(v, 0.5, 1)); if (ant && v < 0.7) { g.globalAlpha = 1 - v / 0.7; texto(g, "+25", x, y - 90 - v * 90, 74, "#ffffff"); g.globalAlpha = 1; }
  }
  texto(g, "Toque na luz antes que ela apague", 540, 1810, 50, "#ffffff", { peso: 700 });
}

/* ---------- 9. Caça-palavras ---------- */
function palavras(g, t, th) {
  const limpo = th.nome.normalize("NFD").replace(/[^a-zA-Z]/g, "").toUpperCase(), nome = limpo.length > 2 && limpo.length < 10 ? limpo : "SUAMARCA";
  const lista = [[nome, Math.floor((9 - nome.length) / 2), 1, 1, 0], ["EVENTO", 0, 3, 0, 1], ["BRINDE", 2, 3, 1, 1], ["TOTEM", 4, 10, 1, 0], ["EQUIPE", 8, 2, 0, 1]], letras = {};
  lista.forEach(([p, x, y, dx, dy]) => [...p].forEach((l, i) => { letras[(x + dx * i) + "," + (y + dy * i)] = l; }));
  const u = t % 13, tinta = luz(th.c) > 0.6 ? th.a : th.c, cores = [th.a, mistura(tinta, "#ffffff", 0.55), mistura(th.a, "#ffffff", 0.4), mistura(tinta, "#ffffff", 0.7), th.a];
  fundo(g, degrade(g, 0, 0, L, A, [0, th.c], [1, th.s])); g.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 5; i++) { disco(g, 1000 - i * 40, 260, 160 + i * 130); g.fill(); }
  marca(g, th, 540, 150, 640, 100, th.em, th.c); texto(g, "Encontre 5 palavras", 540, 282, 60, th.em, { peso: 700 });
  com(g, () => { sombra(g, 30, 60, 0.3); caixa(g, 60, 360, 960, 1170, 56); pinta(g, "#ffffff"); });
  const pos = (x, y) => [140 + x * 100, 440 + y * 101];
  lista.forEach(([p, x, y, dx, dy], i) => { const q = suave(fase(u, 0.9 + i * 2, 2 + i * 2)); if (!q) return; const a = pos(x, y), b = pos(x + dx * (p.length - 1), y + dy * (p.length - 1)); g.lineCap = "round"; g.lineWidth = 82; g.strokeStyle = cores[i]; g.beginPath(); g.moveTo(...a); g.lineTo(entre(a[0], b[0], q), entre(a[1], b[1], q)); g.stroke(); });
  for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) { const l = letras[x + "," + y] || "ABCDEFGILMNOPRSTUV"[Math.floor(acaso(x * 11 + y * 29 + 4) * 18)]; const naCor = lista.findIndex(([p, a, b, dx, dy], i) => u > 2 + i * 2 && [...p].some((_, k) => a + dx * k === x && b + dy * k === y)); texto(g, l, ...pos(x, y), 62, naCor >= 0 ? sobre(cores[naCor]) : "#22242b", { peso: 800 }); }
  lista.forEach(([p, x, y, dx, dy], i) => { const q = suave(fase(u, 0.9 + i * 2, 2 + i * 2)); if (q > 0 && q < 1) { const a = pos(x, y), b = pos(x + dx * (p.length - 1), y + dy * (p.length - 1)); toque(g, entre(a[0], b[0], q), entre(a[1], b[1], q), 0.3); } });
  lista.forEach(([p], i) => { const ok = u > 2 + i * 2, col = i < 3 ? i : i - 3, w = i < 3 ? 300 : 460, x = i < 3 ? 75 + col * 315 : 75 + col * 475, y = i < 3 ? 1580 : 1700; caixa(g, x, y, w, 100, 50); pinta(g, ok ? th.a : alfa(th.em, 0.14)); texto(g, p, x + w / 2, y + 53, 44, ok ? th.emA : th.em, { peso: 800, max: w - 50 }); });
  if (u > 11.2) confete(g, u - 11.2, th);
}

const JOGOS = { roleta, memoria, quiz, chuva, penalti, quebra, corrida, reflexo, palavras };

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
const CARTAZ = { roleta: 0.2, memoria: 7.6, quiz: 3.6, chuva: 6.2, penalti: 1.2, quebra: 7.4, corrida: 5.2, reflexo: 4.6, palavras: 7.6 };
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
    Object.assign(this, { jogo, tema, base: 0.6 - relogio, troca: pausado ? -9 : relogio, sujo: true });
    if (this.corpo) this.pintaPainel(); if (parado.matches) this.desenha();
  }
  pintaPainel() {
    const g = this.painel.getContext("2d"), th = this.tema, w = 420, h = 500; g.clearRect(0, 0, w, h);
    com(g, () => { caixa(g, 0, 0, w, h, [0, 0, 16, 16]); g.clip(); g.fillStyle = th.c; g.fillRect(0, 0, w, h); disco(g, w * 0.86, h * 0.98, 230); pinta(g, th.a); disco(g, w * 0.86, h * 0.98, 140); pinta(g, th.s); marca(g, th, w / 2, 150, 330, 62, th.em, th.c); g.fillStyle = degrade(g, 0, 0, this.espelhado ? -w : w, h, [0, "rgba(255,255,255,.16)"], [0.45, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.3)"]); g.fillRect(0, 0, w, h); g.fillStyle = degrade(g, 0, 0, 0, 60, [0, "rgba(0,0,0,.4)"], [1, "rgba(0,0,0,0)"]); g.fillRect(0, 0, w, 60); });
  }
  desenha() {
    const novo = !this.corpo, agora = relogio; if (novo) this.acende();
    this.base ??= CARTAZ[this.jogo] - agora;
    const g = this.tela.getContext("2d", { alpha: false }), k = this.tela.width / L; g.setTransform(k, 0, 0, k, 0, 0);
    com(g, () => JOGOS[this.jogo](g, parado.matches ? CARTAZ[this.jogo] : agora + this.base, this.tema));
    const p = fase(agora, this.troca, this.troca + 0.7); if (p < 1 && !parado.matches) { g.fillStyle = this.tema.c; const y = suave(p) * (A + 200); g.fillRect(0, y, L, A); g.fillStyle = this.tema.a; g.fillRect(0, y - 40, L, 40); }
    g.fillStyle = degrade(g, 0, 0, this.espelhado ? -700 : 1000, 1100, [0, "rgba(255,255,255,.13)"], [0.42, "rgba(255,255,255,.03)"], [0.43, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]); g.fillRect(0, 0, L, A);
    this.sujo = false; if (novo) { this.el.append(this.corpo); Totem.medida.observe(this.el); }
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
    if (!o.sujo && (pausado || ms - o.feito < 32)) continue;
    o.desenha(); o.feito = ms;
    if (performance.now() - inicio > 6) break;
  }
}
