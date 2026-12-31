import { checkCounts, newCheck, type DiscordSummaryInput } from './earnIncome';
import { snapshot } from './sheetOutput';
export const example = {
  character: 'Kosta',
  skill: 'Smithing Lore',
  description: 'Repairing armor',
  method: 'Mixed',
  roll: '23',
  assurance: '18',
  link: 'https://discord.com/channels/1/2/3',
};
export function sample(data: typeof example) {
  const input: DiscordSummaryInput = {
    character: data.character,
    characterLevel: 6,
    skillModifierExpression: '9+1[item]',
    difficultyAdjustment: 0,
    manualAdjustment: 0,
    skill: data.skill,
    description: data.description,
    days: 3,
    endDate: '2026-12-05',
    proficiency: 'expert',
    taskLevel: 2,
    dcAdjustment: 0,
    rollsLink: data.link,
    counts: { success: 2, failure: 1, criticalSuccess: 0, criticalFailure: 0 },
  };
  if (data.method === 'd20') {
    const checks = [{ ...newCheck(1), die: '13', modifier: '10' }];
    input.difficultyAdjustment = 2;
    input.dcAdjustment = 2;
    input.dcAdjustmentLabel = 'Hard';
    input.hasExperiencedProfessional = true;
    input.counts = checkCounts(checks, input.taskLevel, input.days, input.dcAdjustment);
    return snapshot(input, checks);
  }
  if (data.method === 'Single')
    return snapshot({
      ...input,
      applyOneResultToAllDays: true,
      counts: { ...input.counts, success: 1, failure: 0 },
    });
  if (data.method === 'Manual') return snapshot(input);
  const mixed = data.method === 'Mixed';
  const assured = {
    ...newCheck(1),
    method: 'assurance' as const,
    total: data.assurance,
    days: mixed ? '2' : null,
  };
  const rolled = { ...newCheck(2), method: 'total' as const, total: data.roll, days: mixed ? '1' : null };
  const checks = mixed ? [assured, rolled] : data.method === 'Roll' ? [rolled] : [assured];
  input.counts = checkCounts(checks, input.taskLevel, input.days);
  return snapshot(input, checks);
}
