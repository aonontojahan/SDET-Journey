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
    if (await this.resetToTodayButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await this.resetToTodayButton.click();
      await this.page.waitForTimeout(1500);
    }
    await expect(this.table).toBeVisible({ timeout: 15000 });
  }

  async verifyTransactionRecordVisible(accountOrPhone: string, amount: number): Promise<void> {
    const amountStr = String(amount);
    const matchingRow = this.tableBodyRows
      .filter({ hasText: accountOrPhone })
      .filter({ hasText: amountStr })
      .first();
    await expect(matchingRow).toBeVisible({ timeout: 15000 });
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
