import { defineConfig, devices, PlaywrightTestConfig } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();

const DESKTOP_VIEWPORT = { width: 1900, height: 900 };

// Each project scopes its own testDir so UI specs run across browsers/devices,
// while API and performance specs each run once, under the project suited to them.
const projects = [
    {
        name: 'chromium',
        testDir: './tests/ui',
        use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT },
    },
    {
        name: 'firefox',
        testDir: './tests/ui',
        use: { ...devices['Desktop Firefox'], viewport: DESKTOP_VIEWPORT },
    },
    {
        name: 'webkit',
        testDir: './tests/ui',
        use: { ...devices['Desktop Safari'], viewport: DESKTOP_VIEWPORT },
    },
    {
        name: 'mobile',
        testDir: './tests/ui',
        use: { ...devices['Pixel 7'] },
    },
    {
        name: 'api',
        testDir: './tests/api',
    },
    {
        name: 'performance',
        testDir: './tests/performance',
        use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT },
    },
];

const config: PlaywrightTestConfig = defineConfig({
    timeout: 60000,
    use: {
        actionTimeout: 10000,
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },
    expect: {
        timeout: 20000,
    },
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? Number(process.env.WORKERS) || 3 : 3,
    reporter: [
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/results.xml' }],
        ['list'],
    ],
    projects,
});

export default config;
