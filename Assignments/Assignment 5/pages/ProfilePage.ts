import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly allInputs: Locator;
  readonly balanceButton: Locator;

  constructor(page: Page) {
    super(page);
    this.allInputs = page.locator('main input[type="text"], input[disabled]');
    this.balanceButton = page.locator('header button').filter({ hasText: /Balance/i }).first();
  }

  async open(): Promise<void> {
    await this.navigateToProfile();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  /**
   * Reads the numeric balance from the My Profile disabled input fields.
   */
  async getBalance(): Promise<number> {
    await expect(this.page).toHaveURL(/\/profile/i, { timeout: 15000 });
    await this.page.waitForTimeout(1000);

    const values = await this.page
      .locator('input')
      .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value.trim()));

    // Look for decimal currency balance like "2000.00" or "1512.50"
    for (const val of values) {
      if (/^-?\d+\.\d{2}$/.test(val)) {
        return parseFloat(val);
      }
    }

    throw new Error(`Could not locate balance value in profile inputs: ${JSON.stringify(values)}`);
  }

  async verifyExactBalance(expectedAmount: number): Promise<void> {
    await expect
      .poll(async () => await this.getBalance(), {
        timeout: 15000,
        message: `Expected profile balance to equal ${expectedAmount}`,
      })
      .toBe(expectedAmount);
  }
}
