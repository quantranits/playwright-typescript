import { test, expect } from '../fixtures';
import { uniqueUsername } from '../utils/testData';
import { config } from '../../config/baseConfig';

const PASSWORD = config.getPassword();

test.describe('Login', () => {
    test.beforeEach(async ({ homePage }) => {
        await homePage.navigate();
    });

    test('LOGIN-F02 successful login with valid credentials @smoke @regression', async ({
        homePage,
        loginModal,
        credentials,
    }) => {
        await homePage.openLoginModal();
        const message = await loginModal.login(credentials.username, credentials.password);
        expect(message).toBeNull();

        expect(await homePage.isLoggedIn()).toBe(true);
        await expect(homePage.welcomeLabel).toHaveText(`Welcome ${credentials.username}`);
    });

    test('LOGIN-F03 logout returns nav bar to guest state @regression', async ({ homePage, loginModal, credentials }) => {
        await homePage.openLoginModal();
        await loginModal.login(credentials.username, credentials.password);
        expect(await homePage.isLoggedIn()).toBe(true);

        await homePage.logout();

        expect(await homePage.isLoggedIn()).toBe(false);
        await expect(homePage.loginLink).toBeVisible();
        await expect(homePage.signupLink).toBeVisible();
    });

    test('LOGIN-N01 login with a non-existent username @smoke @regression', async ({ homePage, loginModal }) => {
        await homePage.openLoginModal();
        const message = await loginModal.login(uniqueUsername('no_such_user'), 'anything123');
        expect(message).toBe('User does not exist.');
    });

    test('LOGIN-N02 login with a valid username but wrong password @smoke @regression', async ({
        homePage,
        loginModal,
        signupModal,
    }) => {
        const username = uniqueUsername();
        await homePage.openSignupModal();
        await signupModal.signup(username, PASSWORD);

        await homePage.openLoginModal();
        const message = await loginModal.login(username, 'WrongPassword999');
        expect(message).toBe('Wrong password.');
    });

    test('LOGIN-N03 login with both Username and Password empty @regression', async ({ homePage, loginModal }) => {
        await homePage.openLoginModal();
        const message = await loginModal.login('', '');
        expect(message).toBe('Please fill out Username and Password.');
    });

    test('LOGIN-E04 script-injection username is treated as literal text, not executed @regression', async ({
        homePage,
        loginModal,
    }) => {
        await homePage.openLoginModal();
        // Uniquified so it can't collide with the same literal string someone else
        // may have already registered on this shared public demo instance.
        const message = await loginModal.login(`<script>alert(1)</script>${uniqueUsername()}`, 'anything123');
        expect(message).toBe('User does not exist.');
    });
});
