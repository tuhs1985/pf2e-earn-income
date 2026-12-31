export default function Instructions() {
  return (
    <div className="instructions-content" id="instructions-content">
      <h2>How to Use</h2>
      <details>
        <summary>Character &amp; saves</summary>
        <p>Enter a character name and level, then add skills with their modifiers and proficiency. Skill Used selects the skill for this job. Enable Experienced Professional only when it applies.</p>
        <p>Save keeps character skills and both sets of templates in this browser. Load restores them; Export and Import transfer backups between devices. Confirm before replacing a matching name. Work entries and rolls are not saved.</p>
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
        <p>Generate Summary displays and copies your chosen format when clipboard access is available. Discord Markdown is the default. An optional Discord rolls link makes the Results text clickable. Switch to Sheet row to copy tab-separated cells, with or without headers.</p>
        <p>Date is the end date; Income is total gp. DC Mod shows the difficulty name, stays blank at the default, or shows the combined adjustment when a manual value is entered. Optional DC Adjustment always shows the number. Roll Result is blank when there is no single check total.</p>
      </details>
      <details>
        <summary>Designer &amp; templates</summary>
        <p>Open Designer before or after a calculation. Choose Summary or Sheet and edit the sample values to test the result. The sample stays separate from your work.</p>
        <p>Use New for an empty template or Duplicate for a copy. Show or hide rows with their checkboxes. Drag a grip or use the arrows to reorder. Escape cancels a drag.</p>
        <p>Choose Add line, Add column or Edit. Pick a field or use + Text. The first field suggests a label or header. Add more values with + Field. Open Formatting on a value to set its separator, Before and After. Try Missing values to see which punctuation disappears.</p>
        <p>Line formatting controls display and spacing. Apply updates the draft in one undoable step. Cancel or Escape closes the editor without applying changes.</p>
        <p>Individual fields let you separate outcome text, days per outcome, check method, die status and DC adjustments. Check-specific values are blank for multiple checks or Manual Counts. Summary offers a formatted preview, Discord Markdown and plain text. Sheet supports blank columns and Negative for single numeric fields. Income is numeric gp.</p>
        <p>Without a loaded character, templates save to Global in this browser. New characters get independent copies. Loading a character opens their own library. Switch to Global to use a shared layout or choose Copy to character and save it under a new name.</p>
        <p>Save template keeps your current selection. Save and use selects the saved layout and returns to Earn Income. Using Global this way keeps the character’s own selection for next load. Use once saves nothing. Each library holds ten templates per format including Default. Reset restores the starter. Undo reverses recent edits.</p>
        <p>Files offers Export layout and Import layout to share one design including literal text or open one for review. Character backups include only character designs and selections. Export global layouts separately.</p>
      </details>
    </div>
  );
}
