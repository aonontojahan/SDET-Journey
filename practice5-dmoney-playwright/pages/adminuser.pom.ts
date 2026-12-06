import { type Locator, type Page } from '@playwright/test';

export class AdminUserPage {
    readonly page: Page;
    readonly url = '/admin/users';

    readonly searchTypeDropdown: Locator;
    readonly roleDropdown: Locator;
    readonly searchButton: Locator;
    readonly rowsPerPageDropdown: Locator;
    readonly roleCells: Locator;

    constructor(page: Page) {
        this.page = page;

        // The dropdowns have no accessible name, so they are found by their visible label
        const formControl = page.locator('.MuiFormControl-root');
        this.searchTypeDropdown = formControl.filter({ hasText: 'Search Type' }).getByRole('combobox');
        this.roleDropdown = formControl.filter({ hasText: 'Select Role' }).getByRole('combobox');
        this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
        this.rowsPerPageDropdown = page.getByRole('combobox').last();
        // Role is the 6th column of the user table
        this.roleCells = page.locator('tbody tr td:nth-child(6)');
    }

    async goto() {
        await this.page.goto(this.url);
    }

    // Returns the number of users the search API sent back
    async searchByRole(role: 'Admin' | 'Agent' | 'Customer' | 'Merchant') {
        await this.searchTypeDropdown.click();
        await this.page.getByRole('option', { name: 'Search by Role' }).click();
        await this.roleDropdown.click();
        await this.page.getByRole('option', { name: role, exact: true }).click();
        return this.waitForSearchResult(() => this.searchButton.click());
    }

    async showRowsPerPage(count: 10 | 50 | 100) {
        await this.rowsPerPageDropdown.click();
        return this.waitForSearchResult(() =>
            this.page.getByRole('option', { name: String(count), exact: true }).click()
        );
    }

    private async waitForSearchResult(action: () => Promise<void>): Promise<number> {
        const responsePromise = this.page.waitForResponse(
            response => response.url().includes('/user/search/') && response.request().method() === 'GET'
        );
        await action();
        const { users } = await (await responsePromise).json();
        return users.length;
    }
}
