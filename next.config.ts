import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
