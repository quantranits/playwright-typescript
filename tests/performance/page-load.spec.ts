import { Page } from '@playwright/test';
import { test, expect } from '../fixtures';

// Lightweight smoke-level check via the browser's own Navigation Timing API -
// not a load-testing tool. Threshold is generous and configurable because
// demoblaze.com is a shared public demo site with variable latency.
const PAGE_LOAD_THRESHOLD_MS = Number(process.env.PERF_THRESHOLD_MS) || 5000;

async function getPageLoadDuration(page: Page): Promise<number> {
    const [entry] = await page.evaluate(() => performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]);
    return entry.duration;
}

test.describe('Page load performance', () => {
    test('PERF-01 home page loads within threshold @performance', async ({ page, homePage }) => {
        await homePage.navigate();
        expect(await getPageLoadDuration(page)).toBeLessThan(PAGE_LOAD_THRESHOLD_MS);
    });

    test('PERF-02 product page loads within threshold @performance', async ({ page, homePage }) => {
        await homePage.navigate();
        await homePage.selectRandomProduct();
        expect(await getPageLoadDuration(page)).toBeLessThan(PAGE_LOAD_THRESHOLD_MS);
    });

    test('PERF-03 cart page loads within threshold @performance', async ({ page, cartPage }) => {
        await cartPage.navigate();
        expect(await getPageLoadDuration(page)).toBeLessThan(PAGE_LOAD_THRESHOLD_MS);
    });
});
