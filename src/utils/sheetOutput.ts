import { checkResultGroups, countsForDays, getTodayDateString, resolveCheck, resultLabels, taskDC, totalEarnings } from './earnIncome';
import type { DiscordSummaryInput, IncomeCheck, Result } from './earnIncome';
import { safeSheetCell } from './sheetLayout';
import { columnsById, type SheetValues } from './sheetColumns';

// One generated downtime period is one row. No combined roll-total cell.
export function formatSheetRow(input: DiscordSummaryInput, checks?: IncomeCheck[]): string {
  const counts = countsForDays(input.counts, input.days, input.applyOneResultToAllDays);
  const income = totalEarnings(input.taskLevel, input.proficiency, counts, input.hasExperiencedProfessional) / 100;
  const displayed = { ...counts };
  if (input.hasExperiencedProfessional) {
    displayed.failure += displayed.criticalFailure;
    displayed.criticalFailure = 0;
  }
  const outcomes = (Object.keys(displayed) as Result[]).filter(key => displayed[key] > 0);
  let status = outcomes.length === 1 ? resultLabels[outcomes[0]] : outcomes.map(key => `${displayed[key]} x ${resultLabels[key]}`).join('; ');
  if (checks?.length) {
    const groups = checkResultGroups(input, checks);
    status = groups.map(group => `${groups.length > 1 ? `${group.count} x ` : ''}${resultLabels[group.result]} (${group.assured ? 'Assurance' : 'Roll'} ${group.total})`).join('; ');
  }
  const assured = checks?.length ? checks.every(c => c.method === 'assurance') ? 'TRUE' : checks.some(c => c.method === 'assurance') ? 'Mixed' : 'FALSE' : '';
  const total = checks?.length === 1 ? resolveCheck(checks[0], input.taskLevel, input.dcAdjustment).total : '';
  const [year, month, day] = input.endDate.split('-').map(Number);
  const start = new Date(0);
  start.setHours(12, 0, 0, 0);
  start.setFullYear(year, month - 1, day - input.days + 1);
  const values: SheetValues = {
    activity: 'Earn Income',
    endDate: input.endDate,
    character: input.character,
    description: input.description,
    status,
    taskLevel: input.taskLevel,
    dcMod: input.dcAdjustmentLabel ?? (input.dcAdjustment || ''),
    dc: taskDC(input.taskLevel, input.dcAdjustment),
    assured,
    rollTotal: total,
    rollsLink: input.rollsLink,
    income,
    skill: input.skill,
    proficiency: input.proficiency,
    days: input.days,
    startDate: getTodayDateString(start),
    dcAdjustment: input.dcAdjustment ?? 0,
  };
  return columnsById.map(({ key }) => safeSheetCell(values[key])).join('\t');
}
