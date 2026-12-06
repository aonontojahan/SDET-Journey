import { test, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/login.pom';
import { extractOTP } from '../utils/readMail';

const customer = {
    emailOrPhone: '01686606903',
    password: '1234',
};

const agent = {
    emailOrPhone: '01686606901',
    password: '1234',
};

const admin = {
    emailOrPhone: 'admin@dmoney.com',
    password: '1234',
};

async function loginAndSaveSession(page: Page, user: typeof customer, sessionFile: string) {
    const loginPage = new LoginPage(page);

    await loginPage.goto();

    // Taken before the click, so only a mail received after this login is accepted
    const loginTime = Date.now();
    await loginPage.login(user.emailOrPhone, user.password);

    // Waits for whichever comes first: the OTP screen, or a direct login without OTP
    const otpRequired = await Promise.race([
        loginPage.otpInput.waitFor().then(() => true),
        page.waitForURL('/profile').then(() => false),
    ]);

    if (otpRequired) {
        const otp = await extractOTP(loginTime);
        await loginPage.verifyOtp(otp);
    }

    // A successful login lands on the profile page
    await expect(page).toHaveURL('/profile');

    // Saves the cookies and localStorage of the logged-in session
    await page.context().storageState({ path: sessionFile });
}

// The customer and agent tests send a real OTP email on every run.
// Their timeout is raised because the OTP mail can take up to 60 seconds.
test('admin login', { tag: '@smoke' }, async ({ page }) => {
    await loginAndSaveSession(page, admin, 'session/admin.json');
});

test('customer login with OTP', { tag: '@smoke' }, async ({ page }) => {
    test.setTimeout(90_000);
    await loginAndSaveSession(page, customer, 'session/customer.json');
});

test('agent login with OTP', { tag: '@smoke' }, async ({ page }) => {
    test.setTimeout(90_000);
    await loginAndSaveSession(page, agent, 'session/agent.json');
});

