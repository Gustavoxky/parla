import type { NextConfig } from "next";

/** `npm run build:pages`: site estático para o GitHub Pages, publicado em /parla. */
const pages = process.env.PAGES === "1";

const nextConfig: NextConfig = {
  ...(pages && { output: "export", basePath: "/parla" }),
  // As rotas da API terminam em .server.ts; fora desta lista elas ficam de fora do site estático.
  pageExtensions: pages ? ["tsx", "ts"] : ["server.ts", "tsx", "ts"],
  env: { NEXT_PUBLIC_STATIC: pages ? "1" : "" },
  // O Next ainda não aceita estas duas junto com o site estático.
  cacheComponents: !pages,
  partialPrefetching: !pages,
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
