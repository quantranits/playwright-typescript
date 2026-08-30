import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { config } from '../../config/baseConfig';

export class CartPage extends BasePage {
    readonly rows = this.page.locator('#tbodyid tr');
    readonly total = this.page.locator('#totalp');
    readonly placeOrderButton = this.page.locator('button:has-text("Place Order")');

    constructor(page: Page) {
        super(page);
    }

    /**
     * The cart table is populated asynchronously via a POST /viewcart call
     * after the page loads, so navigation waits on that response instead of
     * an arbitrary delay before the caller starts asserting on rows/total.
     */
    async navigate(): Promise<void> {
        const cartLoaded = this.page.waitForResponse(
            (response) => response.url().includes('/viewcart') && response.request().method() === 'POST'
        );
        await this.page.goto(`${config.baseUrl}/cart.html`, { waitUntil: 'load' });
        await cartLoaded;
    }

    async getRowCount(): Promise<number> {
        return this.rows.count();
    }

    rowByProductName(productName: string): Locator {
        return this.rows.filter({ hasText: productName });
    }

    async getTotalText(): Promise<string> {
        return this.total.innerText();
    }

    async deleteRow(row: Locator): Promise<void> {
        await row.getByRole('link', { name: 'Delete' }).click();
    }
}
