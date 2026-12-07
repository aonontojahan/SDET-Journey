import { type Locator, type Page } from '@playwright/test';

export class AgentProfilePage {
    readonly page: Page;
    readonly url = '/profile';

    readonly balanceInput: Locator;

    constructor(page: Page) {
        this.page = page;

        // Balance is in a readonly input field - find by value pattern or nearby label
        this.balanceInput = page.locator('input[value*="2000"]').first();
    }

    async goto() {
        await this.page.goto(this.url);
        await this.page.waitForLoadState('networkidle');
    }

    async getBalance(): Promise<string> {
        // Find the input that contains the balance (value like "2000.00")
        const balanceInputs = await this.page.locator('input[value*=".00"]').all();
        for (const input of balanceInputs) {
            const value = await input.inputValue();
            // Balance typically has format like "2000.00"
            if (/^\d+\.\d{2}$/.test(value)) {
                return value;
            }
        }
        // Fallback: look for input with "Current Balance" nearby
        const balanceLabel = this.page.locator('text=Current Balance (BDT)');
        if (await balanceLabel.count() > 0) {
            const parent = balanceLabel.locator('xpath=ancestor::div[contains(@class, "MuiTextField-root")]');
            const input = parent.locator('input');
            return await input.inputValue();
        }
        throw new Error('Balance input not found');
    }

    async expectBalance(expected: number) {
        const balanceStr = await this.getBalance();
        const actual = parseFloat(balanceStr);
        if (actual !== expected) {
            throw new Error(`Expected balance ${expected}, got ${actual}`);
        }
        return balanceStr;
    }
}