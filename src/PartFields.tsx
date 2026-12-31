import { useId, useState } from 'react';
import { fieldGroups, fields, type Kind, type Part } from './utils/outputDesign';
import { fieldHelp } from './utils/fieldHelp';

const separators = new Map([
  [' ', 'Space'],
  [', ', 'Comma (,)'],
  [' | ', 'Pipe (|)'],
  [' / ', 'Slash (/)'],
  [' — ', 'Dash (—)'],
  ['', 'None'],
  [': ', 'Colon (:)'],
]);

export default function PartFields({
  part,
  kind,
  index,
  update,
}: {
  part: Part;
  kind: Kind;
  index: number;
  update: (next: Part) => void;
}) {
  const id = useId();
  const separator = part.separator ?? ' ';
  const [custom, setCustom] = useState(!separators.has(separator));
  const isText = part.text !== undefined;
  function choose(value: string) {
    const next = { ...part };
    delete next.key;
    delete next.text;
    if (value === 'literal') next.text = '';
    else next.key = value as Part['key'];
    update(next);
  }
  return (
    <>
      <label>
        Field
        <select
          className="part-choice"
          aria-label={'Field ' + (index + 1)}
          aria-describedby={id}
          value={isText ? 'literal' : (part.key ?? '')}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="" disabled>
            Choose field
          </option>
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
            <option value="literal">Literal text</option>
          </optgroup>
        </select>
      </label>
      {isText && (
        <label>
          Literal text
          <input
            className="part-text"
            maxLength={300}
            value={part.text}
            onChange={(e) => update({ ...part, text: e.target.value })}
          />
        </label>
      )}
      <p className="field-help" id={id} aria-live="polite">
        {part.key || isText
          ? fieldHelp(kind, part.key)
          : 'Choose a field to see its value and when it appears.'}
      </p>
      <details>
        <summary>Formatting</summary>
        <div className="part-fields">
          {index > 0 && (
            <>
              <label>
                Separator
                <select
                  value={custom ? 'custom' : separator}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCustom(value === 'custom');
                    update({ ...part, separator: value === 'custom' ? '' : value });
                  }}
                >
                  {Array.from(separators, ([value, name]) => (
                    <option key={value} value={value}>
                      {name}
                    </option>
                  ))}
                  <option value="custom">Custom</option>
                </select>
              </label>
              {custom && (
                <label>
                  Custom separator
                  <input
                    maxLength={60}
                    value={separator}
                    onChange={(e) => update({ ...part, separator: e.target.value })}
                  />
                </label>
              )}
            </>
          )}
          {kind === 'summary' && (
            <label>
              Field label
              <input
                maxLength={60}
                value={part.label ?? ''}
                onChange={(e) => update({ ...part, label: e.target.value })}
              />
            </label>
          )}
        </div>
        <div className="part-fields">
          <label>
            Before
            <input
              maxLength={60}
              value={part.prefix ?? ''}
              onChange={(e) => update({ ...part, prefix: e.target.value })}
            />
          </label>
          <label>
            After
            <input
              maxLength={60}
              value={part.suffix ?? ''}
              onChange={(e) => update({ ...part, suffix: e.target.value })}
            />
          </label>
        </div>
        <small>Before and After appear only with this value.</small>
      </details>
    </>
  );
}
