import { type Locator, type Page } from '@playwright/test';

export class SendMoneyPage {
    readonly page: Page;
    readonly url = '/customer/send-money';

    readonly receiverInput: Locator;
    readonly amountInput: Locator;
    readonly sendMoneyButton: Locator;
    readonly transactionId: Locator;
    readonly errorAlert: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.receiverInput = page.getByPlaceholder("Enter receiver's phone number");
        this.amountInput = page.getByPlaceholder('Enter amount in BDT');
        this.sendMoneyButton = page.getByRole('button', { name: 'Send Money →' });
        this.transactionId = page.getByText(/^TXN[A-Z0-9]+$/);
        this.errorAlert = page.getByRole('alert').filter({ hasText: /\S/ });
        this.successMessage = page.getByText('Send money successful');
    }

    async goto() {
        await this.page.goto(this.url);
        await this.page.waitForLoadState('networkidle');
    }

    async sendMoney(receiverPhone: string, amount: number) {
        await this.receiverInput.fill(receiverPhone);
        await this.amountInput.fill(String(amount));
        await this.sendMoneyButton.click();
    }
}