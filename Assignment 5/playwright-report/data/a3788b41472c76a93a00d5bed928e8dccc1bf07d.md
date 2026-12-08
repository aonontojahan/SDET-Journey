# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: completeE2EAssignment.spec.ts >> complete DMoney E2E: register agent → activate → system deposit → agent login → transactions → password change → self statement
- Location: tests\completeE2EAssignment.spec.ts:55:1

# Error details

```
Error: Cash in failed: To account is not active. Please contact admin.
```

# Page snapshot

```yaml
- generic [active] [ref=f18e1]:
  - generic [ref=f18e2]:
    - banner [ref=f18e3]:
      - generic [ref=f18e4]:
        - paragraph [ref=f18e6]: Agent Dashboard
        - button "Balance" [ref=f18e7] [cursor=pointer]
        - generic [ref=f18e11] [cursor=pointer]:
          - generic [ref=f18e12]: A
          - generic [ref=f18e13]:
            - paragraph [ref=f18e14]: Xander
            - paragraph [ref=f18e15]: Agent
    - navigation [ref=f18e18]:
      - generic [ref=f18e20]:
        - generic [ref=f18e21]:
          - generic [ref=f18e22]: D
          - generic [ref=f18e23]:
            - paragraph [ref=f18e24]: dMoney
            - paragraph [ref=f18e25]: QA PRACTICE LAB
        - generic [ref=f18e27]:
          - generic [ref=f18e28]: A
          - generic [ref=f18e29]:
            - paragraph [ref=f18e30]: Logged in as
            - paragraph [ref=f18e31]: Agent
        - paragraph [ref=f18e33]: Navigation
        - list [ref=f18e34]:
          - link "Cash In" [ref=f18e35] [cursor=pointer]:
            - /url: /agent/cash-in
          - link "Payment" [ref=f18e41] [cursor=pointer]:
            - /url: /agent/payment
          - link "Self Statement" [ref=f18e47] [cursor=pointer]:
            - /url: /agent/self-statement
        - generic [ref=f18e54]:
          - link "My Profile" [ref=f18e55] [cursor=pointer]:
            - /url: /profile
          - paragraph [ref=f18e64]: dMoney v2.0 · QA Platform
    - main [ref=f18e65]:
      - generic [ref=f18e67]:
        - generic [ref=f18e72]:
          - paragraph [ref=f18e73]: Cash In
          - paragraph [ref=f18e74]: Deposit funds into a customer's wallet
        - generic [ref=f18e78]:
          - generic [ref=f18e79]:
            - generic [ref=f18e80]:
              - text: Customer Phone Number
              - generic [aria-hidden] [ref=f18e81]: "*"
            - generic [ref=f18e82]:
              - textbox "Customer Phone Number" [ref=f18e83]:
                - /placeholder: Enter customer's phone number
                - text: "01692692548"
              - group [aria-hidden]:
                - generic: Customer Phone Number *
          - generic [ref=f18e84]:
            - generic [ref=f18e85]:
              - text: Amount (BDT)
              - generic [aria-hidden] [ref=f18e86]: "*"
            - generic [ref=f18e87]:
              - spinbutton "Amount (BDT)" [ref=f18e88]: "500"
              - group [aria-hidden]:
                - generic: Amount (BDT) *
          - alert [ref=f18e89]:
            - generic [ref=f18e93]: To account is not active. Please contact admin.
          - button "Cash In →" [ref=f18e94] [cursor=pointer]
  - alert [ref=f18e95]
```

# Test source

```ts
  67  |     // ===== STEP 2: Login as Admin =====
  68  |     const loginPage = new LoginPage(page);
  69  |     await loginPage.goto();
  70  |     await loginPage.login(admin.emailOrPhone, admin.password);
  71  |     await expect(page).toHaveURL('/profile');
  72  |     console.log('Step 2 done: Admin logged in');
  73  | 
  74  |     // ===== STEP 3: Admin activates the agent =====
  75  |     const adminUsersPage = new AdminUsersPage(page);
  76  |     await adminUsersPage.goto();
  77  |     await adminUsersPage.searchByEmail(testAgent.email);
  78  |     adminUsersPage.setSearchEmail(testAgent.email);
  79  |     const row = await adminUsersPage.getFirstRow();
  80  |     await expect(row).toBeVisible({ timeout: 10000 });
  81  |     const idCell = row.locator('td').first();
  82  |     const agentId = (await idCell.textContent().catch(() => ''))?.trim();
  83  |     await page.goto(`/admin/users/${agentId}`);
  84  |     await page.waitForLoadState('networkidle');
  85  |     const editBtn = page.getByRole('button', { name: 'Edit User' });
  86  |     await Promise.all([page.waitForLoadState('networkidle'), editBtn.click()]);
  87  |     const statusFormControl = page.locator('.MuiFormControl-root').filter({ hasText: 'Account Status' });
  88  |     const statusDropdown = statusFormControl.getByRole('combobox');
  89  |     await statusDropdown.click();
  90  |     await page.getByRole('option', { name: 'Active', exact: true }).click();
  91  |     const saveBtn = page.getByRole('button', { name: 'Save Changes' });
  92  |     await Promise.all([page.waitForResponse(r => (r.request().method() === 'PUT' || r.request().method() === 'PATCH') && r.url().includes('/user')), saveBtn.click()]);
  93  |     await page.waitForLoadState('networkidle');
  94  |     await expect(statusFormControl).toContainText('Active', { timeout: 10000 });
  95  |     console.log('Step 3 done: Agent activated');
  96  |     console.log('Waiting for activation to propagate...');
  97  |     await adminUsersPage.waitForActiveStatus(30000);
  98  |     console.log('Verified agent is ACTIVE in system');
  99  | 
  100 |     // ===== STEP 4: Login as System =====
  101 |     await context.clearCookies();
  102 |     await page.goto('/login');
  103 |     await page.waitForLoadState('networkidle');
  104 |     await loginPage.login(system.emailOrPhone, system.password);
  105 |     await expect(page).toHaveURL('/profile');
  106 |     console.log('Step 4 done: System logged in');
  107 | 
  108 |     // ===== STEP 5: System deposits 2000 Tk into agent =====
  109 |     const cashInPage = new SystemCashInPage(page);
  110 |     await cashInPage.goto();
  111 |     await cashInPage.cashIn(testAgent.phone, 2000);
  112 |     await page.waitForTimeout(3000);
  113 |     const errorVisible = await cashInPage.errorAlert.isVisible().catch(() => false);
  114 |     if (errorVisible) {
  115 |         const errorText = await cashInPage.errorAlert.textContent();
  116 |         throw new Error(`Deposit failed: ${errorText}`);
  117 |     }
  118 |     await expect(cashInPage.successMessage).toBeVisible({ timeout: 15000 });
  119 |     await expect(cashInPage.transactionId).toBeVisible();
  120 |     console.log('Step 5 done: Deposit successful for', testAgent.phone);
  121 | 
  122 |     // ===== STEP 6: Register customer first =====
  123 |     const testCustomer = generateTestCustomer();
  124 |     const signUpPage2 = new SignUpPage(page);
  125 |     await signUpPage2.goto();
  126 |     await signUpPage2.register(testCustomer);
  127 |     await expect(signUpPage2.successMessage).toBeVisible({ timeout: 15000 });
  128 |     console.log('Step 6 done: Registered customer', testCustomer.email);
  129 | 
  130 |     // ===== STEP 7: Login as Agent with OTP =====
  131 |     await context.clearCookies();
  132 |     await page.goto('/login');
  133 |     await page.waitForLoadState('networkidle');
  134 |     const loginTime = Date.now();
  135 |     await loginPage.login(testAgent.phone, testAgent.password);
  136 |     const otpRequired = await Promise.race([
  137 |         loginPage.otpInput.waitFor().then(() => true),
  138 |         page.waitForURL('/profile').then(() => false),
  139 |     ]);
  140 |     if (otpRequired) {
  141 |         console.log('OTP required, fetching from Gmail...');
  142 |         const otp = await extractOTP(loginTime);
  143 |         console.log('OTP received:', otp);
  144 |         await loginPage.verifyOtp(otp);
  145 |     }
  146 |     await expect(page).toHaveURL('/profile');
  147 |     console.log('Step 7 done: Agent logged in successfully with OTP');
  148 | 
  149 |     // ===== STEP 8: Verify Agent balance is 2000 Tk =====
  150 |     const agentProfilePage = new AgentProfilePage(page);
  151 |     await agentProfilePage.goto();
  152 |     const balance = await agentProfilePage.expectBalance(2000);
  153 |     console.log('Step 8 done: Agent balance verified:', balance, 'BDT');
  154 | 
  155 |     // ===== STEP 9: Agent deposits 500 Tk to customer via Cash In =====
  156 |     const agentCashInPage = new SystemCashInPage(page);
  157 |     await agentCashInPage.goto();
  158 |     await agentProfilePage.goto();
  159 |     const balanceBefore = await agentProfilePage.getBalance();
  160 |     console.log('Agent balance before transfer:', balanceBefore, 'BDT');
  161 |     await agentCashInPage.goto();
  162 |     await agentCashInPage.cashIn(testCustomer.phone, 500);
  163 |     await page.waitForTimeout(3000);
  164 |     const cashInErrorVisible = await agentCashInPage.errorAlert.isVisible().catch(() => false);
  165 |     if (cashInErrorVisible) {
  166 |         const errorText = await agentCashInPage.errorAlert.textContent();
> 167 |         throw new Error(`Cash in failed: ${errorText}`);
      |               ^ Error: Cash in failed: To account is not active. Please contact admin.
  168 |     }
  169 |     await expect(agentCashInPage.successMessage).toBeVisible({ timeout: 15000 });
  170 |     await expect(agentCashInPage.transactionId).toBeVisible();
  171 |     console.log('Step 9 done: Agent deposited 500 Tk to customer', testCustomer.phone);
  172 | 
  173 |     // ===== STEP 10: Verify Agent balance decreased by 500 Tk =====
  174 |     await agentProfilePage.goto();
  175 |     const balanceAfter = await agentProfilePage.getBalance();
  176 |     console.log('Agent balance after transfer:', balanceAfter, 'BDT');
  177 |     const expectedAfter = balanceBefore - 500;
  178 |     const actualAfter = parseFloat(balanceAfter);
  179 |     if (Math.abs(actualAfter - expectedAfter) > 20) {
  180 |         throw new Error(`Expected balance ~${expectedAfter}, got ${actualAfter}`);
  181 |     }
  182 |     console.log('Step 10 done: Agent balance verified (decreased by ~500 Tk):', balanceAfter, 'BDT');
  183 | 
  184 |     // ===== STEP 11: Change Agent account password =====
  185 |     console.log('Step 11: Changing agent password...');
  186 |     await agentProfilePage.goto();
  187 |     await page.goto('/agent/change-password');
  188 |     await page.waitForLoadState('networkidle');
  189 |     console.log('Navigated directly to change password page');
  190 |     const passwordInputs = page.locator('input[type="password"]');
  191 |     const pwdCount = await passwordInputs.count();
  192 |     console.log('Password type inputs found:', pwdCount);
  193 |     if (pwdCount >= 1) { await passwordInputs.nth(0).fill('5678'); console.log('Filled New Password field with 5678'); }
  194 |     if (pwdCount >= 2) { await passwordInputs.nth(1).fill('5678'); console.log('Filled Confirm New Password field with 5678'); }
  195 |     const changePasswordBtn = page.getByRole('button', { name: /CHANGE PASSWORD/i });
  196 |     if (await changePasswordBtn.isVisible()) {
  197 |         await changePasswordBtn.click();
  198 |         await page.waitForLoadState('networkidle');
  199 |         console.log('Clicked CHANGE PASSWORD button');
  200 |     } else {
  201 |         const buttons = page.getByRole('button');
  202 |         let clicked = false;
  203 |         for (let i = 0; i < (await buttons.count()); i++) {
  204 |             const btnText = await buttons.nth(i).textContent();
  205 |             if (btnText?.toUpperCase().includes('CHANGE') && btnText?.toUpperCase().includes('PASSWORD')) {
  206 |                 await buttons.nth(i).click();
  207 |                 await page.waitForLoadState('networkidle');
  208 |                 clicked = true;
  209 |                 console.log('Clicked CHANGE PASSWORD button');
  210 |                 break;
  211 |             }
  212 |         }
  213 |         if (!clicked) { console.log('Could not find CHANGE PASSWORD button'); }
  214 |     }
  215 |     console.log('Step 11 done: Agent password changed to 5678');
  216 | 
  217 |     // ===== STEP 12: Verify Agent cannot log in with old password =====
  218 |     console.log('Step 12: Verifying old password does not work...');
  219 |     await context.clearCookies();
  220 |     await page.goto('/login');
  221 |     await page.waitForLoadState('networkidle');
  222 |     await loginPage.login(testAgent.phone, testAgent.password);
  223 |     const oldPasswordFailed = await Promise.race([
  224 |         page.waitForURL('/login', { timeout: 5000 }),
  225 |         page.getByText(/invalid login|invalid credentials|incorrect password/i).isVisible().then(v => v),
  226 |     ]);
  227 |     if (!oldPasswordFailed) { throw new Error('Old password still works - password change failed!'); }
  228 |     console.log('Step 12 done: Old password correctly rejected');
  229 | 
  230 |     // ===== STEP 13: Log in using newly reset password =====
  231 |     console.log('Step 13: Logging in with new password...');
  232 |     await loginPage.login(testAgent.phone, '5678');
  233 |     const newPasswordSuccess = await Promise.race([
  234 |         page.waitForURL('/profile', { timeout: 10000 }),
  235 |         page.getByText(/welcome|dashboard|profile/i).isVisible().then(v => v),
  236 |     ]);
  237 |     if (!newPasswordSuccess) { throw new Error('Failed to login with new password!'); }
  238 |     console.log('Step 13 done: Agent logged in with new password 5678');
  239 | 
  240 |     // ===== STEP 14: Navigate to Self Statement section =====
  241 |     console.log('Step 14: Navigating to Self Statement...');
  242 |     await page.goto('/self-statement');
  243 |     await page.waitForLoadState('networkidle');
  244 | 
  245 |     // ===== STEP 15: Extract all data from Self Statement table =====
  246 |     console.log('Step 15: Extracting Self Statement data...');
  247 |     await page.waitForSelector('table tbody tr', { timeout: 10000 });
  248 |     const headers: string[] = [];
  249 |     const headerCells = page.locator('table thead th');
  250 |     const headerCount = await headerCells.count();
  251 |     for (let i = 0; i < headerCount; i++) {
  252 |         const h = await headerCells.nth(i).textContent();
  253 |         headers.push(h?.trim() || `Column ${i + 1}`);
  254 |     }
  255 |     const rows: string[][] = [];
  256 |     const rowElements = page.locator('table tbody tr');
  257 |     const rowCount = await rowElements.count();
  258 |     for (let r = 0; r < rowCount; r++) {
  259 |         const rowData: string[] = [];
  260 |         const cellElements = rowElements.nth(r).locator('td');
  261 |         const cellCount = await cellElements.count();
  262 |         for (let c = 0; c < cellCount; c++) {
  263 |             const cText = await cellElements.nth(c).textContent();
  264 |             rowData.push(cText?.trim() || '');
  265 |         }
  266 |         rows.push(rowData);
  267 |     }
```