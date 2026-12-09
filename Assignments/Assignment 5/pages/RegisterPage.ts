import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { UserData } from '../utils/testData';

export class RegisterPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly phoneInput: Locator;
  readonly nidInput: Locator;
  readonly roleDropdown: Locator;
  readonly submitButton: Locator;
  readonly successAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.locator('input[name="name"]');
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.phoneInput = page.locator('input[name="phone_number"]');
    this.nidInput = page.locator('input[name="nid"]');
    this.roleDropdown = page.locator('div[role="combobox"]').first();
    this.submitButton = page.locator('button[type="submit"]');
    this.successAlert = page
      .locator('[role="alert"], .MuiAlert-root')
      .filter({ hasText: /Registration successful|registered successfully|account created/i })
      .first();
  }

  async open(): Promise<void> {
    await this.goto('/register');
    await expect(this.nameInput).toBeVisible({ timeout: 15000 });
  }

  async registerUser(user: UserData): Promise<void> {
    await this.nameInput.fill(user.name);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.phoneInput.fill(user.phone);
    await this.nidInput.fill(user.nid);

    await this.roleDropdown.click();

    // Wait for dropdown options to appear with longer timeout
    await this.page.locator('li[role="option"]').first().waitFor({ state: 'visible', timeout: 15000 });

    const roleOption = this.page
      .locator('li[role="option"]')
      .filter({ hasText: new RegExp(user.role, 'i') })
      .first();
    await roleOption.waitFor({ state: 'visible', timeout: 15000 });
    await roleOption.click();

    await this.submitButton.click();
  }

  async verifyRegistrationSuccess(): Promise<void> {
    await expect(this.successAlert).toBeVisible({ timeout: 15000 });
  }
}
