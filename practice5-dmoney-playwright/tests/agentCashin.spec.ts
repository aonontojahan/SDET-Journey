import { test, expect } from '@playwright/test';
import { AgentCashInPage } from '../pages/agentcashin.pom';

// Uses the agent session saved by userlogin.spec.ts
test.use({ storageState: 'session/agent.json' });

// Makes a real transaction on every run
test('agent cash in successfully', { tag: '@smoke' }, async ({ page }) => {
    const cashInPage = new AgentCashInPage(page);

    await cashInPage.goto();
    await cashInPage.cashIn('01686606903', 50);

    await expect(page.getByText('Deposit successful')).toBeVisible();
    await expect(cashInPage.transactionId).toBeVisible();
});

test('agent cash in to a non-customer account fails', async ({ page }) => {
    const cashInPage = new AgentCashInPage(page);

    await cashInPage.goto();
    await cashInPage.cashIn('01686606904', 50);

    await expect(cashInPage.errorAlert).toHaveText('To Account does not exist');
    await expect(cashInPage.transactionId).toBeHidden();
});
