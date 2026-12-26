import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El proxy también recibe los MP4 del piloto. La ruta valida el límite por separado.
  experimental: { proxyClientMaxBodySize: 20 * 1024 * 1024 },
  async redirects() {
    return [
      { source: "/explorar", destination: "/comunidad", permanent: false },
      { source: "/explorar/comunidad", destination: "/comunidad", permanent: false },
      { source: "/explorar/profesionales", destination: "/comunidad/usuarios", permanent: false },
      { source: "/explorar/estudios", destination: "/comunidad/organizaciones", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
