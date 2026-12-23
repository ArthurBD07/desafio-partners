import { defineConfig, devices } from "@playwright/test";
// Mantém o Chrome padrão no Windows e permite Chromium já instalado no CI.
const navegador = process.env.PLAYWRIGHT_EXECUTABLE_PATH
  ? {
      launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
    }
  : { channel: "chrome" };
export default defineConfig({
  testDir: "./tests/ui",
  fullyParallel: false,
  use: {
    baseURL: "http://127.0.0.1:3100",
    ...navegador,
    headless: true,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    {
      name: "celular",
      use: {
        ...devices["iPhone 13"],
        defaultBrowserType: "chromium",
        ...navegador,
      },
    },
  ],
  webServer: {
    command: `${process.platform === "win32" ? "npm.cmd" : "npm"} run dev -- --hostname 127.0.0.1 --port 3100`,
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    timeout: 90000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      DEMO_HABILITADO: "false",
    },
  },
});
