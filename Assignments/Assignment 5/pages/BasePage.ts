import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly headerAvatar: Locator;
  readonly logoutMenuItem: Locator;
  readonly cashInNavLink: Locator;
  readonly selfStatementNavLink: Locator;
  readonly myProfileNavLink: Locator;
  readonly userListNavLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.headerAvatar = page.locator('header .MuiAvatar-root').first();
    this.logoutMenuItem = page.locator('[role="menuitem"]').filter({ hasText: /Logout/i }).first();
    this.cashInNavLink = page.locator('a[href="/agent/cash-in"]').or(page.getByText('Cash In', { exact: true })).first();
    this.selfStatementNavLink = page
      .locator('a[href="/agent/self-statement"]')
      .or(page.getByText('Self Statement', { exact: true }))
      .first();
    this.myProfileNavLink = page.locator('a[href="/profile"]').or(page.getByText('My Profile', { exact: true })).first();
    this.userListNavLink = page.locator('a[href="/admin/users"]').or(page.getByText('User List', { exact: true })).first();
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async navigateToCashIn(): Promise<void> {
    await this.cashInNavLink.click();
    await expect(this.page).toHaveURL(/\/cash-in/i, { timeout: 15000 });
  }

  async navigateToSelfStatement(): Promise<void> {
    await this.selfStatementNavLink.click();
    await expect(this.page).toHaveURL(/\/self-statement/i, { timeout: 15000 });
  }

  async navigateToProfile(): Promise<void> {
    await this.myProfileNavLink.click();
    await expect(this.page).toHaveURL(/\/profile/i, { timeout: 15000 });
  }

  async navigateToUserList(): Promise<void> {
    await this.userListNavLink.click();
    await expect(this.page).toHaveURL(/\/admin\/users/i, { timeout: 15000 });
  }

  /**
   * Performs genuine UI logout via the header profile avatar menu and verifies redirect to /login.
   */
  async logoutViaUI(): Promise<void> {
    await this.headerAvatar.waitFor({ state: 'visible', timeout: 10000 });
    await this.headerAvatar.click();
    await this.logoutMenuItem.waitFor({ state: 'visible', timeout: 5000 });
    await this.logoutMenuItem.click();
    await expect(this.page).toHaveURL(/\/login/i, { timeout: 15000 });
  }
}
