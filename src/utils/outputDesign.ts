import type { Snapshot } from './sheetOutput';
import { columnsById, sheetColumns } from './sheetColumns';
import { defaultSheetLayout, safeSheetCell, type SheetLayout } from './sheetLayout';

export type Kind = 'summary' | 'sheet';
export const fields = [
  ...sheetColumns,
  { key: 'results', label: 'Results with counts' },
  { key: 'money', label: 'Money earned' },
  { key: 'single', label: 'One-result notice' },
  { key: 'experienced', label: 'Experienced Professional notice' },
  { key: 'characterLevel', label: 'Character level', numeric: true },
  { key: 'skillModifierExpression', label: 'Skill modifier expression' },
  { key: 'skillModifierTotal', label: 'Skill modifier total', numeric: true },
  { key: 'outcomeOnly', label: 'Outcome only' },
  { key: 'criticalSuccessDays', label: 'Critical success days', numeric: true },
  { key: 'successDays', label: 'Success days', numeric: true },
  { key: 'failureDays', label: 'Failure days', numeric: true },
  { key: 'criticalFailureDays', label: 'Critical failure days', numeric: true },
  { key: 'checkMethod', label: 'Check method' },
  { key: 'd20Face', label: 'd20 face', numeric: true },
  { key: 'naturalDieStatus', label: 'Natural die status' },
  { key: 'effectiveModifier', label: 'Effective check modifier', numeric: true },
  { key: 'baseDC', label: 'Base DC', numeric: true },
  { key: 'difficultyName', label: 'Difficulty name' },
  { key: 'difficultyAdjustment', label: 'Difficulty adjustment', numeric: true },
  { key: 'manualAdjustment', label: 'Manual adjustment', numeric: true },
] as const;
type Key = (typeof fields)[number]['key'];
export const fieldGroups = [
  {
    label: 'Character',
    keys: [
      'character',
      'characterLevel',
      'skill',
      'proficiency',
      'skillModifierExpression',
      'skillModifierTotal',
    ],
  },
  { label: 'Activity', keys: ['activity', 'description', 'experienced'] },
  { label: 'Downtime', keys: ['startDate', 'endDate', 'days', 'single'] },
  {
    label: 'Difficulty',
    keys: [
      'taskLevel',
      'baseDC',
      'difficultyName',
      'difficultyAdjustment',
      'manualAdjustment',
      'dcMod',
      'dcAdjustment',
      'dc',
    ],
  },
  {
    label: 'Checks',
    keys: [
      'outcomeOnly',
      'status',
      'results',
      'criticalSuccessDays',
      'successDays',
      'failureDays',
      'criticalFailureDays',
      'checkMethod',
      'assured',
      'rollTotal',
      'd20Face',
      'naturalDieStatus',
      'effectiveModifier',
      'rollsLink',
    ],
  },
  { label: 'Earnings', keys: ['income', 'money'] },
] as const satisfies readonly { label: string; keys: readonly Key[] }[];

export type Part = {
  key?: Key;
  text?: string;
  prefix?: string;
  suffix?: string;
  separator?: string;
  label?: string;
};
export type Block = {
  id: string;
  label: string;
  enabled: boolean;
  parts: Part[];
  negative?: boolean;
  emphasis?: 'bold' | 'italic' | 'normal' | 'heading';
  quote?: boolean;
  gap?: boolean;
};
export type Layout = Block[];

export function migrate(columns: SheetLayout): Layout {
  return columns.map((c) => ({
    id: String(c.id),
    label: c.label,
    enabled: c.enabled,
    ...(c.negative ? { negative: true } : {}),
    parts: typeof c.id === 'number' ? [{ key: columnsById[c.id].key }] : [],
  }));
}

export function starter(kind: Kind): Layout {
  if (kind === 'sheet') return migrate(defaultSheetLayout());
  const line = (key: Key, label = '', extra: Partial<Block> = {}): Block => ({
    id: key,
    label,
    enabled: true,
    parts: [{ key }],
    ...extra,
  });
  return [
    line('character', 'Character:'),
    line('startDate', 'Days:', { parts: [{ key: 'startDate' }, { key: 'endDate', separator: ' - ' }] }),
    line('skill', 'Skill Used:'),
    line('description', '', { quote: true, emphasis: 'italic' }),
    line('taskLevel', 'Task Level Attempted:', {
      parts: [
        { key: 'proficiency' },
        { key: 'taskLevel', separator: ' Level ' },
        { key: 'dc', separator: '; ', label: 'DC' },
      ],
    }),
    line('results', 'Results:'),
    line('single', '', { emphasis: 'italic' }),
    line('money', 'Money Earned:'),
    line('experienced', '', { emphasis: 'italic' }),
  ];
}

export function numeric(b: Block) {
  const [p] = b.parts;
  return (
    b.parts.length === 1 &&
    !p.prefix &&
    !p.suffix &&
    !p.label &&
    fields.some((c) => c.key === p.key && 'numeric' in c && c.numeric)
  );
}

function link(value: string | number) {
  const url = String(value)
    .trim()
    .replace(/[\s<>]/g, (c) => encodeURIComponent(c));
  try {
    if (/^https?:\/\//i.test(url) && new URL(url).hostname) return url;
  } catch {
    /* omit malformed links */
  }
}

function literal(text: string) {
  return text.replace(/[\\*_`~|<>[\]]/g, '\\$&');
}

export function compose(v: Snapshot, b: Block, kind: Kind, markdown = false) {
  const decorate = (s: string) => (markdown ? literal(s) : s);
  let first = true;
  return b.parts.flatMap((p) => {
    const k = p.key;
    let value = k ? String(v[k]) : p.text || '';
    if (!value) return [];
    if (kind === 'summary') {
      if (k === 'startDate' || k === 'endDate') value = value.slice(5).replace('-', '/');
      if (k === 'proficiency') value = value[0].toUpperCase() + value.slice(1);
    }
    const separator = first ? '' : (p.separator ?? ' ');
    first = false;
    return [
      {
        separator: decorate(separator),
        label: p.label,
        text: decorate(p.prefix ?? '') + (k ? value : decorate(value)) + decorate(p.suffix ?? ''),
        href: kind === 'summary' && (k === 'results' || k === 'status') ? link(v.rollsLink) : undefined,
      },
    ];
  });
}

export function lines(v: Snapshot, layout: Layout, markdown = false) {
  return layout
    .filter((b) => b.enabled)
    .flatMap((block) => {
      const parts = compose(v, block, 'summary', markdown);
      return parts.length ? [{ block, parts }] : [];
    });
}

export function summary(v: Snapshot, layout: Layout, plain = false) {
  const bold = (s?: string) => (s ? (plain ? s : '**' + literal(s) + '**') + ' ' : '');
  return lines(v, layout, !plain)
    .map(({ block: b, parts }, i) => {
      const content = parts
        .map(
          (p) =>
            p.separator +
            bold(p.label) +
            (!p.href ? p.text : plain ? p.text + ' (' + p.href + ')' : '[' + p.text + '](<' + p.href + '>)'),
        )
        .join('');
      const mark = plain ? '' : b.emphasis === 'bold' ? '**' : b.emphasis === 'italic' ? '*' : '';
      return (
        (i && b.gap ? '\n' : '') +
        (b.quote && !plain ? '> ' : '') +
        (b.emphasis === 'heading' && !plain ? '## ' : '') +
        bold(b.label) +
        mark +
        content +
        mark
      );
    })
    .join('\n');
}

export function sheet(v: Snapshot, layout: Layout) {
  const cells = layout
    .filter((b) => b.enabled)
    .map((b) => {
      const key = b.parts[0]?.key;
      const raw = key && b.parts.length === 1 && !b.parts[0].prefix && !b.parts[0].suffix ? v[key] : '';
      const value =
        typeof raw === 'number'
          ? b.negative
            ? -Math.abs(raw)
            : raw
          : compose(v, b, 'sheet')
              .map((p) => p.separator + p.text)
              .join('');
      return { header: safeSheetCell(b.label), value: safeSheetCell(value) };
    });
  const row = cells.map((c) => c.value).join('\t');
  return { cells, row, withHeaders: cells.map((c) => c.header).join('\t') + '\n' + row };
}
