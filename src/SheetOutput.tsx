import useInteractionNotice from './useInteractionNotice';
import type { OutputDesign } from './useOutputDesign';
import { sheet, summary } from './utils/outputDesign';
import type { Snapshot } from './utils/sheetOutput';
import './SheetOutput.css';

export function SheetPreview({ cells }: Pick<ReturnType<typeof sheet>, 'cells'>) {
  return (
    <div className="sheet-preview">
      {cells.map(({ header, value }, i) => (
        <div key={i} className="sheet-preview-pair">
          <span className="sheet-preview-label">{header}</span>
          <span className="sheet-preview-value">{value}</span>
        </div>
      ))}
    </div>
  );
}

export default function SheetOutput({ values, design }: { values: Snapshot; design: OutputDesign }) {
  const { mode, setMode, applied, plain, setPlain } = design;
  const [notice, setNotice] = useInteractionNotice();
  const collection = design.library[mode];
  const isSheet = mode === 'sheet';
  const data = sheet(values, applied.sheet);
  const text = summary(values, applied.summary, plain);
  const custom =
    JSON.stringify(applied[mode]) !==
    JSON.stringify(collection.templates.find((t) => t.name === collection.active)?.layout);
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice('Copied.');
    } catch {
      setNotice('Could not copy. Check clipboard permissions.');
    }
  }
  return (
    <div className="output-section">
      <div className="output-controls">
        <button type="button" aria-pressed={!isSheet} onClick={() => setMode('summary')}>
          Summary
        </button>
        <button type="button" aria-pressed={isSheet} onClick={() => setMode('sheet')}>
          Sheet row
        </button>
        <button type="button" onClick={() => design.open(mode)}>
          {isSheet ? 'Edit columns' : 'Edit summary'}
        </button>
      </div>
      <div className="design-bar">
        <select
          aria-label={isSheet ? 'Sheet template' : 'Summary template'}
          value={custom ? '' : collection.active}
          onChange={(e) => {
            try {
              design.select(mode, e.target.value);
            } catch {
              setNotice('Load this character again before switching templates.');
            }
          }}
        >
          {custom && (
            <option value="" disabled>
              Custom
            </option>
          )}
          {collection.templates.map((t) => (
            <option key={t.name}>{t.name}</option>
          ))}
        </select>
        {!isSheet && (
          <select
            aria-label="Summary format"
            value={plain ? 'plain' : 'discord'}
            onChange={(e) => setPlain(e.target.value === 'plain')}
          >
            <option value="discord">Discord Markdown</option>
            <option value="plain">Plain text</option>
          </select>
        )}
      </div>
      <div className="design-bar">
        {isSheet ? (
          <>
            <button type="button" onClick={() => copy(data.row)}>
              Copy sheet row
            </button>
            <button type="button" onClick={() => copy(data.withHeaders)}>
              Copy with headers
            </button>
          </>
        ) : (
          <button type="button" disabled={!text} onClick={() => copy(text)}>
            Copy summary
          </button>
        )}
      </div>
      {notice && <div role="status">{notice}</div>}
      {isSheet ? (
        <SheetPreview cells={data.cells} />
      ) : (
        <pre className="output-pre">{text || 'No matching values in this layout.'}</pre>
      )}
    </div>
  );
}
