import { test, expect } from '../api-fixtures';
import { uniqueUsername } from '../utils/testData';
import { config } from '../../config/baseConfig';

const PASSWORD = config.getPassword();

test.describe('Auth API', () => {
    test('API-LOGIN-01 login with valid credentials returns an auth token @smoke @regression', async ({
        apiClient,
    }) => {
        const username = uniqueUsername();
        await apiClient.signup(username, PASSWORD);

        const result = await apiClient.login(username, PASSWORD);
        expect(typeof result).toBe('string');
        expect((result as string).length).toBeGreaterThan(0);
    });

    test('API-LOGIN-02 login with a non-existent username fails @smoke @regression', async ({ apiClient }) => {
        const result = await apiClient.login(uniqueUsername('no_such_user'), 'anything123');
        expect(result).toEqual({ errorMessage: 'User does not exist.' });
    });

    test('API-LOGIN-03 login with a valid username but wrong password fails @regression', async ({ apiClient }) => {
        const username = uniqueUsername();
        await apiClient.signup(username, PASSWORD);

        const result = await apiClient.login(username, 'WrongPassword999');
        expect(result).toEqual({ errorMessage: 'Wrong password.' });
    });

    test('API-SIGNUP-01 signup with an already-registered username fails @regression', async ({ apiClient }) => {
        const username = uniqueUsername();
        await apiClient.signup(username, PASSWORD);

        const result = await apiClient.signup(username, 'AnotherPass1!');
        expect(result).toEqual({ errorMessage: 'This user already exist.' });
    });
});
