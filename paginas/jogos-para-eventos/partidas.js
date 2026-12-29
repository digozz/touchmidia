/* As 25 partidas. Os objetos vêm prontos da arte 3D; aqui ficam o movimento, as regras e o placar. */
const BR_MENOS = (k) => BRINDES[((k % 8) + 8) % 8][0];
const tempo = (t, n) => "0:" + String(n - (Math.floor(t) % n)).padStart(2, "0");

/* ---------- Roleta de brindes ---------- */
JOGOS.roleta = (g, t, th, a, b) => {
  const T = 9.5, k = Math.floor(t / T), u = t - k * T, seg = VOLTA / 8, cx = 540, cy = 1050, p = 1 - Math.pow(1 - fase(u, 1.1, 5.6), 4), ang = (k + p) * (4 * VOLTA + 3 * seg);
  com(g, () => { g.translate(cx, cy); g.rotate(ang); g.translate(-cx, -cy); cena(g, a, "roda"); });
  g.fillStyle = halo(g, cx, cy, 330, 425, [0, "rgba(10,5,30,0)"], [1, "rgba(10,5,30,.42)"]); disco(g, cx, cy, 424); g.fill();
  cena(g, a, "aro");
  for (let i = 0; i < 24; i++) { const q = (i * VOLTA) / 24 + 0.13, x = cx + Math.cos(q) * 439, y = cy + Math.sin(q) * 439, on = (i + Math.floor(t * 6)) % 2; if (on) clarao(g, x, y, 40, "#fff3b0", 0.9); disco(g, x, y, 11); pinta(g, on ? "#fffbe6" : "#b98a2c"); }
  if (u < 5.7) botao(g, u < 1.1 ? "Toque para girar" : "Boa sorte!", 1760, th, t);
  toque(g, cx, 1760, fase(u, 0.6, 1.4)); premio(g, u - 6.1, t, th, b, (((-3 * (k + 1)) % 8) + 8) % 8, fase(u, 6.1, 6.6));
};

/* ---------- Caixa surpresa ---------- */
JOGOS.caixas = (g, t, th, a, b) => {
  const T = 8.4, n = Math.floor(t / T), u = t - n * T, qual = [4, 2, 6, 1, 8][n % 5], ganha = [2, 3, 6, 7, 0][n % 5];
  let voa; texto(g, "Escolha uma caixa", 540, 1560, 84, "#ffffff"); texto(g, "Cada uma tem um brinde", 540, 1660, 52, "#ffffff", { peso: 600 });
  for (const i of [6, 7, 8, 3, 4, 5, 0, 1, 2]) {
    const [x, y, s] = ponto(a, ...a.q[i]), r = s * 0.92, tom = i % 2 ? "a" : "b", eu = i === qual, treme = eu ? fase(u, 1.6, 2.5) : 0, abre = eu ? fase(u, 2.5, 3.1) : 0, pula = eu ? 0 : Math.max(0, Math.sin(t * 2.4 + i * 1.7)) ** 8 * 10;
    mancha(g, x, y + r * 0.74, r * 1.15, r * 0.3, 0.42);
    if (!eu || !abre) peca(g, a, tom, x, y - pula, r, treme && treme < 1 ? Math.sin(u * 42) * 0.07 * treme : 0, 1, 1);
    else { peca(g, a, tom + "1", x, y, r); voa = () => { clarao(g, x, y - r * 0.55, 190 * suave(abre), "#fff2b8", 0.95); peca(g, a, tom + "2", x + abre * 170, y - Math.sin(abre * 2.2) * 330, r, abre * 1.6); }; }
  }
  voa?.(); toque(g, ...ponto(a, ...a.q[qual]).slice(0, 2), fase(u, 1.05, 1.75));
  const sobe = suave(fase(u, 2.7, 3.6)), [x, y] = ponto(a, ...a.q[qual]); if (sobe > 0 && u < 3.7) peca(g, b, BRINDES[ganha][0], entre(x, 540, sobe), entre(y, 870, sobe), entre(40, 190, sobe));
  premio(g, u - 3.6, t, th, b, ganha, fase(u, 3.6, 4), "Tinha um brinde!");
};

/* ---------- Cesta ---------- */
JOGOS.basquete = (g, t, th, a) => {
  const T = 2.7, n = Math.floor(t / T), u = t - n * T, [ax, ay, az] = a.q.aro, ini = [-0.9, 0.6, 0.2][n % 3], q = fase(u, 0.55, 1.45), cai = fase(u, 1.45, 1.95), pica = fase(u, 1.95, 2.6);
  let x = entre(ini, ax, q), y = entre(1.75, ay + 0.5, q) + Math.sin(q * Math.PI) * 2.4 * (1 - q * 0.15), z = entre(7, az, q);
  if (cai) y = entre(ay + 0.5, a.q.chao + 0.62, cai * cai); if (pica) { y = a.q.chao + 0.62 + Math.abs(Math.sin(pica * Math.PI * 2)) * 1.4 * (1 - pica); x = pica * 1.8; z = az + pica * 2.4; }
  const [px, py, s] = ponto(a, x, y, z), [sx, sy, ss] = ponto(a, x, a.q.chao, z), quadro2 = ((Math.floor((q * 9 + pica * 4) + n) % 8) + 8) % 8;
  if (y > a.q.chao) mancha(g, sx, sy, ss * 0.75, ss * 0.2, 0.5 * (1 - limite((y - a.q.chao) / 11)));
  if (!q) { g.setLineDash([22, 20]); g.lineWidth = 8; g.strokeStyle = "rgba(255,255,255,.75)"; g.beginPath(); for (let i = 0; i <= 14; i++) { const k = i / 17, p = ponto(a, entre(ini, ax, k), entre(1.75, ay + 0.5, k) + Math.sin(k * Math.PI) * 2.4, entre(7, az, k)); g.lineTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); }
  peca(g, a, "b" + quadro2, px, py, s * 0.62); if (cai > 0.12 && !pica) cena(g, a, "frente");
  placar(g, 60, 1690, 300, "Pontos", String(((n % 20) + (u > 1.6 ? 1 : 0)) * 3), "#ffffff", "#111111"); placar(g, 390, 1690, 300, "Tempo", tempo(t, 45), th.a, th.emA); placar(g, 720, 1690, 300, "Seguidas", "×" + ((n % 20) + 1), "#ffffff", "#111111");
  toque(g, ...ponto(a, ini, 1.75, 7).slice(0, 2), fase(u, 0.2, 0.8)); pontos2(g, "+3", 540, 780, fase(u, 1.6, 2.5), th.a);
};

/* ---------- Pênalti ---------- */
JOGOS.penalti = (g, t, th, a) => {
  const T = 5.2, n = Math.floor(t / T), u = t - n * T, lado = n % 2 ? 1 : -1, ch = fase(u, 1.7, 2.35), gol = u > 2.35, q = freia(ch), mira = fase(u, 1.2, 1.6), alvoX = lado * 2.65;
  const pulo = suave(fase(u, 1.8, 2.5)), gx = Math.sin(t * 3) * 0.25 * (1 - ch) - lado * pulo * 1.5, [kx, ky, ks] = ponto(a, gx, 1.05 + Math.sin(pulo * Math.PI * 0.8) * 0.75, 0.25), [bx0, by0, bs0] = ponto(a, gx, 0, 0.25);
  mancha(g, bx0, by0, bs0 * 0.9, bs0 * 0.16, 0.45);
  const bate = Math.pow(Math.max(0, u - 2.35), 2), bola = [entre(0, alvoX, q) + Math.sin(ch * Math.PI) * lado * 0.7, gol ? Math.max(0.28, 2.1 - bate * 5) : entre(0.28, 2.1, q) + Math.sin(ch * Math.PI) * 0.5, gol ? Math.max(-1.3, -(u - 2.35) * 7) : entre(11, 0, q)], [x, y, s] = ponto(a, ...bola), [sx, sy, ss] = ponto(a, bola[0], 0.02, bola[2]);
  const pintaBola = () => { mancha(g, sx, sy, ss * 0.42, ss * 0.11, 0.5); peca(g, a, "b" + (Math.floor(ch * 17 + bate * 6) % 8), x, y, s * 0.3); };
  if (gol) pintaBola(); if (pulo > 0.08) peca(g, a, "voo", kx, ky, ks * 0.8, -lado * entre(0.2, 1.2, pulo), lado, 1); else peca(g, a, "parado", kx, ky + Math.abs(Math.sin(t * 6)) * 5, ks * 0.8);
  if (u < 1.75) { const [mx, my] = ponto(a, Math.sin(u * 3.4) * 2.6 * (1 - mira) + alvoX * mira, 2.1, 0); g.lineWidth = 9; g.strokeStyle = th.a; g.setLineDash([24, 16]); disco(g, mx, my, 62); g.stroke(); g.setLineDash([]); disco(g, mx, my, 12); pinta(g, th.a); }
  if (!gol) pintaBola();
  marca(g, th, 540, 120, 560, 86, "#ffffff", th.e); caixa(g, 270, 420, 540, 110, 55); pinta(g, "rgba(6,10,30,.62)"); for (let i = 0; i < 5; i++) { disco(g, 360 + i * 90, 475, 29); pinta(g, i < (n % 5) + (gol ? 1 : 0) ? th.a : "rgba(255,255,255,.28)"); }
  if (u < 1.9) { texto(g, "Escolha o canto e chute", 540, 1410, 66, "#ffffff"); toque(g, ...ponto(a, 0, 0.28, 11).slice(0, 2), fase(u, 1.45, 2)); }
  if (gol) { confete(g, u - 2.35, th, 70); const v = mola(fase(u, 2.4, 2.8)); com(g, () => { g.translate(540, 1420); g.scale(v, v); g.rotate(-0.06); g.lineJoin = "round"; g.font = "900 330px Inter, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 50; g.strokeStyle = mistura(th.c, "#000000", 0.45); g.strokeText("GOL!", 0, 14); g.strokeStyle = th.c; g.strokeText("GOL!", 0, 0); texto(g, "GOL!", 0, 0, 330, degrade(g, 0, -140, 0, 140, [0, "#fff7b8"], [0.5, th.a], [1, "#ff9d00"])); }); }
};

/* ---------- Jogo da memória ---------- */
const MESA = [0, 1, 2, 3, 0, 4, 5, 2, 1, 4, 3, 5], JOGADAS = [[0, 1], [0, 4], [3, 2], [2, 7], [1, 8], [3, 10], [5, 9], [6, 11]];
JOGOS.memoria = (g, t, th, a) => {
  const u = t % 14, aberta = Array(12).fill(0), feita = Array(12).fill(0); let pares = 0;
  JOGADAS.forEach(([x, y], i) => { const s = 0.8 + i * 1.3, ok = MESA[x] === MESA[y]; [[x, s], [y, s + 0.4]].forEach(([c, q]) => { aberta[c] = Math.max(aberta[c], fase(u, q, q + 0.3) * (ok ? 1 : 1 - fase(u, s + 1, s + 1.26))); if (ok) feita[c] = fase(u, s + 0.7, s + 1.05); }); if (ok && u > s + 0.7) pares++; });
  placar(g, 75, 215, 290, "Tempo", tempo(u, 40), "#ffffff", "#111111"); placar(g, 395, 215, 290, "Pares", pares + " de 6", th.c, th.em); placar(g, 715, 215, 290, "Pontos", String(pares * 150), "#ffffff", "#111111");
  for (let i = 0; i < 12; i++) {
    const x = 220 + (i % 3) * 320, y = 560 + Math.floor(i / 3) * 372, v = suave(aberta[i]), sobe = Math.sin(v * Math.PI), q = feita[i], z = 1 + sobe * 0.12 + Math.sin(q * Math.PI) * 0.1;
    mancha(g, x + 12 + sobe * 16, y + 22 + sobe * 26, 190 * (1 + sobe * 0.1), 220 * (1 + sobe * 0.1), 0.6); if (q > 0) clarao(g, x, y, 290, th.a, 0.75 * q);
    peca(g, a, v > 0.5 ? "c" + MESA[i] : "verso", x, y, 100 * z, 0, Math.max(0.03, Math.abs(Math.cos(v * Math.PI))), 1);
    if (q > 0) { g.lineWidth = 12; g.strokeStyle = alfa(th.a, q); caixa(g, x - 146, y - 171, 292, 342, 14); g.stroke(); }
  }
  JOGADAS.forEach(([x, y], i) => [[x, 0], [y, 0.4]].forEach(([c, q]) => { const s = 0.72 + i * 1.3 + q; toque(g, 220 + (c % 3) * 320, 560 + Math.floor(c / 3) * 372, fase(u, s, s + 0.45)); }));
  const f = fase(u, 11.7, 12.1); if (f > 0) { confete(g, u - 11.7, th); faixa(g, "Memória de campeão!", "6 pares em 12 segundos", 1080, th, f); }
};

/* ---------- Corrida ---------- */
JOGOS.corrida = (g, t, th, a, b) => {
  const hz = 800, K = 1120, d = t * 8, dt = 7, proj = (x, z) => [540 + (x * 620) / z, hz + K / z, 1 / z], faixa3 = (j) => [-0.62, 0, 0.62][Math.floor(acaso(j * 3 + 1) * 3)];
  const chao = (x0, x1, z0, z1, cor) => { const p = proj(x0, z0), q = proj(x1, z0), r = proj(x1, z1), s = proj(x0, z1); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.lineTo(s[0], s[1]); pinta(g, cor); };
  chao(-9, 9, 0.9, 46, degrade(g, 0, hz, 0, A, [0, "#7a5663"], [0.12, "#54415c"], [1, "#2f2742"])); for (let i = 26; i >= 0; i--) { const z = i * 1.8 - (d % 3.6) + 0.9; if (z > -0.8 && i % 2) chao(-9, 9, Math.max(0.9, z), z + 1.8, "rgba(255,190,150,.05)"); }
  chao(-1.12, 1.12, 0.9, 46, degrade(g, 0, hz, 0, A, [0, "#c08a70"], [0.05, "#6e5a68"], [0.3, "#3c3a4a"], [1, "#26272f"]));
  g.fillStyle = halo(g, 540, 820, 10, 700, [0, "rgba(255,220,150,.5)"], [1, "rgba(255,200,120,0)"]); g.beginPath(); g.moveTo(520, hz + 20); g.lineTo(560, hz + 20); g.lineTo(760, A); g.lineTo(320, A); g.fill();
  for (let i = 40; i >= 0; i--) { const z = 0.75 + i * 0.9 - (d % 1.8), z2 = z + 0.9, z0 = Math.max(0.9, z); if (z2 < 0.95) continue; const c = i % 2 ? "#f3f3f6" : th.a; chao(-1.24, -1.12, z0, z2, c); chao(1.12, 1.24, z0, z2, c); if (i % 2) { chao(-0.33, -0.29, z0, z2, "rgba(255,255,255,.8)"); chao(0.29, 0.33, z0, z2, "rgba(255,255,255,.8)"); } }
  const itens = [];
  for (let j = Math.floor(d / 24); j < d / 24 + 2; j++) itens.push([j * 24 - d + 20, "portal", j]); for (let j = Math.floor(d / 3); j < d / 3 + 9; j++) itens.push([j * 3 - d + 1, "lado", j]); for (let j = Math.floor(d / dt) - 1; j < d / dt + 5; j++) { itens.push([j * dt - d + 4, "caixa", j]); itens.push([j * dt - d + 7.5, "cone", j]); }
  const jj = (d - 4 + 1.45) / dt, j0 = Math.floor(jj), v = jj - j0, vira = fase(v, 0.25, 0.75), rumo = faixa3(j0 + 1) - faixa3(j0), cx = 540 + entre(faixa3(j0), faixa3(j0 + 1), suave(vira)) * 430, inc = rumo * Math.sin(vira * Math.PI);
  itens.filter((i) => i[0] > (i[1] === "caixa" ? 1.42 : 0.95) && i[0] < 24).sort((p, q) => q[0] - p[0]).forEach(([z, tipo, j]) => {
    g.globalAlpha = limite((24 - z) / 5);
    if (tipo === "portal") { const [x, y, k] = proj(0, z); peca(g, a, "portal", x, y - 3 * 215 * k, 215 * k); }
    else if (tipo === "lado") [-1, 1].forEach((s) => { const n = (j + (s > 0 ? 1 : 0)) % 4, [x, y, k] = proj(s * (n === 3 ? 2.3 : 1.62), z); if (n === 3) peca(g, a, "painel", x, y - 2 * 170 * k, 170 * k); else if (n % 2) peca(g, a, "palma", x, y - 2.5 * 200 * k, 200 * k, 0, s); else peca(g, a, "poste", x, y - 3.1 * 180 * k, 180 * k, 0, -s); });
    else if (tipo === "cone") { const l = [-0.62, 0, 0.62].find((q) => q !== faixa3(j) && q !== faixa3(j + 1)), [x, y, k] = proj(l, z); g.globalAlpha = 1; mancha(g, x, y, 170 * k, 40 * k, 0.5); peca(g, a, "cone", x, y - 0.55 * 230 * k, 230 * k); }
    else { const [x, y, k] = proj(faixa3(j), z), s = 125 * k; g.globalAlpha = 1; mancha(g, x, y, s * 1.3, s * 0.34, 0.55); clarao(g, x, y - s * 1.3, s * 2.1, "#ffe9a8", 0.5); peca(g, b, BR_MENOS(j * 5), x, y - s * 1.3 - Math.abs(Math.sin(t * 4 + j)) * 34 * k, s, Math.sin(t * 2 + j) * 0.2); }
    g.globalAlpha = 1;
  });
  mancha(g, cx, 1735, 280, 62, 0.75); [-1, 1].forEach((s) => clarao(g, cx + s * 96, 1600, 120, "#ff2233", 0.5)); peca(g, a, Math.abs(inc) > 0.25 ? "c1" : "c0", cx, 1612 + Math.sin(t * 34) * 2, 152, inc * 0.05, inc > 0.25 ? -1 : 1, 1);
  for (let i = 0; i < 7; i++) { const q = (t * 2.2 + acaso(i)) % 1, l = i % 2 ? 1 : -1; g.strokeStyle = `rgba(255,255,255,${0.28 * q})`; g.lineWidth = 2 + q * 5; g.beginPath(); const x = 540 + l * (300 + acaso(i + 3) * 200), y = 860 + acaso(i + 5) * 260, ex = (x - 540) * q * 1.7, ey = (y - 800) * q * 2.4; g.moveTo(x + ex, y + ey); g.lineTo(x + ex * 1.2, y + ey * 1.2); g.stroke(); }
  pontos2(g, "+1", 540 + faixa3(j0) * 430, 1360, v / 0.35); marca(g, th, 540, 120, 600, 92, "#ffffff", th.c); placar(g, 75, 205, 440, "Distância", (Math.floor(d * 6) % 2000) + " m", "#ffffff", "#111111"); placar(g, 565, 205, 440, "Brindes", String(((j0 % 30) + 30) % 30), th.a, th.emA);
};

/* ---------- Chuva de brindes ---------- */
JOGOS.chuva = (g, t, th, a, b) => {
  const px = (j) => 540 + 370 * Math.sin(j * 1.15) * (0.6 + 0.4 * acaso(j)), dt = 0.62, voo = 2.3, j0 = Math.floor((t - voo) / dt), v = (t - voo) / dt - j0, cx = entre(px(j0), px(j0 + 1), suave(v)), frutas = ["laranja", "maca", "limao", "morango"];
  marca(g, th, 540, 125, 600, 96, "#ffffff", th.c);
  mancha(g, cx, 1845, 260, 46, 0.55);
  const inc = (px(j0 + 1) - px(j0)) * 0.00022 * Math.sin(v * Math.PI), itens = []; for (let j = j0; j < j0 + 6; j++) { const q = (t - j * dt) / voo; if (q >= 0 && q <= 1) itens.push([j, q]); }
  itens.forEach(([j, q]) => { const y = entre(360, 1500, q * q * 0.7 + q * 0.3), x = px(j), r = j % 2 ? 98 : 96; g.fillStyle = degrade(g, 0, y - 300, 0, y, [0, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,.34)"]); g.fillRect(x - 46, y - 300, 92, 260); if (j % 2) peca(g, b, BR_MENOS(j), x, y, r, Math.sin(t * 3 + j) * 0.4); else peca(g, a, frutas[(((j / 2) % 4) + 4) % 4], x, y, r, t * 2.4 + j); });
  peca(g, a, "sacola", cx, 1650 + Math.sin(fase(v, 0, 0.5) * Math.PI) * 16, 205, inc); pontos2(g, "+10", px(j0) + 10, 1330, v / 0.8);
  placar(g, 75, 215, 440, "Pontos", String((((j0 % 60) + 60) % 60) * 10), "#ffffff", "#111111"); placar(g, 565, 215, 440, "Tempo", tempo(t, 45), th.c, th.em);
};

/* ---------- Quiz ---------- */
const PERGUNTAS = [["Qual é o maior órgão do corpo humano?", ["Fígado", "Pele", "Pulmão", "Coração"], 1], ["Qual é o maior bioma do Brasil?", ["Cerrado", "Caatinga", "Amazônia", "Pampa"], 2], ["Qual vitamina o corpo produz com a luz do sol?", ["Vitamina A", "Vitamina B12", "Vitamina C", "Vitamina D"], 3]];
JOGOS.quiz = (g, t, th, a) => {
  const T = 5.6, n = Math.floor(t / T), u = t - n * T, q = n % 3, [per, ops, certa] = PERGUNTAS[q], e = mola(fase(u, 0, 0.45)), resta = 1 - fase(u, 0.4, 5.2), resp = u > 3.1;
  cena(g, a, "selo"); for (let i = 0; i < 3; i++) { caixa(g, 90 + i * 310, 262, 280, 24, 12); pinta(g, "rgba(255,255,255,.28)"); const f = i < q ? 1 : i === q ? fase(u, 0, 4.4) : 0; if (f > 0.05) { caixa(g, 90 + i * 310, 262, 280 * f, 24, 12); pinta(g, "#ffffff"); } }
  mancha(g, 540, 850, 520, 60, 0.45 * e); cenaEm(g, a, "per", 540, 620, e); com(g, () => { g.translate(540, 620); g.scale(e, e); const ls = linhas(g, per, 800, 80, 900); ls.forEach((l, i) => texto(g, l, 0, 24 + (i - (ls.length - 1) / 2) * 94, 80, "#1c1017")); });
  disco(g, 540, 384, 92); pinta(g, "rgba(40,0,30,.3)"); disco(g, 540, 376, 88); pinta(g, "#ffffff"); g.lineWidth = 17; g.lineCap = "round"; g.strokeStyle = "rgba(0,0,0,.08)"; disco(g, 540, 376, 70); g.stroke(); g.strokeStyle = th.a; g.beginPath(); g.arc(540, 376, 70, -Math.PI / 2, -Math.PI / 2 + VOLTA * resta); g.stroke(); texto(g, String(Math.ceil(resta * 15)), 540, 380, 64, "#111111");
  ops.forEach((o, i) => { const p = mola(fase(u, 0.35 + i * 0.12, 0.8 + i * 0.12)), x = 540 + (1 - p) * 900, y = 985 + i * 190, ok = resp && i === certa, z = ok ? 1 + Math.sin(fase(u, 3.1, 3.5) * Math.PI) * 0.05 : 1; mancha(g, x, y + 82, 500, 36, 0.4); if (ok) clarao(g, x, y, 560, "#8dffb4", 0.5); g.globalAlpha = resp && !ok ? 0.75 : 1; cenaEm(g, a, ok ? "ok" : "op", x, y, z); if (!ok) cenaEm(g, a, "bola", x - 368, y); texto(g, "ABCD"[i], x - 368, y + 4, 54, "#ffffff"); texto(g, o, x - 282, y + 4, 64, ok ? "#ffffff" : "#1c1017", { al: "left", peso: 800, max: 540 }); g.globalAlpha = 1; if (ok) { g.strokeStyle = "#ffffff"; g.lineWidth = 18; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(870, y + 2); g.lineTo(900, y + 32); g.lineTo(954, y - 30); g.stroke(); } });
  toque(g, 700, 985 + certa * 190, fase(u, 2.85, 3.45)); if (resp) { const z = mola(fase(u, 3.2, 3.8)); com(g, () => { g.globalAlpha = 1 - fase(u, 4.7, 5.2); g.translate(540, 1785); g.scale(z, z); placa2(g, -260, -62, 520, 124, 62, th.a); texto(g, "+100 pontos", 0, 4, 62, th.emA); }); confete(g, u - 3.1, th, 30); }
};

/* ---------- Quebra-cabeça ---------- */
const PW = 310, PH = 310, FOLGA = 80, guardaPecas = new WeakMap(), ORDEM = [4, 0, 8, 2, 11, 6, 1, 9, 5, 3, 10, 7];
function recorta(a) {
  if (guardaPecas.has(a)) return guardaPecas.get(a);
  const [ix, iy, iw, ih] = a.p.cena, v = (c, l) => (acaso(c * 7 + l * 13) > 0.5 ? 1 : -1), h = (c, l) => (acaso(c * 5 + l * 17 + 50) > 0.5 ? 1 : -1), r = [];
  for (let l = 0; l < 4; l++) for (let c = 0; c < 3; c++) {
    const tela = document.createElement("canvas"), g = tela.getContext("2d"), cam = new Path2D(); tela.width = tela.height = PW + FOLGA * 2;
    const lado = (x0, y0, x1, y1, s) => { const dx = x1 - x0, dy = y1 - y0, p = (m, n) => [x0 + dx * m + dy * n * s, y0 + dy * m - dx * n * s]; if (s) { cam.lineTo(...p(0.4, 0)); cam.bezierCurveTo(...p(0.47, 0.03), ...p(0.3, 0.23), ...p(0.5, 0.23)); cam.bezierCurveTo(...p(0.7, 0.23), ...p(0.53, 0.03), ...p(0.6, 0)); } cam.lineTo(x1, y1); };
    const m = FOLGA, b = FOLGA + PW, d = FOLGA + PH; cam.moveTo(m, m); lado(m, m, b, m, l ? -h(c, l) : 0); lado(b, m, b, d, c < 2 ? v(c + 1, l) : 0); lado(b, d, m, d, l < 3 ? h(c, l + 1) : 0); lado(m, d, m, m, c ? -v(c, l) : 0); cam.closePath();
    // Papelão com aresta: espessura embaixo, brilho em cima.
    g.save(); g.translate(0, 9); g.fillStyle = "#b9a98c"; g.fill(cam); g.restore(); g.save(); g.clip(cam); g.drawImage(a.pecas, ix, iy, iw, ih, FOLGA - c * PW, FOLGA - l * PH, 930, 1240); g.lineWidth = 12; g.strokeStyle = "rgba(255,255,255,.5)"; g.translate(0, 5); g.stroke(cam); g.lineWidth = 10; g.strokeStyle = "rgba(0,0,0,.28)"; g.translate(0, -10); g.stroke(cam); g.restore(); g.lineWidth = 2; g.strokeStyle = "rgba(0,0,0,.4)"; g.stroke(cam);
    r.push({ tela, cam, x: 75 + c * PW, y: 380 + l * PH });
  }
  guardaPecas.set(a, r); return r;
}
JOGOS.quebra = (g, t, th, a) => {
  const u = t % 12.5, ps = recorta(a), voando = [], feitas = ORDEM.filter((_, i) => u > 1.1 + i * 0.78).length;
  placar(g, 610, 76, 190, "Peças", feitas + "/12", "#ffffff", "#111111"); placar(g, 820, 76, 190, "Tempo", tempo(u, 40), th.a, th.emA); g.strokeStyle = alfa(th.c, 0.3); g.lineWidth = 4; ps.forEach((p) => com(g, () => { g.translate(p.x - FOLGA, p.y - FOLGA); g.stroke(p.cam); }));
  ORDEM.forEach((i, n) => { const s = 0.5 + n * 0.78, q = freia(fase(u, s, s + 0.6)), p = ps[i]; if (q >= 1) g.drawImage(p.tela, p.x - FOLGA, p.y - FOLGA); else if (u > s - 2.4) voando.push([p, q, n, s]); });
  voando.reverse().forEach(([p, q, n, s]) => { const vaga = limite((s - u) / 0.78, 0, 3), x = entre(220 + vaga * 300, p.x + PW / 2, q), y = entre(1795, p.y + PH / 2, q) - Math.sin(q * Math.PI) * 70, k = entre(0.52, 1.03, q); mancha(g, x + 14, y + 26 + 20 * (1 - q), 220 * k, 220 * k, 0.6); com(g, () => { g.translate(x, y); g.rotate((1 - q) * (acaso(n) - 0.5) * 0.9); g.scale(k, k); g.drawImage(p.tela, -PW / 2 - FOLGA, -PH / 2 - FOLGA); }); });
  ORDEM.forEach((i, n) => { const s = 0.5 + n * 0.78, p = ps[i], q = freia(fase(u, s, s + 0.6)); toque(g, entre(220, p.x + PW / 2, q), entre(1795, p.y + PH / 2, q), fase(u, s - 0.05, s + 0.66)); });
  const f = fase(u, 10.5, 11); if (f > 0) { com(g, () => { g.beginPath(); g.rect(75, 380, 930, 1240); g.clip(); const x = entre(-500, 1500, fase(u, 10.4, 11.3)); g.fillStyle = degrade(g, x - 200, 0, x + 200, 160, [0, "rgba(255,255,255,0)"], [0.5, "rgba(255,255,255,.75)"], [1, "rgba(255,255,255,0)"]); g.fillRect(0, 380, L, 1240); }); confete(g, u - 10.5, th); com(g, () => { g.translate(540, 1780); const z = mola(f); g.scale(z, z); placa2(g, -400, -78, 800, 156, 78, th.a); texto(g, "Imagem completa!", 0, 4, 70, th.emA); }); }
};

/* ---------- Toque rápido ---------- */
JOGOS.reflexo = (g, t, th, a) => {
  const dt = 0.62, n = Math.floor(t / dt), v = t / dt - n, fila = (k) => (((k * 5 + Math.floor(k / 12) * 3) % 12) + 12) % 12, at = fila(n), an = fila(n - 1), pos = (i) => [215 + (i % 3) * 325, 640 + Math.floor(i / 3) * 325], ac = v < 0.62 ? mola(fase(v, 0, 0.3)) : 1 - fase(v, 0.72, 0.95), [x, y] = pos(at), [x2, y2] = pos(an);
  placar(g, 75, 270, 440, "Pontos", String(((n % 48) + 48) % 48 * 25), "#ffffff", "#111111"); placar(g, 565, 270, 440, "Combo", "×" + (1 + (n % 9)), th.a, th.emA); caixa(g, 75, 408, 930, 24, 12); pinta(g, "rgba(255,255,255,.18)"); caixa(g, 75, 408, Math.max(24, 930 * (1 - (t % 20) / 20)), 24, 12); pinta(g, th.a);
  g.globalAlpha = limite(ac); peca(g, a, v > 0.52 && v < 0.78 ? "aperta" : "aceso", x, y, 100); g.globalAlpha = 1; clarao(g, x, y, 330, th.a, 0.55 * limite(ac)); toque(g, x, y, fase(v, 0.48, 1));
  if (v < 0.75) { const q = v / 0.75; g.lineWidth = 12 * (1 - q); g.strokeStyle = alfa(th.a, 1 - q); disco(g, x2, y2, 140 + q * 70); g.stroke(); for (let i = 0; i < 10; i++) { const r = (i * VOLTA) / 10, c = 120 + q * 150; disco(g, x2 + Math.cos(r) * c, y2 + Math.sin(r) * c, 11 * (1 - q)); pinta(g, i % 2 ? "#ffffff" : th.a); } pontos2(g, "+25", x2, y2 - 80, q); }
  texto(g, "Toque na luz antes que ela apague", 540, 1842, 50, "#ffffff", { peso: 700 });
};

/* ---------- Caça-palavras ---------- */
let folhaLetras;
JOGOS.palavras = (g, t, th, a) => {
  const nome = th.nome.normalize("NFD").replace(/[^a-zA-Z]/g, "").toUpperCase(), lista = [[nome, Math.floor((9 - nome.length) / 2), 1, 1, 0], ["EVENTO", 0, 3, 0, 1], ["BRINDE", 2, 3, 1, 1], ["TOTEM", 4, 10, 1, 0], ["EQUIPE", 8, 2, 0, 1]], letras = {}, u = t % 13, pos = (x, y) => [140 + x * 100, 520 + y * 101], cor = {};
  lista.forEach(([p, x, y, dx, dy], n) => { const q = fase(u, 0.9 + n * 2, 2 + n * 2) * (p.length + 0.6); [...p].forEach((l, i) => { const k = (x + dx * i) + "," + (y + dy * i); letras[k] = l; if (q > i) cor[k] = [n, limite(q - i)]; }); });
  texto(g, "Encontre 5 palavras", 540, 325, 76, "#ffffff");
  const letra = (f, k, x, y, z = 1) => { const [px, py] = pos(x, y); texto(f, letras[k] || "ABCDEFGILMNOPRSTUV"[Math.floor(acaso(x * 11 + y * 29 + 4) * 18)], px, py + 2, 60 * z, "#1d2a20", { peso: 850 }); };
  if (!folhaLetras) { folhaLetras = Object.assign(document.createElement("canvas"), { width: 540, height: 960 }); const f = folhaLetras.getContext("2d"); f.scale(0.5, 0.5); for (let i = 0; i < 99; i++) letra(f, (i % 9) + "," + Math.floor(i / 9), i % 9, Math.floor(i / 9)); }
  g.drawImage(folhaLetras, 0, 0, L, A); for (const k in cor) { const c = cor[k], [x, y] = k.split(",").map(Number), z = 1 + Math.sin(c[1] * Math.PI) * 0.25; peca(g, a, "p" + (c[0] % 4), ...pos(x, y), 100 * z); letra(g, k, x, y, z); }
  lista.forEach(([p, x, y, dx, dy], n) => { const q = fase(u, 0.9 + n * 2, 2 + n * 2); if (q > 0 && q < 1) { const m = pos(x, y), f = pos(x + dx * (p.length - 1), y + dy * (p.length - 1)); toque(g, entre(m[0], f[0], q), entre(m[1], f[1], q), 0.3); } });
  lista.forEach(([p], i) => { const ok = u > 2 + i * 2, w = i < 3 ? 300 : 460, x = i < 3 ? 75 + i * 315 : 75 + (i - 3) * 475, y = i < 3 ? 1655 : 1775; if (ok) placa2(g, x, y, w, 96, 48, th.a); else { caixa(g, x, y, w, 96, 48); pinta(g, "rgba(0,0,0,.3)"); } texto(g, p, x + w / 2, y + 51, 44, ok ? th.emA : "#ffffff", { peso: 800, max: w - 50 }); });
  if (u > 11.2) confete(g, u - 11.2, th);
};

/* ---------- Raspadinha ---------- */
let telaRaspa;
JOGOS.raspadinha = (g, t, th, a, b) => {
  const u = t % 11, cel = a.q.map(([x, y]) => [(x + 5.4) * 100, (9.6 - y) * 100]), dt = 0.92, ordem = [0, 3, 2, 1, 4, 5]; let mao = null;
  telaRaspa ||= Object.assign(document.createElement("canvas"), { width: 540, height: 960 }); const q = telaRaspa.getContext("2d"); q.setTransform(0.5, 0, 0, 0.5, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, L, A); cena(q, a, "foil"); q.globalCompositeOperation = "destination-out"; q.lineCap = q.lineJoin = "round"; q.lineWidth = 118;
  ordem.forEach((c, n) => { const v = fase(u, 0.6 + n * dt, 0.6 + n * dt + 0.82); if (!v) return; const [x, y] = cel[c], N = 26, m = v * N; q.beginPath(); let X, Y; for (let i = 0; i <= m; i++) { const k = i / N; X = x + Math.sin(k * Math.PI * 7) * 175; Y = y - 105 + k * 210; q.lineTo(X, Y); } q.stroke(); if (v < 1) mao = [X, Y]; });
  g.drawImage(telaRaspa, 0, 0, L, A); const f = fase(u, 6.4, 7.1);
  if (f > 0) [0, 2, 5].forEach((c) => { const [x, y] = cel[c]; clarao(g, x, y, 260, "#ffe45c", 0.5 * f); g.lineWidth = 14; g.strokeStyle = alfa(th.a, f * (0.6 + 0.4 * Math.sin(t * 9))); caixa(g, x - 222, y - 150, 444, 300, 22); g.stroke(); });
  if (mao) { const [x, y] = mao; for (let i = 0; i < 9; i++) { const k = (t * 2.6 + acaso(i)) % 1; g.fillStyle = `rgba(150,155,170,${0.9 - k * 0.9})`; g.fillRect(x + (acaso(i + 4) - 0.5) * 190 * k, y + 40 + k * 150, 12, 7); } mancha(g, x + 44, y + 80, 130, 90, 0.45); peca(g, a, "moeda", x + 30, y + 36, 125, Math.sin(t * 20) * 0.08); }
  premio(g, u - 7.5, t, th, b, 3, fase(u, 7.5, 8), "Três iguais!");
};

/* ---------- Trinca de brindes ---------- */
JOGOS.trinca = (g, t, th, a, b) => {
  const T = 9, k = Math.floor(t / T), u = t - k * T, ganha = [3, 0, 6, 1, 5][k % 5], puxa = Math.sin(fase(u, 0.55, 1.25) * Math.PI);
  a.q.forEach(([x, y], i) => { const cx = (x + 5.4) * 100, cy = (9.6 - y) * 100, q = 1 - Math.pow(1 - fase(u, 0.9, 3.1 + i * 0.75), 2.6), voltas = 16 + i * 4, off = q * voltas, vel = q < 1 && q > 0 ? Math.pow(1 - fase(u, 0.9, 3.1 + i * 0.75), 1.6) : 0;
    com(g, () => { g.beginPath(); g.rect(cx - 117, cy - 277, 234, 554); g.clip(); const ini = Math.floor(off); for (let j = ini - 1; j <= ini + 2; j++) { const an = ((j - off) * 265) / 330, yy = cy - Math.sin(an) * 330, item = j === voltas ? ganha : (((j * 3 + i * 2 + k) % 8) + 8) % 8; if (Math.abs(an) > 1.4) continue; const n = vel > 0.25 ? 4 : 1; for (let e = 0; e < n; e++) { g.globalAlpha = n > 1 ? 0.34 : 1; peca(g, b, BRINDES[item][0], cx, yy + (e - (n - 1) / 2) * 44 * vel, 97, 0, 1, Math.cos(an)); } g.globalAlpha = 1; }
      g.fillStyle = degrade(g, 0, cy - 277, 0, cy + 277, [0, "rgba(10,0,10,.8)"], [0.24, "rgba(10,0,10,.12)"], [0.5, "rgba(255,255,255,0)"], [0.76, "rgba(10,0,10,.12)"], [1, "rgba(10,0,10,.8)"]); g.fillRect(cx - 117, cy - 277, 234, 554); g.fillStyle = degrade(g, cx - 117, 0, cx + 117, 0, [0, "rgba(255,255,255,.26)"], [0.2, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.12)"]); g.fillRect(cx - 117, cy - 277, 234, 554); }); });
  const fim = fase(u, 4.7, 5.1); if (fim > 0) { g.lineWidth = 14; g.strokeStyle = alfa("#ffe45c", 0.6 + 0.4 * Math.sin(t * 16)); caixa(g, 118, 826, 794, 268, 34); g.stroke(); clarao(g, 515, 960, 620, "#ffe45c", 0.35); } else { g.lineWidth = 7; g.strokeStyle = alfa(th.c, 0.65); g.beginPath(); g.moveTo(128, 960); g.lineTo(902, 960); g.stroke(); }
  peca(g, a, "alav", 997, 1010, 92, 0, 1, 1 - puxa * 1.55); com(g, () => { g.translate(0, u > 0.35 && u < 0.6 ? 10 : 0); cena(g, a, "botao"); texto(g, u < 4.6 && u > 0.6 ? "Boa sorte" : "Girar", 515, 1540, 88, th.emA, { max: 420 }); }); toque(g, 515, 1545, fase(u, 0.2, 0.85));
  texto(g, "Junte 3 brindes iguais", 515, 1790, 66, "#ffffff"); premio(g, u - 5.6, t, th, b, ganha, fase(u, 5.6, 6.1), "Três iguais!");
};

/* ---------- Plinko ---------- */
JOGOS.plinko = (g, t, th, a, b) => {
  const T = 6.4, k = Math.floor(t / T), u = t - k * T, dt = 0.32, s = 8, xs = [(k * 2) % 3 - 1]; for (let i = 1; i <= s; i++) { let d = acaso(k * 17 + i * 5) > 0.5 ? 0.5 : -0.5; if (Math.abs(xs[i - 1] + d) > 2.6) d = -d; xs.push(xs[i - 1] + d); }
  const X = (v) => 540 + v * 122, R = 44, Y = (l) => (l === 0 ? 400 : 520 + l * 106 - 57), rastro = [], onde = (tt) => { const q = tt / dt, l = Math.floor(q), v = q - l; if (q <= 0) return [X(xs[0]), 400]; if (l < s) return l === 0 ? [X(xs[0]), entre(Y(0), Y(1), v * v)] : [entre(X(xs[l]), X(xs[l + 1]), v), Y(l) + 106 * v * v - 52 * Math.sin(v * Math.PI) * (1 - v * 0.4)]; const w = limite((q - s) / 1.4); return [X(xs[s]), w < 0.7 ? entre(Y(s), 1610, (w / 0.7) ** 2) : 1610 - Math.sin(((w - 0.7) / 0.3) * Math.PI) * 26]; };
  const casa = Math.round(xs[s]) + 3, tt = u - 0.8, [x, y] = onde(tt), fim = fase(tt, dt * (s + 1.4), dt * (s + 1.4) + 0.4);
  if (tt < 0) { g.fillStyle = degrade(g, 0, 400, 0, 1500, [0, alfa(th.a, 0.35)], [1, alfa(th.a, 0)]); g.fillRect(x - 40, 400, 80, 1100); }
  if (fim > 0) clarao(g, X(casa - 3), 1650, 260, "#ffffff", 0.6 * fim);
  for (let i = 5; i > 0; i--) if (tt > 0 && fim === 0) { const [rx, ry] = onde(tt - i * 0.035); g.globalAlpha = 0.16; disco(g, rx, ry, R * (1 - i * 0.1)); pinta(g, "#ff8a4c"); g.globalAlpha = 1; }
  const l = Math.floor(tt / dt), v = tt / dt - l; if (l >= 1 && l < s && v < 0.5) clarao(g, X(xs[l]), 520 + l * 106, 90, "#ffffff", 0.7 * (1 - v * 2));
  mancha(g, x + 16, y + 30, 70, 70, 0.55); peca(g, a, "bola", x, y, R); if (u < 0.8) toque(g, x, 400, fase(u, 0.2, 0.8));
  texto(g, "Solte a bola e veja onde ela cai", 540, 305, 54, "#ffffff", { peso: 700 }); premio(g, tt - 3.7, t, th, b, [0, 2, 3, 6, 4, 1, 7][casa], fase(tt, 3.7, 4.1));
};

/* ---------- Pega urso ---------- */
JOGOS.garra = (g, t, th, a) => {
  const u = t % 10.5, [ax, ay, az] = a.q.alvo, z = 2.2, vai = suave(fase(u, 0.6, 2.2)), desce = suave(fase(u, 2.4, 3.7)), sobe = suave(fase(u, 4.3, 5.7)), volta = suave(fase(u, 5.8, 7)), solta = fase(u, 7.2, 7.8), pega = u > 4.1, h = entre(entre(7.6, ay + 1.35, desce), 7.4, sobe), xg = entre(entre(-2.2, ax, vai), -2.35, volta) + Math.sin(t * 6) * 0.05 * (volta < 1 && (vai < 1 || volta > 0) ? 1 : 0);
  const [gx, gy, s] = ponto(a, xg, h, z), [tx, ty] = ponto(a, xg, 9, z), balanco = Math.sin(t * 5) * 0.06 * (sobe > 0 && u < 7.2 ? 1 : 0);
  const cai = solta * solta, [ux, uy, us] = pega ? ponto(a, xg, entre(h - 1.28, -1.6, cai), z) : ponto(a, ax, ay, az), [, borda] = ponto(a, 0, 0.3, 3.4);
  placa2(g, tx - 95, ty - 34, 190, 62, 16, "#c9cedb"); g.lineWidth = 11; g.strokeStyle = degrade(g, tx - 6, 0, tx + 6, 0, [0, "#6d7383"], [0.5, "#f3f5fa"], [1, "#6d7383"]); g.beginPath(); g.moveTo(tx, ty + 20); g.lineTo(gx, gy - s * 1.1); g.stroke();
  com(g, () => { g.beginPath(); g.rect(0, 0, L, borda); g.clip(); const urso = () => { if (!pega) mancha(g, ux, uy + us * 0.8, us * 0.9, us * 0.3, 0.45); if (solta < 1) peca(g, a, "urso", ux, uy, us * 0.88, pega ? balanco * (1 - solta) : 0); }; if (!pega) { peca(g, a, "aberta", gx, gy, s); urso(); } else { urso(); peca(g, a, solta > 0 ? "aberta" : "fechada", gx, gy, s, balanco * 0.4); } });
  placar(g, 330, 230, 420, "Tempo", tempo(u, 20), "#ffffff", "#111111"); toque(g, ...ponto(a, -2.4, 0.5, 3.9).slice(0, 2), fase(u, 2.1, 2.7)); if (u < 2.2) toque(g, ...ponto(a, 2.78, 1.4, 3.9).slice(0, 2), fase((u * 1.4) % 1, 0, 1));
  const f = fase(u, 7.9, 8.3); if (f > 0) { confete(g, u - 7.9, th); faixa(g, "Pegou!", "Retire seu urso no balcão", 760, th, f); }
};

/* ---------- Voo com obstáculos ---------- */
JOGOS.flappy = (g, t, th, a) => {
  const v = 330, passo = 620, d = t * v, bx = 330, vao = (j) => 640 + acaso(j * 1.7 + 2) * 540, chao = 1660, xj = (j) => j * passo - d + 900;
  const camada = (vel, n, esp, y, r, esc) => { const o = d * vel; for (let i = Math.floor(o / esp) - 1; i < (o + L) / esp + 1; i++) { const x = i * esp - o + acaso(i + n) * esp * 0.4, k = r * (0.8 + acaso(i * 3 + n) * 0.4); mancha(g, x, y + 2, k * 1.1, k * 0.2, 0.3); peca(g, a, "arv", x, y - k * 1.4, k); } if (esc) { g.fillStyle = esc; g.fillRect(0, 1200, L, 500); } };
  camada(0.12, 3, 250, 1430, 62, "rgba(190,226,190,.16)"); camada(0.34, 9, 420, 1610, 135);
  const j0 = Math.floor((d - 900 + bx) / passo), q = (bx - xj(j0)) / passo, bat = 0.46, f = (t % bat) / bat, alto = entre(vao(j0), vao(j0 + 1), suave(limite((q - 0.2) / 0.6))), y = alto - Math.sin(f * Math.PI) * 46 + 18, sub = vao(j0 + 1) - vao(j0);
  for (let j = j0 - 1; j < j0 + 3; j++) { const x = xj(j), c = vao(j); if (x < -200 || x > 1280) continue; g.fillStyle = degrade(g, x + 60, 0, x + 190, 0, [0, "rgba(10,40,10,.28)"], [1, "rgba(10,40,10,0)"]); g.fillRect(x + 60, c + 235, 130, chao - c - 235); cena(g, a, "cano", x - 540, c + 235 - 660); com(g, () => { g.translate(x, c - 235); g.scale(1, -1); cena(g, a, "cano", -540, -660); }); }
  const o = d % 540; for (let i = 0; i < 4; i++) cena(g, a, "chao", i * 540 - 540 - o + 270, chao - 950); g.fillStyle = "#7a4a28"; g.fillRect(0, chao + 268, L, 80);
  peca(g, a, "a" + [2, 1, 0, 0, 1, 2][Math.floor(f * 6)], bx, y, 112, limite(sub * 0.0011 * Math.sin(limite((q - 0.2) / 0.6) * Math.PI) + (f - 0.45) * 0.35, -0.5, 0.5));
  if (f < 0.4) toque(g, 860, 1500, f / 0.4); marca(g, th, 540, 120, 560, 90, "#ffffff", th.c); const p = ((j0 + 1) % 60) + (q > 0.05 ? 1 : 0); texto(g, String(p), 546, 318, 230, "rgba(10,60,30,.35)"); texto(g, String(p), 540, 308, 230, "#ffffff"); pontos2(g, "+1", bx, y - 130, fase(q, 0.02, 0.4), th.a);
};

/* ---------- Bate-toupeira ---------- */
JOGOS.toupeira = (g, t, th, a) => {
  const dt = 0.95, n = Math.floor(t / dt), v = t / dt - n, fila = (k) => (((k * 5 + Math.floor(k / 9) * 2) % 9) + 9) % 9, vis = {};
  for (const [k, q] of [[n, v], [n - 1, v + 1]]) { const sobe = mola(fase(q, 0.02, 0.28)), bat = q > 0.62; vis[fila(k)] = [bat ? 1 - fase(q, 0.95, 1.3) : sobe, bat, q]; } const boba = fila(n + 4); if (n % 2 && !vis[boba]) vis[boba] = [Math.sin(v * Math.PI) * 0.62, false, 0];
  a.q.forEach((p, i) => { const m = vis[i]; if (!m || m[0] <= 0) return; const [x, y, s] = ponto(a, ...p), ry = Math.abs(ponto(a, p[0], 0, p[2] + 0.88)[1] - y); com(g, () => { g.beginPath(); g.moveTo(x - s * 1.4, 0); g.lineTo(x + s * 1.4, 0); g.lineTo(x + s * 1.4, y); g.lineTo(x + s * 0.93, y); g.ellipse(x, y, s * 0.93, ry, 0, 0, Math.PI); g.lineTo(x - s * 1.4, y); g.clip(); const am = m[1] ? Math.sin(fase(m[2], 0.62, 0.8) * Math.PI) * 0.22 : 0; peca(g, a, m[1] ? "b" : "a", x, y + entre(1.75, -0.62, m[0]) * s + am * s, s * 0.98, 0, 1 + am, 1 - am); }); });
  const [x, y, s] = ponto(a, ...a.q[fila(n)]), [x0, y0] = ponto(a, ...a.q[fila(n - 1)]), vai = suave(fase(v, 0.05, 0.45)), bate = fase(v, 0.5, 0.62), sai = fase(v, 0.72, 1), mx = entre(x0, x, vai), my = entre(y0, y, vai), gi = entre(0.75, -0.55, bate) + sai * 1.3;
  com(g, () => { g.translate(mx + s * 1.5, my - s * 0.9 - (1 - bate + sai) * s * 0.5); g.rotate(-0.25 + gi * 0.75 - 0.5); peca(g, a, "mart", 0, -s * 1.35, s * 0.98); });
  if (bate >= 1 && v < 0.95) { const q = fase(v, 0.62, 0.95); for (let i = 0; i < 9; i++) { const r = (i * VOLTA) / 9 + 0.3, c = s * (0.6 + q * 1.1); com(g, () => { g.translate(x + Math.cos(r) * c, y - s * 1.5 + Math.sin(r) * c * 0.8); g.rotate(r + q * 3); g.fillStyle = i % 2 ? "#ffffff" : th.a; g.beginPath(); for (let j = 0; j < 10; j++) { const w = (j % 2 ? 13 : 30) * (1 - q * 0.7); g.lineTo(Math.cos((j * Math.PI) / 5) * w, Math.sin((j * Math.PI) / 5) * w); } g.fill(); }); } pontos2(g, "+50", x, y - s * 1.9, q * 0.9 + 0.05); }
  placar(g, 75, 60, 290, "Pontos", String((((n % 30) + 30) % 30) * 50), "#ffffff", "#111111"); placar(g, 395, 60, 290, "Tempo", tempo(t, 30), th.a, th.emA); placar(g, 715, 60, 290, "Combo", "×" + ((n % 6) + 1), "#ffffff", "#111111");
};

/* ---------- Boliche ---------- */
JOGOS.boliche = (g, t, th, a) => {
  const T = 6.6, n = Math.floor(t / T), u = t - n * T, rola = fase(u, 1.6, 2.9), bate = 2.86, curva = (z) => 0.18 + Math.sin(fase(z, 9.6, -2) * Math.PI) * (n % 2 ? 0.7 : -0.7), z = entre(9.6, -6.6, u < bate ? rola * 0.76 : 0.76 + fase(u, bate, 3.4) * 0.24), bx = curva(z), itens = [];
  a.q.forEach(([x, , pz], i) => { const hit = bate + (-2.4 - pz) * 0.1 + acaso(i + n * 10) * 0.09, q = Math.max(0, u - hit), lado = Math.sign(x - 0.18 + (acaso(i + n) - 0.5) * 0.8) || 1; let X = x, Y = 0, Z = pz, r = 0; if (q > 0) { const vy = 3.4 + acaso(i * 3 + n) * 3; X += lado * q * (1.3 + acaso(i + 2) * 2.2) * Math.exp(-q * 0.5); Y = vy * q - 6.2 * q * q; Z -= q * 1.8; r = lado * q * (3 + acaso(i * 5) * 5); if (Y < 0) { const c = vy / 6.2; r = lado * (Math.PI / 2 + 0.2 * acaso(i)); X = x + lado * c * (1.3 + acaso(i + 2) * 2.2) * Math.exp(-c * 0.5); Y = -0.78; Z = pz - c * 1.8; } } itens.push([Z, () => { const s = ponto(a, X, Math.max(0, Y) + 1.29, Z), so = ponto(a, X, 0, Z), al = 1 - fase(u, 4.4, 4.9); if (al <= 0) return; if (Y <= 0.01) { g.globalAlpha = 0.16 * al; if (!r) peca(g, a, "pino", so[0], so[1] + (so[1] - s[1]) * 0.98, s[2], 0, 1, -1); } mancha(g, so[0], so[1], so[2] * 0.55, so[2] * 0.17, 0.5 * al); g.globalAlpha = al; const yy = Y < 0 ? so[1] - so[2] * 0.4 : s[1]; peca(g, a, "pino", s[0], yy, s[2], r); g.globalAlpha = 1; }]); });
  if (u < 3.4) itens.push([z, () => { const [x, y, s] = ponto(a, bx, 0.8, z), [sx, sy, ss] = ponto(a, bx, 0, z); mancha(g, sx, sy + 4, ss * 0.85, ss * 0.24, 0.62); g.globalAlpha = 1 - fase(u, 3.1, 3.4); peca(g, a, "b" + (Math.floor(rola * 21) % 8), x, y, s * 0.8); g.globalAlpha = 1; }]);
  itens.sort((p, q) => p[0] - q[0]).forEach((i) => i[1]());
  if (u < 1.6) { g.lineWidth = 14; g.lineCap = "round"; g.setLineDash([4, 38]); g.lineDashOffset = -t * 80; g.strokeStyle = "rgba(255,255,255,.95)"; g.beginPath(); for (let i = 0; i <= 12; i++) { const zz = entre(7.6, -1.6, i / 12), p = ponto(a, curva(zz), 0.02, zz); g.lineTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); toque(g, ...ponto(a, bx, 0.8, 9.6).slice(0, 2), fase(u, 1, 1.7)); }
  if (u > 3.6) { confete(g, u - 3.6, th, 60); faixa(g, "STRIKE!", "10 pinos de uma vez", 1300, th, fase(u, 3.6, 4) * (1 - fase(u, 6.2, 6.5))); } else placar(g, 330, 1735, 420, "Rodada", ((n % 10) + 1) + " de 10", "#ffffff", "#111111");
};

/* ---------- Torre de caixas ---------- */
JOGOS.torre = (g, t, th, a) => {
  const dt = 1.75, N = 8, k = Math.floor(t / (dt * N + 2)), u = t - k * (dt * N + 2), H = 151, n = Math.min(N, Math.floor(u / dt)), v = u / dt - n, erro = (i) => (acaso(i * 3 + k * 7) - 0.5) * 64, solta = 0.62, rola = (i) => Math.max(0, i - 3) * H, S = n >= N ? rola(N) : entre(rola(n), rola(n + 1), suave(fase(v, 0.85, 1))), chao = 1640 + S, topo = (i) => chao - H * (i + 0.5);
  cena(g, a, "base", 0, chao - 922); const bal = Math.sin(t * 1.5) * 0.004 * n;
  for (let i = 0; i < n; i++) { const x = 540 + erro(i) + bal * i * i * 9, novo = i === n - 1 && v < 0.12 && n < N ? 1 - Math.sin((v / 0.12) * Math.PI) * 0.05 : 1; if (topo(i) < 2100) { mancha(g, 540 + erro(i), topo(i) + 78, 190, 20, 0.45); peca(g, a, "caixa", x, topo(i), 100, 0, 1, novo); } }
  if (n < N) { const x0 = 540 + erro(n), osc = Math.sin((v / solta) * Math.PI * 1.5) * -300, x = v < solta ? x0 + osc * (1 - fase(v, solta - 0.12, solta)) : x0, q = fase(v, solta, 0.9), y0 = Math.min(topo(n) - 420, 700), gx = v < solta ? x : x0 + fase(v, 0.7, 1) * 240, gy = y0 - 195 - fase(v, 0.7, 1) * 260; g.lineWidth = 9; g.strokeStyle = "#4b4f5c"; g.beginPath(); g.moveTo(540 + (gx - 540) * 0.6, -20); g.lineTo(gx, gy - 100); g.stroke(); peca(g, a, "gancho", gx, gy, 100, (540 - gx) * 0.0004); const y = entre(y0, topo(n), q * q); mancha(g, x0, topo(n) + 82, 210 * q + 30, 24, 0.35 * q); peca(g, a, "caixa", v < solta ? x : x0, y - 52 * (1 - q), 100, v < solta ? (540 - gx) * 0.0003 : 0); toque(g, 540, 1560, fase(v, solta - 0.08, solta + 0.2)); }
  marca(g, th, 540, 120, 620, 92, th.c, "#ffffff"); placar(g, 75, 215, 440, "Altura", n + (n === 1 ? " caixa" : " caixas"), "#ffffff", "#111111"); placar(g, 565, 215, 440, "Pontos", String(n * 120), th.c, th.em);
  if (n > 0 && n < N) { const p = Math.abs(erro(n - 1)) < 12 ? "Perfeito!" : "+120"; pontos2(g, p, 540, topo(n - 1) - 150, v / 0.5); } if (n >= N) { confete(g, u - N * dt, th); faixa(g, "Torre completa!", "8 caixas empilhadas", 640, th, fase(u, N * dt, N * dt + 0.4)); }
};

/* ---------- Combina 3 ---------- */
const PEDRAS = ["laranja", "limao", "morango", "uva", "mirtilo", "siciliano"], CC = 6, CL = 7;
const partida3 = (() => { // joga sozinho uma vez e guarda cada passo
  let sem = 7; const sorteia = () => Math.floor(acaso(sem++ * 1.37) * 6), m = Array.from({ length: CC }, () => Array(CL).fill(-1)), passos = [], copia = () => m.map((c) => [...c]);
  const linhas3 = () => { const s = new Set(); for (let c = 0; c < CC; c++) for (let l = 0; l < CL; l++) { const p = m[c][l]; if (p < 0) continue; if (c < CC - 2 && m[c + 1][l] === p && m[c + 2][l] === p) [0, 1, 2].forEach((i) => s.add((c + i) * 10 + l)); if (l < CL - 2 && m[c][l + 1] === p && m[c][l + 2] === p) [0, 1, 2].forEach((i) => s.add(c * 10 + l + i)); } return s; };
  for (let c = 0; c < CC; c++) for (let l = 0; l < CL; l++) do m[c][l] = sorteia(); while (linhas3().size);
  let fim = 0; const guarda = (tipo, dura, x) => { passos.push({ tipo, de: fim, ate: fim += dura, ...x }); };
  for (let r = 0; r < 9; r++) {
    let achou = null; const ini = Math.floor(acaso(r + 60) * 42); for (let i = 0; i < 42 && !achou; i++) { const k = (ini + i * 5) % 42, c = k % CC, l = Math.floor(k / CC); for (const [d, e] of [[1, 0], [0, 1]]) { const x = c + d, y = l + e; if (x >= CC || y >= CL) continue; [m[c][l], m[x][y]] = [m[x][y], m[c][l]]; const ok = linhas3().size; [m[c][l], m[x][y]] = [m[x][y], m[c][l]]; if (ok) { achou = [c, l, x, y]; break; } } }
    if (!achou) break; const [c, l, x, y] = achou; guarda("parado", 0.4, { m: copia() }); guarda("troca", 0.34, { m: copia(), par: achou }); [m[c][l], m[x][y]] = [m[x][y], m[c][l]];
    for (let s = linhas3(), z = 0; s.size && z < 6; s = linhas3(), z++) { guarda("some", 0.34, { m: copia(), s, z }); s.forEach((k) => { m[Math.floor(k / 10)][k % 10] = -1; }); const q = m.map((col) => { const f = [], novo = []; for (let i = CL - 1; i >= 0; i--) if (col[i] >= 0) { novo.unshift(col[i]); f.unshift(i); } const falta = CL - novo.length; for (let i = falta - 1; i >= 0; i--) { novo.unshift(sorteia()); f.unshift(i - falta); } novo.forEach((v, i) => { col[i] = v; }); return f; }); guarda("cai", 0.42, { m: copia(), q }); }
  }
  return { passos, fim };
})();
JOGOS.combina = (g, t, th, a) => {
  const { passos, fim } = partida3, u = t % (fim + 0.01), i = passos.findIndex((p) => u < p.ate), P = passos[i], v = (u - P.de) / (P.ate - P.de), X = (c) => 165 + c * 150, Y = (l) => 660 + l * 150, some = passos.slice(0, i).filter((p) => p.tipo === "some").reduce((s, p) => s + p.s.size * 10 * (p.z + 1), 0);
  com(g, () => { g.beginPath(); g.rect(60, 560, 960, 1110); g.clip(); P.m.forEach((col, c) => col.forEach((p, l) => { let x = X(c), y = Y(l), k = 1, r = 0; if (P.tipo === "troca") { const [a1, b1, a2, b2] = P.par, q = suave(v); if (c === a1 && l === b1) { x = entre(x, X(a2), q); y = entre(y, Y(b2), q); k = 1.12; } else if (c === a2 && l === b2) { x = entre(x, X(a1), q); y = entre(y, Y(b1), q); } } if (P.tipo === "some" && P.s.has(c * 10 + l)) { k = 1 + Math.sin(v * Math.PI) * 0.35 - v; r = v * 2; clarao(g, x, y, 120, "#fff6c2", 0.9 * (1 - v)); if (k <= 0) return; } if (P.tipo === "cai") y = entre(Y(P.q[c][l]), y, v < 0.75 ? (v / 0.75) ** 2 : 1) - (v > 0.75 && P.q[c][l] !== l ? Math.sin(((v - 0.75) / 0.25) * Math.PI) * 12 : 0); mancha(g, x + 4, y + 46, 58, 22, 0.55 * k); peca(g, a, PEDRAS[p], x, y, 62 * k, r); })); });
  if (P.tipo === "some") P.s.forEach((k) => { const x = X(Math.floor(k / 10)), y = Y(k % 10); for (let j = 0; j < 6; j++) { const r = j * 1.05 + k, d = 30 + v * 110; disco(g, x + Math.cos(r) * d, y + Math.sin(r) * d, 10 * (1 - v)); pinta(g, j % 2 ? "#ffffff" : th.a); } });
  const ps = passos.slice(0, i + 1).filter((p) => p.tipo === "some").pop(); if (ps && u - ps.de < 0.9) { const q = (u - ps.de) / 0.9, k = [...ps.s][1]; pontos2(g, ps.z ? "Combo ×" + (ps.z + 1) : "+" + ps.s.size * 10, limite(X(Math.floor(k / 10)), 260, 820), Y(k % 10), q); }
  if (P.tipo === "troca" || P.tipo === "parado") { const tr = P.tipo === "troca" ? P : passos[i + 1], q = P.tipo === "troca" ? suave(v) : 0; if (tr.par) toque(g, entre(X(tr.par[0]), X(tr.par[2]), q), entre(Y(tr.par[1]), Y(tr.par[3]), q), P.tipo === "troca" ? 0.3 + v * 0.7 : fase(v, 0.5, 1) * 0.3); }
  placar(g, 75, 330, 440, "Pontos", String(some * 5), "#ffffff", "#111111"); placar(g, 565, 330, 440, "Tempo", tempo(t, 45), th.a, th.emA); texto(g, "Junte 3 frutas iguais", 540, 1820, 62, th.em);
};

/* ---------- Labirinto ---------- */
JOGOS.labirinto = (g, t, th, a) => {
  const c = a.q.map(([x, y]) => [(x + 5.4) * 100, (9.6 - y) * 100]), n = c.length - 1, T = n * 0.24, u = t % (T + 3), p = suave(fase(u, 0.4, 0.4 + T) * 0.5 + 0.25), k = limite((p - suave(0.25)) / (suave(0.75) - suave(0.25))) * n, i = Math.min(n - 1, Math.floor(k)), v = k - i;
  const P = (j) => c[limite(j, 0, n)], m = (r, s, w) => [entre(r[0], s[0], w), entre(r[1], s[1], w)], onde = (kk) => { const j = Math.min(n - 1, Math.floor(kk)), w = kk - j; if (w < 0.5 && j > 0) { const A1 = m(P(j - 1), P(j), 0.5), B1 = m(P(j), P(j + 1), 0.5), z = w + 0.5; return m(m(A1, P(j), z), m(P(j), B1, z), z); } if (w >= 0.5 && j < n - 1) { const A1 = m(P(j), P(j + 1), 0.5), B1 = m(P(j + 1), P(j + 2), 0.5), z = w - 0.5; return m(m(A1, P(j + 1), z), m(P(j + 1), B1, z), z); } return m(P(j), P(j + 1), w); };
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 15; g.strokeStyle = alfa(th.a, 0.5); g.beginPath(); for (let q = 0; q <= k; q += 0.25) g.lineTo(...onde(q)); g.lineTo(...onde(k)); g.stroke();
  const [x, y] = onde(k), cai = fase(u, 0.4 + T, 0.7 + T), r = 40 * (1 - cai * 0.75); mancha(g, x + 13, y + 18, 58 * (1 - cai), 54 * (1 - cai), 0.7); if (cai < 1) { g.globalAlpha = 1 - cai * cai; peca(g, a, "bola", x, y, r); g.globalAlpha = 1; } if (v >= 0 && u > 0.4 && cai === 0) { g.lineWidth = 6; g.strokeStyle = "rgba(255,255,255,.8)"; disco(g, x, y, 58 + Math.sin(t * 8) * 4); g.stroke(); }
  placar(g, 640, 46, 175, "Tempo", tempo(u, 30), th.a, th.emA); placar(g, 835, 46, 185, "Fase", "1 de 3", "#ffffff", "#111111"); texto(g, "Leve a bola até a saída", 540, 262, 54, "#ffffff", { peso: 700 }); const f = fase(u, T + 0.8, T + 1.2); if (f > 0) { confete(g, u - T - 0.8, th); faixa(g, "Achou a saída!", "Próxima fase liberada", 1000, th, f); }
};

/* ---------- Jogo dos 7 erros ---------- */
JOGOS.erros = (g, t, th, a) => {
  const u = t % 14.5, dt = 1.6, ordem = [0, 4, 1, 6, 3, 2, 5], n = ordem.filter((_, i) => u > 1 + i * dt).length;
  placar(g, 700, 46, 320, "Encontrados", n + " de 7", th.a, th.emA); texto(g, "Encontre as 7 diferenças", 540, 283, 64, "#ffffff");
  ordem.forEach((k, i) => { const s = 1 + i * dt, q = fase(u, s, s + 0.4); if (!q) return; const [x, y] = a.q[k], r = [92, 58, 92, 62, 48, 66, 74][k]; [365, 1135].forEach((oy) => { const X = 60 + x, Y = oy + y; if (q < 1) clarao(g, X, Y, 190, "#ffffff", 0.8 * (1 - q)); g.lineCap = "round"; [[16, "rgba(0,20,40,.35)"], [10, "#ffe14d"]].forEach(([w, c]) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(X, Y, r * (1.25 - 0.25 * mola(q)), -1.4, -1.4 + VOLTA * suave(q)); g.stroke(); }); }); });
  ordem.forEach((k, i) => toque(g, 60 + a.q[k][0], 1135 + a.q[k][1], fase(u, 0.75 + i * dt, 1.35 + i * dt))); const f = fase(u, 12.2, 12.6); if (f > 0) { confete(g, u - 12.2, th); faixa(g, "Olho de águia!", "7 de 7 em 12 segundos", 1095, th, f); }
};

/* ---------- Hóquei de mesa ---------- */
JOGOS.hoquei = (g, t, th, a) => {
  const { W, H, y: alt } = a.q, dt = 0.72, N = 6, T = N * dt + 1.6, n = Math.floor(t / T), u = t - n * T, lx = W - 0.5, hx = (i) => (i < 0 ? 0 : (acaso(n * 11 + i * 3) - 0.5) * 4.2), hz = (i) => (i % 2 ? -1 : 1) * (H - 1.6), gol = N - 1; // o último toque, de quem joga, entra
  const reflete = (x) => { let v = x; for (let i = 0; i < 3; i++) { if (v > lx) v = 2 * lx - v; else if (v < -lx) v = -2 * lx - v; } return v; }, disc = (tt) => { const k = Math.floor(tt / dt), q = tt / dt - k; if (k < 0) return [hx(0), hz(0)]; if (k >= N) return [0, -H - 0.4]; const par = k * 2 % 2, x0 = hx(k), z0 = hz(k), ult = k === N - 2 + (N % 2), x1 = ult ? 0 : acaso(k + n * 5) > 0.5 && !par ? (x0 > 0 ? 2 * lx : -2 * lx) - hx(k + 1) : hx(k + 1), z1 = ult ? -H - 0.4 : hz(k + 1); return [reflete(entre(x0, x1, q)), entre(z0, z1, q), ult && q >= 1]; };
  const fim = (N - 1) * dt, tt = u - 0.5, [x, z] = tt < fim ? disc(tt) : [0, -H - 0.4], entrou = tt >= fim - 0.02;
  const mao = (lado) => { let i = Math.max(0, Math.floor(tt / dt)); if ((i % 2 ? -1 : 1) !== lado) i++; const q = tt / dt - i, perto = Math.exp(-q * q * 18), erra = lado < 0 && i >= N - 1; return [entre(x * 0.45, erra ? hx(i) * 0.5 + 1.2 : hx(i), limite(perto + 0.25)), lado * (H - 0.85 - perto * 0.75 + (lado < 0 ? 0.1 : 0))]; };
  if (tt < fim) for (let i = 7; i > 0; i--) { const [rx, rz] = disc(tt - i * 0.02), p = ponto(a, rx, alt, rz); g.globalAlpha = 0.13; disco(g, p[0], p[1], p[2] * 0.42 * (1 - i * 0.07)); pinta(g, "#ff7a3c"); g.globalAlpha = 1; }
  const bat = (nome, [mx, mz]) => { const p = ponto(a, mx, alt, mz), s = p[2]; mancha(g, p[0] + s * 0.12, p[1] + s * 0.12, s * 0.98, s * 0.8, 0.55); peca(g, a, nome, p[0], p[1], s); }; bat("m1", mao(-1));
  if (!entrou) { const p = ponto(a, x, alt, z); mancha(g, p[0] + 6, p[1] + 10, p[2] * 0.6, p[2] * 0.5, 0.5); peca(g, a, "disco", p[0], p[1], p[2]); } bat("m2", mao(1));
  const eu = (n % 5) + (entrou ? 1 : 0); marca(g, th, 540, 105, 480, 80, "#ffffff", th.c); placar(g, 75, 200, 440, "Você", String(eu), th.a, th.emA); placar(g, 565, 200, 440, "Rival", String(Math.floor((n % 5) / 2)), "#ff3d7f", "#ffffff"); if (entrou) { const q = tt - fim, p = ponto(a, 0, alt, -H); clarao(g, p[0], p[1], 420, th.a, 0.9 * (1 - fase(q, 0, 1.1))); confete(g, q, th, 46); faixa(g, "GOL!", "", 960, th, fase(q, 0.05, 0.4)); } else texto(g, "Dois jogadores, um de cada lado", 540, 1842, 50, "#ffffff", { peso: 700 });
};

/* ---------- Corta-frutas ---------- */
JOGOS.frutas = (g, t, th, a) => {
  const ks = ["melancia", "laranja", "kiwi", "maca", "limao"], suco = { melancia: "#ff3040", laranja: "#ff9a1c", kiwi: "#9fd23a", maca: "#fff0bf", limao: "#b9e04a" }, dt = 0.6, j0 = Math.floor(t / dt), corte = 0.95, trilhas = [];
  for (let j = j0 - 6; j <= j0; j++) {
    const u = t - j * dt, k = ks[((j * 2) % 5 + 5) % 5], x0 = 540 + (acaso(j + 2) - 0.5) * 620, vx = (540 - x0) * 0.42 + (acaso(j + 8) - 0.5) * 160, pos = (q) => [x0 + vx * q, 2060 - 2380 * q + 1215 * q * q * (0.92 + acaso(j) * 0.16)], [cx, cy] = pos(corte), an = (acaso(j * 5) - 0.5) * 1.4, r = k === "melancia" ? 180 : 138, n = ((j % 5) + 5) % 5;
    if (u > corte) { const q = u - corte, m = fase(q, 0.5, 3.4); if (m < 1) { g.globalAlpha = 0.5 * (1 - m); for (let i = 0; i < 9; i++) { const w = acaso(i + j * 3) * VOLTA, d = r * (0.3 + acaso(i * 2 + j) * 1.15); disco(g, cx + Math.cos(w) * d, cy + Math.sin(w) * d + q * 12, (12 + acaso(i + j) * 40) * (1 - i * 0.05)); pinta(g, suco[k]); } g.globalAlpha = 1; } }
    trilhas.push(() => { if (u < corte) { const [x, y] = pos(u); mancha(g, x + 34, y + 60, r * 1.1, r * 1.1, 0.35); peca(g, a, k, x, y, r, u * 2.2 * (j % 2 ? 1 : -1)); } else { const q = u - corte, y = cy + 620 * q * q - 160 * q; if (y > 2150) return; [-1, 1].forEach((s) => { const x = cx + s * (30 + q * 210) * Math.cos(an) + vx * q * 0.5; mancha(g, x + 24, y + 44, r, r, 0.3); peca(g, a, k + (s < 0 ? 1 : 2), x, y + s * Math.sin(an) * 60, r, an + s * q * 1.7); });
      if (q < 0.5) for (let i = 0; i < 12; i++) { const w = acaso(i * 3 + j) * VOLTA, d = 60 + q * 900 * (0.4 + acaso(i + j)); disco(g, cx + Math.cos(w) * d, cy + Math.sin(w) * d + q * q * 700, 15 * (1 - q * 2) * (0.5 + acaso(i))); pinta(g, suco[k]); } if (q < 0.85) pontos2(g, n === 4 ? "Combo!" : "+10", limite(cx, 200, 880), cy - 150, q / 0.85, n === 4 ? th.a : "#ffffff"); } });
    const f = fase(u, corte - 0.12, corte + 0.2); if (f > 0 && f < 1) trilhas.push(() => { const c = Math.cos(an + 1.5708), s = Math.sin(an + 1.5708), q = suave(limite(f * 1.6)), z = suave(limite(f * 1.6 - 0.6)), p = (v) => [cx + c * (v - 0.5) * 760, cy + s * (v - 0.5) * 760], [x1, y1] = p(z), [x2, y2] = p(q); [[34, "rgba(255,255,255,.35)"], [14, "#ffffff"]].forEach(([w, cor]) => { const lx = -s * w, ly = c * w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + lx, (y1 + y2) / 2 + ly, x2, y2); g.quadraticCurveTo((x1 + x2) / 2 - lx, (y1 + y2) / 2 - ly, x1, y1); pinta(g, cor); }); clarao(g, x2, y2, 80, "#ffffff", 0.9); });
  }
  trilhas.forEach((f) => f()); const c = Math.floor((t - corte) / dt); placar(g, 75, 300, 440, "Pontos", String((((c % 60) + 60) % 60) * 10), "#ffffff", "#111111"); placar(g, 565, 300, 440, "Tempo", tempo(t, 45), th.a, th.emA);
};

/* ---------- Estoura balões ---------- */
JOGOS.baloes = (g, t, th, a) => {
  const cores = [th.a, "#ffd21f", "#ffffff", "#7a3ff0"], dt = 1.05, N = 10, T = N * dt + 1.8, u = t % T, ordem = [5, 14, 2, 11, 16, 7, 1, 18, 8, 13], pos = a.q.map(([x, y]) => [(x + 5.4) * 100, (9.6 - y) * 100]), hit = (i) => 0.85 + i * dt, feitos = ordem.filter((_, i) => u > hit(i)).length;
  pos.forEach(([x, y], i) => { const o = ordem.indexOf(i), q = o < 0 ? -1 : u - hit(o), c = (i * 3 + Math.floor(i / 4)) % 4; if (q > 0) { if (q < 0.45) { const v = q / 0.45; clarao(g, x, y, 190 * (0.5 + v), "#ffffff", 0.85 * (1 - v)); for (let k = 0; k < 13; k++) { const w = (k * VOLTA) / 13 + i, d = 40 + v * 210 * (0.5 + acaso(k + i)); com(g, () => { g.translate(x + Math.cos(w) * d, y + Math.sin(w) * d + v * v * 130); g.rotate(w * 3 + v * 7); g.globalAlpha = 1 - v; g.fillStyle = cores[c]; g.beginPath(); g.moveTo(-22, -8); g.quadraticCurveTo(0, -24, 24, -4); g.quadraticCurveTo(4, 4, -22, -8); g.fill(); }); } } pontos2(g, "+" + (c + 1) * 10, x, y, q / 0.8); return; } const b = Math.sin(t * 1.6 + i * 1.3); mancha(g, x + 24, y + 34, 112, 126, 0.5); peca(g, a, "b" + c, x + b * 4, y, 101, b * 0.035); });
  const i = Math.min(N - 1, Math.max(0, Math.ceil((u - 0.85) / dt))), q = fase(u, hit(i) - 0.36, hit(i)), [x, y] = pos[ordem[i]]; if (u < hit(N - 1)) { const e = freia(q), x0 = 540 + Math.sin(u * 2.4) * 150, X = entre(x0, x, e), Y = entre(1690, y + 70, e) - Math.sin(q * Math.PI) * 120; if (q === 0) { g.setLineDash([18, 20]); g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.moveTo(x0, 1500); g.quadraticCurveTo(entre(x0, x, 0.4), entre(1500, y, 0.7), x, y + 120); g.stroke(); g.setLineDash([]); } mancha(g, X + 30, Y + 60, 60, 130, 0.4); peca(g, a, "dardo", X, Y, entre(150, 62, e), (x - x0) * 0.0006 * (1 - q)); toque(g, x0, 1700, fase(u, hit(i) - 0.5, hit(i) - 0.1)); }
  placar(g, 75, 1772, 440, "Pontos", String(feitos * 25), "#ffffff", "#111111"); placar(g, 565, 1772, 440, "Balões", feitos + " de 10", th.c, th.em); const f = fase(u, N * dt + 0.1, N * dt + 0.5); if (f > 0) { confete(g, u - N * dt, th); faixa(g, "Mira certeira!", "10 balões estourados", 1000, th, f); }
};

Object.assign(CARTAZ, { roleta: 0.2, caixas: 2.95, basquete: 1.02, penalti: 2.62, memoria: 7.6, corrida: 5.2, chuva: 6.2, quiz: 3.75, quebra: 7.4, reflexo: 4.6, palavras: 7.6, raspadinha: 3.6, trinca: 4.95, plinko: 2.2, garra: 5.2, flappy: 5.1, toupeira: 4.2, boliche: 3.1, torre: 10.1, combina: 1, labirinto: 5.6, erros: 6.9, hoquei: 2.1, frutas: 6.6, baloes: 6.2 });
