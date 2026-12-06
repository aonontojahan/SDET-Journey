import { test, expect } from '@playwright/test';
import { SendMoneyPage } from '../pages/sendmoney.pom';

// Uses the customer session saved by userlogin.spec.ts
test.use({ storageState: 'session/customer.json' });

// Makes a real transfer on every run
test('send money successfully', { tag: '@smoke' }, async ({ page }) => {
    const sendMoneyPage = new SendMoneyPage(page);

    await sendMoneyPage.goto();
    await sendMoneyPage.sendMoney('01686606902', 50);

    await expect(page.getByText('Send money successful')).toBeVisible();
    await expect(sendMoneyPage.transactionId).toBeVisible();
});

test('send money to a non-customer account fails', async ({ page }) => {
    const sendMoneyPage = new SendMoneyPage(page);

    await sendMoneyPage.goto();
    await sendMoneyPage.sendMoney('016866069', 50);

    await expect(sendMoneyPage.errorAlert).toHaveText('To Account does not exist');
    await expect(sendMoneyPage.transactionId).toBeHidden();
});
