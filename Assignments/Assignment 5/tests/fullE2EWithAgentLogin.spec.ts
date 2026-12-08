import { test, expect } from '@playwright/test';
import { SignUpPage } from '../pages/signup.pom';
import { LoginPage } from '../pages/login.pom';
import { SystemCashInPage } from '../pages/systemCashIn.pom';
import { AdminUsersPage } from '../pages/adminUsers.pom';
import { AgentProfilePage } from '../pages/agentProfile.pom';
import { extractOTP } from '../utils/readMail';
import { faker } from '@faker-js/faker';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Customer to receive money from agent
const CUSTOMER_PHONE = '01736678112';

const admin = {
    emailOrPhone: process.env.ADMIN_EMAIL!,
    password: process.env.ADMIN_PASSWORD!,
};
const system = {
    emailOrPhone: process.env.SYSTEM_EMAIL!,
    password: process.env.SYSTEM_PASSWORD!,
};

function generateTestAgent() {
    const phoneSuffix = faker.string.numeric(8);
    const phone = `017${phoneSuffix}`;

    const emailSuffix = faker.string.numeric(4);
    const email = `aonontojahan+${emailSuffix}@gmail.com`;

    const name = faker.person.fullName();
    const nid = faker.string.numeric(10);

    return { name, email, password: '1234', phone, nid, role: 'Agent' as const };
}

test('full E2E: register agent → admin activate → system deposit → agent login with OTP', { tag: '@smoke' }, async ({ page, context }) => {
    const testAgent = generateTestAgent();
    console.log('Test agent:', testAgent);

    // ===== STEP 1: Register new Agent =====
    const signUpPage = new SignUpPage(page);
    await signUpPage.goto();
    await signUpPage.register(testAgent);
    await expect(signUpPage.successMessage).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL('/login');
    console.log('Step 1 done: Registered');

    // ===== STEP 2: Login as Admin =====
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(admin.emailOrPhone, admin.password);
    await expect(page).toHaveURL('/profile');
    console.log('Step 2 done: Admin logged in');

    // ===== STEP 3: Admin activates the agent =====
    const adminUsersPage = new AdminUsersPage(page);
    await adminUsersPage.goto();

    // Search by email and set for polling
    await adminUsersPage.searchByEmail(testAgent.email);
    adminUsersPage.setSearchEmail(testAgent.email);

    // Get agent ID and navigate to detail
    const row = await adminUsersPage.getFirstRow();
    await expect(row).toBeVisible({ timeout: 10000 });

    const idCell = row.locator('td').first();
    const agentId = (await idCell.textContent().catch(() => ''))?.trim();

    await page.goto(`/admin/users/${agentId}`);
    await page.waitForLoadState('networkidle');

    // Edit and activate
    const editBtn = page.getByRole('button', { name: 'Edit User' });
    await Promise.all([
        page.waitForLoadState('networkidle'),
        editBtn.click(),
    ]);

    const statusFormControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Account Status' });
    const statusDropdown = statusFormControl.getByRole('combobox');
    await statusDropdown.click();
    await page.getByRole('option', { name: 'Active', exact: true }).click();

    const saveBtn = page.getByRole('button', { name: 'Save Changes' });
    await Promise.all([
        page.waitForResponse(r => (r.request().method() === 'PUT' || r.request().method() === 'PATCH') && r.url().includes('/user')),
        saveBtn.click(),
    ]);
    await page.waitForLoadState('networkidle');

    await expect(statusFormControl).toContainText('Active', { timeout: 10000 });
    console.log('Step 3 done: Agent activated');

    // Poll for activation to propagate in backend (reduced timeout since it's now immediate)
    console.log('Waiting for activation to propagate...');
    await adminUsersPage.waitForActiveStatus(30000);
    console.log('Waiting for activation to propagate...');
    await adminUsersPage.waitForActiveStatus(120000);
    console.log('Verified agent is ACTIVE in system');

    // ===== STEP 4: Login as System (clear cookies first) =====
    await context.clearCookies();
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await loginPage.login(system.emailOrPhone, system.password);
    await expect(page).toHaveURL('/profile');
    console.log('Step 4 done: System logged in');

    // ===== STEP 5: System deposits 2000 Tk into agent =====
    const cashInPage = new SystemCashInPage(page);
    await cashInPage.goto();
    await cashInPage.cashIn(testAgent.phone, 2000);

    // Verify deposit success
    await page.waitForTimeout(3000);

    const errorVisible = await cashInPage.errorAlert.isVisible().catch(() => false);
    if (errorVisible) {
        const errorText = await cashInPage.errorAlert.textContent();
        console.log('Deposit error:', errorText);
        throw new Error(`Deposit failed: ${errorText}`);
    }

    await expect(cashInPage.successMessage).toBeVisible({ timeout: 15000 });
    await expect(cashInPage.transactionId).toBeVisible();

    console.log('Step 5 done: Deposit successful for', testAgent.phone);

    // ===== STEP 6: Login as Agent with OTP =====
    await context.clearCookies();
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    const loginTime = Date.now();
    await loginPage.login(testAgent.phone, testAgent.password);

    const otpRequired = await Promise.race([
        loginPage.otpInput.waitFor().then(() => true),
        page.waitForURL('/profile').then(() => false),
    ]);

    if (otpRequired) {
        console.log('OTP required, fetching from Gmail...');
        const otp = await extractOTP(loginTime);
        console.log('OTP received:', otp);
        await loginPage.verifyOtp(otp);
    }

    await expect(page).toHaveURL('/profile');
    console.log('Step 6 done: Agent logged in successfully with OTP');

    // ===== STEP 7: Verify Agent balance is 2000 Tk =====
    const agentProfilePage = new AgentProfilePage(page);
    await agentProfilePage.goto();
    const balance = await agentProfilePage.expectBalance(2000);
    console.log('Step 7 done: Agent balance verified:', balance, 'BDT');

    // ===== STEP 8: Agent deposits 500 Tk to customer via Cash In =====
    const agentCashInPage = new SystemCashInPage(page);
    await agentCashInPage.goto();

    // Get balance before transfer
    await agentProfilePage.goto();
    const balanceBefore = await agentProfilePage.getBalance();
    console.log('Agent balance before transfer:', balanceBefore, 'BDT');

    await agentCashInPage.goto();
    await agentCashInPage.cashIn(CUSTOMER_PHONE, 500);

    // Verify cash in success
    await page.waitForTimeout(3000);
    const cashInErrorVisible = await agentCashInPage.errorAlert.isVisible().catch(() => false);
    if (cashInErrorVisible) {
        const errorText = await agentCashInPage.errorAlert.textContent();
        console.log('Cash in error:', errorText);
        throw new Error(`Cash in failed: ${errorText}`);
    }

    await expect(agentCashInPage.successMessage).toBeVisible({ timeout: 15000 });
    await expect(agentCashInPage.transactionId).toBeVisible();

    console.log('Step 8 done: Agent deposited 500 Tk to customer', CUSTOMER_PHONE);

    // ===== STEP 9: Verify Agent balance decreased by 500 Tk =====
    await agentProfilePage.goto();
    const balanceAfter = await agentProfilePage.getBalance();
    console.log('Agent balance after transfer:', balanceAfter, 'BDT');

    const expectedAfter = balanceBefore - 500;
    const actualAfter = parseFloat(balanceAfter);
    // Allow small difference for potential fees (e.g., 12.5)
    if (Math.abs(actualAfter - expectedAfter) > 20) {
        throw new Error(`Expected balance ~${expectedAfter}, got ${actualAfter}`);
    }
    console.log('Step 9 done: Agent balance verified (decreased by ~500 Tk):', balanceAfter, 'BDT');
});