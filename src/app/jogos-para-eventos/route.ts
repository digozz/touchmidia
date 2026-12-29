import fs from "node:fs/promises";
import path from "node:path";

// Serve a página estática de jogos personalizados, como a home (ver
// src/app/route.ts). O HTML e os arquivos de public/jogos-lp/ são gerados por
// "npm run gerar:jogos" a partir de paginas/jogos-para-eventos/.

export const dynamic = "force-static";
export const revalidate = false;

export async function GET() {
  const file = path.join(process.cwd(), "public", "jogos-para-eventos.html");
  const html = await fs.readFile(file, "utf-8");
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
