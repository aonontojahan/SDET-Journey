# Assignment 5 - Playwright E2E Test Suite

End-to-end test automation for a financial application using **Playwright** with **Page Object Model (POM)** pattern.

## 📋 Overview

This project contains automated tests for a digital money transfer system covering:
- Agent registration and activation flow
- Admin user management
- System deposits to agents
- Agent login with OTP verification (Gmail)
- Cash-in functionality (agent to customer)
- Balance verification

## 🏗️ Project Structure

```
Assignment 5/
├── pages/                 # Page Object Model classes
│   ├── login.pom.ts       # Login page interactions
│   ├── signup.pom.ts      # Agent registration
│   ├── agentProfile.pom.ts # Agent profile & balance
│   ├── systemCashIn.pom.ts # Cash-in (agent to customer)
│   └── adminUsers.pom.ts  # Admin user management
├── utils/
│   └── readMail.ts        # Gmail OTP extraction utility
├── tests/
│   ├── adminLogin.spec.ts     # Admin login smoke test
│   ├── systemLogin.spec.ts    # System user login smoke test
│   └── fullE2EWithAgentLogin.spec.ts # Complete E2E flow
├── playwright.config.ts   # Playwright configuration
├── tsconfig.json          # TypeScript configuration
├── package.json           # Dependencies & scripts
└── .env                   # Environment variables (not committed)
```

## 🧪 Test Scenarios

| Test File | Description | Tag |
|-----------|-------------|-----|
| `adminLogin.spec.ts` | Admin user login | `@smoke` |
| `systemLogin.spec.ts` | System user login | `@smoke` |
| `fullE2EWithAgentLogin.spec.ts` | Complete E2E: Register → Activate → Deposit → Login → Cash-in | `@smoke` |

### Full E2E Flow (`fullE2EWithAgentLogin.spec.ts`)

1. **Register** a new agent with fake data (Faker.js)
2. **Admin login** & activate the agent
3. **System login** & deposit 2000 BDT to agent
4. **Agent login** with OTP from Gmail
5. **Verify** agent balance = 2000 BDT
6. **Cash-in** 500 BDT to customer
7. **Verify** agent balance decreased by ~500 BDT

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm
- Gmail account with App Password (for OTP extraction)

### Installation

```bash
cd "Assignments/Assignment 5"
npm install
npx playwright install
```

### Environment Setup

Create a `.env` file in the project root:

```env
# Admin credentials
ADMIN_EMAIL=admin@dmoney.com
ADMIN_PASSWORD=1234

# System credentials
SYSTEM_EMAIL=system@dmoney.com
SYSTEM_PASSWORD=1234

# Gmail for OTP extraction
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
```

## 🏃 Running Tests

```bash
# Run all tests
npm test

# Run smoke tests only
npm run test:smoke

# Run with UI mode
npx playwright test --ui

# Run specific test file
npx playwright test tests/fullE2EWithAgentLogin.spec.ts

# Run headed (see browser)
npx playwright test --headed
```

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| `@playwright/test` | Test runner & browser automation |
| `@faker-js/faker` | Generate test data (names, phones, emails) |
| `dotenv` | Load environment variables |
| `typescript` | Type checking |
| `@types/node` | Node.js type definitions |

## 📄 Page Objects

### `LoginPage` (`login.pom.ts`)
- `goto()` - Navigate to login page
- `login(emailOrPhone, password)` - Perform login
- `verifyOtp(otp)` - Submit OTP code

### `SignUpPage` (`signup.pom.ts`)
- `goto()` - Navigate to signup page
- `register(agentData)` - Register new agent

### `AgentProfilePage` (`agentProfile.pom.ts`)
- `goto()` - Navigate to profile
- `getBalance()` - Get current balance (string)
- `expectBalance(expected)` - Assert balance equals expected

### `SystemCashInPage` (`systemCashIn.pom.ts`)
- `goto()` - Navigate to cash-in page
- `cashIn(customerPhone, amount)` - Perform cash-in

### `AdminUsersPage` (`adminUsers.pom.ts`)
- `goto()` - Navigate to admin users
- `searchByEmail(email)` - Search users by email
- `getFirstRow()` - Get first table row
- `setSearchEmail(email)` - Store email for polling

## 🛠️ Utilities

### `readMail.ts`
- `extractOTP(sinceTime)` - Fetch latest OTP from Gmail after given timestamp

## 📝 Notes

- Tests generate unique agent data per run using Faker.js
- OTP is extracted from Gmail using IMAP (requires App Password)
- Balance verification allows ±20 BDT tolerance for potential fees
- Test results & reports in `test-results/` and `playwright-report/`

## 📄 License

ISC