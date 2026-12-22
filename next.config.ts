import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Evita que arquivos de outros projetos na pasta Desktop afetem esta aplicação.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
