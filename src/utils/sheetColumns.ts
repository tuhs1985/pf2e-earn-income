type ColumnDefinition = {
  id: number;
  key: string;
  label: string;
  enabled: boolean;
  numeric: boolean;
};

// Declaration order is the default display order. Saved IDs are permanent,
// zero-based TSV positions. Assign each new column the next unused ID.
export const sheetColumns = [
  { id: 0, key: 'activity', label: 'Activity', enabled: true, numeric: false },
  { id: 1, key: 'endDate', label: 'Date', enabled: true, numeric: false },
  { id: 2, key: 'character', label: 'Character', enabled: true, numeric: false },
  { id: 3, key: 'description', label: 'Description', enabled: true, numeric: false },
  { id: 4, key: 'status', label: 'Status', enabled: true, numeric: false },
  { id: 5, key: 'taskLevel', label: 'Task Level', enabled: true, numeric: true },
  { id: 15, key: 'dcMod', label: 'DC Mod', enabled: true, numeric: false },
  { id: 6, key: 'dc', label: 'DC', enabled: true, numeric: true },
  { id: 7, key: 'assured', label: 'Assured?', enabled: true, numeric: false },
  { id: 8, key: 'rollTotal', label: 'Roll Result', enabled: true, numeric: true },
  { id: 9, key: 'rollsLink', label: 'Discord roll link', enabled: false, numeric: false },
  { id: 10, key: 'income', label: 'Income (gp)', enabled: false, numeric: true },
  { id: 11, key: 'skill', label: 'Skill', enabled: false, numeric: false },
  { id: 12, key: 'proficiency', label: 'Proficiency', enabled: false, numeric: false },
  { id: 13, key: 'days', label: 'Days', enabled: false, numeric: true },
  { id: 14, key: 'startDate', label: 'Start date', enabled: false, numeric: false },
  { id: 16, key: 'dcAdjustment', label: 'DC Adjustment', enabled: false, numeric: true },
] as const satisfies readonly ColumnDefinition[];

type Definition = (typeof sheetColumns)[number];
export type SheetValues = {
  [Column in Definition as Column['key']]: Column['numeric'] extends true ? number | '' : string | number;
};

export const columnsById: readonly Definition[] = [...sheetColumns].sort((a, b) => a.id - b.id);
