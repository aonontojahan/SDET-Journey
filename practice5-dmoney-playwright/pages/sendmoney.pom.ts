import { type Locator, type Page } from '@playwright/test';

export class SendMoneyPage {
    readonly page: Page;
    readonly url = '/customer/send-money';

    readonly receiverInput: Locator;
    readonly amountInput: Locator;
    readonly sendMoneyButton: Locator;
    readonly transactionId: Locator;
    readonly errorAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        this.receiverInput = page.getByRole('textbox', { name: 'Receiver Phone Number' });
        this.amountInput = page.getByRole('spinbutton', { name: 'Amount (BDT)' });
        this.sendMoneyButton = page.getByRole('button', { name: 'Send Money →' });
        // The ID changes on every transfer, so match its format, e.g. TXNF23QLUO6IW
        this.transactionId = page.getByText(/^TXN[A-Z0-9]+$/);
        // The page always contains an empty alert (route announcer), so keep only the one with text
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });
    }

    async goto() {
        await this.page.goto(this.url);
    }

    async sendMoney(receiverPhone: string, amount: number) {
        await this.receiverInput.fill(receiverPhone);
        await this.amountInput.fill(String(amount));
        await this.sendMoneyButton.click();
    }
}
