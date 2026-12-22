import type { MetadataRoute } from "next";

// Nome e ícone usados quando alguém adiciona o site à tela inicial.
// O fundo do ícone vai até a borda e a marca fica na área segura, então o
// mesmo arquivo serve como "any" e "maskable" (Android recorta em círculo).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TOUCH MIDIA",
    short_name: "Touch Mídia",
    lang: "pt-BR",
    start_url: "/",
    display: "browser",
    background_color: "#111111",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
