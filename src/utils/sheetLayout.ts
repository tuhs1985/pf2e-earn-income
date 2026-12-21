import { columnsById, sheetColumns } from './sheetColumns';

export type SheetColumn = { id: number | string; label: string; enabled: boolean; negative?: boolean };
export type SheetLayout = SheetColumn[];

export const DEFAULT_SHEET_COLUMNS = columnsById.map(column => column.label);
export const maxBlankColumns = 20;
const supportedCounts = new Set([9, 10, 15, 16, columnsById.length]);

export function isNumericSheetColumn(id: SheetColumn['id']): boolean {
  return typeof id === 'number' && columnsById[id]?.numeric === true;
}

export function defaultSheetLayout(): SheetLayout {
  return sheetColumns.map(({ id, label, enabled }) => ({ id, label, enabled }));
}

function validateColumn(entry: unknown): SheetColumn {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error('Invalid sheet column.');
  const { id, label, enabled, negative } = entry as Partial<SheetColumn>;
  const base = typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < columnsById.length;
  const blank = typeof id === 'string' && /^blank-[1-9]\d{0,8}$/.test(id);
  if ((!base && !blank) || typeof label !== 'string' || label.length > 60 || /[\p{Cc}\u2028\u2029]/u.test(label) ||
      (base && !label.trim()) || (blank && label !== '') || typeof enabled !== 'boolean' ||
      (negative !== undefined && (typeof negative !== 'boolean' || !isNumericSheetColumn(id)))) {
    throw new Error('Invalid sheet column.');
  }
  return { id, label: label.trim(), enabled, ...(negative === undefined ? {} : { negative }) };
}

export function validateSheetLayout(value: unknown): SheetLayout {
  if (!Array.isArray(value) || value.length < 9 || value.length > columnsById.length + maxBlankColumns) {
    throw new Error('This sheet layout has the wrong columns.');
  }
  const columns = value.map(validateColumn);
  const ids = new Set(columns.map(column => column.id));
  const count = columns.filter(column => typeof column.id === 'number').length;
  // Each historical format contained exactly the first N saved IDs, in any order.
  if (ids.size !== columns.length || !supportedCounts.has(count) ||
      columnsById.slice(0, count).some(column => !ids.has(column.id)) ||
      columns.length - count > maxBlankColumns || !columns.some(column => column.enabled)) {
    throw new Error('Include every supported column once and show at least one.');
  }
  for (const { id, label } of columnsById.slice(count)) {
    columns.push({ id, label, enabled: false });
  }
  return columns;
}

export function parseSheetLayout(text: string): SheetLayout {
  if (new TextEncoder().encode(text).length > 100_000) throw new Error('This layout file is too large.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('Choose a valid JSON sheet layout.'); }
  if (data?.app !== 'pf2e-earn-income' || data?.version !== 1) throw new Error('Choose a sheet layout exported by Earn Income.');
  return validateSheetLayout(data.columns);
}
export function serializeSheetLayout(columns: SheetLayout): string {
  return JSON.stringify({ app: 'pf2e-earn-income', version: 1, columns: validateSheetLayout(columns) }, null, 2);
}
export function safeSheetCell(value: string | number): string {
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  const text = value.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ').trim();
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}
export function formatLayoutRow(row: string, columns: SheetLayout): string {
  const cells = row.split('\t');
  return columns.filter(c => c.enabled).map(c => {
    const value = typeof c.id === 'number' ? cells[c.id] ?? '' : '';
    if (!c.negative || !isNumericSheetColumn(c.id) || value === '') return value;
    const number = Number(value);
    return Number.isFinite(number) ? String(-Math.abs(number)) : value;
  }).join('\t');
}
export function formatLayoutWithHeaders(row: string, columns: SheetLayout): string {
  return columns.filter(c => c.enabled).map(c => safeSheetCell(c.label)).join('\t') + '\n' + formatLayoutRow(row, columns);
}
