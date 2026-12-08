import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminUsersPage extends BasePage {
  readonly searchInput: Locator;
  readonly tableRows: Locator;
  readonly editUserButton: Locator;
  readonly statusDropdown: Locator;
  readonly saveChangesButton: Locator;
  readonly backToListButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('main input[type="text"]').first();
    this.tableRows = page.locator('tbody tr');
    this.editUserButton = page.getByRole('button', { name: /Edit User/i }).first();
    this.statusDropdown = page.locator('div[role="combobox"]').last();
    this.saveChangesButton = page.getByRole('button', { name: /Save Changes|Update|Save/i }).first();
    this.backToListButton = page.getByRole('button', { name: /Back to User List/i }).first();
  }

  async openUserList(): Promise<void> {
    await this.navigateToUserList();
    await this.tableRows.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  getUserRow(email: string): Locator {
    return this.tableRows.filter({ hasText: email }).first();
  }

  async locateUserRow(email: string): Promise<Locator> {
    const row = this.getUserRow(email);
    if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
      return row;
    }
    if (await this.searchInput.isVisible().catch(() => false)) {
      await this.searchInput.fill(email);
      await this.page.waitForTimeout(1500);
    }
    await expect(row).toBeVisible({ timeout: 15000 });
    return row;
  }

  async verifyUserAppearsInList(email: string): Promise<void> {
    const row = await this.locateUserRow(email);
    await expect(row).toBeVisible();
  }

  async verifyUserStatusInList(email: string, expectedStatus: 'PENDING' | 'ACTIVE'): Promise<void> {
    const row = await this.locateUserRow(email);
    const pattern = expectedStatus === 'PENDING' ? /pending|inactive/i : /\bactive\b/i;
    await expect(row).toContainText(pattern, { timeout: 10000 });
  }

  async openUserDetails(email: string): Promise<void> {
    const row = await this.locateUserRow(email);
    const viewButton = row.locator('button, a').filter({ hasText: /VIEW/i }).first();
    await viewButton.scrollIntoViewIfNeeded();
    await viewButton.click();
    await expect(this.editUserButton).toBeVisible({ timeout: 15000 });
  }

  async activateOpenedUser(): Promise<void> {
    await this.editUserButton.click();
    await this.saveChangesButton.waitFor({ state: 'visible', timeout: 10000 });

    await this.statusDropdown.click();
    const activeOption = this.page.locator('li[role="option"]').filter({ hasText: /^Active$/i }).first();
    await activeOption.waitFor({ state: 'visible', timeout: 5000 });
    await activeOption.click();

    await this.saveChangesButton.click();
    await expect(this.editUserButton).toBeVisible({ timeout: 15000 });
  }

  async verifyOpenedUserIsActive(): Promise<void> {
    await expect(this.statusDropdown).toContainText(/Active/i, { timeout: 10000 });
  }

  async reloadAndVerifyStillActive(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await expect(this.editUserButton).toBeVisible({ timeout: 15000 });
    await this.verifyOpenedUserIsActive();
  }

  /**
   * Finds the phone number of an existing ACTIVE Customer from the Admin User List
   * (scans up to 5 pages if page 1 contains only newly registered Agents).
   */
  async findExistingActiveCustomerPhone(): Promise<string | null> {
    await this.openUserList();
    for (let pageIndex = 0; pageIndex < 5; pageIndex++) {
      const rows = this.tableRows;
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        const rowText = await rows.nth(i).innerText();
        if (/\bCustomer\b/i.test(rowText) && /\bACTIVE\b/i.test(rowText)) {
          const phoneMatch = rowText.match(/\b01\d{9}\b/);
          if (phoneMatch) {
            const firstPageBtn = this.page.getByRole('button', { name: /Go to first page/i }).first();
            if (await firstPageBtn.isEnabled().catch(() => false)) {
              await firstPageBtn.click();
              await this.page.waitForTimeout(800);
            }
            return phoneMatch[0];
          }
        }
      }
      const nextBtn = this.page.getByRole('button', { name: /Go to next page/i }).first();
      if (await nextBtn.isEnabled().catch(() => false)) {
        await nextBtn.click();
        await this.page.waitForTimeout(1000);
      } else {
        break;
      }
    }
    return null;
  }
}
