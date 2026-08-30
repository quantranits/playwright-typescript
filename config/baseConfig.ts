import { readFileSync } from 'fs';
import { parse } from 'yaml';
import path from 'path';

// Types for config.yml structure
interface ConfigYml {
    username: string;
    password?: string;
    usernames?: Record<string, string>;
    base_url?: Record<string, string>;
    api_base_url?: Record<string, string>;
}

interface ParsedConfig {
    [key: string]: ConfigYml;
}

export class BaseConfig {
    public env: string;
    public config: ConfigYml;
    public baseUrl?: string;
    public apiBaseUrl?: string;

    constructor() {
        this.env = process.env.ENV?.toLowerCase() || 'prod';
        console.log('ENV', this.env);

        const configPath = path.join(process.cwd(), 'config', 'config.yml');
        const configFile = readFileSync(configPath, 'utf8');
        const parsedConfig = parse(configFile) as ParsedConfig;

        const defaultConfig = parsedConfig['default_conf'];
        const envConfig = parsedConfig[this.env];

        this.config = {
            ...defaultConfig,
            ...envConfig
        };

        this.baseUrl = process.env.BASE_URL || this.config.base_url?.[this.env];
        this.apiBaseUrl = process.env.API_BASE_URL || this.config.api_base_url?.[this.env];
    }

    getUsername(): string {
        return process.env.USERNAME || this.config.username;
    }

    /** Dedicated account for a given Playwright project, so parallel projects don't
     * share demoblaze's server-side cart/session state. Falls back to getUsername()
     * for projects with no dedicated account (e.g. api, performance). */
    getUsernameForProject(projectName: string): string {
        return this.config.usernames?.[projectName] || this.getUsername();
    }

    getPassword(): string {
        const password = process.env.PASSWORD || this.config.password;
        if (!password) {
            throw new Error('PASSWORD env var is required (not committed to config.yml) - export PASSWORD=<value>');
        }
        return password;
    }

    getApiBaseUrl(): string {
        return this.apiBaseUrl || '';
    }

    getValue<T = any>(key: keyof ConfigYml): T {
        return this.config[key] as T;
    }
}

export const config = new BaseConfig();
