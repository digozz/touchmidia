import fs from "node:fs/promises";
import path from "node:path";

// Serve o HTML bundle standalone diretamente na raiz "/", sem passar pelo
// layout.tsx (route.ts tem precedência sobre page.tsx nesta mesma rota).
// O arquivo está em public/home-bundle.html — colocamos no public pra
// ficar junto do pipeline do Next, mas servimos via route handler pra
// evitar o redirect/duplicação se acessado direto como /home-bundle.html.

export const dynamic = "force-static";
export const revalidate = false;

export async function GET() {
  const file = path.join(process.cwd(), "public", "home-bundle.html");
  const html = await fs.readFile(file, "utf-8");
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
