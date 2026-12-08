import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { fetchLatestOtpFromGmail } from '../utils/gmailHelper';

export class LoginPage extends BasePage {
  readonly emailOrPhoneInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly otpInput: Locator;
  readonly verifyOtpButton: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.emailOrPhoneInput = page.getByPlaceholder(/Enter email or phone number/i).or(page.locator('input').nth(0));
    this.passwordInput = page.locator('input[type="password"]').first();
    this.loginButton = page.locator('button[type="submit"]');
    this.forgotPasswordLink = page.getByText(/forgot|reset password/i).first();
    this.otpInput = page.getByPlaceholder(/Enter 4-Digit OTP|OTP/i).or(page.locator('input[type="text"]')).first();
    this.verifyOtpButton = page.getByRole('button', { name: /Verify OTP|Verify/i }).first();
    this.errorAlert = page
      .locator('[role="alert"], .MuiAlert-message, .Toastify__toast--error')
      .or(page.getByText(/invalid|incorrect|failed|wrong|pending|inactive|not active|unauthorized/i))
      .first();
  }

  async open(): Promise<void> {
    await this.goto('/login');
    await expect(this.emailOrPhoneInput).toBeVisible({ timeout: 15000 });
  }

  async submitCredentials(emailOrPhone: string, password: string): Promise<void> {
    await this.emailOrPhoneInput.fill('');
    await this.emailOrPhoneInput.fill(emailOrPhone);
    await this.passwordInput.fill('');
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Direct login for Admin / System accounts (no OTP step) */
  async loginWithoutOtp(emailOrPhone: string, password: string): Promise<void> {
    await this.open();
    await this.submitCredentials(emailOrPhone, password);
    await expect(this.page).toHaveURL(/\/profile|\/dashboard|\/admin/i, { timeout: 15000 });
  }

  /** Login for Agent accounts with automatic 4-digit OTP retrieval via Gmail IMAP */
  async loginWithOtp(email: string, password: string): Promise<void> {
    await this.open();
    const requestTimestamp = Date.now();
    await this.submitCredentials(email, password);

    await this.otpInput.waitFor({ state: 'visible', timeout: 15000 });
    const otp = await fetchLatestOtpFromGmail(email, requestTimestamp);
    await this.otpInput.fill(otp);
    await this.verifyOtpButton.click();
    await expect(this.page).toHaveURL(/\/profile|\/dashboard|\/agent/i, { timeout: 15000 });
  }

  async verifyLoginFailed(): Promise<void> {
    await expect(this.errorAlert).toBeVisible({ timeout: 10000 });
    await expect(this.page).toHaveURL(/\/login/i);
  }

  async goToForgotPassword(): Promise<void> {
    if (await this.forgotPasswordLink.isVisible().catch(() => false)) {
      await this.forgotPasswordLink.click();
    } else {
      await this.goto('/forgot-password');
    }
    await expect(this.page).toHaveURL(/\/forgot-password/i, { timeout: 15000 });
  }
}
