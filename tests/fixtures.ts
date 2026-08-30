import { test as base } from '@playwright/test';
import { config } from '../config/baseConfig';
import { HomePage } from '../pages/demoblaze/HomePage';
import { LoginModal } from '../pages/demoblaze/LoginModal';
import { SignupModal } from '../pages/demoblaze/SignupModal';
import { ProductPage } from '../pages/demoblaze/ProductPage';
import { CartPage } from '../pages/demoblaze/CartPage';
import { PlaceOrderModal } from '../pages/demoblaze/PlaceOrderModal';

type Fixtures = {
    homePage: HomePage;
    loginModal: LoginModal;
    signupModal: SignupModal;
    productPage: ProductPage;
    cartPage: CartPage;
    placeOrderModal: PlaceOrderModal;
    /** Account dedicated to the running project, so parallel projects logging into
     * the shared demoblaze account don't race each other's server-side cart state. */
    credentials: { username: string; password: string };
};

// UI fixtures - used by tests/ui/** and tests/performance/**. Not imported by
// tests/api/** so the browserless "api" project never triggers a `page` fixture.
export const test = base.extend<Fixtures>({
    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },
    loginModal: async ({ page }, use) => {
        await use(new LoginModal(page));
    },
    signupModal: async ({ page }, use) => {
        await use(new SignupModal(page));
    },
    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },
    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },
    placeOrderModal: async ({ page }, use) => {
        await use(new PlaceOrderModal(page));
    },
    // eslint-disable-next-line no-empty-pattern
    credentials: async ({}, use, testInfo) => {
        await use({
            username: config.getUsernameForProject(testInfo.project.name),
            password: config.getPassword(),
        });
    },
});

test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(20000);
    page.setDefaultNavigationTimeout(30000);
});

export { expect } from '@playwright/test';
