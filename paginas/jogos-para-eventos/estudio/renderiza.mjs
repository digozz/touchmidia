// Fotografa as cenas 3D e guarda em arte/. Uso: npm run gerar:arte [jogo ...]  (sem nomes: tudo)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import sharp from "sharp"; import { abre } from "./navegador.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)), arte = path.join(aqui, "../arte"); fs.mkdirSync(arte, { recursive: true });
const n = await abre();
try {
  await n.ev(`(async () => { window.F = await import("./fabrica.js"); window.C = (await import("./cenas.js")).CENAS; return 1; })()`);
  const tudo = await n.ev(`[...Object.keys(C).map((j) => j + "-" + C[j].marca), ...new Set(Object.keys(C).filter((j) => COM_BRINDES.has(j)).map((j) => "brindes-" + C[j].marca))]`);
  const quer = process.argv.slice(2), lista = quer.length ? tudo.filter((x) => quer.some((q) => x === q || x.startsWith(q + "-"))) : tudo;
  for (const nome of lista) {
    const t0 = Date.now(), [j, m] = nome.split("-");
    const r = JSON.parse(await n.ev(`(async () => JSON.stringify(${j === "brindes" ? `F.brindes(MARCAS.${m})` : `F.jogo(await C.${j}.faz(MARCAS.${m}))`}))()`)); const kb = [];
    for (const k of ["fundo", "pecas"]) { const f = path.join(arte, `${nome}.${k}.webp`); if (r[k]) { const b = await sharp(Buffer.from(r[k].split(",")[1], "base64")).webp({ quality: k === "fundo" ? 80 : 82, alphaQuality: 88, effort: 6 }).toBuffer(); fs.writeFileSync(f, b); kb.push(`${k} ${(b.length / 1024).toFixed(0)} KB`); } else fs.rmSync(f, { force: true }); }
    fs.writeFileSync(path.join(arte, nome + ".json"), JSON.stringify(r.meta)); console.log(nome, kb.join(", "), ((Date.now() - t0) / 1000).toFixed(1) + "s");
  }
  if (n.avisos.length) console.log("avisos:", [...new Set(n.avisos)].slice(0, 6));
} catch (e) { console.error(e.message, n.avisos.slice(0, 5)); process.exitCode = 1; } finally { await n.fecha(); }
