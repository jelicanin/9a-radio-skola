import { defineConfig, devices } from "@playwright/test";

const port = 4176;
const baseURL = `http://127.0.0.1:${port}/`;

export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  reporter: "line",
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
  },
  webServer: {
    command: `npm run preview -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
