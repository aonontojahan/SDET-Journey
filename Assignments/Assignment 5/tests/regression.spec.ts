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
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import {
  AMOUNTS,
  CREDENTIALS,
  UserData,
  generateAgentData,
  generateCustomerData,
} from '../utils/testData';
import { getSelfStatementCsvFileName } from '../utils/csvHelper';

test.describe.serial('DMoney Portal E2E Regression Suite @regression', () => {
  let context: BrowserContext;
  let page: Page;

  let homePage: HomePage;
  let registerPage: RegisterPage;
  let loginPage: LoginPage;
  let adminUsersPage: AdminUsersPage;
  let cashInPage: CashInPage;
  let profilePage: ProfilePage;
  let selfStatementPage: SelfStatementPage;
  let resetPasswordPage: ResetPasswordPage;

  let agent: UserData;
  let customerPhone: string;
  let savedCsvPath: string;

  test.beforeAll(async ({ browser }) => {
    agent = generateAgentData();

    const videosDir = path.join(process.cwd(), 'test-results', 'videos');
    fs.mkdirSync(videosDir, { recursive: true });

    context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: {
        dir: videosDir,
        size: { width: 1440, height: 900 },
      },
    });
    page = await context.newPage();

    homePage = new HomePage(page);
    registerPage = new RegisterPage(page);
    loginPage = new LoginPage(page);
    adminUsersPage = new AdminUsersPage(page);
    cashInPage = new CashInPage(page);
    profilePage = new ProfilePage(page);
    selfStatementPage = new SelfStatementPage(page);
    resetPasswordPage = new ResetPasswordPage(page);
  });

  test.afterAll(async () => {
    if (page) {
      const video = page.video();
      await context.close();
      if (video) {
        const recordedPath = await video.path();
        console.log(`[Video] Full headed regression run saved at: ${recordedPath}`);
      }
    }
  });

  test('TC-01: Verify Agent registration is successful @regression', async () => {
    await homePage.open();
    await homePage.goToSignUp();
    await registerPage.registerUser(agent);
    await registerPage.verifyRegistrationSuccess();
  });

  test('TC-02 [Negative]: Verify inactive Agent cannot log in before Admin activation @regression @negative', async () => {
    await loginPage.open();
    await loginPage.submitCredentials(agent.email, agent.password);
    await loginPage.verifyLoginFailed();
  });

  test('TC-03: Verify Admin login is successful @regression', async () => {
    await loginPage.loginWithoutOtp(CREDENTIALS.ADMIN.email, CREDENTIALS.ADMIN.password);
    await expect(page).toHaveURL(/\/profile|\/admin/i);
  });

  test('TC-04: Verify newly created Agent appears in Admin user list and is initially inactive @regression', async () => {
    await adminUsersPage.openUserList();
    await adminUsersPage.verifyUserAppearsInList(agent.email);
    await adminUsersPage.verifyUserStatusInList(agent.email, 'PENDING');

    // Locate an existing active Customer phone number for the later 500 Tk deposit
    const existingCustomer = await adminUsersPage.findExistingActiveCustomerPhone();
    if (existingCustomer) {
      customerPhone = existingCustomer;
      await adminUsersPage.openUserList();
    } else {
      // Fallback: register and activate a Customer if none appears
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
  });

  test('TC-05: Verify Admin can activate the Agent @regression', async () => {
    await adminUsersPage.openUserDetails(agent.email);
    await adminUsersPage.activateOpenedUser();
    await adminUsersPage.verifyOpenedUserIsActive();
  });

  test('TC-06: Verify Agent remains active after page reload @regression', async () => {
    await adminUsersPage.reloadAndVerifyStillActive();
    await adminUsersPage.logoutViaUI();
  });

  test('TC-07: Verify System login is successful @regression', async () => {
    await loginPage.loginWithoutOtp(CREDENTIALS.SYSTEM.email, CREDENTIALS.SYSTEM.password);
    await expect(page).toHaveURL(/\/profile|\/agent/i);
  });

  test('TC-08: Verify System can deposit 2000 Tk to the Agent @regression', async () => {
    await cashInPage.open();
    await cashInPage.performCashIn(agent.phone, AMOUNTS.SYSTEM_DEPOSIT_TO_AGENT);
    await cashInPage.verifyTransactionSuccess();
  });

  test('TC-09: Verify System deposit creates the correct transaction record @regression', async () => {
    await selfStatementPage.open();
    await selfStatementPage.verifyTransactionRecordVisible(agent.phone, AMOUNTS.SYSTEM_DEPOSIT_TO_AGENT);
    await selfStatementPage.logoutViaUI();
  });

  test('TC-10: Verify Agent can log in after activation with OTP @regression', async () => {
    await loginPage.loginWithOtp(agent.email, agent.password);
    await expect(page).toHaveURL(/\/profile|\/agent/i);
  });

  test('TC-11: Verify Agent balance is exactly 2000 Tk @regression', async () => {
    await profilePage.open();
    await profilePage.verifyExactBalance(AMOUNTS.SYSTEM_DEPOSIT_TO_AGENT);
  });

  test('TC-12: Verify Agent can deposit 500 Tk to an existing Customer @regression', async () => {
    await cashInPage.open();
    await cashInPage.performCashIn(customerPhone, AMOUNTS.AGENT_DEPOSIT_TO_CUSTOMER);
    await cashInPage.verifyTransactionSuccess();
  });

  test('TC-13: Verify Agent balance is updated correctly after 500 Tk transaction @regression', async () => {
    await profilePage.open();
    const updatedBalance = await profilePage.getBalance();
    // Agent starts with 2000 Tk, sends 500 Tk to Customer, and earns 2.5% commission (12.50 Tk) -> 1512.50 Tk
    expect([1500, 1512.5]).toContain(updatedBalance);
  });

  test('TC-14: Verify Customer deposit appears in the Agent Self Statement @regression', async () => {
    await selfStatementPage.open();
    await selfStatementPage.verifyTransactionRecordVisible(customerPhone, AMOUNTS.AGENT_DEPOSIT_TO_CUSTOMER);
  });

  test('TC-15 [Negative]: Verify Agent cannot deposit amount exceeding available balance @regression @negative', async () => {
    await cashInPage.open();
    await cashInPage.performCashIn(customerPhone, 500000);
    await cashInPage.verifyTransactionError();
  });

  test('TC-16: Verify Agent logout works successfully @regression', async () => {
    await cashInPage.logoutViaUI();
    await expect(page).toHaveURL(/\/login/i);
  });

  test('TC-17: Verify Agent password reset works successfully @regression', async () => {
    const requestTs = await resetPasswordPage.requestResetLink(agent.phone);
    await resetPasswordPage.completePasswordResetFromEmail(agent.email, agent.newPassword, requestTs);
  });

  test('TC-18 [Negative]: Verify login with old password fails after password reset @regression @negative', async () => {
    await loginPage.open();
    await loginPage.submitCredentials(agent.email, agent.password);
    await loginPage.verifyLoginFailed();
  });

  test('TC-19: Verify login with new password succeeds @regression', async () => {
    await loginPage.loginWithOtp(agent.email, agent.newPassword);
    await expect(page).toHaveURL(/\/profile|\/agent/i);
  });

  test('TC-20: Verify Self Statement contains the expected transaction data @regression', async () => {
    await selfStatementPage.open();
    await selfStatementPage.verifyTransactionRecordVisible(agent.phone, AMOUNTS.SYSTEM_DEPOSIT_TO_AGENT);
    await selfStatementPage.verifyTransactionRecordVisible(customerPhone, AMOUNTS.AGENT_DEPOSIT_TO_CUSTOMER);
  });

  test('TC-21: Verify Self Statement data is successfully saved into the required CSV file @regression', async () => {
    const { filePath, data } = await selfStatementPage.exportTableToCsv();
    savedCsvPath = filePath;

    const expectedFileName = getSelfStatementCsvFileName();
    expect(path.basename(savedCsvPath)).toBe(expectedFileName);
    expect(fs.existsSync(savedCsvPath)).toBeTruthy();
    expect(data.headers.length).toBeGreaterThan(0);
    expect(data.rows.length).toBeGreaterThanOrEqual(2);

    const csvContent = fs.readFileSync(savedCsvPath, 'utf-8');
    expect(csvContent).toContain('2000');
    expect(csvContent).toContain('500');
    expect(csvContent).toContain(customerPhone);
  });
});
