# SDET Journey

## Technologies Used

- **Playwright** — End-to-end UI automation framework
- **TypeScript** — Typed JavaScript for scalable test maintenance
- **Page Object Model (POM)** — Design pattern for reusable test components
- **Gmail IMAP** — OTP polling and password reset link extraction
- **CSV Processing** — Self statement export and parsing
- **Mermaid** — Diagram generation for workflow visualization

---

## About This Repository

This repository contains **SDET automation projects** focused on the **DMoney Portal** — a digital financial services platform (`https://dmoneyportal.roadtocareer.net`).

The primary project is **Assignment 5**, a comprehensive **Playwright E2E UI Automation suite** built with the **Page Object Model (POM)** design pattern. It automates the full customer journey including agent registration, admin activation, system deposits, agent cash-in transactions, self-statement extraction, and password reset flows via Gmail OTP.

**Total Test Coverage:** 21 regression tests (18 positive + 3 negative) + 6 smoke tests (happy path only)

**Key Technologies:** Playwright, TypeScript, Gmail IMAP (imap-simple + mailparser), dynamic Gmail aliasing, headed mode video recording, self-statement CSV generation.

---

## Assignment 5 — DMoney Portal Playwright E2E

### Tech Stack

- **Framework:** Playwright Test Runner
- **Language:** TypeScript
- **Design Pattern:** Page Object Model (POM)
- **Utilities:** Gmail IMAP (imap-simple + mailparser), CSV helper, test data generator
- **Reporter:** HTML Reporter with video recording
- **Execution:** Headed mode with video capture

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

- **Framework:** Playwright Test Runner
- **Language:** TypeScript
- **Design Pattern:** Page Object Model (POM)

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

- **Framework:** Custom test framework
- **Language:** TypeScript/JavaScript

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

- **Framework:** Mocha + Chai
- **Language:** JavaScript

### What We Do

Mocha-based test suite for learning BDD-style test writing, assertions, and test organization patterns.

### Key Features

- Describe/It block structure
- Chai assertions (expect, assert, should)
- Before/After hooks
- Test organization by describe blocks

---

*Below: no quicklinks*