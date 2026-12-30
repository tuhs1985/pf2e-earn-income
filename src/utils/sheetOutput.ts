import { starter, summary } from './outputDesign';
import {
  checkResultGroups,
  countsForDays,
  calculateStartDate,
  copperToString,
  resultLabels,
  taskDC,
  totalEarnings,
  parseSkillModifier,
  difficultyOptions,
} from './earnIncome';
import type { DiscordSummaryInput, IncomeCheck, Result } from './earnIncome';
import { safeSheetCell } from './sheetLayout';
import { columnsById, type SheetValues } from './sheetColumns';

// One generated downtime period is one row. No combined roll-total cell.
export function snapshot(input: DiscordSummaryInput, checks?: IncomeCheck[]) {
  const counts = countsForDays(input.counts, input.days, input.applyOneResultToAllDays);
  const copper = totalEarnings(input.taskLevel, input.proficiency, counts, input.hasExperiencedProfessional);
  const income = copper / 100;
  const displayed = { ...counts };
  if (input.hasExperiencedProfessional) {
    displayed.failure += displayed.criticalFailure;
    displayed.criticalFailure = 0;
  }
  const outcomes = (Object.keys(displayed) as Result[]).filter((key) => displayed[key] > 0);
  let status =
    outcomes.length === 1
      ? resultLabels[outcomes[0]]
      : outcomes.map((key) => `${displayed[key]} x ${resultLabels[key]}`).join('; ');
  const groups = checks?.length ? checkResultGroups(input, checks) : [];
  if (groups.length) {
    status = groups
      .map(
        (group) =>
          `${groups.length > 1 ? `${group.count} x ` : ''}${resultLabels[group.result]} (${group.assured ? 'Assurance' : 'Roll'} ${group.total})`,
      )
      .join('; ');
  }
  const assured = checks?.length
    ? checks.every((c) => c.method === 'assurance')
      ? 'TRUE'
      : checks.some((c) => c.method === 'assurance')
        ? 'Mixed'
        : 'FALSE'
    : '';
  const total = checks?.length === 1 ? groups[0].total : '';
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
    startDate: calculateStartDate(input.endDate, input.days),
    dcAdjustment: input.dcAdjustment ?? 0,
  };
  const names = {
    criticalSuccess: 'Critical Successes',
    success: 'Successes',
    failure: 'Failures',
    criticalFailure: 'Critical Failures',
  };
  const manual = { ...input.counts };
  if (input.hasExperiencedProfessional) {
    manual.failure += manual.criticalFailure;
    manual.criticalFailure = 0;
  }
  const results = groups.length
    ? groups.map(
        (g) => g.count + ' × ' + names[g.result] + (g.assured ? ' (Assurance ' : ' (Roll ') + g.total + ')',
      )
    : (Object.keys(names) as Result[]).filter((k) => manual[k]).map((k) => manual[k] + ' × ' + names[k]);
  const componentCounts = groups.length
    ? groups.reduce(
        (counts, group) => {
          counts[group.result] += group.count;
          return counts;
        },
        { criticalSuccess: 0, success: 0, failure: 0, criticalFailure: 0 },
      )
    : displayed;
  const componentOutcomes = (Object.keys(componentCounts) as Result[]).filter((k) => componentCounts[k] > 0);
  const check = checks?.length === 1 ? checks[0] : undefined;
  const expression = input.skillModifierExpression ?? '';
  let skillModifierTotal: number | '' = '';
  if (expression.trim()) {
    try {
      skillModifierTotal = parseSkillModifier(expression);
    } catch {
      /* An unused modifier does not invalidate manual counts. */
    }
  }
  const characterLevel = input.characterLevel;
  return {
    ...values,
    characterLevel:
      characterLevel !== undefined &&
      Number.isInteger(characterLevel) &&
      characterLevel >= 1 &&
      characterLevel <= 20
        ? characterLevel
        : '',
    skillModifierExpression: expression,
    skillModifierTotal,
    outcomeOnly: componentOutcomes.length === 1 ? resultLabels[componentOutcomes[0]] : '',
    criticalSuccessDays: componentCounts.criticalSuccess,
    successDays: componentCounts.success,
    failureDays: componentCounts.failure,
    criticalFailureDays: componentCounts.criticalFailure,
    checkMethod: check
      ? ({ rolled: 'd20 + modifier', total: 'Known roll total', assurance: 'Assurance' } as const)[
          check.method
        ]
      : '',
    d20Face: check?.method === 'rolled' ? Number(check.die) : '',
    naturalDieStatus:
      !check || check.method === 'assurance'
        ? ''
        : (check.method === 'rolled' ? Number(check.die) : Number(check.natural)) === 20
          ? 'Natural 20'
          : (check.method === 'rolled' ? Number(check.die) : Number(check.natural)) === 1
            ? 'Natural 1'
            : 'Normal (2–19)',
    effectiveModifier: check?.method === 'rolled' ? parseSkillModifier(check.modifier) : '',
    baseDC: taskDC(input.taskLevel),
    difficultyName:
      input.difficultyAdjustment === undefined
        ? ''
        : (difficultyOptions.find((o) => o.adjustment === input.difficultyAdjustment)?.label ?? ''),
    difficultyAdjustment: input.difficultyAdjustment ?? '',
    manualAdjustment: input.manualAdjustment ?? '',
    copper,
    groups,
    money: copperToString(copper),
    results: results.join(', ') || 'None',
    single: input.applyOneResultToAllDays ? 'One result applied to all ' + input.days + ' downtime days' : '',
    experienced: input.hasExperiencedProfessional ? 'Experienced Professional applied' : '',
  };
}
export type Snapshot = ReturnType<typeof snapshot>;

export function formatSheetRow(input: DiscordSummaryInput, checks?: IncomeCheck[]): string {
  const values = snapshot(input, checks);
  return columnsById.map(({ key }) => safeSheetCell(values[key])).join('\t');
}

export function buildDiscordSummary(data: DiscordSummaryInput, checks?: IncomeCheck[]) {
  return summary(snapshot(data, checks), starter('summary'));
}
