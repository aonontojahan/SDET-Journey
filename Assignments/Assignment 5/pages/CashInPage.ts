import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CashInPage extends BasePage {
  readonly receiverPhoneInput: Locator;
  readonly amountInput: Locator;
  readonly submitButton: Locator;
  readonly successAlert: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.receiverPhoneInput = page
      .locator('input[name="customer"]')
      .or(page.getByPlaceholder(/phone|account|receiver/i))
      .first();
    this.amountInput = page
      .locator('input[name="amount"]')
      .or(page.getByPlaceholder(/amount/i))
      .first();
    this.submitButton = page.locator('button[type="submit"]').first();
    this.successAlert = page
      .locator('[role="alert"], .MuiAlert-message, .Toastify__toast--success')
      .filter({ hasText: /success|completed|successful|cash in/i })
      .or(page.getByText(/success|completed|successful/i))
      .first();
    this.errorAlert = page
      .locator('[role="alert"], .MuiAlert-message, .Toastify__toast--error')
      .or(page.getByText(/error|invalid|insufficient|failed|not found/i))
      .first();
  }

  async open(): Promise<void> {
    await this.navigateToCashIn();
    await expect(this.receiverPhoneInput).toBeVisible({ timeout: 15000 });
  }

  async performCashIn(receiverPhone: string, amount: number): Promise<void> {
    await this.receiverPhoneInput.fill('');
    await this.receiverPhoneInput.fill(receiverPhone);
    await this.amountInput.fill('');
    await this.amountInput.fill(String(amount));
    await this.submitButton.click();
  }

  async verifyTransactionSuccess(): Promise<void> {
    await expect(this.successAlert).toBeVisible({ timeout: 15000 });
  }

  async verifyTransactionError(): Promise<void> {
    await expect(this.errorAlert).toBeVisible({ timeout: 10000 });
  }
}
