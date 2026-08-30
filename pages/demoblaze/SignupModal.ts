import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * Sign-up always raises a native alert - "Sign up successful." on success,
 * or a validation/duplicate-user message on failure - so signup() waits for
 * that dialog directly with no fallback/timeout needed.
 */
export class SignupModal extends BasePage {
    readonly usernameInput = this.page.locator('#sign-username');
    readonly passwordInput = this.page.locator('#sign-password');
    readonly submitButton = this.page.locator('#signInModal button.btn-primary');

    constructor(page: Page) {
        super(page);
    }

    async signup(username: string, password: string): Promise<string> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);

        const [dialog] = await Promise.all([this.page.waitForEvent('dialog'), this.submitButton.click()]);

        const message = dialog.message();
        await dialog.accept();
        return message;
    }
}
