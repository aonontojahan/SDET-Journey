import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { fetchPasswordResetLinkFromGmail } from '../utils/gmailHelper';

export class ResetPasswordPage extends BasePage {
  readonly emailInput: Locator;
  readonly sendResetLinkButton: Locator;
  readonly confirmationText: Locator;
  readonly passwordInputs: Locator;
  readonly confirmResetButton: Locator;
  readonly resetSuccessText: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page
      .getByPlaceholder(/gmail\.com|email|phone/i)
      .or(page.locator('input').first());
    this.sendResetLinkButton = page
      .getByRole('button', { name: /Send Reset Link/i })
      .or(page.locator('button[type="submit"]').first());
    this.confirmationText = page
      .locator('[role="alert"], .MuiAlert-root')
      .filter({ hasText: /sent|check your|success/i })
      .or(page.getByText(/reset link has been sent|check your email|check your inbox/i))
      .first();
    this.passwordInputs = page.locator('input[type="password"]');
    this.confirmResetButton = page
      .getByRole('button', { name: /Reset Password|Update|Save|Change|Submit/i })
      .or(page.locator('button[type="submit"]').first());
    this.resetSuccessText = page
      .locator('[role="alert"], .MuiAlert-root')
      .filter({ hasText: /success|updated|changed|reset/i })
      .or(page.getByText(/password.*(?:reset|updated|changed).*successfully/i))
      .first();
  }

  async openForgotPassword(): Promise<void> {
    await this.goto('/forgot-password');
    await expect(this.emailInput).toBeVisible({ timeout: 15000 });
  }

  async requestResetLink(emailOrPhone: string): Promise<number> {
    await this.openForgotPassword();
    await this.emailInput.click();
    await this.emailInput.fill('');
    await this.emailInput.fill(emailOrPhone);
    await expect(this.emailInput).toHaveValue(emailOrPhone);

    const requestTimestamp = Date.now();
    await this.sendResetLinkButton.click();
    await expect(this.confirmationText).toBeVisible({ timeout: 15000 });
    return requestTimestamp;
  }

  async completePasswordResetFromEmail(email: string, newPassword: string, requestTimestamp: number): Promise<void> {
    const resetUrl = await fetchPasswordResetLinkFromGmail(email, requestTimestamp);
    await this.page.goto(resetUrl, { waitUntil: 'domcontentloaded' });

    await expect(this.passwordInputs.first()).toBeVisible({ timeout: 15000 });
    await this.passwordInputs.nth(0).fill(newPassword);

    const count = await this.passwordInputs.count();
    if (count > 1) {
      await this.passwordInputs.nth(1).fill(newPassword);
    }

    await this.confirmResetButton.click();
    await expect
      .poll(
        async () => {
          const alertVisible = await this.resetSuccessText.isVisible().catch(() => false);
          const onLogin = /\/login/i.test(this.page.url());
          return alertVisible || onLogin;
        },
        { timeout: 15000, message: 'Expected password reset success confirmation or redirect to /login' }
      )
      .toBeTruthy();
  }
}
