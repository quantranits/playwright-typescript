import { Dialog, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * demoblaze raises login errors via native window.alert(), while a successful
 * login shows no dialog at all - it just does location.reload(). So login()
 * races the submit click against whichever of those two outcomes happens
 * first (a 'dialog' event or a 'load' event from the reload), instead of a
 * guessed timeout that either wastes time on every success or risks a false
 * negative if the server is briefly slow.
 */
export class LoginModal extends BasePage {
    readonly usernameInput = this.page.locator('#loginusername');
    readonly passwordInput = this.page.locator('#loginpassword');
    readonly submitButton = this.page.locator('#logInModal button.btn-primary');
    readonly closeButton = this.page.locator('#logInModal button.close');

    constructor(page: Page) {
        super(page);
    }

    async login(username: string, password: string): Promise<string | null> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);

        // Empty-field validation raises alert() synchronously inside the click's own
        // event dispatch, which blocks that dispatch - and therefore the click() promise
        // itself - until the dialog is dismissed. So the dialog must be accepted straight
        // from the 'dialog' listener, not from code that only runs after awaiting click();
        // otherwise dismissal and the click deadlock waiting on each other.
        let resolveOutcome!: (result: 'reload' | string) => void;
        const outcome = new Promise<'reload' | string>((resolve) => {
            resolveOutcome = resolve;
        });
        const onDialog = (dialog: Dialog) => {
            resolveOutcome(dialog.message());
            void dialog.accept();
        };
        this.page.once('dialog', onDialog);
        this.page.once('load', () => resolveOutcome('reload'));

        await this.submitButton.click();
        const result = await outcome;
        this.page.off('dialog', onDialog);

        return result === 'reload' ? null : result;
    }

    async close(): Promise<void> {
        await this.closeButton.click();
    }
}
