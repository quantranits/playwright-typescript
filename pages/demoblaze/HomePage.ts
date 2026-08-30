import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class HomePage extends BasePage {
    readonly loginLink = this.page.locator('#login2');
    readonly signupLink = this.page.locator('#signin2');
    readonly logoutLink = this.page.locator('#logout2');
    readonly welcomeLabel = this.page.locator('#nameofuser');
    readonly cartLink = this.page.locator('#cartur');
    readonly productItems = this.page.locator('div#tbodyid div[class=card-block]');

    constructor(page: Page) {
        super(page);
    }

    async openLoginModal(): Promise<void> {
        await this.loginLink.click();
    }

    async openSignupModal(): Promise<void> {
        await this.signupLink.click();
    }

    async goToCart(): Promise<void> {
        await this.cartLink.click();
    }

    async logout(): Promise<void> {
        await this.logoutLink.click();
    }

    async isLoggedIn(): Promise<boolean> {
        return this.isElementVisible(this.logoutLink, BasePage.SHORT_TIMEOUT);
    }

    async getWelcomeText(): Promise<string | null> {
        return this.getText(this.welcomeLabel);
    }

    async selectRandomProduct(): Promise<{ name: string; price: number }> {
        await this.productItems.first().waitFor({ state: 'visible' });
        const count = await this.productItems.count();
        const product = this.productItems.nth(Math.floor(Math.random() * count));

        const nameLink = product.locator('h4[class=card-title] a');
        const name = (await this.getText(nameLink))?.trim() ?? '';
        const priceText = (await this.getText(product.locator('h5')))?.trim() ?? '';
        const price = Number(priceText.replace(/[^0-9.]/g, ''));

        await nameLink.click();
        return { name, price };
    }
}
