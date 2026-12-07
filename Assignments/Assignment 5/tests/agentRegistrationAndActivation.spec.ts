import { test, expect } from '@playwright/test';
import { SignUpPage } from '../pages/signup.pom';
import { LoginPage } from '../pages/login.pom';
import { faker } from '@faker-js/faker';

const admin = { emailOrPhone: 'admin@dmoney.com', password: '1234' };

function generateTestAgent() {
    const phoneSuffix = faker.string.numeric(8);
    const phone = `017${phoneSuffix}`;

    const emailSuffix = faker.string.numeric(4);
    const email = `aonontojahan+${emailSuffix}@gmail.com`;

    const name = faker.person.fullName();
    const nid = faker.string.numeric(10);

    return { name, email, password: '1234', phone, nid, role: 'Agent' as const };
}

test('register agent and activate via admin', { tag: '@smoke' }, async ({ page }) => {
    test.setTimeout(60000);

    // ===== STEP 1: Register new Agent =====
    const signUpPage = new SignUpPage(page);
    const testAgent = generateTestAgent();

    console.log('Registering agent:', testAgent);

    await signUpPage.goto();
    await signUpPage.register(testAgent);
    await expect(signUpPage.successMessage).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL('/login');

    // ===== STEP 2: Login as Admin =====
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(admin.emailOrPhone, admin.password);
    await expect(page).toHaveURL('/profile');

    // ===== STEP 3: Go to Admin User List and search for the agent =====
    await page.goto('https://dmoneyportal.roadtocareer.net/admin/users');
    await page.waitForLoadState('networkidle');

    // Select "Search by Email" from dropdown
    const formControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Search Type' });
    const searchTypeDropdown = formControl.getByRole('combobox');
    await searchTypeDropdown.click();
    await page.getByRole('option', { name: 'Search by Email', exact: true }).click();

    // Fill email search input
    const emailSearchInput = page.getByPlaceholder('e.g., user@example.com');
    await emailSearchInput.fill(testAgent.email);

    // Click Search button
    const searchButton = page.getByRole('button', { name: 'Search', exact: true });
    await searchButton.click();

    // Wait for results
    await page.waitForTimeout(2000);

    // ===== STEP 4: Get agent ID and navigate to detail page =====
    const row = page.locator('tbody tr', { hasText: testAgent.email });
    await expect(row).toBeVisible({ timeout: 5000 });

    const idCell = row.locator('td').first();
    const agentId = (await idCell.textContent().catch(() => ''))?.trim();

    // Navigate to detail page
    await page.goto(`https://dmoneyportal.roadtocareer.net/admin/users/${agentId}`);
    await page.waitForLoadState('networkidle');

    // ===== STEP 5: Click Edit User =====
    const editBtn = page.getByRole('button', { name: 'Edit User' });
    await editBtn.click();
    await page.waitForLoadState('networkidle');

    // ===== STEP 6: Change Account Status to Active =====
    const statusFormControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Account Status' });
    const statusDropdown = statusFormControl.getByRole('combobox');
    await statusDropdown.click();
    await page.getByRole('option', { name: 'Active', exact: true }).click();

    // ===== STEP 7: Save Changes =====
    const saveBtn = page.getByRole('button', { name: 'Save Changes' });
    await saveBtn.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // ===== STEP 8: Verify status is now Active =====
    const statusFormControlText = (await statusFormControl.textContent().catch(() => ''))?.trim();
    expect(statusFormControlText).toContain('Active');

    console.log('Agent activated successfully:', testAgent.email);
});