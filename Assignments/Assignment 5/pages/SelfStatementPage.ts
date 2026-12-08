import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { saveStatementToCsv } from '../utils/csvHelper';

export interface StatementTableData {
  headers: string[];
  rows: string[][];
}

export class SelfStatementPage extends BasePage {
  readonly resetToTodayButton: Locator;
  readonly table: Locator;
  readonly tableHeaderCells: Locator;
  readonly tableBodyRows: Locator;
  // Date input selectors for From/To date - based on page snapshot showing "textbox" role with names
  private readonly fromDateInput = this.page.getByRole('textbox', { name: 'From Date' }).first();
  private readonly toDateInput = this.page.getByRole('textbox', { name: 'To Date' }).first();

  constructor(page: Page) {
    super(page);
    this.resetToTodayButton = page.getByRole('button', { name: /RESET TO TODAY/i }).first();
    this.table = page.locator('table').first();
    this.tableHeaderCells = page.locator('table thead th');
    this.tableBodyRows = page.locator('table tbody tr');
  }

  async open(): Promise<void> {
    await this.navigateToSelfStatement();
    await this.page.waitForLoadState('networkidle').catch(() => {});

    // Click RESET TO TODAY to set the correct date range
    if (await this.resetToTodayButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.resetToTodayButton.click();
      await this.page.waitForTimeout(3000);
    }

    await expect(this.table).toBeVisible({ timeout: 15000 });
  }

  async verifyTransactionRecordVisible(accountOrPhone: string, amount: number): Promise<void> {
    const amountStr = String(amount);
    // Handle different amount formats: 500, 500.00, 500.0, etc.
    const amountVariants = [amountStr, `${amountStr}.00`, `${amountStr}.0`];

    // Wait for table to load and retry multiple times since transactions may not appear immediately
    const maxRetries = 20;
    const retryDelay = 5000;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      // Click reset to today to ensure latest transactions are shown
      if (await this.resetToTodayButton.isVisible({ timeout: 3000 }).catch(() => false)) {
        await this.resetToTodayButton.click();
        await this.page.waitForTimeout(2000);
      }

      // Wait for table to have rows
      const rowCount = await this.tableBodyRows.count().catch(() => 0);
      if (rowCount === 0) {
        await this.page.waitForTimeout(retryDelay);
        continue;
      }

      // Try matching with different amount formats
      let found = false;
      for (const variant of amountVariants) {
        const matchingRow = this.tableBodyRows
          .filter({ hasText: accountOrPhone })
          .filter({ hasText: variant })
          .first();

        const isVisible = await matchingRow.isVisible({ timeout: 3000 }).catch(() => false);
        if (isVisible) {
          found = true;
          console.log(`[SelfStatement] Found transaction with amount format: "${variant}"`);
          break;
        }
      }

      if (found) return;

      // Wait before retry
      if (attempt < maxRetries - 1) {
        console.log(`[SelfStatement] Transaction not found yet, retrying in ${retryDelay}ms (attempt ${attempt + 1}/${maxRetries})...`);
        await this.page.waitForTimeout(retryDelay);
      }
    }

    // Final attempt - just check if ANY row contains both the phone and amount
    const fullText = await this.tableBodyRows.allInnerTexts().catch(() => []);
    const foundRow = fullText.find((rowText) =>
      rowText.includes(accountOrPhone) && rowText.includes(amountStr)
    );
    if (foundRow) {
      console.log(`[SelfStatement] Found transaction in full text: "${foundRow.substring(0, 100)}"`);
      return;
    }

    // Last resort: check if table has any rows at all
    const finalRowCount = await this.tableBodyRows.count().catch(() => 0);
    console.log(`[SelfStatement] Table has ${finalRowCount} rows after all retries`);
    throw new Error(`Transaction record not found for phone: ${accountOrPhone} and amount: ${amount} after ${maxRetries} retries`);
  }

  async extractStatementTable(): Promise<StatementTableData> {
    await expect(this.tableBodyRows.first()).toBeVisible({ timeout: 15000 });

    const headers = (await this.tableHeaderCells.allInnerTexts()).map((h) => h.trim());
    const rowCount = await this.tableBodyRows.count();
    const rows: string[][] = [];

    for (let i = 0; i < rowCount; i++) {
      const cells = (await this.tableBodyRows.nth(i).locator('td').allInnerTexts()).map((c) =>
        c.replace(/\s+/g, ' ').trim()
      );
      if (cells.length > 0) {
        rows.push(cells);
      }
    }

    return { headers, rows };
  }

  async exportTableToCsv(): Promise<{ filePath: string; data: StatementTableData }> {
    const data = await this.extractStatementTable();
    const filePath = saveStatementToCsv(data.headers, data.rows);
    return { filePath, data };
  }
}
