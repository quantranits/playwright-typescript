import { test, expect } from '../fixtures';

/**
 * Automation Implementation Demo: log in with valid credentials, add a product
 * to cart, then place an order - plus the validations that flow needs to
 * handle gracefully (missing required checkout fields, run here as a guest
 * since they only exercise the Place Order form itself).
 */
test.describe('Demo: login, add to cart, place order', () => {
    test('DEMO-01 logs in, adds a product to cart, and places an order @smoke', async ({
        page,
        homePage,
        loginModal,
        productPage,
        cartPage,
        placeOrderModal,
        credentials,
    }) => {
        await homePage.navigate();
        await homePage.openLoginModal();
        expect(await loginModal.login(credentials.username, credentials.password)).toBeNull();
        expect(await homePage.isLoggedIn()).toBe(true);

        const product = await homePage.selectRandomProduct();
        expect(await productPage.addToCart()).toBe('Product added.');

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(1);
        await expect(cartPage.total).toHaveText(String(product.price));

        await cartPage.placeOrderButton.click();
        await placeOrderModal.fillDetails({ name: 'QA Automation', card: '4111111111111111' });
        expect(await placeOrderModal.purchase()).toBeNull();

        await expect(placeOrderModal.confirmationTitle).toHaveText('Thank you for your purchase!');
        await expect(placeOrderModal.confirmationText).toContainText(`Amount: ${product.price} USD`);
        await expect(placeOrderModal.confirmationText).toContainText('Name: QA Automation');

        await placeOrderModal.confirmOrder();

        await expect(page).toHaveURL(/index\.html/);
    });

    test('DEMO-02 place order is blocked when Name and Credit card are both empty @regression', async ({
        homePage,
        productPage,
        cartPage,
        placeOrderModal,
    }) => {
        await homePage.navigate();
        await homePage.selectRandomProduct();
        await productPage.addToCart();

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(1);

        await cartPage.placeOrderButton.click();
        const message = await placeOrderModal.purchase();
        expect(message).toBe('Please fill out Name and Creditcard.');
    });

    test('DEMO-03 place order is blocked when Credit card is missing, even with Name filled @regression', async ({
        homePage,
        productPage,
        cartPage,
        placeOrderModal,
    }) => {
        await homePage.navigate();
        await homePage.selectRandomProduct();
        await productPage.addToCart();

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(1);

        await cartPage.placeOrderButton.click();
        await placeOrderModal.fillDetails({ name: 'QA Automation' });
        const message = await placeOrderModal.purchase();
        expect(message).toBe('Please fill out Name and Creditcard.');
    });
});
