import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4321);
const url = `http://127.0.0.1:${port}`;
const testWhatsApp = process.env.ORDER_E2E_MODE === 'test';

export default defineConfig({
  testDir: './tests/e2e',
  metadata: { testWhatsApp },
  use: { baseURL: url },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run dev -- --port ${port} --ignore-lock`,
    url,
    env: {
      ORDER_MODE: testWhatsApp ? 'test' : 'demo',
      ORDER_TEST_WHATSAPP_NUMBER: testWhatsApp ? '15625550100' : '',
    },
  },
});
