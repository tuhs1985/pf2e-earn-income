import PopoverHelp from "./PopoverHelp";
import type { Result } from "./utils/earnIncome";

export type ManualDraft = Record<Result, string> & { applyOneResultToAllDays: boolean };

type Props = {
  value: ManualDraft;
  onChange: (patch: Partial<ManualDraft>) => void;
};

const rows = [
  [["criticalSuccess", "Critical Successes"], ["success", "Successes"]],
  [["failure", "Failures"], ["criticalFailure", "Critical Failures"]],
] as const;

export default function ManualCounts({ value, onChange }: Props) {
  return (
    <>
      <div className="result-mode-row">
        <label>
          <input
            type="checkbox"
            checked={value.applyOneResultToAllDays}
            onChange={e => onChange({ applyOneResultToAllDays: e.target.checked })}
          />
          Apply one result to all downtime days
        </label>
        <PopoverHelp>
          <strong>Checked:</strong> Enter 1 in exactly one result field; leave the others blank or 0.
          That result applies to every downtime day. For example, 1 success pays the success amount for all 7 days.
          <br /><br />
          <strong>Unchecked:</strong> Enter a result for each downtime day. The counts must add up to your downtime days.
          <br /><br /><em>Tap or click outside to close.</em>
        </PopoverHelp>
      </div>
      {rows.map(row => (
        <div className="form-row" key={row[0][0]}>
          {row.map(([result, label]) => (
            <label key={result}>
              {label}
              <input
                type="number"
                min={0}
                value={value[result]}
                onChange={e => onChange({ [result]: e.target.value })}
                placeholder="0"
              />
            </label>
          ))}
        </div>
      ))}
    </>
  );
}
