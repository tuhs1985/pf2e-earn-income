import { lines, type Layout } from './utils/outputDesign';
import type { Snapshot } from './utils/sheetOutput';
export default function FormattedLines({ values, layout }: { values: Snapshot; layout: Layout }) {
  return (
    <div className="formatted">
      {lines(values, layout).map(({ block: b, parts }) => (
        <div
          key={b.id}
          className={
            (b.quote ? 'quote ' : '') + (b.gap ? 'gap ' : '') + (b.emphasis === 'heading' ? 'heading' : '')
          }
        >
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
  );
}
