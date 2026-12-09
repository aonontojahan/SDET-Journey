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

In Assignment 2, I tested DMoney at the API level using a **Postman collection** with 30 test cases and 100 assertions. The goal was to validate the complete financial lifecycle over HTTP: Admin login (including the wrong-password negative case), creation and activation of Customer 1, Customer 2, Agent, and Merchant, SYSTEM login, SYSTEM deposit of ৳5,000 to the Agent, Agent OTP verification, Agent deposit of ৳2,000 to Customer 1, Customer 1 sending ৳1,000 to Customer 2, Customer 2 cashing out ৳500 through the Agent, and Customer 1 paying ৳400 to the Merchant.

Along the positive flow, I automated **token chaining** — each successful login saved its JWT into Postman environment variables and the next request reused it automatically. I also covered negative and boundary cases such as invalid phone numbers, activation with an invalid user ID, wrong OTP codes, negative deposit/payment amounts, and self-transfer prevention, verifying that rejected requests return the correct status codes (400/401/404/422) and produce no transaction ID. The collection was executed headlessly from the terminal with **Newman** and reported through an HTML dashboard via `newman-reporter-htmlextra`, making it ready for CI-style runs.

### Assignment 3 — Mocha + Chai Integration Testing for the DMoney API

Assignment 3 took the same DMoney API testing idea one step further: instead of a Postman collection, I wrote the tests as **code** using **Mocha** as the test runner, **Chai** for assertions, and **Axios** for HTTP requests, so the suite lives in a real JavaScript project (`tests/dmoney.spec.js`).

The suite contains **32 test cases — 21 positive and 11 negative**. The positive flow walks the full business workflow end to end: Admin login, creating and activating two Customers, an Agent, and a Merchant, SYSTEM login and a ৳5,000 deposit to the Agent, Agent login with OTP verification, Agent deposit of ৳2,000 to Customer 1 (asserting the commission), Customer 1 sending ৳1,000 to Customer 2 (asserting the service fee), Customer 2 cashing out ৳500 from the Agent, and Customer 2 paying ৳400 to the Merchant. At runtime the tests obtain a fresh Admin token instead of relying on a stored one, generate random phone numbers and Gmail plus-alias emails (`user+random@gmail.com`) for every run, and use the dev OTP (`0000`) environment for verification.

The negative tests prove the API enforces its rules: wrong Admin password (401), invalid phone/email on user creation (400), invalid user ID on activation, negative SYSTEM/Agent deposit amounts, sending money to your own account, invalid cashout and payment amounts, and wrong OTP codes for both Agent and Customer — all returning the expected error status instead of creating a transaction.

### Assignment 4 — Blogging Platform CRUD Console Application

Assignment 4 stepped away from DMoney to build the backend fundamentals every SDET needs: a complete **CRUD console (CLI) application** in **Node.js** using **Sequelize ORM** with a **MySQL** database. This is a blogging platform with two roles — **admin** and **user** — and a one-to-many relationship where one user can write many blogs.

Regular users can register and log in, create their own blog posts, and update or delete **only their own** blogs (ownership is verified before every update/delete), search blogs by ID or title, and view all public blogs from the main menu. Admins get a separate dashboard to view all users and all blogs, activate/deactivate users, delete any user, and delete any blog. A deactivated user is blocked at login with a clear "User is deactivated" message. The app also creates its `blogdb` database automatically on first run, defines `users` and `blogs` tables with proper constraints and foreign keys, and handles invalid input and missing records with user-friendly error messages throughout.

Working on this assignment gave me practical experience with database schema design, ORM associations, role-based access control, and structured error handling — the same concepts that sit underneath the APIs I test in Assignments 2, 3, and 5.

### Assignment 5 — DMoney Portal Playwright E2E UI Automation

Assignment 5 brings everything together at the highest level: a complete **end-to-end UI automation suite for the DMoney web portal** (`https://dmoneyportal.roadtocareer.net`), built with **Playwright** and **TypeScript** following the **Page Object Model (POM)** pattern — nine page objects (`HomePage`, `RegisterPage`, `LoginPage`, `AdminUsersPage`, `CashInPage`, `ProfilePage`, `SelfStatementPage`, `ResetPasswordPage`, `BasePage`) with shared helpers for Gmail, CSV export, and dynamic test data.

Unlike the API assignments, here every step is performed exactly as a real user would in the browser: a new Agent registers through the sign-up form, an inactive Agent's login is verified to **fail** (negative test), the Admin logs in and activates the Agent from the user list, SYSTEM logs in and deposits **2000 Tk** to the Agent, and the Agent logs in using a **live 4-digit OTP read in real time from Gmail over IMAP** (`imap-simple` + `mailparser`), with the balance verified to be exactly 2000 Tk. The Agent then deposits **500 Tk** to an existing Customer, the updated balance and the Self Statement are verified, and the statement table is scraped and exported to a dated CSV file (`self_statement_YYYY-MM-DD.csv`). Finally, the Agent logs out through the UI, resets the password via the Gmail reset link, proves the **old password no longer works** (negative test), logs in with the new password plus a fresh OTP, and attempts an over-balance deposit of 500000 Tk to prove it is rejected (negative test).

The suite is split into two suites with Google Sheet test-case documentation: a **21-test regression suite** (18 positive + 3 negative) and a **6-test positive-only smoke suite** for quick happy-path checks. Runs execute in headed mode with automatic video recording, HTML reporting, and result screenshots — CI-ready output that mirrors the coverage of the earlier API assignments, but through the real user interface.

**Total Test Coverage (Assignment 5):** 21 regression tests (18 positive + 3 negative) + 6 smoke tests (happy path only)

**Key Technologies (Assignment 5):** Playwright, TypeScript, Gmail IMAP (imap-simple + mailparser), dynamic Gmail aliasing, headed mode video recording, self-statement CSV generation.

---

## Quick Links

- [Assignment 5](Assignments/Assignment%205/README.md)
- [Assignment 4](Assignments/Assignment%204/README.md)
- [Assignment 3](Assignments/Assignment%203/README.md)
- [Assignment 2](Assignments/Assignment%202/README.md)

---

**Author:** [aonontojahan](https://aonontojahan.vercel.app)  
**© 2026 aonontojahan.vercel.app**
