import type { Kind, Part } from './outputDesign';
export function fieldHelp(kind: Kind, key: Part['key']) {
  const sheet = kind === 'sheet';
  const help: Record<NonNullable<Part['key']>, string> = {
    characterLevel: 'Character level from the calculator, e.g. 6. Blank when no valid level is entered.',
    skillModifierExpression:
      'Selected skill modifier as entered, e.g. 9+1[item]. Does not include a check override.',
    skillModifierTotal:
      'Calculated selected-skill modifier, e.g. 10 from 9+1[item]. Blank when the expression is absent or invalid.',
    outcomeOnly:
      'One outcome without counts, method, total or link, e.g. Success. Blank when outcomes differ.',
    criticalSuccessDays: 'Days covered by critical successes. Shows 0 if none.',
    successDays: 'Days covered by successes. Shows 0 if none.',
    failureDays:
      'Days covered by failures, including critical failures adjusted by Experienced Professional. Shows 0 if none.',
    criticalFailureDays:
      'Days covered by unadjusted critical failures. Shows 0 if none or converted to failures.',
    checkMethod:
      'Method for one check: d20 + modifier, Known roll total or Assurance. Blank for multiple checks or Manual Counts.',
    d20Face:
      'Actual d20 face for one d20 + modifier check, e.g. 20. Blank for known totals, Assurance or multiple checks.',
    naturalDieStatus:
      'Natural 1, Natural 20 or Normal (2–19) for one rolled or known-total check. Blank for Assurance, multiple checks or Manual Counts.',
    effectiveModifier:
      'Modifier used for one d20 + modifier check, e.g. 11. Includes its override; blank for other methods or multiple checks.',
    baseDC: 'Task DC before difficulty or manual adjustments, e.g. 16 for task level 2.',
    difficultyName:
      'Named difficulty, e.g. Hard. Blank for normal difficulty or missing difficulty information.',
    difficultyAdjustment:
      'Only the named difficulty adjustment, e.g. 2 for Hard. Normal gives 0; blank if unavailable.',
    manualAdjustment:
      'Only the manual DC adjustment, e.g. -1. An empty calculator input gives 0; blank if unavailable.',
    activity: 'Always shows “Earn Income” to identify the activity in a downtime log.',
    startDate: 'First day of work, e.g. ' + (sheet ? '2026-12-03.' : '12/03.'),
    endDate: 'Last day of work, e.g. ' + (sheet ? '2026-12-05.' : '12/05.'),
    days: 'Total days of work, including both the start and end dates.',
    character: 'Name entered on the calculator, e.g. Kosta.',
    description: 'What the character did, e.g. “Repairing armor”. Blank if you leave Description empty.',
    skill: 'Skill used for the job, e.g. Smithing Lore.',
    proficiency: 'Rank in the selected skill, e.g. ' + (sheet ? 'expert.' : 'Expert.'),
    taskLevel: 'Level of the job. It sets the base DC and the pay rate.',
    dc: 'Final target for the check after adjustments. A base DC of 16 with Hard (+2) gives 18.',
    dcMod:
      'Difficulty name, e.g. Hard. Blank at normal difficulty. A manual entry shows the combined adjustment instead.',
    dcAdjustment: 'Difficulty and manual adjustments added together as a number. Shows 0 when unchanged.',
    status: 'Compact outcome, e.g. Success (Roll 23). Includes counts when there are multiple groups.',
    results:
      'Always includes counts, e.g. 3 × Successes (Roll 23). Groups checks by outcome, method and total.',
    rollTotal: 'Final roll or Assurance total for one check. Blank for multiple checks or Manual Counts.',
    assured: 'TRUE for all Assurance, FALSE for all rolls, Mixed for both. Blank for Manual Counts.',
    rollsLink:
      'The URL pasted into Discord Rolls Link. Blank if omitted.' +
      (sheet ? '' : ' Status and Results already link to it in Discord.'),
    income: 'Total earnings for all days in gold pieces, e.g. 1.7. Use this for spreadsheet calculations.',
    money: 'Total earnings for all days written in coins, e.g. 1 gp, 7 sp.',
    single: 'Explains that one manual result covers every downtime day. Blank unless that option is checked.',
    experienced:
      'Shows “Experienced Professional applied” only when the selected skill has that option enabled.',
  };
  return key
    ? help[key]
    : 'Repeats the exact text you enter, e.g. a campaign name, every time you use this layout.';
}
