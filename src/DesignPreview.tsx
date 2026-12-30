import { useState } from 'react';
import { checkCounts, newCheck, type DiscordSummaryInput } from './utils/earnIncome';
import { snapshot } from './utils/sheetOutput';
import { lines, summary, sheet, type Kind, type Layout } from './utils/outputDesign';
import { SheetPreview } from './SheetOutput';

const example = {
  character: 'Kosta',
  skill: 'Smithing Lore',
  description: 'Repairing armor',
  method: 'Mixed',
  roll: '23',
  assurance: '18',
  link: 'https://discord.com/channels/1/2/3',
};
function sample(data: typeof example) {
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
export type Format = 'Preview' | 'Discord Markdown' | 'Plain text';
export default function DesignPreview({
  kind,
  layout,
  format,
  change,
}: {
  kind: Kind;
  layout: Layout;
  format: Format;
  change: (f: Format) => void;
}) {
  const [data, set] = useState(example);
  let values;
  try {
    values = sample(data);
  } catch {
    values = null;
  }
  return (
    <>
      <h3>Sample {kind === 'sheet' ? 'row' : 'summary'}</h3>
      {kind === 'summary' && (
        <div className="design-bar preview-tabs">
          {(['Preview', 'Discord Markdown', 'Plain text'] as const).map((f) => (
            <button
              type="button"
              key={f}
              aria-label={f}
              aria-pressed={format === f}
              onClick={() => change(f)}
            >
              {f === 'Discord Markdown' ? 'Markdown' : f}
            </button>
          ))}
        </div>
      )}
      {!values ? (
        <p role="alert">Enter valid sample totals.</p>
      ) : kind === 'sheet' ? (
        <SheetPreview cells={sheet(values, layout).cells} />
      ) : format !== 'Preview' ? (
        <pre className="output-pre">{summary(values, layout, format === 'Plain text')}</pre>
      ) : (
        <div className="formatted">
          {lines(values, layout).map(({ block: b, parts }) => (
            <div key={b.id} className={(b.quote ? 'quote ' : '') + (b.gap ? 'gap' : '')}>
              {b.label && <strong>{b.label} </strong>}
              <span
                style={{
                  fontStyle: b.emphasis === 'italic' ? 'italic' : undefined,
                  fontWeight: b.emphasis === 'bold' ? 'bold' : undefined,
                }}
              >
                {parts.map((p, i) => (
                  <span key={i}>
                    {p.separator}
                    {p.label && <strong>{p.label} </strong>}
                    {p.href ? (
                      <a href={p.href} target="_blank" rel="noreferrer">
                        {p.text}
                      </a>
                    ) : (
                      p.text
                    )}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      )}
      <fieldset className="form-section">
        <legend>Sample values</legend>
        <div className="part-fields">
          {(['character', 'skill', 'description', 'link'] as const).map((k) => (
            <label key={k}>
              {k[0].toUpperCase() + k.slice(1)}
              <input
                aria-label={'Sample ' + k}
                value={data[k]}
                onChange={(e) => set({ ...data, [k]: e.target.value })}
              />
            </label>
          ))}
          <label>
            Checks
            <select value={data.method} onChange={(e) => set({ ...data, method: e.target.value })}>
              {['Mixed', 'Assurance', 'Roll', 'Manual'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          {['Mixed', 'Roll'].includes(data.method) && (
            <label>
              Roll total
              <input value={data.roll} onChange={(e) => set({ ...data, roll: e.target.value })} />
            </label>
          )}
          {['Mixed', 'Assurance'].includes(data.method) && (
            <label>
              Assurance total
              <input value={data.assurance} onChange={(e) => set({ ...data, assurance: e.target.value })} />
            </label>
          )}
        </div>
        <button type="button" onClick={() => set(example)}>
          Reset sample
        </button>
      </fieldset>
      <button type="button" className="jump" onClick={() => window.scrollTo(0, 0)}>
        ↑ Editor
      </button>
    </>
  );
}
