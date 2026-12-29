import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Serve as imagens direto, sem o otimizador do Next (/_next/image): o site
  // só o usava no logo, e ele já teve falhas de segurança graves.
  images: { unoptimized: true },
  // Depois da primeira visita, o navegador só acessa o site por HTTPS.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
  // O site agora é só a home (+ páginas legais). Endereços antigos que o
  // Google já indexou vão para a home em vez de dar 404.
  async redirects() {
    return [
      { source: "/jogos/:path*", destination: "/", permanent: true },
      { source: "/como-funciona", destination: "/", permanent: true },
      { source: "/print/:path*", destination: "/", permanent: true },
      // O HTML da home fica em /public, mas só deve ser servido em "/".
      { source: "/home.html", destination: "/", permanent: true },
      { source: "/home-bundle.html", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
