import { Dialog, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * purchaseOrder() validates only Name and Credit card client-side (native alert
 * on failure); on success it clears the cart server-side and shows a
 * bootstrap-sweetalert DOM modal (`.sweet-alert`, NOT a native dialog) with the
 * order confirmation text, then redirects to index.html once its "OK" is clicked.
 * purchase() races the click against whichever of those two outcomes appears
 * first, instead of guessing a timeout for the no-dialog success case.
 */
export class PlaceOrderModal extends BasePage {
    readonly nameInput = this.page.locator('#orderModal #name');
    readonly countryInput = this.page.locator('#orderModal #country');
    readonly cityInput = this.page.locator('#orderModal #city');
    readonly cardInput = this.page.locator('#orderModal #card');
    readonly monthInput = this.page.locator('#orderModal #month');
    readonly yearInput = this.page.locator('#orderModal #year');
    readonly purchaseButton = this.page.locator('#orderModal button.btn-primary');

    readonly confirmationTitle = this.page.locator('.sweet-alert h2');
    readonly confirmationText = this.page.locator('.sweet-alert p');
    readonly confirmationOkButton = this.page.locator('.sweet-alert button.confirm');
    // bootstrap-sweetalert adds the "visible" class ~500ms after opening, and its click
    // handler only fires the confirm callback (which triggers the redirect) once that
    // class is present - clicking earlier just closes the modal with no redirect.
    readonly confirmationModalReady = this.page.locator('.sweet-alert.visible');

    constructor(page: Page) {
        super(page);
    }

    async fillDetails(details: {
        name?: string;
        country?: string;
        city?: string;
        card?: string;
        month?: string;
        year?: string;
    }): Promise<void> {
        if (details.name !== undefined) await this.nameInput.fill(details.name);
        if (details.country !== undefined) await this.countryInput.fill(details.country);
        if (details.city !== undefined) await this.cityInput.fill(details.city);
        if (details.card !== undefined) await this.cardInput.fill(details.card);
        if (details.month !== undefined) await this.monthInput.fill(details.month);
        if (details.year !== undefined) await this.yearInput.fill(details.year);
    }

    /**
     * Submits the order. Returns the native validation alert text when Name or
     * Credit card is missing, or null when the order succeeds (the sweetalert
     * confirmation is a DOM modal, asserted on separately via confirmationTitle etc).
     */
    async purchase(): Promise<string | null> {
        // Missing Name/Card validation raises alert() synchronously inside the click's
        // own event dispatch, which blocks that dispatch - and therefore the click()
        // promise itself - until the dialog is dismissed. So the dialog must be accepted
        // straight from the 'dialog' listener, not from code that only runs after
        // awaiting click(); otherwise dismissal and the click deadlock waiting on each other.
        let resolveOutcome!: (result: 'confirmed' | string) => void;
        const outcome = new Promise<'confirmed' | string>((resolve) => {
            resolveOutcome = resolve;
        });
        const onDialog = (dialog: Dialog) => {
            resolveOutcome(dialog.message());
            void dialog.accept();
        };
        this.page.once('dialog', onDialog);
        this.confirmationTitle
            .waitFor({ state: 'visible' })
            .then(() => resolveOutcome('confirmed'))
            .catch(() => {});

        await this.purchaseButton.click();
        const result = await outcome;
        this.page.off('dialog', onDialog);

        return result === 'confirmed' ? null : result;
    }

    async confirmOrder(): Promise<void> {
        await this.confirmationModalReady.waitFor({ state: 'visible' });
        await Promise.all([this.page.waitForURL(/index\.html/), this.confirmationOkButton.click()]);
    }
}
