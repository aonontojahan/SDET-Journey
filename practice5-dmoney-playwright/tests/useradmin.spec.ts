import { test, expect } from '@playwright/test';
import { AdminUserPage } from '../pages/adminuser.pom';

// Uses the admin session saved by userlogin.spec.ts
test.use({ storageState: 'session/admin.json' });

test('admin searches users by Agent role', { tag: '@smoke' }, async ({ page }) => {
    const adminUserPage = new AdminUserPage(page);

    await adminUserPage.goto();
    await adminUserPage.searchByRole('Agent');
    const userCount = await adminUserPage.showRowsPerPage(100);

    expect(userCount).toBeGreaterThan(0);
    // Every row in the table must show the Agent role
    await expect(adminUserPage.roleCells).toHaveText(Array(userCount).fill('Agent'));
});
