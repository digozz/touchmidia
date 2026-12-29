// Gera public/jogos-para-eventos.html e os arquivos de public/jogos-lp/ (imagens dos totens, imagem de compartilhamento e script).
// Os cenários e objetos 3D já estão em arte/; para refazê-los: npm run gerar:arte
// Uso: npm run gerar:jogos   (precisa do Google Chrome instalado; rode sempre que mudar algo nesta pasta)
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import swc from "next/dist/build/swc/index.js";

const aqui = path.dirname(fileURLToPath(import.meta.url)), publico = path.join(aqui, "../../public"), saida = path.join(publico, "jogos-lp");
const le = (f) => fs.readFileSync(path.join(aqui, f), "utf8"), espera = (z) => new Promise((r) => setTimeout(r, z));
const chrome = process.env.CHROME || ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };

const arquivos = new Map(); // caminho servido -> conteúdo
const guarda = (nome, ext, dados) => { const p = `/jogos-lp/${nome}.${createHash("sha256").update(dados).digest("hex").slice(0, 8)}.${ext}`; arquivos.set(p, dados); return p; };

// Arte dos jogos: endereço das imagens e recortes de cada uma.
const arteLocal = {}, artePublica = {};
for (const f of fs.readdirSync(path.join(aqui, "arte")).filter((f) => f.endsWith(".json"))) {
  const nome = f.slice(0, -5), meta = JSON.parse(le("arte/" + f)); arteLocal[nome] = { ...meta }; artePublica[nome] = { ...meta };
  for (const k of ["fundo", "pecas"]) { const w = `${nome}.${k}.webp`, p = path.join(aqui, "arte", w); if (fs.existsSync(p)) { arteLocal[nome][k] = "/arte/" + w; artePublica[nome][k] = guarda(`${nome}-${k}`, "webp", fs.readFileSync(p)); } }
}

const servidor = http.createServer((q, r) => {
  const url = q.url.split("?")[0];
  try { const d = url === "/" ? le("modelo.html") : ["/jogos.js", "/partidas.js", "/monta.js"].includes(url) ? le(url.slice(1)) : url.startsWith("/arte/") ? fs.readFileSync(path.join(aqui, path.normalize(url))) : fs.readFileSync(path.join(publico, path.normalize(url))); r.writeHead(200, { "content-type": tipos[url === "/" ? ".html" : path.extname(url)] || "application/octet-stream" }); r.end(d); } catch { r.writeHead(404); r.end(); }
});
await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "gera-jogos-"));
const ch = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore" });
try {
  const arqPorta = path.join(perfil, "DevToolsActivePort"); for (let i = 0; i < 100 && !fs.existsSync(arqPorta); i++) await espera(100); await espera(200);
  const porta = fs.readFileSync(arqPorta, "utf8").split("\n")[0];
  const alvo = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let n = 0; const esp = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) esp[m.id](m); };
  const cmd = async (method, params = {}) => { const m = await new Promise((r) => { esp[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); }); if (m.error) throw new Error(method + ": " + m.error.message); return m.result; };
  const ev = async (expression) => { const r = await cmd("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const foto = async (width, height) => Buffer.from((await cmd("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width, height, scale: 1 } })).data, "base64");
  const poe = (src) => ev(`new Promise((ok, erro) => { const s = document.createElement("script"); s.dataset.obra = ""; s.src = "${src}"; s.onload = ok; s.onerror = erro; document.head.append(s); })`);

  await cmd("Page.enable"); await cmd("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1200, deviceScaleFactor: 1, mobile: false });
  await cmd("Page.navigate", { url: `http://127.0.0.1:${servidor.address().port}/` }); await espera(1200);
  await poe("/jogos.js"); await poe("/partidas.js"); await ev(`Object.assign(ARTE, ${JSON.stringify(arteLocal)}) && 1`); await poe("/monta.js"); await ev(`document.fonts.load("900 40px Inter").then(() => 1)`);
  let html = "<!DOCTYPE html>\n" + await ev(`(() => { const d = document.documentElement.cloneNode(true); d.querySelectorAll("[data-obra]").forEach((s) => s.remove()); return d.outerHTML; })()`);
  const dados = await ev("JSON.stringify(dados)"), lista = JSON.parse(await ev("JSON.stringify([...cartazes])"));

  // Imagens dos totens: foto do equipamento com um quadro do jogo projetado na tela, fundo transparente.
  await cmd("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  await ev(`(() => { const css = document.querySelector("style"); document.body.innerHTML = '<div id="palco" style="width:648px;height:1152px"></div>'; document.body.style.background = document.documentElement.style.background = "transparent"; document.head.append(css); return 1; })()`);
  const imagens = {}, pngs = {};
  for (const [nome, c] of lista) {
    await ev(`(async () => { const p = document.querySelector("#palco"); p.innerHTML = '<div class="totem"><img src="/home/totem.webp"></div>'; const el = p.firstChild, img = el.firstChild; await img.decode();
      Object.assign(el.dataset, { jogo: "${c.jogo}", marca: "${c.marca}" }); if (${c.espelhado}) { el.dataset.espelhado = ""; img.style.transform = "scaleX(-1)"; }
      const t = new Totem(el); Totem.visto.disconnect(); relogio = 0; for (let i = 0; !t.desenha(); i++) { if (i > 400) throw new Error("arte não carregou: ${nome}"); await new Promise((r) => setTimeout(r, 25)); } t.tela.width = 1080; t.tela.height = 1920; Totem.medida.disconnect(); t.desenha(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return 1; })()`);
    const png = (pngs[nome] = await foto(648, 1152));
    for (const l of [320, 480, 648]) imagens[`${nome}-${l}`] = guarda(`${nome}-${l}`, "webp", await sharp(png).resize(l).webp({ quality: 80, alphaQuality: 85, effort: 6 }).toBuffer());
  }

  // Imagem de compartilhamento (WhatsApp, redes)
  await cmd("Emulation.setDefaultBackgroundColorOverride", {});
  const uri = (k) => `data:image/png;base64,${pngs[k].toString("base64")}`;
  await ev(`(async () => { document.querySelector("#palco").outerHTML = \`<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#1b3df5;color:#fff"><div style="position:absolute;left:0;right:0;bottom:0;height:110px;background:#142cb0"></div>
    <div style="position:absolute;left:64px;top:84px;width:620px"><h1 style="font-size:78px">Jogos para eventos com a cara da sua marca</h1><p style="font-size:30px;font-weight:600;margin-top:30px;line-height:1.35">Totens touch de 43 polegadas<br>em todo o Brasil</p></div>
    <div style="position:absolute;left:64px;bottom:36px;font-size:26px;font-weight:700">touchmidia.com</div>
    <img src="${uri("caixas-solara-e")}" style="position:absolute;left:668px;top:170px;width:212px"><img src="${uri("basquete-solara")}" style="position:absolute;left:972px;top:170px;width:212px"><img src="${uri("roleta-solara")}" style="position:absolute;left:772px;top:34px;width:322px"></div>\`; await Promise.all([...document.images].map((i) => i.decode())); return 1; })()`);
  const og = guarda("compartilhar", "jpg", await sharp(await foto(1200, 630)).jpeg({ quality: 84, mozjpeg: true }).toBuffer());

  // As duas fotos grandes da home, no tamanho em que aparecem aqui
  for (const k of [5, 6]) html = html.replaceAll(`%FOTO${k}%`, guarda(`evento-${k}`, "webp", await sharp(path.join(publico, `home/evento-${k}.webp`)).resize(600).webp({ quality: 78, effort: 6 }).toBuffer()));

  // Script único e reduzido
  await swc.loadBindings();
  const js = guarda("jogos", "js", (await swc.minify(`(() => {"use strict";\n${le("jogos.js").replace(/^"use strict";/m, "")}\n${le("partidas.js")}\nObject.assign(ARTE, ${JSON.stringify(artePublica)});\n${le("pagina.js")}\n})();`, { compress: true, mangle: true, ecma: 2020, module: false })).code);

  html = html.replace("%DADOS%", "").replace("</style>", () => `</style>\n<script type="application/ld+json">${dados}</script>`)
    .replaceAll("https://touchmidia.com%OG%", "%OG%").replaceAll("%OG%", "https://touchmidia.com" + og).replaceAll("%JS%", js)
    .replace(/%([\w-]+-(?:320|480|648))%/g, (_, k) => { if (!imagens[k]) throw new Error("sem imagem " + k); return imagens[k]; });
  const sobra = html.match(/%(OG|JS|DADOS|FOTO\d)%|%[a-z]+-[a-z][\w-]*%/); if (sobra) throw new Error("marcador sem valor: " + sobra[0]);

  fs.rmSync(saida, { recursive: true, force: true }); fs.mkdirSync(saida, { recursive: true });
  for (const [p, d] of arquivos) fs.writeFileSync(path.join(publico, p), d);
  fs.writeFileSync(path.join(publico, "jogos-para-eventos.html"), html);
  console.log(`ok: html ${(html.length / 1024).toFixed(0)} KB, ${arquivos.size} arquivos, script ${(arquivos.get(js).length / 1024).toFixed(0)} KB`);
} finally { ch.kill(); servidor.close(); await espera(400); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} }
