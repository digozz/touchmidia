import fs from "node:fs/promises";
import path from "node:path";

// Serve a home estática (HTML puro, sem JavaScript de renderização) direto
// na raiz "/", sem passar pelo layout.tsx (route.ts tem precedência sobre
// page.tsx nesta mesma rota). O arquivo fica em public/home.html e as
// imagens/fontes em public/home/. O acesso direto a /home.html redireciona
// para "/" (ver next.config.ts).

export const dynamic = "force-static";
export const revalidate = false;

export async function GET() {
  const file = path.join(process.cwd(), "public", "home.html");
  const html = await fs.readFile(file, "utf-8");
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
