import FormattedLines from './FormattedLines';
import { useState } from 'react';
import { example, sample } from './utils/designSample';
import { summary, sheet, type Kind, type Layout } from './utils/outputDesign';
import { SheetPreview } from './SheetOutput';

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
        <FormattedLines values={values} layout={layout} />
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
