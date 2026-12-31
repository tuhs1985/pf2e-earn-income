import { useRef, useState } from 'react';
import { fields, numeric, type Block, type Kind, type Layout, type Part } from './utils/outputDesign';
import useGripReorder, { reordered } from './useGripReorder';
import ReorderGrip from './ReorderGrip';
import BlockDialog from './BlockDialog';

const newId = () => crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
const title = (p: Part) => fields.find((f) => f.key === p.key)?.label || 'Text';

export default function BlockList({
  layout,
  kind,
  change,
}: {
  layout: Layout;
  kind: Kind;
  change: (l: Layout) => void;
}) {
  const [editing, edit] = useState<Block>();
  const isSheet = kind === 'sheet';
  const unit = isSheet ? 'column' : 'line';
  const addButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | undefined>(undefined);
  const open = (b: Block) => {
    trigger.current = document.activeElement as HTMLElement;
    edit(b);
  };
  const close = () => {
    edit(undefined);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  const update = (b: Block) => change(layout.map((x) => (x.id === b.id ? b : x)));
  const reorder = (from: number, to: number) => {
    const id = layout[from].id;
    change(reordered(layout, from, to));
    requestAnimationFrame(() => {
      const row = Array.from(order.list.current?.children ?? []).find(
        (el) => (el as HTMLElement).dataset.reorderId === id,
      );
      row?.querySelector<HTMLButtonElement>('.drag-grip')?.focus({ preventScroll: true });
    });
  };
  const order = useGripReorder(
    layout.map((b) => b.id),
    reorder,
  );
  return (
    <>
      <div className="reorder-list" ref={order.list}>
        {layout.map((b, i) => {
          const blank = !b.parts.length;
          const name = blank ? 'Blank ' + (i + 1) : b.label || title(b.parts[0]);
          const source = b.parts.map(title).join(' + ');
          const showSource = !blank && name.replace(/:$/, '').toLowerCase() !== source.toLowerCase();
          return (
            <div className="block-row" data-enabled={b.enabled} key={b.id} {...order.row(b.id, i)}>
              <ReorderGrip aria-label={'Drag ' + name} {...order.grip(b.id)} />
              <div className="row-name">
                <input
                  type="checkbox"
                  aria-label={'Show ' + name}
                  checked={b.enabled}
                  onChange={(e) => update({ ...b, enabled: e.target.checked })}
                />
                {blank ? (
                  <span className="grow">Blank column</span>
                ) : (
                  <button
                    type="button"
                    className="row-label"
                    aria-label={'Edit name ' + name}
                    onClick={() => open(b)}
                  >
                    {name}
                  </button>
                )}
                <div className="row-info">
                  {showSource && <small>{source}</small>}
                  {isSheet && numeric(b) && (
                    <label>
                      <input
                        type="checkbox"
                        aria-label={'Negative ' + name}
                        checked={!!b.negative}
                        onChange={(e) => update({ ...b, negative: e.target.checked })}
                      />
                      Negative
                    </label>
                  )}
                </div>
              </div>
              <div className="row-actions">
                {!blank && (
                  <button
                    type="button"
                    className="field-button"
                    aria-label={'Edit ' + name}
                    onClick={() => open(b)}
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  title={'Duplicate ' + name}
                  aria-label={'Duplicate ' + name}
                  disabled={layout.length >= 64}
                  onClick={() =>
                    change([...layout.slice(0, i + 1), { ...b, id: newId() }, ...layout.slice(i + 1)])
                  }
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="5" y="5" width="9" height="9" rx="1" />
                    <path d="M4 11H2V2h9v2" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={'Move ' + name + ' up'}
                  disabled={!i}
                  onClick={() => reorder(i, i - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={'Move ' + name + ' down'}
                  disabled={i === layout.length - 1}
                  onClick={() => reorder(i, i + 1)}
                >
                  ↓
                </button>

                <button
                  type="button"
                  title={'Remove ' + name}
                  aria-label={'Remove ' + name}
                  onClick={() => change(layout.filter((x) => x !== b))}
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="design-bar add-row">
        <button
          ref={addButton}
          type="button"
          disabled={layout.length >= 64}
          onClick={() => open({ id: newId(), enabled: true, label: '', parts: [{}] })}
        >
          Add {unit}
        </button>
        {isSheet && (
          <button
            type="button"
            disabled={layout.length >= 64}
            onClick={() => change([...layout, { id: newId(), label: '', enabled: true, parts: [] }])}
          >
            Add blank column
          </button>
        )}
      </div>
      {editing && (
        <BlockDialog
          block={editing}
          isNew={!layout.some((x) => x.id === editing.id)}
          kind={kind}
          close={close}
          removeRow={() => {
            const index = layout.indexOf(editing);
            if (index < 0) return;
            change(layout.filter((row) => row !== editing));
            edit(undefined);
            requestAnimationFrame(() => {
              const items = order.list.current?.children;
              const nearby = items?.[index] ?? items?.[index - 1];
              (
                nearby?.querySelector<HTMLButtonElement>('.row-label') ??
                nearby?.querySelector<HTMLButtonElement>('.drag-grip') ??
                addButton.current
              )?.focus();
            });
          }}
          save={(b) => {
            if (layout.some((x) => x.id === b.id)) update(b);
            else change([...layout, b]);
            close();
          }}
        />
      )}
    </>
  );
}
