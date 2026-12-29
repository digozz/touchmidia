// Abre um Chrome sem janela com o estúdio e devolve um `ev` para rodar código nele.
import { spawn } from "node:child_process";
import fs from "node:fs"; import http from "node:http"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../.."), espera = (z) => new Promise((r) => setTimeout(r, z));
const chrome = process.env.CHROME || ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };
export async function abre(url = "/paginas/jogos-para-eventos/estudio/base.html", w = 1100, h = 1950) {
  const servidor = http.createServer((q, r) => { try { const p = path.normalize(decodeURIComponent(q.url.split("?")[0])), d = fs.readFileSync(path.join(raiz, p)); r.writeHead(200, { "content-type": tipos[path.extname(p)] || "application/octet-stream", "cache-control": "no-store" }); r.end(d); } catch { r.writeHead(404); r.end(); } });
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "estudio-")), ch = spawn(chrome, ["--headless=new", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore" });
  const fecha = async () => { ch.kill(); servidor.close(); await espera(300); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} };
  try {
    const arq = path.join(perfil, "DevToolsActivePort"); for (let i = 0; i < 100 && !fs.existsSync(arq); i++) await espera(100); await espera(200);
    const porta = fs.readFileSync(arq, "utf8").split("\n")[0], alvo = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: "PUT" })).json();
    const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let n = 0; const esp = {}, avisos = [];
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) esp[m.id](m); else if (m.method === "Runtime.exceptionThrown") avisos.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) avisos.push(m.params.args.map((a) => a.value ?? a.description).join(" ")); };
    const cmd = async (method, params = {}) => { const m = await new Promise((r) => { esp[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); }); if (m.error) throw new Error(method + ": " + m.error.message); return m.result; };
    const ev = async (expression) => { const r = await cmd("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await cmd("Runtime.enable"); await cmd("Page.enable"); await cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await cmd("Page.navigate", { url: `http://127.0.0.1:${servidor.address().port}${url}` }); await espera(900); await ev(`Promise.all([document.fonts.load("900 40px Inter"), document.fonts.load("700 40px Inter")]).then(() => 1)`);
    const foto = async (x, y, width, height, format = "png") => Buffer.from((await cmd("Page.captureScreenshot", { format, clip: { x, y, width, height, scale: 1 }, captureBeyondViewport: true })).data, "base64");
    return { ev, cmd, foto, fecha, avisos };
  } catch (e) { await fecha(); throw e; }
}
