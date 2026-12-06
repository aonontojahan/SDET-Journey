# dMoney UI Automation

This project tests the [dMoney portal](https://dmoneyportal.roadtocareer.net) with [Playwright](https://playwright.dev) and TypeScript. dMoney is a practice platform for mobile financial services.

> **WARNING:** Some tests change data on the live portal. One full run does these actions:
>
> - It sends two OTP emails.
> - The agent deposits ৳50 into the customer account.
> - The customer sends ৳50 and pays a ৳5 fee.
>
> Use test accounts only.

## What the automation covers

| Spec file | Test | Type | Smoke |
|---|---|---|---|
| `userlogin.spec.ts` | Admin login | Positive | Yes |
| `userlogin.spec.ts` | Customer login with OTP | Positive | Yes |
| `userlogin.spec.ts` | Agent login with OTP | Positive | Yes |
| `useradmin.spec.ts` | Admin searches users by the Agent role | Positive | Yes |
| `agentCashin.spec.ts` | Agent cash in is successful | Positive | Yes |
| `agentCashin.spec.ts` | Cash in to a non-customer account fails | Negative | No |
| `sendmoney.spec.ts` | Send money is successful | Positive | Yes |
| `sendmoney.spec.ts` | Send money to a non-customer account fails | Negative | No |

The smoke suite has 6 tests. The regression suite has all 8 tests.

## Setup

### Requirements

- Node.js (a current LTS release)
- Access to the Gmail mailbox that receives the OTP emails for the customer and the agent
- Access to the dMoney portal

### Install

1. Install the packages.

   ```bash
   npm install
   ```

2. Install the Chromium browser.

   ```bash
   npx playwright install chromium
   ```

3. Copy `.env.example` to `.env`.

   ```bash
   cp .env.example .env
   ```

### Get a Gmail access token

The login tests read the OTP from Gmail through the Gmail API.

1. Open the [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground).
2. Select the scope `https://www.googleapis.com/auth/gmail.readonly`.
3. Click **Authorize APIs**.
4. Sign in with the mailbox that receives the OTP emails.
5. Click **Exchange authorization code for tokens**.
6. Copy the access token.
7. Put the token in `.env`. Do not add the word `Bearer`.

   ```
   GMAIL_API_TOKEN=<gmail_access_token>
   ```

**NOTE:** The access token expires after about 1 hour. Get a new token when Gmail returns `401 Invalid Credentials`.

**CAUTION:** The `.env` file and the `session/` folder contain access tokens. Do not commit them. Git ignores both.

### Test accounts

The account numbers and passwords are at the top of [tests/userlogin.spec.ts](tests/userlogin.spec.ts). The transaction data is in each spec file. Change these values to use your own accounts.

## Run the tests

| Goal | Command |
|---|---|
| Regression suite (all tests) | `npm test` |
| Smoke suite | `npm run test:smoke` |
| Smoke suite without npm | `npx playwright test --grep "@smoke"` |
| Logins only | `npx playwright test tests/userlogin.spec.ts` |
| Open the last HTML report | `npx playwright show-report` |

The browser window is visible during a run, because `headless` is `false` in [playwright.config.ts](playwright.config.ts).

**NOTE:** In PowerShell, you must put quotes around `"@smoke"`.

### Run order

The files run in this order:

```
userlogin → useradmin → agentCashin → sendmoney
```

Each file depends on the file before it. If one test fails, Playwright skips all later files. The tests run one at a time.

### Run one file or one test

**CAUTION:** Playwright also runs all the files that your file depends on. For example, a run of `sendmoney.spec.ts` also does the logins and a real cash in.

To run only the selected file, add `--no-deps`:

```bash
npx playwright test tests/sendmoney.spec.ts --no-deps
```

To run only the negative tests:

```bash
npx playwright test --no-deps -g "non-customer"
```

With `--no-deps`, the saved sessions must exist and must be valid. Run the logins first.

## How it works

### Sessions

The login tests save each session to a file. The other tests load the file, so they do not log in again.

| Session file | Saved by | Used by |
|---|---|---|
| `session/customer.json` | Customer login | `sendmoney.spec.ts` |
| `session/agent.json` | Agent login | `agentCashin.spec.ts` |
| `session/admin.json` | Admin login | `useradmin.spec.ts` |

Each spec file selects its session:

```ts
test.use({ storageState: 'session/customer.json' });
```

**NOTE:** A session expires. The customer session lasts 1 hour. Run the logins again to get new sessions.

### Login and OTP

1. The test records the time.
2. The test enters the account and the password.
3. If the portal shows the OTP screen, [utils/readMail.ts](utils/readMail.ts) reads Gmail every 3 seconds, for a maximum of 60 seconds.
4. The utility accepts only an OTP email that arrives after the recorded time. This prevents the use of an old OTP.
5. The utility takes the first 4-digit number from the email snippet.
6. The test makes sure that the portal shows `/profile`.
7. The test saves the session.

The admin login has no OTP. The same function handles both cases.

**NOTE:** The time check compares your computer clock with the Gmail clock. Keep your computer clock correct.

### Project structure

```
.
├── pages/                  Page objects: locators and actions
│   ├── login.pom.ts
│   ├── adminuser.pom.ts
│   ├── agentcashin.pom.ts
│   └── sendmoney.pom.ts
├── tests/                  Test cases and assertions
│   ├── userlogin.spec.ts
│   ├── useradmin.spec.ts
│   ├── agentCashin.spec.ts
│   └── sendmoney.spec.ts
├── utils/
│   └── readMail.ts         Reads the OTP from Gmail
├── session/                Saved sessions (created by the logins)
├── playwright.config.ts    Base URL, run order, smoke filter
├── .env.example            Template for .env
└── package.json            npm scripts
```

The project uses the Page Object Model. Put locators and actions in `pages/`. Put test data and assertions in `tests/`.

## Add a test

1. Add the locators and actions to a page object in `pages/`.
2. Add the test to a spec file in `tests/`.
3. Select the session with `test.use`, if the test needs a login.
4. For a smoke test, add the tag:

   ```ts
   test('my new test', { tag: '@smoke' }, async ({ page }) => {
       // ...
   });
   ```

5. For a new spec file, add the file name (without `.spec.ts`) to the `order` list in `playwright.config.ts`. A file that is not in the list does not run.

**NOTE:** Keep the `grep` line in `playwright.config.ts`. The `--grep` option does not filter the files that other files depend on. The `grep` line applies the smoke filter to those files.

## Known issue

**Admin user search by role shows only the first 50 users** (found on 28 November 2026).

1. Log in as admin and open **User List**.
2. Select **Search by Role**, then **Agent**, and click **Search**.
3. With 10 rows on each page, go to page 6.

- **Expected result:** The page shows agents 51 to 60.
- **Actual result:** The page shows "No users found", although the total is more than 1,500.

The test `useradmin.spec.ts` examines only the 50 users that the table can show. It passes while this issue exists.

## Troubleshooting

| Problem | Cause | Solution |
|---|---|---|
| `401 Invalid Credentials` from Gmail | The access token expired. | Get a new token and update `.env`. |
| `GMAIL_API_TOKEN is not set in .env` | The `.env` file or the value is missing. | Do the setup steps. |
| `No new OTP mail arrived` | The wrong mailbox, a late email, or a wrong computer clock. | Examine the mailbox and the clock. Then run the test again. |
| A session file is not found | No login ran before the test. | Run the logins. |
| The test shows the login page, or a locator times out | The session expired. | Run the logins again. |
| Later tests are skipped | An earlier test failed. | Correct the first failure. |
| A negative test fails after a data change | The "non-customer" number is now registered. | Use a number that is not registered. |
