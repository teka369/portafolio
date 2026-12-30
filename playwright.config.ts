import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:3417'

export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL,
    browserName: 'chromium',
    reducedMotion: 'reduce',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  workers: 2,
  timeout: 45000,
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3417',
    url: baseURL,
    env: { RESEND_API_KEY: '', NEXT_TELEMETRY_DISABLED: '1' },
    reuseExistingServer: false,
  },
})
