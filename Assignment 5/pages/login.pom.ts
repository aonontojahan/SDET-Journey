import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly url = '/login';

    readonly emailOrPhoneInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorAlert: Locator;

    // OTP screen
    readonly otpInput: Locator;
    readonly verifyOtpButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.emailOrPhoneInput = page.getByPlaceholder('Enter email or phone number');
        this.passwordInput = page.locator('input[type="password"]');
        this.loginButton = page.getByRole('button', { name: 'Login →' });
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });

        this.otpInput = page.getByPlaceholder('• • • •');
        this.verifyOtpButton = page.getByRole('button', { name: 'Verify OTP →' });
    }

    async goto() {
        await this.page.goto(this.url);
    }

    async login(emailOrPhone: string, password: string) {
        await this.emailOrPhoneInput.fill(emailOrPhone);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async verifyOtp(otp: string) {
        await this.otpInput.fill(otp);
        await this.verifyOtpButton.click();
    }
}