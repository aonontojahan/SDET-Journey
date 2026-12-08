import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.pom';

const system = {
    emailOrPhone: 'system@dmoney.com',
    password: '1234',
};

test('system login', { tag: '@smoke' }, async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(system.emailOrPhone, system.password);

    // System user lands on profile after login
    await expect(page).toHaveURL('/profile');
});