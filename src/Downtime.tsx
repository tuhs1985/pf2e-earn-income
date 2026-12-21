import PopoverHelp from "./PopoverHelp";
import { difficultyOptions, type PeriodField, type PeriodState } from "./utils/earnIncome";

export type WorkDraft = {
  description: string;
  taskLevel: string;
  difficulty: number;
  manualDCAdjustment: string;
};

type Props = {
  period: PeriodState;
  work: WorkDraft;
  onPeriodChange: (field: PeriodField, value: string) => void;
  onClearPeriod: () => void;
  onWorkChange: (patch: Partial<WorkDraft>) => void;
};

function clampTaskLevel(value: string) {
  const level = Number(value);
  return value === "" || Number.isNaN(level) ? "" : String(Math.max(0, Math.min(level, 20)));
}

export default function Downtime({ period, work, onPeriodChange, onClearPeriod, onWorkChange }: Props) {
  const { startDate, days, endDate } = period;
  return (
    <fieldset className="form-section">
      <legend>Downtime</legend>
      <div className="result-mode-row">
        <PopoverHelp label="Help with downtime dates">
          Enter any two values to calculate the third. Start and end dates both count:
          September 1 through September 7 is 7 days.
          <br /><br />
          When all three are filled, the two fields you edited most recently determine the third.
          All three fields start blank, so you can begin with any pair.
          Use Clear Dates to empty all three fields and start over with any pair.
          <br /><br /><em>Tap or click outside to close.</em>
        </PopoverHelp>
        <button type="button" className="clear-dates-button" onClick={onClearPeriod}>
          Clear Dates
        </button>
      </div>
      <div className="form-row period-row">
        <label>
          Start Date
          <input
            type="date"
            required
            min="0001-01-01"
            max="9999-12-31"
            value={startDate}
            onChange={e => onPeriodChange("startDate", e.target.value)}
          />
        </label>
        <label>
          Days
          <input
            type="number"
            min={1}
            required
            value={days}
            onChange={e => onPeriodChange("days", e.target.value)}
            placeholder="7"
          />
        </label>
        <label>
          End Date
          <input
            type="date"
            required
            min="0001-01-01"
            max="9999-12-31"
            value={endDate}
            onChange={e => onPeriodChange("endDate", e.target.value)}
          />
        </label>
      </div>

      {period.error && <div role="alert">{period.error}</div>}

      <label>
        Description
        <textarea
          value={work.description}
          onChange={e => onWorkChange({ description: e.target.value })}
          placeholder="Tell big heaping Barbarian Stories I did"
        />
      </label>
      <div className="task-dc-row">
        <label>
          Task Level
          <input
            type="number"
            min={0}
            max={20}
            value={work.taskLevel}
            onChange={e => onWorkChange({ taskLevel: clampTaskLevel(e.target.value) })}
            placeholder="0"
          />
        </label>
        <label>
          Difficulty
          <select value={work.difficulty} onChange={e => onWorkChange({ difficulty: Number(e.target.value) })}>
            {difficultyOptions.map(({ adjustment, label }) => (
              <option key={adjustment} value={adjustment}>
                {adjustment === 0 ? "" : `${label} (${adjustment > 0 ? "+" : ""}${adjustment})`}
              </option>
            ))}
          </select>
        </label>
        <label>
          Manual Adj.
          <input
            type="number"
            step={1}
            placeholder="0"
            value={work.manualDCAdjustment}
            onChange={e => onWorkChange({ manualDCAdjustment: e.target.value })}
          />
        </label>
      </div>
    </fieldset>
  );
}
