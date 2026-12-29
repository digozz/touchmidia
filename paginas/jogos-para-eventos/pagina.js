/* ---------- comportamento da página (o conteúdo já vem no HTML) ---------- */
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const reais = (n) => "R$ " + n.toLocaleString("pt-BR");
const pedido = { jogo: "", uf: "", dias: 1 };

function atualiza() {
  const total = 1290 + (pedido.dias - 1) * 390, dias = pedido.dias + (pedido.dias > 1 ? " dias" : " dia");
  $$("[data-zap]").forEach((a) => {
    const jogo = a.dataset.zap || pedido.jogo, partes = ["Olá! Quero um jogo personalizado para o meu evento."];
    if (jogo) partes.push(`Jogo: ${jogo}.`);
    if (pedido.uf) partes.push(`Estado: ${pedido.uf}.`);
    partes.push(`Duração: ${dias} (${reais(total)}).`);
    a.href = "https://wa.me/5585989761076?text=" + encodeURIComponent(partes.join(" "));
  });
  $("#dias").textContent = dias; $("#menos").disabled = pedido.dias === 1; $("#soma").disabled = pedido.dias === 15;
  $("#rot-extra").textContent = pedido.dias > 1 ? `${pedido.dias - 1} × R$ 390` : "Dias adicionais";
  $("#val-extra").textContent = reais((pedido.dias - 1) * 390); $("#total").textContent = reais(total);
  const b = document.createElement("b"); b.textContent = [pedido.jogo || "jogo a escolher", pedido.uf, dias, reais(total)].filter(Boolean).join(", ") + ".";
  $("#pedido").replaceChildren("Seu pedido até aqui: ", b);
}
$("#menos").onclick = () => { pedido.dias--; atualiza(); };
$("#soma").onclick = () => { pedido.dias++; atualiza(); };
$("#mapa").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  pedido.uf = b.dataset.uf; $$("#mapa button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  $("#resposta").textContent = `Evento em ${pedido.uf}? Atendemos.`; atualiza();
};
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-zap]"); if (!a) return;
  if (a.dataset.zap) { pedido.jogo = a.dataset.zap; atualiza(); }
  gtag("event", "clique_whatsapp", { jogo: pedido.jogo || "sem jogo" });
});

/* ---------- abertura: marcas que se revezam ---------- */
const marcas = $$("#marcas [data-marca]"), frente = $$(".palco .totem"), ordem = [2, 0, 1].map((i) => frente[i]); // meio, esquerda, direita
let marcaAtual = 0, relogioMarca;
function mostraMarca(i) {
  marcaAtual = i; const { marca: m, jogos, cores } = marcas[i].dataset, js = jogos.split(",");
  for (const [k, v] of Object.entries(JSON.parse(cores))) $("#hero").style.setProperty("--" + k, v);
  ordem.forEach((el, k) => Totem.de.get(el).muda(js[k], MARCAS[m]));
  marcas.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
}
function roda() { clearInterval(relogioMarca); if (!pausado && !parado.matches) relogioMarca = setInterval(() => { if (!document.hidden && Totem.de.get(ordem[0]).visivel) mostraMarca((marcaAtual + 1) % marcas.length); }, 8000); }
marcas.forEach((b, i) => { b.onclick = () => { liga(); mostraMarca(i); roda(); }; });
$("#pausa").hidden = parado.matches;
$("#pausa").onclick = (e) => { liga(); pausado = !pausado; e.target.textContent = pausado ? "Continuar" : "Pausar"; roda(); };

function carrossel(trilho, antes, depois, aoMudar) {
  let destino = null, volta = 0;
  const passo = () => trilho.children[1].offsetLeft - trilho.children[0].offsetLeft;
  const paradas = () => Math.round((trilho.scrollWidth - trilho.clientWidth) / passo()) + 1;
  const posicao = () => destino ?? Math.round(trilho.scrollLeft / passo());
  const pinta = () => { const total = paradas(), atual = posicao(); antes.disabled = atual <= 0; depois.disabled = atual >= total - 1; aoMudar(atual, total); };
  const solta = () => { if (destino === null) return; cancelAnimationFrame(volta); destino = null; trilho.style.scrollSnapType = ""; pinta(); };
  // Animação própria: a do navegador se perde quando o encaixe dos cartões age no meio do caminho.
  const vai = (i) => {
    cancelAnimationFrame(volta); destino = Math.max(0, Math.min(paradas() - 1, i)); trilho.style.scrollSnapType = "none"; pinta();
    const de = trilho.scrollLeft, inicio = performance.now(), dura = parado.matches ? 1 : 480;
    const anda = (agora) => {
      const k = Math.min(1, Math.max(0, (agora - inicio) / dura)), fim = Math.min(destino * passo(), trilho.scrollWidth - trilho.clientWidth);
      trilho.scrollLeft = de + (fim - de) * (1 - (1 - k) ** 3);
      if (k < 1) volta = requestAnimationFrame(anda); else solta();
    };
    volta = requestAnimationFrame(anda);
  };
  antes.onclick = () => vai(posicao() - 1); depois.onclick = () => vai(posicao() + 1);
  trilho.addEventListener("scroll", pinta, { passive: true });
  // Arrastar com o dedo ou rolar para o lado assume o controle no meio da animação.
  trilho.addEventListener("pointerdown", solta); trilho.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) solta(); }, { passive: true });
  new ResizeObserver(pinta).observe(trilho); // também faz a primeira pintura, sem forçar o cálculo do layout
  return vai;
}

// Jogos: os nomes mostram o portfólio inteiro e levam direto a cada um; ficam marcados os que estão à vista.
const nomes = $("#nomes"); let nomeAtual = 0;
const vaiJogo = carrossel($("#lista"), $("#jogo-antes"), $("#jogo-depois"), (atual, total) => {
  const aVista = nomes.children.length - total;
  [...nomes.children].forEach((b, i) => b.classList.toggle("ativo", i >= atual && i <= atual + aVista));
  if (atual !== nomeAtual) { nomeAtual = atual; const b = nomes.children[atual]; nomes.scrollTo({ left: b.offsetLeft - (nomes.clientWidth - b.offsetWidth) / 2, behavior: parado.matches ? "auto" : "smooth" }); }
});
[...nomes.children].forEach((b, i) => { b.onclick = () => vaiJogo(i); });
carrossel($("#fotos"), $("#foto-antes"), $("#foto-depois"), (atual, total) => {
  const pontos = $("#pontos");
  while (pontos.children.length < total) pontos.append(document.createElement("span"));
  while (pontos.children.length > total) pontos.lastChild.remove();
  [...pontos.children].forEach((s, i) => s.classList.toggle("ativo", i === atual));
});

/* ---------- partida: as imagens prontas aparecem na hora; jogos e medição entram depois ---------- */
let ligado = false;
function liga() {
  if (ligado) return; ligado = true;
  $$(".totem").forEach((el) => new Totem(el));
  if (!parado.matches) { requestAnimationFrame(quadro); roda(); }
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=AW-11102767093"; document.head.append(s);
}
const depois = () => setTimeout(() => (document.fonts?.load("900 40px Inter") || Promise.resolve()).then(liga, liga), 1800);
if (document.readyState === "complete") depois(); else addEventListener("load", depois);
["pointerdown", "keydown", "scroll"].forEach((e) => addEventListener(e, liga, { once: true, passive: true }));
