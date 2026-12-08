import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly signUpLink: Locator;
  readonly loginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.signUpLink = page.locator('a[href="/register"]').first();
    this.loginLink = page.locator('a[href="/login"]').first();
  }

  async open(): Promise<void> {
    await this.goto('/');
    await expect(this.page).toHaveTitle(/dMoney/i);
  }

  async goToSignUp(): Promise<void> {
    await this.signUpLink.click();
    await expect(this.page).toHaveURL(/\/register/i, { timeout: 15000 });
  }

  async goToLogin(): Promise<void> {
    await this.loginLink.click();
    await expect(this.page).toHaveURL(/\/login/i, { timeout: 15000 });
  }
}
