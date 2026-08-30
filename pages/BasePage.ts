import { Page, Locator, errors } from '@playwright/test';
import { config } from '../config/baseConfig';

export class BasePage {
    pageUrl: string;
    static DEFAULT_TIMEOUT = 10000;
    static SHORT_TIMEOUT = 5000;
    static ACCEPT_COOKIE_BTN = "text='Accept All'";
    static LAZY_LOADING_CSS = "span[class*=MuiCircularProgress-indeterminate]";

    protected page: Page;

    constructor(page: Page) {
        this.page = page;
        this.pageUrl = config.baseUrl || '';
    }

    async currentUrl(): Promise<string> {
        return this.page.url() || '';
    }

    async navigate(options?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit'; timeout?: number }): Promise<void> {
        const defaultOptions = {
            timeout: 600000,
            waitUntil: 'load' as const
        };
        const gotoOptions = { ...defaultOptions, ...options };
        try {
            await this.page.goto(this.pageUrl, gotoOptions);
        } catch (error) {
            // Handle navigation interruptions (common with redirects)
            if (error instanceof Error && error.message.includes('interrupted by another navigation')) {
                // Navigation was interrupted by a redirect - this is often expected behavior
                // The page has likely completed the redirect chain, so we can continue
                console.log(`Navigation to ${this.pageUrl} was interrupted by redirect - continuing with final URL: ${this.page.url()}`);
                return;
            }
            // Handle ERR_ABORTED - page might not exist or immediately redirects with error
            if (error instanceof Error && error.message.includes('ERR_ABORTED')) {
                console.log(`Navigation to ${this.pageUrl} was aborted - page may not exist or returned error`);
                throw new Error(`Failed to navigate to ${this.pageUrl}: Page aborted (merchant may not be available)`);
            }
            // Re-throw other navigation errors
            throw error;
        }
    }

    async isElementVisible(locator: Locator, timeout: number = BasePage.SHORT_TIMEOUT): Promise<boolean> {
        try {
            // Wait for the element to be visible with the given timeout.
            await locator.waitFor({ state: 'visible', timeout });
            return true;
        } catch (error) {
            // If a TimeoutError occurs, the element is not visible in time.
            if (error instanceof errors.TimeoutError) {
                return false;
            }
            // Optionally re-throw other unexpected errors.
            throw error;
        }
    }

    async clearAndType(element: Locator, text: string): Promise<void> {
        await element.click();
        await element.fill('');
        await element.type(text);
    }

    async getText(element: Locator): Promise<string | null> {
        await element.waitFor({ state: 'visible' });
        return element.textContent();
    }

    async getAttributeValue(element: Locator, attribute: string): Promise<string | null> {
        return element.getAttribute(attribute);
    }

    async waitForUrlToInclude(url: string | RegExp, timeout?: number): Promise<void> {
        await this.page.waitForURL(url, {
            timeout: timeout || BasePage.DEFAULT_TIMEOUT
        });
    }

    async acceptCookies(): Promise<void> {
        try {
            const cookieButton = this.page.locator(BasePage.ACCEPT_COOKIE_BTN);
            await cookieButton.click({
                timeout: BasePage.SHORT_TIMEOUT
            });
        } catch {
            // Ignore if cookie banner is not present
        }
    }

    async retryWithTimeout<T>(action: () => Promise<T>, timeout: number = BasePage.DEFAULT_TIMEOUT): Promise<T> {
        const startTime = Date.now();
        // eslint-disable-next-line no-constant-condition
        while (true) {
            try {
                return await action();
            } catch (error) {
                if (Date.now() - startTime > timeout) {
                    throw error;
                }
                await this.page.waitForTimeout(500);
            }
        }
    }

    async scrollToTop(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, 0));
    }

    async scrollToBottom(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    }

    async isPageRedirected(redirectUrl: string | RegExp, timeout: number = BasePage.DEFAULT_TIMEOUT): Promise<boolean> {
        try {
            await this.page.waitForFunction(
                (options: { url: string | RegExp }) => {
                    const currentUrl = window.location.href;
                    return currentUrl !== options.url;
                },
                { url: redirectUrl },
                { timeout }
            );
            return true;
        } catch (error) {
            if (error instanceof errors.TimeoutError) {
                return false;
            }
            throw error;
        }
    }

    async reload(): Promise<void> {
        await this.page.reload();
    }
}
