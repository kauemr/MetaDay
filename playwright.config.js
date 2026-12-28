import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI
    ? [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]]
    : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/MetaDay/',
    browserName: 'chromium',
    // Use the installed Microsoft Edge locally; CI installs Playwright Chromium.
    channel: isCI ? 'chromium' : 'msedge',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    // Video recording requires Playwright's separate FFmpeg download.
    // Keep it disabled so local smoke tests can run without that dependency.
    video: 'off',
    launchOptions: {
      args: ['--use-gl=swiftshader', '--enable-webgl'],
    },
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/MetaDay/',
    reuseExistingServer: !isCI,
    timeout: 30_000,
  },
});
