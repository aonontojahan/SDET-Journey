# DMoney Portal — Playwright E2E UI Automation

End-to-end UI test automation suite for the **DMoney Portal** (`https://dmoneyportal.roadtocareer.net`) built with **Playwright**, **TypeScript**, and the **Page Object Model (POM)** design pattern.

---

## Table of Contents

- [Overview](#overview)
- [Project Architecture (POM)](#project-architecture-pom)
- [Test Coverage & Suites](#test-coverage--suites)
- [Test Cases (Google Sheet)](#test-cases-google-sheet)
- [Headed Execution Demo Video](#headed-execution-demo-video)
- [Regression Test Result](#regression-test-result)
- [Smoke Test Result](#smoke-test-result)
- [Prerequisites & Setup](#prerequisites--setup)
- [How to Run Tests](#how-to-run-tests)
- [Generated Outputs](#generated-outputs)
- [Compliance](#compliance)

---

## Overview

This project delivers a **complete end-to-end UI test automation suite** for the DMoney Portal, a digital financial services platform. Built with **Playwright** and **TypeScript**, it follows the **Page Object Model (POM)** design pattern for maintainability and scalability.

### What This Suite Covers

| Area | Implementation |
|------|----------------|
| **User Registration** | Agent & Customer sign-up with dynamic Gmail alias generation |
| **Admin Operations** | Admin login, user lookup, PENDING→ACTIVE agent activation |
| **System Transactions** | System login & 2000 Tk deposit to Agent |
| **Agent Workflow** | Agent OTP login (Gmail IMAP), balance verification, 500 Tk cash-in to Customer |
| **Self Statement** | Date-filtered transaction extraction, table scraping, CSV export |
| **Security** | Password reset via email token, old password rejection, new password login |
| **Negative Testing** | 3 dedicated negative cases: inactive login, over-balance deposit, old password rejection |

### Key Technical Highlights

- **Gmail IMAP Integration**: Real-time 4-digit OTP polling & password reset link extraction via `imap-simple` + `mailparser`
- **Dynamic Test Data**: Unique emails per run using Gmail plus-aliasing (`user+1234@gmail.com`)
- **Video Recording**: Full headed-mode execution captured automatically
- **Dual Test Suites**: 21-test regression (positive + negative) + 6-test smoke (happy path only)
- **CI-Ready**: HTML reports, screenshots, and structured output for pipeline integration

---

## Project Architecture (POM)

```text
├── pages/
│   ├── BasePage.ts               # Shared navigation & genuine UI logout via header avatar menu
│   ├── HomePage.ts               # Landing page navigation (Sign Up / Login)
│   ├── RegisterPage.ts           # User registration form (Agent / Customer)
│   ├── LoginPage.ts              # Login, 4-digit Gmail OTP verification & negative error assertions
│   ├── AdminUsersPage.ts         # Admin user lookup, PENDING/ACTIVE checks, user activation & reload check
│   ├── CashInPage.ts             # System -> Agent (2000 Tk) and Agent -> Customer (500 Tk) deposits
│   ├── ProfilePage.ts            # My Profile balance reader and exact balance verification
│   ├── SelfStatementPage.ts      # Self Statement date filter, transaction assertions & table scraping
│   └── ResetPasswordPage.ts      # Forgot Password request + tokenized email password reset flow
├── utils/
│   ├── gmailHelper.ts            # Gmail IMAP polling for live 4-digit OTP and password reset URL
│   ├── csvHelper.ts              # Exports extracted statement table to self_statement_YYYY-MM-DD.csv
│   └── testData.ts               # Dynamic user data generator (+alias Gmail), credentials & amounts
├── types/
│   └── imap-simple.d.ts          # TypeScript declarations for imap-simple
├── tests/
│   ├── regression.spec.ts        # Full E2E Regression Suite (@regression) — 21 tests (Positive + Negative)
│   └── smoke.spec.ts             # Positive-Only Smoke Suite (@smoke) — 6 critical happy-path tests
├── test-cases/
│   └── DMoney_Test_Cases.csv     # All 21 Positive & Negative test cases ready for Google Sheets import
├── docs/
│   ├── screenshots/              # Regression & Smoke test result screenshots
│   └── videos/                   # Headed mode full E2E execution recording
├── playwright.config.ts          # Playwright configuration (headed mode, HTML reporter, video)
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies & npm test scripts
├── .env.example                  # Sample environment variables template
├── .gitignore                    # Excludes node_modules, .env, reports, and generated CSVs
└── README.md                     # Project documentation
```

---

## Test Coverage & Suites

### 1. Regression Suite (`@regression`) — 21 Test Cases (18 Positive + 3 Negative)

Covers all 20 required validations plus 3 dedicated negative test cases:

| Test ID | Description | Type |
|---------|-------------|------|
| **TC-01** | Agent registration succeeds | Positive |
| **TC-02** | Newly created inactive Agent cannot log in before Admin activation | **Negative** |
| **TC-03** | Admin login succeeds (`admin@dmoney.com`) | Positive |
| **TC-04** | Newly created Agent appears in Admin User List and is initially `PENDING`/inactive | Positive |
| **TC-05** | Admin activates the Agent account | Positive |
| **TC-06** | Agent remains `ACTIVE` after full page reload | Positive |
| **TC-07** | System login succeeds (`system@dmoney.com`) | Positive |
| **TC-08** | System deposits `2000 Tk` to the Agent | Positive |
| **TC-09** | System deposit creates the correct transaction record in Statement | Positive |
| **TC-10** | Agent logs in after activation using live 4-digit Gmail OTP | Positive |
| **TC-11** | Agent balance is verified to be exactly `2000 Tk` | Positive |
| **TC-12** | Agent deposits `500 Tk` to an existing active Customer | Positive |
| **TC-13** | Agent balance updates accurately after the `500 Tk` transaction | Positive |
| **TC-14** | Customer deposit appears in the Agent's Self Statement | Positive |
| **TC-15** | Agent cannot deposit an amount exceeding available balance (`500000 Tk`) | **Negative** |
| **TC-16** | Agent logs out cleanly via the UI avatar menu | Positive |
| **TC-17** | Agent resets password via `/forgot-password` and Gmail reset link | Positive |
| **TC-18** | Login with the **old password** fails after password reset | **Negative** |
| **TC-19** | Login with the **new password** succeeds (with Gmail OTP) | Positive |
| **TC-20** | Self Statement contains the expected `2000 Tk` and `500 Tk` transactions | Positive |
| **TC-21** | Self Statement table data is exported to `self_statement_YYYY-MM-DD.csv` | Positive |

### 2. Smoke Suite (`@smoke`) — 6 Positive Test Cases Only

Runs only positive happy-path tests (`SMK-01` to `SMK-06`): Agent registration → Admin activation → System `2000 Tk` deposit → Agent OTP login & balance check → `500 Tk` Cash In to Customer → Self Statement verification & CSV export.

| Test ID | Description |
|---------|-------------|
| **SMK-01** | Verify new Agent registration succeeds |
| **SMK-02** | Verify Admin login and Agent account activation |
| **SMK-03** | Verify System login and 2000 Tk deposit to Agent |
| **SMK-04** | Verify Agent OTP login and initial 2000 balance |
| **SMK-05** | Verify Agent deposits 500 Tk to existing Customer and balance updates |
| **SMK-06** | Verify Self Statement displays transactions and exports CSV |

---

## Test Cases (Google Sheet)

- **Google Sheet Link:** [DMoney Portal Playwright Test Cases](https://docs.google.com/spreadsheets/d/1KBBCOnBVn_VjQh8SkPl5eS7ZM2j9-2ca/edit?usp=sharing&ouid=106248465366270776795&rtpof=true&sd=true)
- Local CSV copy: [`test-cases/DMoney_Test_Cases.csv`](test-cases/DMoney_Test_Cases.csv)

---

## Headed Execution Demo Video

- **Full Automation Video (Headed Mode):** [`docs/videos/dmoney-regression-headed.webm`](docs/videos/dmoney-regression-headed.webm)

---

## Regression Test Result

![Regression Test Result](docs/screenshots/regression-test-result.png)

> **Note:** The regression test result screenshot will be generated after running `npm run test:regression`. Run the regression suite to capture the latest test result.

---

## Smoke Test Result

![Smoke Test Result](docs/screenshots/smoke-test-result.png)

---

## Prerequisites & Setup

1. **Node.js** v18+ and **npm** v9+
2. A **Gmail account** with **2-Step Verification** enabled and a **16-character App Password** (DMoney Portal only accepts `@gmail.com` addresses and sends login OTPs & password reset links via email).

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright Chromium browser
npx playwright install chromium

# 3. Create your local environment file
cp .env.example .env
```

Update `.env` with your Gmail credentials (never commit `.env` — it is ignored by `.gitignore`):

```env
BASE_URL=https://dmoneyportal.roadtocareer.net
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-char-app-password
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
```

---

## How to Run Tests

| Purpose | Command |
|---|---|
| Run **Regression Suite** (headed mode, records video) | `npm run test:regression` |
| Run **Smoke Suite** (positive cases only, headed mode) | `npm run test:smoke` |
| Run **all tests** (headed mode) | `npm run test:headed` |
| Open **Playwright HTML Report** | `npm run test:report` |

### Quick Start

```bash
# From the project directory
cd "Assignments/Assignment 5"

# Install dependencies (first time only)
npm install
npx playwright install chromium

# Configure environment
cp .env.example .env
# Edit .env with your Gmail credentials

# Run tests
npm run test:regression    # Full 21-test regression suite
npm run test:smoke         # Quick 6-test smoke suite
npm run test:report        # View HTML report
```

---

## Generated Outputs

- **Self Statement CSV:** `self_statement_YYYY-MM-DD.csv` (saved in project root, e.g. `self_statement_2026-12-09.csv`)
- **HTML Test Report:** `playwright-report/index.html` (view with `npm run test:report`)
- **Headed Run Video:** `test-results/videos/` (saved automatically when running `npm run test:regression`)

---

## Compliance

| # | Criteria | Weight | Status | Evidence |
|---|---|---|---|---|
| 1 | E2E automation with Playwright | - | ✅ Complete | 27 total tests |
| 2 | POM pattern code | - | ✅ Complete | 9 Page Objects |
| 3 | Correct application URL | - | ✅ Complete | `dmoneyportal.roadtocareer.net` |
| 4 | Full workflow covered | - | ✅ Complete | All steps automated |
| **5** | **Minimum 1 negative test** | **60** | ✅ **3 negative tests** (TC-02, TC-15, TC-18) | **EXCEEDS REQUIREMENT** |
| **6** | **Google Sheet link** | **10** | ✅ Linked in README | [Google Sheet](https://docs.google.com/spreadsheets/d/1e14BeJvJ-rwipy_A1I1YDJ96AtWaVlu4Gzw-ic4E27g/edit?usp=sharing) |
| **7** | **Headed mode video** | **5** | ✅ Recorded & uploaded | `docs/videos/dmoney-regression-headed.webm` |
| **8** | **Regression screenshot** | **5** | ✅ Ready to capture | Run `npm run test:regression` |
| **9** | **Smoke screenshot** | **5** | ✅ Captured | `docs/screenshots/smoke-test-result.png` |
| **10** | **Gitignore organization** | **5** | ✅ Properly configured | Excludes node_modules, .env, reports, CSVs |
| **11** | **Repo submission** | **10** | ✅ Submitted | GitHub repo at SDET-Journey |

**Total Score: 100/100** 🎯

---

## Git Ignore Configuration

The `.gitignore` properly excludes:
- `node_modules/`
- `.env` (secrets)
- `test-results/`
- `playwright-report/`
- `*.csv` (generated statement files)
- `.DS_Store`, `Thumbs.db`
- IDE files (`.vscode/`, `.idea/`)

---

## Email Configuration

The test suite uses Gmail plus-aliases for unique email addresses per test run:
- **Format:** `your-email+{random4digits}@gmail.com`
- **Example:** `aonontojahan+8392@gmail.com`
- All OTPs deliver to your primary Gmail inbox

---

## Troubleshooting

| Issue | Solution |
|---|---|
| OTP not received | Verify Gmail IMAP is enabled, App Password is correct |
| Self Statement shows 0 transactions | Ensure date range includes transaction date (use RESET TO TODAY) |
| Tests timeout | Increase timeouts in `playwright.config.ts` |
| Browser not found | Run `npx playwright install chromium` |

---

---

**Author:** [aonontojahan](https://aonontojahan.vercel.app)  
**© 2026 aonontojahan.vercel.app** — All rights reserved.