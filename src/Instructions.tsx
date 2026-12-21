export default function Instructions() {
  return (
    <div className="instructions-content" id="instructions-content">
      <h2>How to Use</h2>
      <details>
        <summary>Character &amp; saves</summary>
        <p>Enter a character name and level, then add skills with their modifiers and proficiency. Skill Used selects the skill for this job. Enable Experienced Professional only when it applies.</p>
        <p>Save keeps character skills and sheet templates in this browser. Load restores them; Export and Import transfer backups between devices. Confirm before replacing a matching name. Work entries and rolls are not saved.</p>
      </details>
      <details>
        <summary>Downtime &amp; difficulty</summary>
        <p>Fill any two of Start Date, Days, and End Date. Both dates count; the two most recently edited fields calculate the third. Clear Dates resets the period.</p>
        <p>Enter the work description and task level. Difficulty and Manual Adj. add to the level-based DC for all checks, including Assurance. Blank values mean no adjustment. Payout rates still use task level.</p>
      </details>
      <details>
        <summary>Checks &amp; manual results</summary>
        <p>Check List accepts a d20 face plus modifier, a known roll total plus die status, or an Assurance total. Assurance prefills from character level and skill proficiency; edit it for an exception or clear it to restore the calculated value. Rolled checks use the selected skill modifier unless overridden. Natural 1 and 20 change the outcome by one degree.</p>
        <p>Assign Days covered to each check; their total must match the period. Add Check supports multiple checks. Each completed check previews its result and earnings.</p>
        <p>Manual Counts accepts days for each outcome. To apply one outcome to the whole period, check Apply one result to all downtime days and enter 1 in exactly one outcome field.</p>
      </details>
      <details>
        <summary>Summary &amp; sheet row</summary>
        <p>Generate Summary displays Discord Markdown and attempts to copy it. An optional Discord rolls link makes the Results text clickable. Switch to Sheet row to copy tab-separated cells, with or without headers.</p>
        <p>Date is the end date; Income is total gp. DC Mod shows the difficulty name, stays blank at the default, or shows the combined adjustment when a manual value is entered. Optional DC Adjustment always shows the number. Roll Result is blank when there is no single check total.</p>
      </details>
      <details>
        <summary>Sheet columns &amp; templates</summary>
        <p>Edit columns to show, hide, rename, reorder, add blank cells, or make numeric values negative. Optional columns start hidden.</p>
        <p>Save a character first to keep up to ten templates. New starts from the current layout; enter a name and use Save. Switching templates warns about unsaved edits. Default cannot be deleted.</p>
        <p>Export layout and Import layout transfer one layout. Import changes the preview until Save is used. Character backups include all templates and the active selection.</p>
      </details>
    </div>
  );
}
