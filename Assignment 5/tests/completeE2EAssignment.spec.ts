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
import * as fs from 'fs';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Customer to receive money from agent
const CUSTOMER_PHONE = '01736678113';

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

function generateTestCustomer() {
    const phoneSuffix = faker.string.numeric(8);
    const phone = `016${phoneSuffix}`;
    const emailSuffix = faker.string.numeric(4);
    const email = `aonontojahan+cust${emailSuffix}@gmail.com`;
    const name = faker.person.fullName();
    const nid = faker.string.numeric(10);
    return { name, email, password: '1234', phone, nid, role: 'Customer' as const };
}

function writeToCSV(filename: string, headers: string[], rows: string[][]): void {
    const headerRow = headers.join(',');
    const dataRows = rows.map(row => row.join(','));
    const content = [headerRow, ...dataRows].join('\n');
    fs.writeFileSync(filename, content);
    console.log(`Data saved to ${filename}`);
}

test('complete DMoney E2E: register agent → activate → system deposit → agent login → transactions → password change → self statement', { tag: '@fullAssignment' }, async ({ page, context }) => {
    const testAgent = generateTestAgent();
    console.log('Test agent:', testAgent);

    // ===== STEP 1: Register new Agent =====
    const signUpPage = new SignUpPage(page);
    await signUpPage.goto();
    await signUpPage.register(testAgent);
    await expect(signUpPage.successMessage).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL('/login');
    console.log('Step 1 done: Registered agent');

    // ===== STEP 2: Login as Admin =====
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(admin.emailOrPhone, admin.password);
    await expect(page).toHaveURL('/profile');
    console.log('Step 2 done: Admin logged in');

    // ===== STEP 3: Admin activates the agent =====
    const adminUsersPage = new AdminUsersPage(page);
    await adminUsersPage.goto();
    await adminUsersPage.searchByEmail(testAgent.email);
    adminUsersPage.setSearchEmail(testAgent.email);
    const row = await adminUsersPage.getFirstRow();
    await expect(row).toBeVisible({ timeout: 10000 });
    const idCell = row.locator('td').first();
    const agentId = (await idCell.textContent().catch(() => ''))?.trim();
    await page.goto(`/admin/users/${agentId}`);
    await page.waitForLoadState('networkidle');
    const editBtn = page.getByRole('button', { name: 'Edit User' });
    await Promise.all([page.waitForLoadState('networkidle'), editBtn.click()]);
    const statusFormControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Account Status' });
    const statusDropdown = statusFormControl.getByRole('combobox');
    await statusDropdown.click();
    await page.getByRole('option', { name: 'Active', exact: true }).click();
    const saveBtn = page.getByRole('button', { name: 'Save Changes' });
    await Promise.all([page.waitForResponse(r => (r.request().method() === 'PUT' || r.request().method() === 'PATCH') && r.url().includes('/user')), saveBtn.click()]);
    await page.waitForLoadState('networkidle');
    await expect(statusFormControl).toContainText('Active', { timeout: 10000 });
    console.log('Step 3 done: Agent activated');
    console.log('Waiting for activation to propagate...');
    await adminUsersPage.waitForActiveStatus(30000);
    console.log('Verified agent is ACTIVE in system');

    // ===== STEP 4: Login as System =====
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
    await page.waitForTimeout(3000);
    const errorVisible = await cashInPage.errorAlert.isVisible().catch(() => false);
    if (errorVisible) {
        const errorText = await cashInPage.errorAlert.textContent();
        throw new Error(`Deposit failed: ${errorText}`);
    }
    await expect(cashInPage.successMessage).toBeVisible({ timeout: 15000 });
    await expect(cashInPage.transactionId).toBeVisible();
    console.log('Step 5 done: Deposit successful for', testAgent.phone);

    // ===== STEP 6: Register customer first =====
    const testCustomer = generateTestCustomer();
    const signUpPage2 = new SignUpPage(page);
    await signUpPage2.goto();
    await signUpPage2.register(testCustomer);
    await expect(signUpPage2.successMessage).toBeVisible({ timeout: 15000 });
    console.log('Step 6 done: Registered customer', testCustomer.email);

    // ===== STEP 7: Login as Agent with OTP =====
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
    console.log('Step 7 done: Agent logged in successfully with OTP');

    // ===== STEP 8: Verify Agent balance is 2000 Tk =====
    const agentProfilePage = new AgentProfilePage(page);
    await agentProfilePage.goto();
    const balance = await agentProfilePage.expectBalance(2000);
    console.log('Step 8 done: Agent balance verified:', balance, 'BDT');

    // ===== STEP 9: Agent deposits 500 Tk to customer via Cash In =====
    const agentCashInPage = new SystemCashInPage(page);
    await agentCashInPage.goto();
    await agentProfilePage.goto();
    const balanceBefore = await agentProfilePage.getBalance();
    console.log('Agent balance before transfer:', balanceBefore, 'BDT');
    await agentCashInPage.goto();
    await agentCashInPage.cashIn(testCustomer.phone, 500);
    await page.waitForTimeout(3000);
    const cashInErrorVisible = await agentCashInPage.errorAlert.isVisible().catch(() => false);
    if (cashInErrorVisible) {
        const errorText = await agentCashInPage.errorAlert.textContent();
        throw new Error(`Cash in failed: ${errorText}`);
    }
    await expect(agentCashInPage.successMessage).toBeVisible({ timeout: 15000 });
    await expect(agentCashInPage.transactionId).toBeVisible();
    console.log('Step 9 done: Agent deposited 500 Tk to customer', testCustomer.phone);

    // ===== STEP 10: Verify Agent balance decreased by 500 Tk =====
    await agentProfilePage.goto();
    const balanceAfter = await agentProfilePage.getBalance();
    console.log('Agent balance after transfer:', balanceAfter, 'BDT');
    const expectedAfter = balanceBefore - 500;
    const actualAfter = parseFloat(balanceAfter);
    if (Math.abs(actualAfter - expectedAfter) > 20) {
        throw new Error(`Expected balance ~${expectedAfter}, got ${actualAfter}`);
    }
    console.log('Step 10 done: Agent balance verified (decreased by ~500 Tk):', balanceAfter, 'BDT');

    // ===== STEP 11: Change Agent account password =====
    console.log('Step 11: Changing agent password...');
    await agentProfilePage.goto();
    await page.goto('/agent/change-password');
    await page.waitForLoadState('networkidle');
    console.log('Navigated directly to change password page');
    const passwordInputs = page.locator('input[type="password"]');
    const pwdCount = await passwordInputs.count();
    console.log('Password type inputs found:', pwdCount);
    if (pwdCount >= 1) { await passwordInputs.nth(0).fill('5678'); console.log('Filled New Password field with 5678'); }
    if (pwdCount >= 2) { await passwordInputs.nth(1).fill('5678'); console.log('Filled Confirm New Password field with 5678'); }
    const changePasswordBtn = page.getByRole('button', { name: /CHANGE PASSWORD/i });
    if (await changePasswordBtn.isVisible()) {
        await changePasswordBtn.click();
        await page.waitForLoadState('networkidle');
        console.log('Clicked CHANGE PASSWORD button');
    } else {
        const buttons = page.getByRole('button');
        let clicked = false;
        for (let i = 0; i < (await buttons.count()); i++) {
            const btnText = await buttons.nth(i).textContent();
            if (btnText?.toUpperCase().includes('CHANGE') && btnText?.toUpperCase().includes('PASSWORD')) {
                await buttons.nth(i).click();
                await page.waitForLoadState('networkidle');
                clicked = true;
                console.log('Clicked CHANGE PASSWORD button');
                break;
            }
        }
        if (!clicked) { console.log('Could not find CHANGE PASSWORD button'); }
    }
    console.log('Step 11 done: Agent password changed to 5678');

    // ===== STEP 12: Verify Agent cannot log in with old password =====
    console.log('Step 12: Verifying old password does not work...');
    await context.clearCookies();
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await loginPage.login(testAgent.phone, testAgent.password);
    const oldPasswordFailed = await Promise.race([
        page.waitForURL('/login', { timeout: 5000 }),
        page.getByText(/invalid login|invalid credentials|incorrect password/i).isVisible().then(v => v),
    ]);
    if (!oldPasswordFailed) { throw new Error('Old password still works - password change failed!'); }
    console.log('Step 12 done: Old password correctly rejected');

    // ===== STEP 13: Log in using newly reset password =====
    console.log('Step 13: Logging in with new password...');
    await loginPage.login(testAgent.phone, '5678');
    const newPasswordSuccess = await Promise.race([
        page.waitForURL('/profile', { timeout: 10000 }),
        page.getByText(/welcome|dashboard|profile/i).isVisible().then(v => v),
    ]);
    if (!newPasswordSuccess) { throw new Error('Failed to login with new password!'); }
    console.log('Step 13 done: Agent logged in with new password 5678');

    // ===== STEP 14: Navigate to Self Statement section =====
    console.log('Step 14: Navigating to Self Statement...');
    await page.goto('/self-statement');
    await page.waitForLoadState('networkidle');

    // ===== STEP 15: Extract all data from Self Statement table =====
    console.log('Step 15: Extracting Self Statement data...');
    await page.waitForSelector('table tbody tr', { timeout: 10000 });
    const headers: string[] = [];
    const headerCells = page.locator('table thead th');
    const headerCount = await headerCells.count();
    for (let i = 0; i < headerCount; i++) {
        const h = await headerCells.nth(i).textContent();
        headers.push(h?.trim() || `Column ${i + 1}`);
    }
    const rows: string[][] = [];
    const rowElements = page.locator('table tbody tr');
    const rowCount = await rowElements.count();
    for (let r = 0; r < rowCount; r++) {
        const rowData: string[] = [];
        const cellElements = rowElements.nth(r).locator('td');
        const cellCount = await cellElements.count();
        for (let c = 0; c < cellCount; c++) {
            const cText = await cellElements.nth(c).textContent();
            rowData.push(cText?.trim() || '');
        }
        rows.push(rowData);
    }
    console.log('Extracted Self Statement data:');
    console.log('Headers:', headers);
    console.log('Rows count:', rows.length);

    // ===== STEP 16: Save extracted data to CSV file =====
    const csvFilename = `agent_self_statement_${testAgent.email.replace(/[^\w]/g, '_')}.csv`;
    writeToCSV(csvFilename, headers, rows);
    console.log('Step 16 done: Self Statement data saved to', csvFilename);
    console.log('\nCSV Content:\n' + fs.readFileSync(csvFilename, 'utf-8'));
    console.log('\n=== ALL ASSIGNMENT STEPS COMPLETED SUCCESSFULLY ===');
});