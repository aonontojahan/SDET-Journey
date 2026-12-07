import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly url = '/login';

    readonly emailOrPhoneInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        this.emailOrPhoneInput = page.getByPlaceholder('Enter email or phone number');
        this.passwordInput = page.locator('input[type="password"]');
        this.loginButton = page.getByRole('button', { name: 'Login →' });
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });
    }

    async goto() {
        await this.page.goto(this.url);
    }

    async login(emailOrPhone: string, password: string) {
        await this.emailOrPhoneInput.fill(emailOrPhone);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }
}