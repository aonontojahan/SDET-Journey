import * as fs from 'fs';
import * as path from 'path';
import { getTodayDateString } from './testData';

export function getSelfStatementCsvFileName(): string {
  return `self_statement_${getTodayDateString()}.csv`;
}

function escapeCsvCell(value: string): string {
  const cleaned = value.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const escaped = cleaned.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Writes headers and rows into self_statement_YYYY-MM-DD.csv in the project root
 * and returns the absolute file path.
 */
export function saveStatementToCsv(headers: string[], rows: string[][], outputDir = process.cwd()): string {
  const fileName = getSelfStatementCsvFileName();
  const filePath = path.join(outputDir, fileName);

  const lines: string[] = [];
  if (headers.length > 0) {
    lines.push(headers.map(escapeCsvCell).join(','));
  }
  for (const row of rows) {
    if (row.length > 0) {
      lines.push(row.map(escapeCsvCell).join(','));
    }
  }

  fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf-8');
  console.log(`[CSV] Saved ${rows.length} statement row(s) to ${fileName}`);
  return filePath;
}
