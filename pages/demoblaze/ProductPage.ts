import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { config } from '../../config/baseConfig';

export class ProductPage extends BasePage {
    readonly productName = this.page.locator('h2.name');
    readonly price = this.page.locator('h3.price-container');
    readonly addToCartButton = this.page.locator('a.btn-success');

    constructor(page: Page) {
        super(page);
    }

    async navigateToProduct(productId: number): Promise<void> {
        await this.page.goto(`${config.baseUrl}/prod.html?idp_=${productId}`, { waitUntil: 'load' });
    }

    /** Returns the "Product added"/"Product added." alert text raised by addToCart() - always fires. */
    async addToCart(): Promise<string> {
        const [dialog] = await Promise.all([this.page.waitForEvent('dialog'), this.addToCartButton.click()]);

        const message = dialog.message();
        await dialog.accept();
        return message;
    }

    async getProductName(): Promise<string | null> {
        return this.getText(this.productName);
    }
}
