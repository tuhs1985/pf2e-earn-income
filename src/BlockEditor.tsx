import { useEffect, useId, useRef, useState } from 'react';
import {
  fields,
  fieldGroups,
  numeric,
  type Block,
  type Kind,
  type Layout,
  type Part,
} from './utils/outputDesign';
import useGripReorder, { reordered } from './useGripReorder';
import ReorderGrip from './ReorderGrip';
import { validateDesign } from './utils/designLibrary';

const newId = () => crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
const title = (p: Part) => fields.find((f) => f.key === p.key)?.label || 'Text';

function fieldHelp(kind: Kind, key: Part['key']) {
  const sheet = kind === 'sheet';
  const help: Record<NonNullable<Part['key']>, string> = {
    characterLevel: 'Character level from the calculator, e.g. 6. Blank when no valid level is entered.',
    skillModifierExpression:
      'Selected skill modifier as entered, e.g. 9+1[item]. Does not include a check override.',
    skillModifierTotal:
      'Calculated selected-skill modifier, e.g. 10 from 9+1[item]. Blank when the expression is absent or invalid.',
    outcomeOnly:
      'One outcome without counts, method, total or link, e.g. Success. Blank when outcomes differ.',
    criticalSuccessDays: 'Days covered by critical successes. Shows 0 if none.',
    successDays: 'Days covered by successes. Shows 0 if none.',
    failureDays:
      'Days covered by failures, including critical failures adjusted by Experienced Professional. Shows 0 if none.',
    criticalFailureDays:
      'Days covered by unadjusted critical failures. Shows 0 if none or converted to failures.',
    checkMethod:
      'Method for one check: d20 + modifier, Known roll total or Assurance. Blank for multiple checks or Manual Counts.',
    d20Face:
      'Actual d20 face for one d20 + modifier check, e.g. 20. Blank for known totals, Assurance or multiple checks.',
    naturalDieStatus:
      'Natural 1, Natural 20 or Normal (2–19) for one rolled or known-total check. Blank for Assurance, multiple checks or Manual Counts.',
    effectiveModifier:
      'Modifier used for one d20 + modifier check, e.g. 11. Includes its override; blank for other methods or multiple checks.',
    baseDC: 'Task DC before difficulty or manual adjustments, e.g. 16 for task level 2.',
    difficultyName:
      'Named difficulty, e.g. Hard. Blank for normal difficulty or missing difficulty information.',
    difficultyAdjustment:
      'Only the named difficulty adjustment, e.g. 2 for Hard. Normal gives 0; blank if unavailable.',
    manualAdjustment:
      'Only the manual DC adjustment, e.g. -1. An empty calculator input gives 0; blank if unavailable.',
    activity: 'Always shows “Earn Income” to identify the activity in a downtime log.',
    startDate: 'First day of work, e.g. ' + (sheet ? '2026-12-03.' : '12/03.'),
    endDate: 'Last day of work, e.g. ' + (sheet ? '2026-12-05.' : '12/05.'),
    days: 'Total days of work, including both the start and end dates.',
    character: 'Name entered on the calculator, e.g. Kosta.',
    description: 'What the character did, e.g. “Repairing armor”. Blank if you leave Description empty.',
    skill: 'Skill used for the job, e.g. Smithing Lore.',
    proficiency: 'Rank in the selected skill, e.g. ' + (sheet ? 'expert.' : 'Expert.'),
    taskLevel: 'Level of the job. It sets the base DC and the pay rate.',
    dc: 'Final target for the check after adjustments. A base DC of 16 with Hard (+2) gives 18.',
    dcMod:
      'Difficulty name, e.g. Hard. Blank at normal difficulty. A manual entry shows the combined adjustment instead.',
    dcAdjustment: 'Difficulty and manual adjustments added together as a number. Shows 0 when unchanged.',
    status: 'Compact outcome, e.g. Success (Roll 23). Includes counts when there are multiple groups.',
    results:
      'Always includes counts, e.g. 3 × Successes (Roll 23). Groups checks by outcome, method and total.',
    rollTotal: 'Final roll or Assurance total for one check. Blank for multiple checks or Manual Counts.',
    assured: 'TRUE for all Assurance, FALSE for all rolls, Mixed for both. Blank for Manual Counts.',
    rollsLink:
      'The URL pasted into Discord Rolls Link. Blank if omitted.' +
      (sheet ? '' : ' Status and Results already link to it in Discord.'),
    income: 'Total earnings for all days in gold pieces, e.g. 1.7. Use this for spreadsheet calculations.',
    money: 'Total earnings for all days written in coins, e.g. 1 gp, 7 sp.',
    single: 'Explains that one manual result covers every downtime day. Blank unless that option is checked.',
    experienced:
      'Shows “Experienced Professional applied” only when the selected skill has that option enabled.',
  };
  return key
    ? help[key]
    : 'Repeats the exact text you enter, e.g. a campaign name, every time you use this layout.';
}

export function BlockDialog({
  block,
  kind,
  save,
  close,
}: {
  block: Block;
  kind: Kind;
  save: (b: Block) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const helpId = useId();
  const [b, set] = useState(block);
  const [error, report] = useState('');
  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);
  const partKeys = useRef(new WeakMap<Part, string>());
  const keys = b.parts.map((p) => {
    if (!partKeys.current.has(p)) partKeys.current.set(p, newId());
    return partKeys.current.get(p)!;
  });
  const patch = (changes: Partial<Block>) => {
    const next = { ...b, ...changes };
    if (!numeric(next)) delete next.negative;
    set(next);
  };
  const parts = b.parts;
  const reorder = (from: number, to: number) => {
    const source = keys[from];
    patch({ parts: reordered(parts, from, to) });
    requestAnimationFrame(() => {
      const row = Array.from(partOrder.list.current?.children ?? []).find(
        (el) => (el as HTMLElement).dataset.reorderId === source,
      );
      row?.querySelector<HTMLButtonElement>('.drag-grip')?.focus({ preventScroll: true });
    });
  };
  const partOrder = useGripReorder(keys, reorder);
  const isSheet = kind === 'sheet';
  function done() {
    try {
      validateDesign([{ ...b, enabled: true }], kind);
      save(b);
    } catch (e) {
      report((e as Error).message);
    }
  }
  return (
    <dialog ref={dialog} aria-label="Edit content" onCancel={close}>
      <h3>{isSheet ? 'Column' : 'Summary block'}</h3>
      <label>
        {isSheet ? 'Header' : 'Label'}
        <input maxLength={60} value={b.label} onChange={(e) => patch({ label: e.target.value })} />
      </label>
      {!isSheet && (
        <div className="design-bar">
          <select
            aria-label="Emphasis"
            value={b.emphasis || 'normal'}
            onChange={(e) => patch({ emphasis: e.target.value as Block['emphasis'] })}
          >
            <option value="normal">Normal</option>
            <option value="bold">Bold</option>
            <option value="italic">Italic</option>
          </select>
          <label>
            <input type="checkbox" checked={!!b.quote} onChange={(e) => patch({ quote: e.target.checked })} />
            Quote
          </label>
          <label>
            <input type="checkbox" checked={!!b.gap} onChange={(e) => patch({ gap: e.target.checked })} />
            Blank line before
          </label>
        </div>
      )}
      <div className="reorder-list part-list" ref={partOrder.list}>
        {parts.map((p, i) => {
          const update = (value: Part) => patch({ parts: parts.map((x, j) => (i === j ? value : x)) });
          return (
            <fieldset key={keys[i]} {...partOrder.row(keys[i], i)}>
              <legend>
                <ReorderGrip aria-label={'Drag value ' + (i + 1)} {...partOrder.grip(keys[i])} />
                {i + 1}. {title(p)}
              </legend>
              <div className="design-bar">
                <select
                  aria-label={'Field ' + (i + 1)}
                  aria-describedby={helpId + i}
                  value={p.key || ''}
                  onChange={(e) => {
                    const key = e.target.value as Part['key'];
                    const item = { ...p };
                    delete item.text;
                    delete item.key;
                    update(key ? { ...item, key } : { ...item, text: '' });
                  }}
                >
                  {fieldGroups.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.keys.map((key) => (
                        <option key={key} value={key}>
                          {fields.find((f) => f.key === key)!.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <optgroup label="Text">
                    <option value="">Literal text</option>
                  </optgroup>
                </select>
                <button
                  type="button"
                  aria-label={'Move value ' + (i + 1) + ' up'}
                  disabled={!i}
                  onClick={() => reorder(i, i - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={'Move value ' + (i + 1) + ' down'}
                  disabled={i === parts.length - 1}
                  onClick={() => reorder(i, i + 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={'Remove value ' + (i + 1)}
                  disabled={parts.length === 1}
                  onClick={() => patch({ parts: parts.filter((_, j) => j !== i) })}
                >
                  ×
                </button>
              </div>
              <p className="field-help" id={helpId + i} aria-live="polite">
                {fieldHelp(kind, p.key)}
              </p>
              {!p.key && (
                <label>
                  Literal text
                  <input
                    maxLength={300}
                    value={p.text || ''}
                    onChange={(e) => update({ ...p, text: e.target.value })}
                  />
                </label>
              )}
              <div className="part-fields">
                {(['separator', 'prefix', 'suffix', 'label'] as const).map((k) =>
                  (k === 'separator' && !i) || (k === 'label' && isSheet) ? null : (
                    <label key={k}>
                      {k === 'label' ? 'Field label' : k[0].toUpperCase() + k.slice(1)}
                      <input
                        maxLength={60}
                        value={p[k] ?? (k === 'separator' ? ' ' : '')}
                        onChange={(e) => update({ ...p, [k]: e.target.value })}
                      />
                    </label>
                  ),
                )}
              </div>
            </fieldset>
          );
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="design-bar">
        <button
          type="button"
          disabled={parts.length >= 16}
          onClick={() => patch({ parts: [...parts, { key: 'skill' }] })}
        >
          Add value
        </button>
        <button type="button" onClick={done}>
          Done
        </button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}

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
  const unit = isSheet ? 'column' : 'block';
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
          type="button"
          disabled={layout.length >= 64}
          onClick={() =>
            open({ id: newId(), enabled: true, label: isSheet ? 'Column' : '', parts: [{ key: 'skill' }] })
          }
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
          kind={kind}
          close={close}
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
