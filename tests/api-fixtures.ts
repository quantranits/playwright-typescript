import { test as base } from '@playwright/test';
import { DemoblazeApiClient } from '../api/DemoblazeApiClient';
import { config } from '../config/baseConfig';

type ApiFixtures = {
    apiClient: DemoblazeApiClient;
};

// API-only fixtures - deliberately does not touch the `page` fixture so the
// browserless "api" project never launches a browser.
export const test = base.extend<ApiFixtures>({
    apiClient: async ({ request }, use) => {
        await use(new DemoblazeApiClient(request, config.getApiBaseUrl()));
    },
});

export { expect } from '@playwright/test';
