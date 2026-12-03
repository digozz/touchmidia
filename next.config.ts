import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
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
