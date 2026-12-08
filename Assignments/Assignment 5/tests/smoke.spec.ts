import { test, expect, BrowserContext, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { HomePage } from '../pages/HomePage';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage } from '../pages/LoginPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { CashInPage } from '../pages/CashInPage';
import { ProfilePage } from '../pages/ProfilePage';
import { SelfStatementPage } from '../pages/SelfStatementPage';
import {
  AMOUNTS,
  CREDENTIALS,
  UserData,
  generateAgentData,
  generateCustomerData,
} from '../utils/testData';
import { getSelfStatementCsvFileName } from '../utils/csvHelper';

/**
 * Smoke Test Suite — Positive Test Cases ONLY (@smoke)
 * Validates the core end-to-end happy path without negative assertions.
 */
test.describe.serial('DMoney Portal Positive Smoke Suite @smoke', () => {
  let context: BrowserContext;
  let page: Page;

  let homePage: HomePage;
  let registerPage: RegisterPage;
  let loginPage: LoginPage;
  let adminUsersPage: AdminUsersPage;
  let cashInPage: CashInPage;
  let profilePage: ProfilePage;
  let selfStatementPage: SelfStatementPage;

  let agent: UserData;
  let customerPhone: string;

  test.beforeAll(async ({ browser }) => {
    agent = generateAgentData();
    context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    page = await context.newPage();

    homePage = new HomePage(page);
    registerPage = new RegisterPage(page);
    loginPage = new LoginPage(page);
    adminUsersPage = new AdminUsersPage(page);
    cashInPage = new CashInPage(page);
    profilePage = new ProfilePage(page);
    selfStatementPage = new SelfStatementPage(page);
  });

  test.afterAll(async () => {
    if (context) {
      await context.close();
    }
  });

  test('SMK-01: Verify new Agent registration succeeds @smoke', async () => {
    await homePage.open();
    await homePage.goToSignUp();
    await registerPage.registerUser(agent);
    await registerPage.verifyRegistrationSuccess();
  });

  test('SMK-02: Verify Admin login and Agent account activation @smoke', async () => {
    await loginPage.loginWithoutOtp(CREDENTIALS.ADMIN.email, CREDENTIALS.ADMIN.password);
    await adminUsersPage.openUserList();
    await adminUsersPage.verifyUserAppearsInList(agent.email);

    const existingCustomer = await adminUsersPage.findExistingActiveCustomerPhone();
    if (existingCustomer) {
      customerPhone = existingCustomer;
      await adminUsersPage.openUserList();
    } else {
      const fallbackCustomer = generateCustomerData();
      await registerPage.open();
      await registerPage.registerUser(fallbackCustomer);
      await registerPage.verifyRegistrationSuccess();
      await adminUsersPage.openUserList();
      await adminUsersPage.openUserDetails(fallbackCustomer.email);
      await adminUsersPage.activateOpenedUser();
      customerPhone = fallbackCustomer.phone;
      await adminUsersPage.openUserList();
    }

    await adminUsersPage.openUserDetails(agent.email);
    await adminUsersPage.activateOpenedUser();
    await adminUsersPage.reloadAndVerifyStillActive();
    await adminUsersPage.logoutViaUI();
  });

  test('SMK-03: Verify System login and 2000 Tk deposit to Agent @smoke', async () => {
    await loginPage.loginWithoutOtp(CREDENTIALS.SYSTEM.email, CREDENTIALS.SYSTEM.password);
    await cashInPage.open();
    await cashInPage.performCashIn(agent.phone, AMOUNTS.SYSTEM_DEPOSIT_TO_AGENT);
    await cashInPage.verifyTransactionSuccess();
    await cashInPage.logoutViaUI();
  });

  test('SMK-04: Verify Agent OTP login and initial 2000 Tk balance @smoke', async () => {
    await loginPage.loginWithOtp(agent.email, agent.password);
    await profilePage.open();
    await profilePage.verifyExactBalance(AMOUNTS.SYSTEM_DEPOSIT_TO_AGENT);
  });

  test('SMK-05: Verify Agent deposits 500 Tk to existing Customer and balance updates @smoke', async () => {
    await cashInPage.open();
    await cashInPage.performCashIn(customerPhone, AMOUNTS.AGENT_DEPOSIT_TO_CUSTOMER);
    await cashInPage.verifyTransactionSuccess();

    await profilePage.open();
    const updatedBalance = await profilePage.getBalance();
    expect([1500, 1512.5]).toContain(updatedBalance);
  });

  test('SMK-06: Verify Self Statement displays transactions and exports CSV @smoke', async () => {
    await selfStatementPage.open();
    await selfStatementPage.verifyTransactionRecordVisible(customerPhone, AMOUNTS.AGENT_DEPOSIT_TO_CUSTOMER);

    const { filePath, data } = await selfStatementPage.exportTableToCsv();
    expect(path.basename(filePath)).toBe(getSelfStatementCsvFileName());
    expect(fs.existsSync(filePath)).toBeTruthy();
    expect(data.rows.length).toBeGreaterThanOrEqual(2);

    await selfStatementPage.logoutViaUI();
  });
});
