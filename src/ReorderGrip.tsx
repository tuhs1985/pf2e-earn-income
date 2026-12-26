import type { ComponentProps } from 'react';
export default function ReorderGrip(props: ComponentProps<'button'>) {
  return (
    <button type="button" {...props} className="drag-grip" title={props['aria-label']}>
      <svg width="12" height="18" viewBox="0 0 12 18" fill="currentColor" aria-hidden="true">
        {[3, 9, 15].flatMap((y) => [3, 9].map((x) => <circle key={x + '-' + y} cx={x} cy={y} r="1.25" />))}
      </svg>
    </button>
  );
}
