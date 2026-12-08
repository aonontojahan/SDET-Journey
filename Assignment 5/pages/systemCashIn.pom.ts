import { type Locator, type Page } from '@playwright/test';

export class SystemCashInPage {
    readonly page: Page;
    readonly url = '/agent/cash-in';

    readonly customerPhoneInput: Locator;
    readonly amountInput: Locator;
    readonly cashInButton: Locator;
    readonly transactionId: Locator;
    readonly errorAlert: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.customerPhoneInput = page.getByPlaceholder("Enter customer's phone number");
        this.amountInput = page.getByPlaceholder('Enter amount in BDT');
        this.cashInButton = page.getByRole('button', { name: 'Cash In →' });
        this.transactionId = page.getByText(/^TXN[A-Z0-9]+$/);
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });
        // Success message differs: "SYSTEM deposit to Agent successful" (system) vs "Deposit successful" (agent)
        this.successMessage = page.getByText(/Deposit successful|SYSTEM deposit to Agent successful/);
    }

    async goto() {
        await this.page.goto(this.url);
    }

    async cashIn(customerPhone: string, amount: number) {
        await this.customerPhoneInput.fill(customerPhone);
        await this.amountInput.fill(String(amount));
        await this.cashInButton.click();
    }
}