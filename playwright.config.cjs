const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests', testMatch: '**/browser.spec.cjs', workers: 1,
  use: { baseURL: 'http://127.0.0.1:4322', channel: 'msedge', headless: true, viewport: { width: 1440, height: 1000 } },
  webServer: { command: 'npm run preview -- --port 4322', url: 'http://127.0.0.1:4322', reuseExistingServer: true, env: { ASTRO_TELEMETRY_DISABLED: '1' } },
});
