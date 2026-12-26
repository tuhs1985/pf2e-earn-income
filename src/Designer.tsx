import { useEffect, useRef, useState } from 'react';
import BlockList from './BlockEditor';
import DesignPreview, { type Format } from './DesignPreview';
import type { OutputDesign } from './useOutputDesign';
import {
  exportLayout,
  importLayout,
  saveTemplate,
  selected,
  validateDesign,
  type Collection,
} from './utils/designLibrary';
import { starter, type Kind, type Layout } from './utils/outputDesign';
import useInteractionNotice from './useInteractionNotice';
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
  renderHeader: (exit: () => void) => React.ReactNode;
}) {
  const [kind, choose] = useState(initial);
  const [format, setFormat] = useState<Format>(design.plain ? 'Plain text' : 'Preview');
  const [drafts, set] = useState(() => ({
    summary: draft(design.library.summary, design.applied.summary),
    sheet: draft(design.library.sheet, design.applied.sheet),
  }));
  const [notice, tell] = useInteractionNotice();
  const [filesOpen, setFilesOpen] = useState(false);
  const file = useRef<HTMLInputElement>(null);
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
    if (!d.creating && dirty(d) && !confirm('Replace ' + name + ' with this layout?')) return;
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
  function download() {
    const url = URL.createObjectURL(new Blob([exportLayout(d.layout, kind)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'earn-income-' + kind + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    tell('Layout download requested.');
  }
  async function load(input: HTMLInputElement) {
    const item = input.files?.[0];
    if (!item) return;
    input.value = '';
    if (item.size > 100000) {
      tell('Layout exceeds 100 KB.');
      return;
    }
    try {
      const layout = importLayout(await item.text(), kind);
      if (discard(d)) {
        change(layout);
        tell('Imported for preview. Save to keep it.');
      }
    } catch {
      tell('Invalid ' + kind + ' layout. Check the file type, version and fields.');
    }
  }

  return (
    <div className="income-workspace designer">
      {renderHeader(exit)}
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
            <button type="button" onClick={() => change(starter(kind))}>
              Reset
            </button>
            <button type="button" className="jump" onClick={() => preview.current?.scrollIntoView()}>
              Preview ↓
            </button>
          </div>
          <div className="design-bar template-choice">
            {(['summary', 'sheet'] as const).map((k) => (
              <button type="button" key={k} aria-pressed={kind === k} onClick={() => choose(k)}>
                {k === 'sheet' ? 'Sheet' : 'Summary'}
              </button>
            ))}
            <select
              aria-label="Design template"
              value={d.custom ? '' : d.name}
              onChange={(e) => {
                if (discard(d)) update(draft({ ...library, active: e.target.value }));
              }}
            >
              {d.custom && (
                <option value="" disabled>
                  Custom
                </option>
              )}
              {library.templates.map((t) => (
                <option key={t.name}>{t.name}</option>
              ))}
            </select>
          </div>
          <p className="design-in-use">In use: {design.inUse[kind]}</p>
          <div className="design-bar template-tools">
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
            <button
              type="button"
              aria-expanded={filesOpen}
              aria-controls="design-files"
              onClick={() => setFilesOpen((v) => !v)}
            >
              Files
            </button>
          </div>
          <div id="design-files" className="design-bar file-actions" hidden={!filesOpen}>
            <button type="button" onClick={() => attempt(download)}>
              Export layout
            </button>
            <button type="button" onClick={() => file.current?.click()}>
              Import layout
            </button>
            <input
              hidden
              type="file"
              accept=".json"
              aria-label="Layout file"
              ref={file}
              onChange={(e) => load(e.currentTarget)}
            />
          </div>
          {d.creating && (
            <div className="design-bar">
              <input
                aria-label="New template name"
                placeholder="New template name"
                maxLength={50}
                value={d.newName}
                onChange={(e) => update({ newName: e.target.value })}
              />
              <button type="button" onClick={() => update({ creating: false, newName: '' })}>
                Cancel
              </button>
            </div>
          )}
          <div className="design-bar design-primary">
            <button type="button" onClick={() => attempt(() => save())}>
              Save template
            </button>
            <button type="button" onClick={() => attempt(() => save(true))}>
              Save and use
            </button>
            <button type="button" onClick={() => attempt(apply)}>
              Use once
            </button>
          </div>
          {notice && <div role="status">{notice}</div>}

          <fieldset className="form-section block-list">
            <legend>
              {kind === 'sheet' ? 'Columns' : 'Summary blocks'}
              {dirty(d) ? ' *' : ''}
            </legend>
            <BlockList kind={kind} layout={d.layout} change={change} />
          </fieldset>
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
