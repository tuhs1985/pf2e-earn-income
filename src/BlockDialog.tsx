import { useLayoutEffect, useRef, useState } from 'react';
import PartFields from './PartFields';
import FormattedLines from './FormattedLines';
import ReorderGrip from './ReorderGrip';
import useGripReorder, { reordered } from './useGripReorder';
import { example, sample } from './utils/designSample';
import { validateDesign } from './utils/designLibrary';
import { fields, lines, numeric, sheet, type Block, type Kind, type Part } from './utils/outputDesign';

const examples = {
  Roll: sample({ ...example, method: 'd20' }),
  Assurance: sample({ ...example, method: 'Assurance' }),
  'One manual result': sample({ ...example, method: 'Single' }),
  'Missing values': sample({ ...example, description: '', link: '', method: 'Manual' }),
};
function RowSample({ block, kind, incomplete }: { block: Block; kind: Kind; incomplete: boolean }) {
  const [mode, setMode] = useState<keyof typeof examples>('Roll');
  const values = examples[mode];
  const layout = [{ ...block, enabled: true }];
  const cell = kind === 'sheet' ? sheet(values, layout).cells[0] : undefined;
  return (
    <>
      <label className="example-mode">
        Sample
        <select value={mode} onChange={(e) => setMode(e.target.value as keyof typeof examples)}>
          {Object.keys(examples).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <div className="row-sample" aria-live="polite">
        {incomplete ? (
          'Choose a field or enter text for each part.'
        ) : cell ? (
          <div className="cell-sample">
            <strong>{cell.header}</strong>
            <span>{cell.value || <em>Empty cell</em>}</span>
          </div>
        ) : lines(values, layout).length ? (
          <FormattedLines values={values} layout={layout} />
        ) : (
          'This line is hidden.'
        )}
      </div>
    </>
  );
}

function LineFormatting({ block, patch }: { block: Block; patch: (changes: Partial<Block>) => void }) {
  const style = block.emphasis ?? 'normal';
  const combined = block.quote && style !== 'normal';
  return (
    <details>
      <summary>Line formatting</summary>
      <label>
        Display as
        <select
          value={combined ? 'combined' : block.quote ? 'quote' : style}
          onChange={(e) => {
            const display = e.target.value;
            patch({
              quote: display === 'quote',
              emphasis: display === 'quote' ? 'normal' : (display as Block['emphasis']),
            });
          }}
        >
          {combined && (
            <option value="combined" disabled>
              Quote + {style}
            </option>
          )}
          <option value="normal">Normal</option>
          <option value="bold">Bold</option>
          <option value="italic">Italic</option>
          <option value="heading">Heading</option>
          <option value="quote">Quote</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={!!block.gap} onChange={(e) => patch({ gap: e.target.checked })} />{' '}
        Blank line before
      </label>
    </details>
  );
}

export default function BlockDialog({
  block,
  kind,
  isNew,
  removeRow,
  save,
  close,
}: {
  block: Block;
  kind: Kind;
  isNew: boolean;
  removeRow: () => void;
  save: (b: Block) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(block);
  // Identities live only in the editor, never in exported parts.
  const [rows, setRows] = useState(() => block.parts.map((part, i) => ({ id: String(i), part })));
  const serial = useRef(rows.length);
  const [active, setActive] = useState(rows[0].id);
  const [automatic, suggest] = useState(isNew);
  const [error, report] = useState('');
  // Group consecutive keystrokes in one input into a single local undo step.
  const typing = useRef<EventTarget | null>(null);
  const snapshot = { draft, rows, automatic, active };
  const [history, setHistory] = useState<(typeof snapshot)[]>([]);
  const [revision, resetFields] = useState(0);
  function remember() {
    setHistory((previous) => [...previous.slice(-49), snapshot]);
  }
  function undo() {
    const last = history[history.length - 1];
    if (!last) return;
    setDraft(last.draft);
    setRows(last.rows);
    suggest(last.automatic);
    setActive(last.active);
    setHistory(history.slice(0, -1));
    resetFields((n) => n + 1);
    report('');
    focus(last.active, '.part-name');
  }
  const awaitingField = rows.some(({ part }) => !part.key && part.text === undefined);
  const isSheet = kind === 'sheet';
  const suggested = fields.find((f) => f.key === rows[0].part.key)?.label ?? '';
  const current = {
    ...draft,
    label: automatic ? suggested : draft.label,
    parts: rows.map((row) => row.part),
  };
  if (current.negative && !numeric(current)) delete current.negative;
  const incomplete = rows.some(({ part }) => !part.key && !part.text?.trim());
  function patch(changes: Partial<Block>) {
    setDraft((prev) => ({ ...prev, ...changes }));
    report('');
  }
  function focus(id: string, selector: string) {
    requestAnimationFrame(() => {
      const row = dialog.current?.querySelector('[data-reorder-id="' + id + '"]');
      const target = row?.querySelector<HTMLElement>(selector);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'nearest' });
    });
  }
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    if (isNew) el.querySelector<HTMLElement>('.part-choice')?.focus();
    return () => el.close();
  }, [isNew]);
  function expand(id: string, text = false) {
    setActive(id);
    focus(id, text ? '.part-text' : '.part-choice');
  }
  function add(text: boolean) {
    remember();
    const id = String(serial.current++);
    const replace = rows.length === 1 && !rows[0].part.key && rows[0].part.text === undefined;
    const part: Part = replace ? { ...rows[0].part } : {};
    if (text) part.text = '';
    const next = { id, part };
    setRows(replace ? [next] : [...rows, next]);
    expand(id, text);
    report('');
  }
  function remove(i: number) {
    remember();
    const next = rows.filter((_, j) => j !== i);
    setRows(next);
    const row = next[Math.min(i, next.length - 1)];
    if (rows[i].id === active) expand(row.id, row.part.text !== undefined);
    else focus(row.id, '.part-name');
    report('');
  }
  function move(from: number, to: number) {
    remember();
    setRows(reordered(rows, from, to));
    focus(rows[from].id, '.drag-grip');
  }
  const order = useGripReorder(
    rows.map((row) => row.id),
    move,
  );
  function apply() {
    try {
      validateDesign([{ ...current, enabled: true }], kind);
      save(current);
    } catch (e) {
      report((e as Error).message);
    }
  }
  return (
    <dialog ref={dialog} className="composer" aria-labelledby="composer-title" onCancel={close}>
      <div className="design-bar composer-title">
        <h3 id="composer-title">
          {isNew ? 'Add' : 'Edit'} {isSheet ? 'column' : 'line'}
        </h3>
        <button type="button" disabled={!history.length} onClick={undo}>
          Undo
        </button>
      </div>
      <div
        className="composer-body"
        onBlurCapture={() => {
          typing.current = null;
        }}
        onChangeCapture={(e) => {
          const field = e.target;
          const text = field instanceof HTMLInputElement && field.type === 'text';
          if (!text || typing.current !== field) remember();
          typing.current = text ? field : null;
        }}
      >
        <label>
          {isSheet ? 'Column header' : 'Line label'}
          <input
            maxLength={60}
            value={current.label}
            onChange={(e) => {
              suggest(false);
              patch({ label: e.target.value });
            }}
          />
        </label>
        <div className="reorder-list part-list" ref={order.list}>
          {rows.map(({ id, part }, i) => {
            const name =
              fields.find((f) => f.key === part.key)?.label ??
              (part.text === undefined ? 'Choose field' : part.text || 'Text');
            const open = active === id;
            function update(next: Part) {
              setRows(rows.map((row) => (row.id === id ? { id, part: next } : row)));
              report('');
            }
            return (
              <fieldset data-open={open} key={id} {...order.row(id, i)} aria-label={'Value ' + (i + 1)}>
                <div className="part-head">
                  <ReorderGrip aria-label={'Drag value ' + (i + 1)} {...order.grip(id)} />
                  <button
                    type="button"
                    className="part-name"
                    aria-expanded={open}
                    onClick={() => expand(id, part.text !== undefined)}
                  >
                    {i + 1}. {name}
                  </button>
                  {!open && (
                    <button
                      type="button"
                      aria-label={'Edit value ' + (i + 1)}
                      onClick={() => expand(id, part.text !== undefined)}
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={'Move value ' + (i + 1) + ' up'}
                    disabled={!i}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={'Move value ' + (i + 1) + ' down'}
                    disabled={i === rows.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    aria-label={'Remove value ' + (i + 1)}
                    disabled={rows.length === 1}
                    onClick={() => remove(i)}
                  >
                    ×
                  </button>
                </div>
                <div className="part-content" hidden={!open}>
                  <PartFields key={revision} part={part} kind={kind} index={i} update={update} />
                </div>
              </fieldset>
            );
          })}
        </div>
        <div className="design-bar">
          <button type="button" disabled={rows.length >= 16 || awaitingField} onClick={() => add(false)}>
            + Field
          </button>
          <button type="button" disabled={rows.length >= 16} onClick={() => add(true)}>
            + Text
          </button>
        </div>
        {isSheet ? (
          numeric(current) && (
            <label>
              <input
                type="checkbox"
                checked={!!current.negative}
                onChange={(e) => patch({ negative: e.target.checked })}
              />{' '}
              Negative value
            </label>
          )
        ) : (
          <LineFormatting block={current} patch={patch} />
        )}
      </div>
      <footer>
        <RowSample kind={kind} block={current} incomplete={incomplete} />
        {error && <div role="alert">{error}</div>}
        <div className="design-bar">
          {!isNew && (
            <button className="remove-row" type="button" onClick={removeRow}>
              Remove
            </button>
          )}
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button type="button" disabled={incomplete} onClick={apply}>
            Apply
          </button>
        </div>
      </footer>
    </dialog>
  );
}
