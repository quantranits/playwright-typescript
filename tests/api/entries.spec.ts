import { test, expect } from '../api-fixtures';

test.describe('Entries API', () => {
    test('API-ENTRIES-01 GET /entries returns the product catalog @smoke @regression', async ({ apiClient }) => {
        const response = await apiClient.getEntries();

        expect(response.Items.length).toBeGreaterThan(0);
        const samsungGalaxyS6 = response.Items.find((item) => item.id === 1);
        expect(samsungGalaxyS6).toMatchObject({ title: 'Samsung galaxy s6', price: 360, cat: 'phone' });
    });
});
