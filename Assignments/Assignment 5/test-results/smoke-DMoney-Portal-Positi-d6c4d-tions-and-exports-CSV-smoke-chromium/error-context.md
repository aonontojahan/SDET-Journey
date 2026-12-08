# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> DMoney Portal Positive Smoke Suite @smoke >> SMK-06: Verify Self Statement displays transactions and exports CSV @smoke
- Location: tests\smoke.spec.ts:119:3

# Error details

```
Error: page.waitForTimeout: Page crashed
```

# Test source

```ts
  1   | import { Page, Locator, expect } from '@playwright/test';
  2   | import { BasePage } from './BasePage';
  3   | import { saveStatementToCsv } from '../utils/csvHelper';
  4   | 
  5   | export interface StatementTableData {
  6   |   headers: string[];
  7   |   rows: string[][];
  8   | }
  9   | 
  10  | export class SelfStatementPage extends BasePage {
  11  |   readonly resetToTodayButton: Locator;
  12  |   readonly table: Locator;
  13  |   readonly tableHeaderCells: Locator;
  14  |   readonly tableBodyRows: Locator;
  15  |   // Date input selectors for From/To date - based on page snapshot showing "textbox" role with names
  16  |   private readonly fromDateInput = this.page.getByRole('textbox', { name: 'From Date' }).first();
  17  |   private readonly toDateInput = this.page.getByRole('textbox', { name: 'To Date' }).first();
  18  | 
  19  |   constructor(page: Page) {
  20  |     super(page);
  21  |     this.resetToTodayButton = page.getByRole('button', { name: /RESET TO TODAY/i }).first();
  22  |     this.table = page.locator('table').first();
  23  |     this.tableHeaderCells = page.locator('table thead th');
  24  |     this.tableBodyRows = page.locator('table tbody tr');
  25  |   }
  26  | 
  27  |   async open(): Promise<void> {
  28  |     await this.navigateToSelfStatement();
  29  |     await this.page.waitForLoadState('networkidle').catch(() => {});
  30  | 
  31  |     // Set date range to cover today and a few days back to catch all recent transactions
  32  |     // Don't click "Reset to Today" as it limits to server's today only
  33  |     const tomorrow = new Date();
  34  |     tomorrow.setDate(tomorrow.getDate() + 1);
  35  |     const tomorrowStr = tomorrow.toISOString().split('T')[0]; // YYYY-MM-DD
  36  | 
  37  |     const fewDaysAgo = new Date();
  38  |     fewDaysAgo.setDate(fewDaysAgo.getDate() - 5);
  39  |     const fewDaysAgoStr = fewDaysAgo.toISOString().split('T')[0];
  40  | 
  41  |     // Wait for date inputs and fill them
  42  |     await this.fromDateInput.waitFor({ state: 'visible', timeout: 10000 });
  43  |     await this.fromDateInput.fill(fewDaysAgoStr);
  44  |     await this.page.waitForTimeout(300);
  45  | 
  46  |     await this.toDateInput.waitFor({ state: 'visible', timeout: 10000 });
  47  |     await this.toDateInput.fill(tomorrowStr);
  48  |     await this.page.waitForTimeout(300);
  49  | 
  50  |     // Press Enter on To Date to trigger search
  51  |     await this.toDateInput.press('Enter');
  52  | 
  53  |     // Also try clicking outside to trigger change event
  54  |     await this.page.locator('body').click({ position: { x: 0, y: 0 } });
  55  | 
  56  |     // Wait for table to refresh with new date range
  57  |     await this.page.waitForTimeout(3000);
  58  | 
  59  |     await expect(this.table).toBeVisible({ timeout: 15000 });
  60  |   }
  61  | 
  62  |   async verifyTransactionRecordVisible(accountOrPhone: string, amount: number): Promise<void> {
  63  |     const amountStr = String(amount);
  64  |     // Handle different amount formats: 500, 500.00, 500.0, etc.
  65  |     const amountVariants = [amountStr, `${amountStr}.00`, `${amountStr}.0`];
  66  | 
  67  |     // Wait for table to load and retry multiple times since transactions may not appear immediately
  68  |     const maxRetries = 20;
  69  |     const retryDelay = 5000;
  70  | 
  71  |     for (let attempt = 0; attempt < maxRetries; attempt++) {
  72  |       // Click reset to today to ensure latest transactions are shown
  73  |       if (await this.resetToTodayButton.isVisible({ timeout: 3000 }).catch(() => false)) {
  74  |         await this.resetToTodayButton.click();
  75  |         await this.page.waitForTimeout(2000);
  76  |       }
  77  | 
  78  |       // Wait for table to have rows
  79  |       const rowCount = await this.tableBodyRows.count().catch(() => 0);
  80  |       if (rowCount === 0) {
> 81  |         await this.page.waitForTimeout(retryDelay);
      |                         ^ Error: page.waitForTimeout: Page crashed
  82  |         continue;
  83  |       }
  84  | 
  85  |       // Try matching with different amount formats
  86  |       let found = false;
  87  |       for (const variant of amountVariants) {
  88  |         const matchingRow = this.tableBodyRows
  89  |           .filter({ hasText: accountOrPhone })
  90  |           .filter({ hasText: variant })
  91  |           .first();
  92  | 
  93  |         const isVisible = await matchingRow.isVisible({ timeout: 3000 }).catch(() => false);
  94  |         if (isVisible) {
  95  |           found = true;
  96  |           console.log(`[SelfStatement] Found transaction with amount format: "${variant}"`);
  97  |           break;
  98  |         }
  99  |       }
  100 | 
  101 |       if (found) return;
  102 | 
  103 |       // Wait before retry
  104 |       if (attempt < maxRetries - 1) {
  105 |         console.log(`[SelfStatement] Transaction not found yet, retrying in ${retryDelay}ms (attempt ${attempt + 1}/${maxRetries})...`);
  106 |         await this.page.waitForTimeout(retryDelay);
  107 |       }
  108 |     }
  109 | 
  110 |     // Final attempt - just check if ANY row contains both the phone and amount
  111 |     const fullText = await this.tableBodyRows.allInnerTexts().catch(() => []);
  112 |     const foundRow = fullText.find((rowText) =>
  113 |       rowText.includes(accountOrPhone) && rowText.includes(amountStr)
  114 |     );
  115 |     if (foundRow) {
  116 |       console.log(`[SelfStatement] Found transaction in full text: "${foundRow.substring(0, 100)}"`);
  117 |       return;
  118 |     }
  119 | 
  120 |     // Last resort: check if table has any rows at all
  121 |     const finalRowCount = await this.tableBodyRows.count().catch(() => 0);
  122 |     console.log(`[SelfStatement] Table has ${finalRowCount} rows after all retries`);
  123 |     throw new Error(`Transaction record not found for phone: ${accountOrPhone} and amount: ${amount} after ${maxRetries} retries`);
  124 |   }
  125 | 
  126 |   async extractStatementTable(): Promise<StatementTableData> {
  127 |     await expect(this.tableBodyRows.first()).toBeVisible({ timeout: 15000 });
  128 | 
  129 |     const headers = (await this.tableHeaderCells.allInnerTexts()).map((h) => h.trim());
  130 |     const rowCount = await this.tableBodyRows.count();
  131 |     const rows: string[][] = [];
  132 | 
  133 |     for (let i = 0; i < rowCount; i++) {
  134 |       const cells = (await this.tableBodyRows.nth(i).locator('td').allInnerTexts()).map((c) =>
  135 |         c.replace(/\s+/g, ' ').trim()
  136 |       );
  137 |       if (cells.length > 0) {
  138 |         rows.push(cells);
  139 |       }
  140 |     }
  141 | 
  142 |     return { headers, rows };
  143 |   }
  144 | 
  145 |   async exportTableToCsv(): Promise<{ filePath: string; data: StatementTableData }> {
  146 |     const data = await this.extractStatementTable();
  147 |     const filePath = saveStatementToCsv(data.headers, data.rows);
  148 |     return { filePath, data };
  149 |   }
  150 | }
  151 | 
```