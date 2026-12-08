import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.pom';

const admin = {
    emailOrPhone: 'admin@dmoney.com',
    password: '1234',
};

test('admin login', { tag: '@smoke' }, async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(admin.emailOrPhone, admin.password);

    // Admin has no OTP - lands directly on profile
    await expect(page).toHaveURL('/profile');
});