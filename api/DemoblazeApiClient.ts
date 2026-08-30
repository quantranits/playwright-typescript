import { APIRequestContext } from '@playwright/test';

export interface Product {
    id: number;
    cat: string;
    title: string;
    price: number;
    desc: string;
    img: string;
}

export interface EntriesResponse {
    Items: Product[];
}

export interface ErrorResponse {
    errorMessage: string;
}

/**
 * Thin wrapper over demoblaze's public JSON API.
 *
 * The site's own frontend (see logIn()/register() in index.html) base64-encodes
 * the password before sending it, and a successful /login call returns the raw
 * string "Auth_token: <token>" instead of JSON - both mirrored here so tests
 * don't have to know about that quirk.
 */
export class DemoblazeApiClient {
    constructor(private readonly request: APIRequestContext, private readonly baseUrl: string) {}

    private encodePassword(password: string): string {
        return Buffer.from(password, 'utf-8').toString('base64');
    }

    async getEntries(): Promise<EntriesResponse> {
        const response = await this.request.get(`${this.baseUrl}/entries`);
        return response.json();
    }

    async signup(username: string, password: string): Promise<ErrorResponse | ''> {
        const response = await this.request.post(`${this.baseUrl}/signup`, {
            data: { username, password: this.encodePassword(password) },
        });
        return response.json();
    }

    /**
     * Returns the auth token on success, or an ErrorResponse on failure
     * (`"User does not exist."` / `"Wrong password."`).
     */
    async login(username: string, password: string): Promise<string | ErrorResponse> {
        const response = await this.request.post(`${this.baseUrl}/login`, {
            data: { username, password: this.encodePassword(password) },
        });
        const body = await response.text();
        try {
            return JSON.parse(body) as ErrorResponse;
        } catch {
            return body.replace('Auth_token: ', '').trim();
        }
    }
}
