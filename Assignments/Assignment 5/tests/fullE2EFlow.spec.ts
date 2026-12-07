import { test, expect } from '@playwright/test';
import { SignUpPage } from '../pages/signup.pom';
import { LoginPage } from '../pages/login.pom';
import { SystemCashInPage } from '../pages/systemCashIn.pom';
import { faker } from '@faker-js/faker';

const admin = { emailOrPhone: 'admin@dmoney.com', password: '1234' };
const system = { emailOrPhone: 'system@dmoney.com', password: '1234' };

function generateTestAgent() {
    const phoneSuffix = faker.string.numeric(8);
    const phone = `017${phoneSuffix}`;

    const emailSuffix = faker.string.numeric(4);
    const email = `aonontojahan+${emailSuffix}@gmail.com`;

    const name = faker.person.fullName();
    const nid = faker.string.numeric(10);

    return { name, email, password: '1234', phone, nid, role: 'Agent' as const };
}

test('full E2E: register agent → admin activate → system deposit 2000', { tag: '@smoke' }, async ({ page, context }) => {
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
    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');

    // Search by Email
    const formControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Search Type' });
    const searchTypeDropdown = formControl.getByRole('combobox');
    await searchTypeDropdown.click();
    await page.getByRole('option', { name: 'Search by Email', exact: true }).click();

    const emailSearchInput = page.getByPlaceholder('e.g., user@example.com');
    await emailSearchInput.fill(testAgent.email);

    const searchButton = page.getByRole('button', { name: 'Search', exact: true });
    await Promise.all([
        page.waitForResponse(r => r.url().includes('/user/search/') && r.request().method() === 'GET'),
        searchButton.click(),
    ]);

    // Get agent ID and navigate to detail
    const row = page.locator('tbody tr', { hasText: testAgent.email });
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
        page.waitForLoadState('networkidle'),
        saveBtn.click(),
    ]);

    await expect(statusFormControl).toContainText('Active', { timeout: 10000 });
    console.log('Step 3 done: Agent activated');

    // Wait for activation to propagate
    await page.waitForTimeout(5000);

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

    // Check final URL - should stay on cash-in page
    console.log('Final URL:', page.url());
    console.log('Step 5 done: Deposit successful for', testAgent.phone);
});