import { useEffect, useRef, useState } from 'react';
import BlockList from './BlockEditor';
import DesignPreview, { type Format } from './DesignPreview';
import type { OutputDesign } from './useOutputDesign';
import { saveTemplate, selected, validateDesign, type Collection } from './utils/designLibrary';
import { starter, type Kind, type Layout } from './utils/outputDesign';
import useInteractionNotice from './useInteractionNotice';
import LayoutFiles from './LayoutFiles';
import './Designer.css';

function draft(c: Collection, layout = selected(c)) {
  const custom = JSON.stringify(layout) !== JSON.stringify(selected(c));
  return {
    name: c.active,
    custom,
    layout,
    original: layout,
    history: [] as Layout[],
    creating: false,
    previous: undefined as { layout: Layout; history: Layout[] } | undefined,
    newName: '',
  };
}
type Draft = ReturnType<typeof draft>;
const dirty = (d: Draft) => d.creating || JSON.stringify(d.original) !== JSON.stringify(d.layout);
const discard = (d: Draft) => !dirty(d) || confirm('Discard unsaved changes to this layout?');

export default function Designer({
  design,
  initial,
  renderHeader,
}: {
  design: OutputDesign;
  initial: Kind;
  renderHeader: (exit: () => void, picker: React.ReactNode) => React.ReactNode;
}) {
  const [kind, choose] = useState(initial);
  const [format, setFormat] = useState<Format>(design.plain ? 'Plain text' : 'Preview');
  const [drafts, set] = useState(() => {
    const next = {
      summary: draft(design.library.summary, design.applied.summary),
      sheet: draft(design.library.sheet, design.applied.sheet),
    };
    if (design.imported) {
      const { kind, layout } = design.imported;
      next[kind] = { ...next[kind], layout, custom: true, history: [next[kind].layout] };
    }
    return next;
  });
  const [notice, tell] = useInteractionNotice();
  const preview = useRef<HTMLElement>(null);
  const d = drafts[kind],
    library = design.library[kind],
    other = drafts[kind === 'sheet' ? 'summary' : 'sheet'];
  const pending = dirty(d) || dirty(other);
  useEffect(() => {
    if (!pending) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);
  const update = (patch: Partial<Draft>) => set((prev) => ({ ...prev, [kind]: { ...prev[kind], ...patch } }));
  const change = (layout: Layout) => update({ layout, history: [...d.history.slice(-49), d.layout] });
  const attempt = (action: () => void) => {
    try {
      action();
    } catch (e) {
      tell(e instanceof Error ? e.message : 'Unable to save the layout.');
    }
  };
  function exit() {
    if (pending && !confirm('Discard unsaved layout changes?')) return;
    design.open(undefined);
  }
  function save(use = false) {
    if (use && !discard(other)) return;
    const name = d.creating ? d.newName : d.name;
    const next = saveTemplate(library, name, d.layout, kind, !d.creating);
    if (!d.creating && (d.custom || dirty(d)) && !confirm('Replace ' + name + ' with this layout?')) return;
    design.persist(kind, { ...next, active: use ? next.active : library.active });
    update(draft(next));
    if (use) design.applyLayout(kind, d.layout, format === 'Plain text', next.active);
    else tell('Saved ' + next.active + '.');
  }
  function apply() {
    validateDesign(d.layout, kind);
    if (!discard(other)) return;
    design.applyLayout(kind, d.layout, format === 'Plain text');
  }
  function remove() {
    if (d.name === 'Default' || !confirm('Delete ' + d.name + ' and its unsaved changes?')) return;
    const next = {
      active: library.active === d.name ? 'Default' : library.active,
      templates: library.templates.filter((t) => t.name !== d.name),
    };
    design.persist(kind, next);
    update(draft(next));
    tell('Deleted template.');
  }

  return (
    <div className="income-workspace designer">
      {renderHeader(
        exit,
        <>
          {' '}
          <select
            aria-label="Design template"
            value={d.creating || d.custom ? '' : d.name}
            onChange={(e) => {
              if (discard(d)) update(draft({ ...library, active: e.target.value }));
            }}
          >
            {(d.creating || d.custom) && (
              <option value="" disabled>
                {d.creating ? d.newName || 'New template' : 'Custom'}
              </option>
            )}
            {library.templates.map((t) => (
              <option key={t.name}>{t.name}</option>
            ))}
          </select>
          <LayoutFiles
            kind={kind}
            layout={d.layout}
            onImport={(layout) => {
              if (discard(d)) {
                change(layout);
                tell('Imported for preview. Save to keep it.');
              }
            }}
          />
        </>,
      )}
      <section className="income-input-pane" key={kind} aria-label="Layout editor">
        <div className="design-card">
          <div className="design-bar design-title">
            <h3>Template designer</h3>
            <button
              type="button"
              disabled={!d.history.length}
              onClick={() =>
                update({ layout: d.history[d.history.length - 1], history: d.history.slice(0, -1) })
              }
            >
              Undo
            </button>
            <button type="button" className="jump" onClick={() => preview.current?.scrollIntoView()}>
              Preview ↓
            </button>
          </div>
          <div className="design-bar template-tools">
            <small className="design-in-use">In use: {design.inUse[kind]}</small>
            <button
              type="button"
              disabled={d.creating || library.templates.length >= 10}
              onClick={() =>
                discard(d) &&
                update({
                  creating: true,
                  layout: [],
                  history: [],
                  previous: { layout: d.layout, history: d.history },
                })
              }
            >
              New
            </button>
            <button
              type="button"
              disabled={d.creating || library.templates.length >= 10}
              onClick={() => update({ creating: true })}
              aria-label="Duplicate template"
            >
              Duplicate
            </button>
            <button
              type="button"
              disabled={d.custom || d.creating || d.name === 'Default'}
              onClick={() => attempt(remove)}
            >
              Delete
            </button>
          </div>
          {d.creating && (
            <div className="design-bar">
              <input
                autoFocus
                aria-label="New template name"
                placeholder="New template name"
                maxLength={50}
                value={d.newName}
                onChange={(e) => update({ newName: e.target.value })}
              />
              <button
                type="button"
                onClick={() =>
                  (!d.previous || !d.layout.length || confirm('Discard this new layout?')) &&
                  update({ ...d.previous, previous: undefined, creating: false, newName: '' })
                }
              >
                Cancel
              </button>
            </div>
          )}
          <div className="design-bar template-choice">
            {(['summary', 'sheet'] as const).map((k) => (
              <button type="button" key={k} aria-pressed={kind === k} onClick={() => choose(k)}>
                {k === 'sheet' ? 'Sheet' : 'Summary'}
              </button>
            ))}
          </div>
          <fieldset className="form-section block-list">
            <legend>
              {kind === 'sheet' ? 'Columns' : 'Summary lines'}
              {dirty(d) ? ' *' : ''}
            </legend>
            {!d.layout.length && <p>Add a {kind === 'sheet' ? 'column' : 'line'} to begin.</p>}
            <BlockList kind={kind} layout={d.layout} change={change} />
          </fieldset>
          <div className="design-finish">
            <div className="design-bar">
              <small>{dirty(d) ? 'Unsaved changes' : d.name}</small>
              <button type="button" onClick={() => change(starter(kind))}>
                Reset
              </button>
              <button type="button" onClick={() => attempt(apply)}>
                Use once
              </button>
            </div>
            <div className="design-bar design-primary">
              <button type="button" onClick={() => attempt(() => save())}>
                Save template
              </button>
              <button type="button" onClick={() => attempt(() => save(true))}>
                Save and use
              </button>
            </div>
            {notice && <div role="status">{notice}</div>}
          </div>
        </div>
      </section>
      <section className="income-results-pane" ref={preview} aria-label="Live preview">
        <div className="design-card">
          <DesignPreview kind={kind} layout={d.layout} format={format} change={setFormat} />
        </div>
      </section>
    </div>
  );
}
