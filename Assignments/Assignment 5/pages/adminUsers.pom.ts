import { type Locator, type Page } from '@playwright/test';

export class AdminUsersPage {
    readonly page: Page;
    readonly url = '/admin/users';

    readonly searchTypeDropdown: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly statusColumn: Locator;

    private _lastEmail = '';

    constructor(page: Page) {
        this.page = page;

        const formControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Search Type' });
        this.searchTypeDropdown = formControl.getByRole('combobox');
        this.searchInput = page.getByPlaceholder('e.g., user@example.com');
        this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
        // Status is the 7th column (0-indexed: 6)
        this.statusColumn = page.locator('tbody tr td:nth-child(7)');
    }

    async goto() {
        await this.page.goto(this.url);
        await this.page.waitForLoadState('networkidle');
    }

    async searchByEmail(email: string) {
        this._lastEmail = email;
        // Wait for dropdown to be visible
        await this.searchTypeDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await this.searchTypeDropdown.click();
        await this.page.getByRole('option', { name: 'Search by Email', exact: true }).click();
        await this.searchInput.fill(email);
        await Promise.all([
            this.page.waitForResponse(r => r.url().includes('/user/search/') && r.request().method() === 'GET'),
            this.searchButton.click(),
        ]);
    }

    async getFirstRow() {
        return this.page.locator('tbody tr').first();
    }

    getStatusCell(): Locator {
        return this.statusColumn.first();
    }

    async waitForActiveStatus(timeout = 120000) {
        const deadline = Date.now() + timeout;
        while (Date.now() < deadline) {
            // Ensure we're on the admin users list page (not detail page)
            if (!this.page.url().includes('/admin/users') || this.page.url().includes('/admin/users/')) {
                await this.goto();
            }
            await this.searchByEmail(this._lastEmail);
            const statusText = (await this.getStatusCell().textContent())?.trim();
            console.log('Polling status:', statusText);
            if (statusText === 'ACTIVE') return true;
            await this.page.waitForTimeout(5000);
        }
        throw new Error('Agent did not become ACTIVE within timeout');
    }

    setSearchEmail(email: string) {
        this._lastEmail = email;
    }
}