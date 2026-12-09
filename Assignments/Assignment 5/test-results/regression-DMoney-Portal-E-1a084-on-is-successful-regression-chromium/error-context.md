# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression.spec.ts >> DMoney Portal E2E Regression Suite @regression >> TC-01: Verify Agent registration is successful @regression
- Location: tests\regression.spec.ts:74:3

# Error details

```
Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
Call log:
  - navigating to "https://dmoneyportal.roadtocareer.net/", waiting until "domcontentloaded"

```

# Test source

```ts
  1  | import { Page, Locator, expect } from '@playwright/test';
  2  | 
  3  | export class BasePage {
  4  |   readonly page: Page;
  5  |   readonly headerAvatar: Locator;
  6  |   readonly logoutMenuItem: Locator;
  7  |   readonly cashInNavLink: Locator;
  8  |   readonly selfStatementNavLink: Locator;
  9  |   readonly myProfileNavLink: Locator;
  10 |   readonly userListNavLink: Locator;
  11 | 
  12 |   constructor(page: Page) {
  13 |     this.page = page;
  14 |     this.headerAvatar = page.locator('header .MuiAvatar-root').first();
  15 |     this.logoutMenuItem = page.locator('[role="menuitem"]').filter({ hasText: /Logout/i }).first();
  16 |     this.cashInNavLink = page.locator('a[href="/agent/cash-in"]').or(page.getByText('Cash In', { exact: true })).first();
  17 |     this.selfStatementNavLink = page
  18 |       .locator('a[href="/agent/self-statement"]')
  19 |       .or(page.getByText('Self Statement', { exact: true }))
  20 |       .first();
  21 |     this.myProfileNavLink = page.locator('a[href="/profile"]').or(page.getByText('My Profile', { exact: true })).first();
  22 |     this.userListNavLink = page.locator('a[href="/admin/users"]').or(page.getByText('User List', { exact: true })).first();
  23 |   }
  24 | 
  25 |   async goto(path = '/'): Promise<void> {
> 26 |     await this.page.goto(path, { waitUntil: 'domcontentloaded' });
     |                     ^ Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
  27 |   }
  28 | 
  29 |   async navigateToCashIn(): Promise<void> {
  30 |     await this.cashInNavLink.click();
  31 |     await expect(this.page).toHaveURL(/\/cash-in/i, { timeout: 15000 });
  32 |   }
  33 | 
  34 |   async navigateToSelfStatement(): Promise<void> {
  35 |     await this.selfStatementNavLink.click();
  36 |     await expect(this.page).toHaveURL(/\/self-statement/i, { timeout: 15000 });
  37 |   }
  38 | 
  39 |   async navigateToProfile(): Promise<void> {
  40 |     await this.myProfileNavLink.click();
  41 |     await expect(this.page).toHaveURL(/\/profile/i, { timeout: 15000 });
  42 |   }
  43 | 
  44 |   async navigateToUserList(): Promise<void> {
  45 |     await this.userListNavLink.click();
  46 |     await expect(this.page).toHaveURL(/\/admin\/users/i, { timeout: 15000 });
  47 |   }
  48 | 
  49 |   /**
  50 |    * Performs genuine UI logout via the header profile avatar menu and verifies redirect to /login.
  51 |    */
  52 |   async logoutViaUI(): Promise<void> {
  53 |     await this.headerAvatar.waitFor({ state: 'visible', timeout: 10000 });
  54 |     await this.headerAvatar.click();
  55 |     await this.logoutMenuItem.waitFor({ state: 'visible', timeout: 5000 });
  56 |     await this.logoutMenuItem.click();
  57 |     await expect(this.page).toHaveURL(/\/login/i, { timeout: 15000 });
  58 |   }
  59 | }
  60 | 
```