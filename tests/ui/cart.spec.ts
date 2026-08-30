import { test, expect } from '../fixtures';
import { uniqueUsername } from '../utils/testData';
import { config } from '../../config/baseConfig';

// Cart rows/total render asynchronously: after /viewcart resolves, the page makes
// one further /view request per cart item before appending its row - so row/total
// checks use Playwright's auto-retrying `expect(locator)` rather than a one-shot
// `.count()`/`.innerText()` read, which would race that second round trip.

test.describe('Cart', () => {
    test('CART-F03 added product appears correctly on the Cart page @smoke @regression', async ({
        homePage,
        productPage,
        cartPage,
    }) => {
        await homePage.navigate();
        const { name, price } = await homePage.selectRandomProduct();
        expect(await productPage.addToCart()).toBe('Product added');

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(1);
        await expect(cartPage.rowByProductName(name)).toBeVisible();
        await expect(cartPage.total).toHaveText(String(price));
    });

    test('CART-F04 multiple different products sum correctly in the total @smoke @regression', async ({
        homePage,
        productPage,
        cartPage,
    }) => {
        await homePage.navigate();
        const product1 = await homePage.selectRandomProduct();
        await productPage.addToCart();
        await homePage.navigate();
        const product2 = await homePage.selectRandomProduct();
        await productPage.addToCart();

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(2);
        const expectedTotal = product1.price + product2.price;
        await expect(cartPage.total).toHaveText(String(expectedTotal));
    });

    test('CART-E01 adding the same product twice creates two separate rows @regression', async ({
        homePage,
        productPage,
        cartPage,
    }) => {
        await homePage.navigate();
        const product1 = await homePage.selectRandomProduct();
        await productPage.addToCart();
        await homePage.navigate();
        const product2 = await homePage.selectRandomProduct();
        await productPage.addToCart();

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(2);
        await expect(cartPage.total).toHaveText(String(product1.price + product2.price));
    });

    test('CART-E02 deleting a row updates the table and total live @regression', async ({
        homePage,
        productPage,
        cartPage,
    }) => {
        await homePage.navigate();
        const product1 = await homePage.selectRandomProduct();
        await productPage.addToCart();
        await homePage.navigate();
        const product2 = await homePage.selectRandomProduct();
        await productPage.addToCart();

        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(2);

        await cartPage.deleteRow(cartPage.rowByProductName(product1.name));

        await expect(cartPage.rows).toHaveCount(1);
        await expect(cartPage.total).toHaveText(String(product2.price));
    });

    test('CART-E03 empty cart renders an empty state, not a zero total @regression', async ({ cartPage }) => {
        await cartPage.navigate();
        await expect(cartPage.rows).toHaveCount(0);
        await expect(cartPage.total).toHaveText('');
    });
});
