# SDET (Software Development Engineer in Test) Journey

## Technologies Used

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white)
![Newman](https://img.shields.io/badge/Newman-FF6C37?style=for-the-badge)
![Mocha](https://img.shields.io/badge/Mocha-8D6748?style=for-the-badge&logo=mocha&logoColor=white)
![Chai](https://img.shields.io/badge/Chai-A30701?style=for-the-badge&logo=chai&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Page Object Model](https://img.shields.io/badge/Page%20Object%20Model-Pattern-blue?style=for-the-badge)
![Gmail IMAP](https://img.shields.io/badge/Gmail%20IMAP-EA4335?style=for-the-badge&logo=gmail&logoColor=white)
![CSV Processing](https://img.shields.io/badge/CSV%20Processing-4285F4?style=for-the-badge)
![Sequelize](https://img.shields.io/badge/ORM-Sequelize-52B0E7?style=for-the-badge)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

---

## Table of Contents

- [Technologies Used](#technologies-used)
- [About This Repository](#about-this-repository)
  - [What is DMoney?](#what-is-dmoney)
  - [Assignment 2 — DMoney Complete API Automation (Postman + Newman)](#assignment-2--dmoney-complete-api-automation-postman--newman)
  - [Assignment 3 — Mocha + Chai Integration Testing for the DMoney API](#assignment-3--mocha--chai-integration-testing-for-the-dmoney-api)
  - [Assignment 4 — Blogging Platform CRUD Console Application](#assignment-4--blogging-platform-crud-console-application)
  - [Assignment 5 — DMoney Portal Playwright E2E UI Automation](#assignment-5--dmoney-portal-playwright-e2e-ui-automation)
- [My Perspective — What I Learned & What I Can Manage](#my-perspective--what-i-learned--what-i-can-manage)

---

## About This Repository

### What is DMoney?

**DMoney** is a Mobile Financial Service (MFS) platform — similar in concept to bKash, Nagad, or Rocket — that lets users hold a digital wallet and move money digitally instead of using cash. People can receive money, send money to each other, withdraw cash through an agent, and pay merchants directly from their wallet.

DMoney works through a **multi-role ecosystem**, where every user type has its own job and permissions:

- **Admin** — Controls the platform. The Admin creates Customer, Agent, and Merchant accounts and activates or suspends them. No user can start transacting until the Admin has approved the account.
- **SYSTEM** — The internal core authority of the platform. SYSTEM provides the initial money/float to Agents so they have balance to work with.
- **Agent** — A financial intermediary (like a local shop or point). An Agent receives float from SYSTEM, deposits money into Customers' wallets, and gives cash to Customers when they withdraw.
- **Customer** — The end user with the mobile wallet. A Customer receives deposits, sends money to other Customers, withdraws cash through an Agent, and pays Merchants.
- **Merchant** — A business that receives payments directly from Customers for goods or services.

Because money is moving between these roles, security is central to DMoney. Logins are protected with **JWT bearer tokens** (plus an `X-AUTH-SECRET-KEY` header on API calls), and Agent/Customer logins require a second-factor **OTP verification** before a token is issued for transactions. Every transaction — deposit, send money, cashout, or payment — is recorded and generates a transaction ID, and service fees/commissions are calculated on many of these flows.

This repository documents my SDET journey of testing DMoney at different levels — first through its **API**, then through a database-backed application, and finally through its **web portal UI** — building up from manual API requests to a complete, maintainable end-to-end automation suite.

### Assignment 2 — DMoney Complete API Automation (Postman + Newman)

[**Go to Assignment 2 →**](Assignments/Assignment%202/)

30 test cases | 100 assertions | Postman + Newman

Validates the full DMoney API lifecycle: Admin login & token chaining, account creation & activation (Customer, Agent, Merchant), SYSTEM deposit to Agent, Agent OTP verification, P2P transfers, cashouts, merchant payments, plus negative cases (invalid credentials, negative amounts, self-transfer, wrong OTP). Executed headlessly with Newman and HTML reporting.

---

### Assignment 3 — Mocha + Chai Integration Testing for the DMoney API

[**Go to Assignment 3 →**](Assignments/Assignment%203/)

32 test cases | Mocha + Chai + Axios

Code-based API integration tests covering the complete DMoney business workflow: user provisioning & activation, SYSTEM deposits, Agent/Customer OTP login, send money, cashout, merchant payments — plus negative flows (401/400 errors, wrong OTP, negative amounts). Fresh admin token per run, random Gmail aliasing, dev OTP verification.

---

### Assignment 4 — Blogging Platform CRUD Console Application

[**Go to Assignment 4 →**](Assignments/Assignment%204/)

Node.js | Sequelize ORM | MySQL

A console CRUD application with admin and user roles. Users register/login, create/update/delete their own blogs (ownership verified), search by ID/title. Admins manage all users and blogs, activate/deactivate accounts. Includes auto database creation, one-to-many relationships, and structured error handling.

---

### Assignment 5 — DMoney Portal Playwright E2E UI Automation

[**Go to Assignment 5 →**](Assignments/Assignment%205/)

21 regression tests + 6 smoke tests | Playwright + TypeScript | POM

Full browser-based end-to-end automation of the DMoney Portal: registration → admin activation → system deposit → live Gmail OTP login → cash-in → self-statement CSV export → password reset → negative tests (old password rejection, over-balance deposit). Headed mode with video recording and HTML reports.

---

## My Perspective — What I Learned & What I Can Manage

Working through Assignments 2 → 3 → 4 → 5 has taken me from basic API requests to a complete, browser-level automation suite. Here's what this journey has taught me and what I'm now confident handling:

### What I Learned

- **API-first testing:** I started with Postman/Newman and Mocha/Chai to validate DMoney's REST API — learning JWT token chaining, OTP verification, role-based access control (Admin → SYSTEM → Agent → Customer → Merchant), and negative/edge-case validation (wrong passwords, invalid amounts, self-transfers).
- **Database fundamentals:** Assignment 4 gave me hands-on experience with Node.js, Sequelize ORM, MySQL schema design, one-to-many relationships, role-based access control, and structured error handling — the foundation that supports the APIs I test today.
- **Playwright E2E automation:** Assignment 5 brought everything to the browser. I learned to build Page Object Models, automate full user flows in headed mode, record videos for debugging, generate self-statement CSV reports, and integrate Gmail IMAP to read real OTPs without manual intervention.
- **Test organization:** I now know how to split coverage into regression suites (full flow + negative cases) and smoke suites (happy path only), document everything in Google Sheets with test case IDs (TC-01 to TC-21, SMK-01 to SMK-06), and keep CI-ready artifacts (HTML reports, screenshots, videos).

### What I Can Manage Now

- **Playwright test case automation:** Build and run end-to-end UI test suites from scratch — page objects, selectors, waits, assertions, and CI-ready reports.
- **Real-world OTP & email flows:** Automate Gmail IMAP polling to capture 4-digit OTPs and password reset links in real time, so tests don't get stuck waiting for manual email entry.
- **Dynamic test data:** Generate unique emails per run using Gmail plus-aliasing and create test users without collisions.
- **Negative & boundary testing:** Design tests that prove the system rejects bad inputs — over-balance deposits, inactive logins, old passwords, invalid amounts — with the correct HTTP status codes and UI messages.
- **CI-friendly test artifacts:** Produce HTML reports, video recordings, screenshots, and CSV exports that a pipeline can consume without manual steps.
- **Full SDET workflow:** Move from API testing (Postman/Newman) → code-based integration (Mocha/Chai) → database testing (Sequelize/MySQL) → complete UI automation (Playwright/TypeScript) across the same application under test.

---

**Author:** [aonontojahan](https://aonontojahan.vercel.app)  
**© 2026 aonontojahan.vercel.app**
