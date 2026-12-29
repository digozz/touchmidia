"use strict";
// Roda só na geração: escreve no HTML os jogos, as marcas, o mapa e os links, para a página já chegar pronta.
const PORTFOLIO = [
  ["roleta", "solara", "Roleta de brindes", "O visitante toca, a roda gira e o brinde sai na hora. Partida curta, boa para estande com fila.", "Brindes, fatias, cores, textos e chance de cada item."],
  ["penalti", "arena", "Pênalti", "Escolha o canto, chute e tente vencer o goleiro.", "Uniforme, placas do estádio, bola e número de cobranças."],
  ["garra", "nuvie", "Pega urso", "A garra desce, agarra a pelúcia e leva até a saída.", "Pelúcias ou produtos dentro da máquina, cabine e número de tentativas."],
  ["memoria", "grao", "Jogo da memória", "Seus produtos viram as cartas, e o visitante olha para cada um deles até achar o par.", "Fotos das cartas, verso, quantidade de pares e tempo."],
  ["toupeira", "verdejo", "Bate-toupeira", "Ela aparece, você acerta. Rápido, engraçado e bom para plateia.", "Personagem, capacete, martelo, cenário e velocidade."],
  ["plinko", "kombo", "Plinko", "A bola desce batendo nos pinos e termina em um dos brindes.", "Brindes de cada casa, painel, bola e chance de cada item."],
  ["corrida", "ligeiro", "Corrida", "Desvie, colete brindes e passe pelos portais da marca.", "Veículo, cenário, itens coletados e portais."],
  ["frutas", "popfruta", "Corta-frutas", "Deslize o dedo e corte tudo o que voar na tela.", "Itens cortados, fundo, efeitos e tempo de partida."],
  ["quebra", "mare", "Quebra-cabeça", "Peça por peça, a imagem da campanha aparece na tela.", "Imagem, número de peças e tempo."],
  ["quiz", "nuvie", "Quiz", "Perguntas curtas, com tempo e pontos. Bom para apresentar um produto ou reforçar o conteúdo de um congresso.", "Perguntas, respostas, imagens, tempo e resultado final."],
  ["basquete", "solara", "Cesta de basquete", "Mire, arremesse e emende uma cesta na outra.", "Tabela, bola, quadra, tempo e pontuação."],
  ["trinca", "arena", "Trinca de brindes", "Puxe a alavanca, os três rolos giram e três brindes iguais valem o prêmio.", "Brindes dos rolos, máquina, letreiro e chance de cada item."],
  ["flappy", "verdejo", "Voo com obstáculos", "Cada toque faz o mascote subir. Passe pelos obstáculos e bata o recorde.", "Mascote, obstáculos, cenário e dificuldade."],
  ["raspadinha", "nuvie", "Raspadinha", "Raspe a tela com o dedo e descubra se saíram três iguais.", "Cartela, brindes, textura de raspar e chance de cada item."],
  ["hoquei", "kombo", "Hóquei de mesa", "Dois visitantes, um de cada lado da tela, disputando o mesmo disco.", "Mesa, disco, rebatedores e placar para vencer."],
  ["boliche", "arena", "Boliche", "Deslize para lançar a bola e derrube os dez pinos.", "Pista, pinos, bola, letreiro e número de rodadas."],
  ["chuva", "popfruta", "Chuva de brindes", "Pegue o que cai do céu antes que o tempo acabe.", "Produtos que caem, sacola, cenário e pontuação."],
  ["erros", "mare", "Jogo dos 7 erros", "Duas imagens quase iguais e sete diferenças para encontrar.", "Imagem da campanha, diferenças e tempo."],
  ["caixas", "solara", "Caixa surpresa", "Várias caixas, um brinde em cada uma. O visitante escolhe e abre.", "Quantidade de caixas, brindes, embalagem e cenário."],
  ["labirinto", "ligeiro", "Labirinto", "Leve a bola até a saída sem se perder no caminho.", "Desenho do labirinto, bola, fases e tempo."],
  ["combina", "popfruta", "Combina 3", "Troque as peças de lugar e junte três iguais para fazer combos.", "Peças com os seus produtos, tabuleiro, tempo e pontos."],
  ["reflexo", "kombo", "Toque rápido", "Acerte a luz antes que ela apague. Partidas curtas, ótimas para ranking.", "Ícones, velocidade, duração e ranking."],
  ["baloes", "mare", "Estoura balões", "Mire o dardo e estoure o maior número de balões.", "Cores, barraca, pontos por balão e número de dardos."],
  ["torre", "grao", "Torre de caixas", "Solte cada caixa no momento certo e veja até onde a pilha aguenta.", "Caixas com a sua embalagem, cenário e altura para ganhar."],
  ["palavras", "verdejo", "Caça-palavras", "As palavras escondidas são as da sua campanha.", "Palavras, tamanho da grade e tempo."],
];
// Só combinações que já existem no portfólio: cada marca reaproveita a arte dos próprios jogos.
const VITRINE = [["solara", "roleta", "caixas", "basquete"], ["popfruta", "frutas", "chuva", "combina"], ["nuvie", "garra", "quiz", "raspadinha"], ["verdejo", "toupeira", "flappy", "palavras"]];
const UF = { RR: [2, 1, "Roraima"], AP: [4, 1, "Amapá"], AM: [2, 2, "Amazonas"], PA: [3, 2, "Pará"], MA: [4, 2, "Maranhão"], CE: [5, 2, "Ceará"], RN: [6, 2, "Rio Grande do Norte"], AC: [1, 3, "Acre"], RO: [2, 3, "Rondônia"], TO: [3, 3, "Tocantins"], PI: [4, 3, "Piauí"], PE: [5, 3, "Pernambuco"], PB: [6, 3, "Paraíba"], MT: [2, 4, "Mato Grosso"], GO: [3, 4, "Goiás"], BA: [4, 4, "Bahia"], SE: [5, 4, "Sergipe"], AL: [6, 4, "Alagoas"], MS: [2, 5, "Mato Grosso do Sul"], DF: [3, 5, "Distrito Federal"], MG: [4, 5, "Minas Gerais"], ES: [5, 5, "Espírito Santo"], SP: [3, 6, "São Paulo"], RJ: [4, 6, "Rio de Janeiro"], PR: [3, 7, "Paraná"], SC: [3, 8, "Santa Catarina"], RS: [3, 9, "Rio Grande do Sul"] };
const nomeJogo = Object.fromEntries(PORTFOLIO.map((p) => [p[0], p[2]]));
const cartazes = new Map(); // nome do arquivo -> o que desenhar

function totem(jogo, marca, espelhado, sizes, extra) {
  const nome = `${jogo}-${marca}${espelhado ? "-e" : ""}`; cartazes.set(nome, { jogo, marca, espelhado });
  return `<div class="totem" data-jogo="${jogo}" data-marca="${marca}"${espelhado ? " data-espelhado" : ""}><img src="%${nome}-648%" srcset="%${nome}-320% 320w, %${nome}-480% 480w, %${nome}-648% 648w" sizes="${sizes}" width="648" height="1152" alt="Totem touch de 43 polegadas com ${nomeJogo[jogo].toLowerCase()} personalizado com a marca de exemplo ${MARCAS[marca].nome}" decoding="async" ${extra}></div>`;
}
const q = (s) => document.querySelector(s);
const cores = (th) => ({ c: th.c, em: th.em, a: th.a, emA: th.emA, s: mistura(th.c, "#000000", 0.16) });

// Abertura
const [m0, ...j0] = VITRINE[0];
q("#h0").outerHTML = totem(j0[0], m0, false, "(max-width: 860px) min(60vw, 336px), 450px", 'fetchpriority="high"');
q("#h1").outerHTML = totem(j0[1], m0, true, "(max-width: 860px) min(42vw, 235px), 300px", "");
q("#h2").outerHTML = totem(j0[2], m0, false, "(max-width: 860px) min(42vw, 235px), 300px", "");
Object.entries(cores(MARCAS[m0])).forEach(([k, v]) => q("#hero").style.setProperty("--" + k, v));
q("#marcas").insertAdjacentHTML("beforeend", VITRINE.map(([m, ...js], i) => `<button type="button" aria-pressed="${!i}" data-marca="${m}" data-jogos="${js}" data-cores='${JSON.stringify(cores(MARCAS[m]))}'>${MARCAS[m].nome}</button>`).join("") + '<button type="button" id="pausa">Pausar</button>');

// Portfólio
q("#lista").innerHTML = PORTFOLIO.map(([id, m, nome, frase, muda], i) => {
  const th = MARCAS[m];
  return `<article class="jogo" style="--c:${th.c};--em:${th.em};--s:${mistura(th.c, th.em === "#ffffff" ? "#000000" : "#ffffff", 0.14)}"><div class="vitrine">${totem(id, m, i % 2 === 1, "(max-width: 680px) 344px, 400px", 'loading="lazy"')}</div><div class="conta"><h3>${nome}</h3><p>${frase}</p><dl><dt>O que muda com a sua marca</dt><dd>${muda}</dd></dl><a data-zap="${nome}" href="#" aria-label="Quero este jogo: ${nome}">Quero este jogo</a></div></article>`;
}).join("\n") + `<div class="mais"><h3>Tem outra ideia?</h3><p>Conte como o jogo deve funcionar e criamos a partir dela. Também fazemos:</p><ul><li>Verdadeiro ou falso</li><li>Ligue os pontos</li><li>Jogo da forca</li><li>Arraste e solte</li><li>Jogo criado do zero</li></ul><a class="btn" data-zap="ideia nova" href="#">Contar minha ideia</a></div>`;
q("#nomes").innerHTML = [...PORTFOLIO.map((j) => j[2]), "Outra ideia"].map((n, i) => `<button type="button"${i ? "" : ' class="ativo"'}>${n}</button>`).join("");
q("#jogo-antes").disabled = q("#foto-antes").disabled = q("#menos").disabled = true;

// Mapa
q("#mapa").innerHTML = Object.entries(UF).map(([s, [c, l, nome]]) => `<button type="button" aria-pressed="false" aria-label="${s}, ${nome}" data-uf="${nome}"${s === "CE" ? ' class="casa"' : ""} style="grid-area:${l}/${c}">${s}</button>`).join("");

// Links do WhatsApp já prontos, mesmo sem JavaScript
document.querySelectorAll("[data-zap]").forEach((a) => { a.href = "https://wa.me/5585989761076?text=" + encodeURIComponent(["Olá! Quero um jogo personalizado para o meu evento.", a.dataset.zap && `Jogo: ${a.dataset.zap}.`].filter(Boolean).join(" ")); a.target = "_blank"; a.rel = "noopener"; });
q("#pedido").textContent = "Conte qual jogo você quer, a cidade e quantos dias dura o evento.";

// Dados estruturados
const URL_PG = "https://touchmidia.com/jogos-para-eventos";
const dados = { "@context": "https://schema.org", "@graph": [
  { "@type": "WebPage", "@id": URL_PG + "#pagina", url: URL_PG, name: document.title, description: q('meta[name="description"]').content, inLanguage: "pt-BR", primaryImageOfPage: "%OG%", breadcrumb: { "@id": URL_PG + "#trilha" }, mainEntity: { "@id": URL_PG + "#servico" } },
  { "@type": "BreadcrumbList", "@id": URL_PG + "#trilha", itemListElement: [{ "@type": "ListItem", position: 1, name: "TOUCH MÍDIA", item: "https://touchmidia.com/" }, { "@type": "ListItem", position: 2, name: "Jogos para eventos", item: URL_PG }] },
  { "@type": "Service", "@id": URL_PG + "#servico", name: "Jogos personalizados para eventos", serviceType: "Criação de jogos personalizados para totens touch em eventos", url: URL_PG, image: "%OG%", description: q('meta[name="description"]').content, areaServed: { "@type": "Country", name: "Brasil" },
    provider: { "@type": "LocalBusiness", "@id": "https://touchmidia.com/#organization", name: "TOUCH MIDIA", url: "https://touchmidia.com", telephone: "+5585989761076", image: "https://touchmidia.com/home/totem.webp", address: { "@type": "PostalAddress", addressLocality: "Fortaleza", addressRegion: "CE", addressCountry: "BR" } },
    offers: { "@type": "Offer", url: URL_PG, priceCurrency: "BRL", price: "1290.00", description: "Jogo personalizado com o primeiro dia de evento. Cada dia adicional custa R$ 390." },
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Jogos para eventos", itemListElement: PORTFOLIO.map(([, , nome, frase]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: nome, description: frase } })) } },
  { "@type": "FAQPage", "@id": URL_PG + "#perguntas", mainEntity: [...document.querySelectorAll(".duvidas details")].map((d) => ({ "@type": "Question", name: d.querySelector("summary").textContent, acceptedAnswer: { "@type": "Answer", text: d.querySelector("p").textContent } })) },
] };
