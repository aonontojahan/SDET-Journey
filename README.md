# SDET Journey

## Technologies Used

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Page Object Model](https://img.shields.io/badge/Page%20Object%20Model-Pattern-blue?style=for-the-badge)
![Gmail IMAP](https://img.shields.io/badge/Gmail%20IMAP-EA4335?style=for-the-badge&logo=gmail&logoColor=white)
![CSV Processing](https://img.shields.io/badge/CSV%20Processing-4285F4?style=for-the-badge)
![Mermaid](https://img.shields.io/badge/Mermaid-Diagram-6B5B95?style=for-the-badge)

---

## About This Repository

This repository contains **SDET automation projects** focused on the **DMoney Portal** — a digital financial services platform (`https://dmoneyportal.roadtocareer.net`).

The primary project is **Assignment 5**, a comprehensive **Playwright E2E UI Automation suite** built with the **Page Object Model (POM)** design pattern. It automates the full customer journey including agent registration, admin activation, system deposits, agent cash-in transactions, self-statement extraction, and password reset flows via Gmail OTP.

**Total Test Coverage:** 21 regression tests (18 positive + 3 negative) + 6 smoke tests (happy path only)

**Key Technologies:** Playwright, TypeScript, Gmail IMAP (imap-simple + mailparser), dynamic Gmail aliasing, headed mode video recording, self-statement CSV generation.

---

## Assignment 5 — DMoney Portal Playwright E2E

### Tech Stack

![Playwright Test Runner](https://img.shields.io/badge/Framework-Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Page Object Model](https://img.shields.io/badge/Pattern-POM-blue?style=flat-square)
![Gmail IMAP](https://img.shields.io/badge/Utilities-Gmail%20IMAP-EA4335?style=flat-square&logo=gmail&logoColor=white)
![CSV Processing](https://img.shields.io/badge/Utilities-CSV%20Export-4285F4?style=flat-square)
![HTML Reporter](https://img.shields.io/badge/Reporter-HTML-555555?style=flat-square)
![Headed Mode](https://img.shields.io/badge/Execution-Headed-green?style=flat-square)

### What We Do

This assignment delivers a complete end-to-end test automation suite for the DMoney Portal, covering the entire financial workflow from user registration to self-statement export.

**Core Features Automated:**
- Agent registration with dynamic Gmail alias generation (`user+1234@gmail.com`)
- Admin login and PENDING→ACTIVE agent activation
- System login and 2000 Tk deposit to Agent
- Agent OTP login via live 4-digit Gmail OTP
- Balance verification (exact amount checks)
- Agent deposits 500 Tk to existing Customer
- Self Statement extraction and CSV export
- Password reset via Gmail reset link
- Old password rejection after reset

### Test Suites

- **Regression (`@regression`):** 21 tests — Covers all 20 required validations plus 3 dedicated negative test cases
  - TC-02: Inactive agent cannot log in before admin activation
  - TC-15: Agent cannot deposit exceeding available balance
  - TC-18: Old password fails after password reset

- **Smoke (`@smoke`):** 6 tests — Positive happy-path only
  - SMK-01 to SMK-06: Registration → Admin activation → System deposit → OTP login → Cash-in → Statement

### Key Capabilities

- **Gmail IMAP Integration:** Real-time 4-digit OTP polling and password reset URL extraction
- **Dynamic Test Data:** Unique emails per run via Gmail plus-aliasing
- **Video Recording:** Full headed-mode execution captured automatically
- **CSV Export:** Self statement table data exported to timestamped CSV files
- **Dual Test Suites:** Full regression suite + quick smoke test for fast validation

---

## Assignment 4 — Playwright Practice Suite

### Tech Stack

![Playwright](https://img.shields.io/badge/Framework-Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Page Object Model](https://img.shields.io/badge/Pattern-POM-blue?style=flat-square)

### What We Do

Practice test suite covering core UI automation patterns, selectors, and test structure fundamentals for the DMoney Portal application.

### Key Features

- Basic navigation and element interaction patterns
- Selector strategies and locator patterns
- Test isolation and cleanup patterns
- HTML report generation with diagrams

---

## Assignment 3 — Basic CRUD Automation

### Tech Stack

![Custom Framework](https://img.shields.io/badge/Framework-Custom-gray?style=flat-square)
![TypeScript/JavaScript](https://img.shields.io/badge/Language-TypeScript%2FJS-3178C6?style=flat-square&logo=typescript&logoColor=white)

### What We Do

Basic CRUD (Create, Read, Update, Delete) automation tests demonstrating fundamental database and API operations.

### Key Features

- Create operations
- Read/Retrieve operations
- Update modifications
- Delete removals

---

## Assignment 2 — Mocha Test Suite

### Tech Stack

![Mocha](https://img.shields.io/badge/Framework-Mocha-8D6748?style=flat-square&logo=mocha&logoColor=white)
![Chai](https://img.shields.io/badge/Assertion-Chai-A30701?style=flat-square&logo=chai&logoColor=white)
![JavaScript](https://img.shields.io/badge/Language-JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

### What We Do

Mocha-based test suite for learning BDD-style test writing, assertions, and test organization patterns.

### Key Features

- Describe/It block structure
- Chai assertions (expect, assert, should)
- Before/After hooks
- Test organization by describe blocks

---