import { type Locator, type Page } from '@playwright/test';

export class AgentCashInPage {
    readonly page: Page;
    readonly url = '/agent/cash-in';

    readonly customerPhoneInput: Locator;
    readonly amountInput: Locator;
    readonly cashInButton: Locator;
    readonly transactionId: Locator;
    readonly errorAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        this.customerPhoneInput = page.getByRole('textbox', { name: 'Customer Phone Number' });
        this.amountInput = page.getByRole('spinbutton', { name: 'Amount (BDT)' });
        this.cashInButton = page.getByRole('button', { name: 'Cash In →' });
        // The ID changes on every transaction, so match its format, e.g. TXN2CX51X3YVH
        this.transactionId = page.getByText(/^TXN[A-Z0-9]+$/);
        // The page always contains an empty alert (route announcer), so keep only the one with text
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });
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
