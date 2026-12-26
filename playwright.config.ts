import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  // Software-rendered WebGL is CPU bound; parallel workers starve each other and distort timing.
  workers: 1,
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  projects: [
    // Default: software-rendered WebGL, works on any machine (including CI), small windows only.
    { name: 'chromium', testIgnore: /gpu[\\/]/, use: { ...devices['Desktop Chrome'] } },
    // Opt-in (npm run test:e2e:gpu): hardware WebGL through Chromium's new headless mode, for tablet and
    // desktop sizes that software rendering is too slow for. Needs a machine with a working GPU.
    {
      name: 'desktop-gpu',
      testMatch: /gpu[\\/].*\.spec\.ts/,
      timeout: 180_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chromium',
        launchOptions: { args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] },
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
