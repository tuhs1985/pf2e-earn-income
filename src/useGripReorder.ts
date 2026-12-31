import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

type Position = { source: string; slot: number | null };
type Drag = {
  id: number;
  source: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
  slot: number | null;
  grip: HTMLButtonElement;
  frame: number;
  order: string[];
};
export function reordered<T>(items: T[], from: number, to: number) {
  const next = items.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Capture only the grip. The controlled list changes once, on a valid release. */
export default function useGripReorder(ids: string[], move: (from: number, to: number) => void) {
  const list = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | undefined>(undefined);
  const current = useRef({ ids, move });
  current.current = { ids, move };
  const [position, setPosition] = useState<Position>();
  useEffect(() => {
    const rows = () =>
      Array.from(list.current?.children ?? []).filter(
        (el): el is HTMLElement => el instanceof HTMLElement && !!el.dataset.reorderId,
      );
    const sameOrder = (d: Drag) => d.order.join('|') === current.current.ids.join('|');
    function locate(d: Drag) {
      const root = list.current;
      if (!root || !sameOrder(d)) return null;
      const rect = root.getBoundingClientRect();
      const pane = root.closest('.income-input-pane, .composer-body, dialog');
      const clip = pane?.getBoundingClientRect();
      const wide = window.innerWidth >= 830 || !!root.closest('dialog');
      const top = wide && clip ? Math.max(0, clip.top) : 0;
      const bottom = wide && clip ? Math.min(innerHeight, clip.bottom) : innerHeight;
      if (
        d.x < rect.left ||
        d.x > rect.right ||
        d.y < Math.max(top, rect.top) ||
        d.y > Math.min(bottom, rect.bottom)
      )
        return null;
      const items = rows();
      const index = items.findIndex((el) => {
        const r = el.getBoundingClientRect();
        return d.y < r.top + r.height / 2;
      });
      return index < 0 ? items.length : index;
    }
    function publish(d: Drag) {
      d.slot = locate(d);
      setPosition((prev) =>
        prev?.source === d.source && prev.slot === d.slot ? prev : { source: d.source, slot: d.slot },
      );
    }
    function tick() {
      const d = drag.current;
      if (!d || !d.active) return;
      const root = list.current;
      if (!root || !sameOrder(d)) {
        finish();
        return;
      }
      const dialog = root.closest('.composer-body, dialog');
      const pane = dialog ?? (innerWidth >= 830 ? root.closest('.income-input-pane') : null);
      const bounds = pane?.getBoundingClientRect();
      const top = Math.max(0, bounds?.top ?? 0),
        bottom = Math.min(innerHeight, bounds?.bottom ?? innerHeight);
      const rect = root.getBoundingClientRect();
      if (d.x >= rect.left && d.x <= rect.right && d.y >= top && d.y <= bottom) {
        const speed =
          d.y < top + 48
            ? -Math.ceil((top + 48 - d.y) / 4)
            : d.y > bottom - 48
              ? Math.ceil((d.y - bottom + 48) / 4)
              : 0;
        if (speed) {
          if (pane) pane.scrollTop += speed;
          else window.scrollBy(0, speed);
        }
      }
      publish(d);
      d.frame = requestAnimationFrame(tick);
    }
    function finish(commit = false) {
      const d = drag.current;
      if (!d) return;
      drag.current = undefined;
      cancelAnimationFrame(d.frame);
      const slot = d.active && commit ? locate(d) : null;
      const from = current.current.ids.indexOf(d.source);
      const to = slot === null ? from : slot > from ? slot - 1 : slot;
      try {
        if (d.grip.hasPointerCapture(d.id)) d.grip.releasePointerCapture(d.id);
      } catch {
        /* pointer ended */
      }
      setPosition(undefined);
      if (slot !== null && to !== from && from >= 0) current.current.move(from, to);
      if (d.active)
        requestAnimationFrame(() => {
          const row = rows().find((el) => el.dataset.reorderId === d.source);
          row?.querySelector<HTMLButtonElement>('.drag-grip')?.focus({ preventScroll: true });
        });
    }
    function moving(e: PointerEvent) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      d.x = e.clientX;
      d.y = e.clientY;
      if (!d.active && Math.hypot(d.x - d.startX, d.y - d.startY) >= 6) {
        d.active = true;
        d.frame = requestAnimationFrame(tick);
      }
      if (d.active) {
        e.preventDefault();
        publish(d);
      }
    }
    const release = (e: PointerEvent) => {
      if (drag.current?.id !== e.pointerId) return;
      drag.current.x = e.clientX;
      drag.current.y = e.clientY;
      finish(true);
    };
    const cancel = () => finish();
    const lost = (e: PointerEvent) => {
      if (drag.current?.id === e.pointerId) finish();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drag.current) {
        e.preventDefault();
        e.stopPropagation();
        finish();
      }
    };
    window.addEventListener('pointermove', moving, { passive: false });
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', lost);
    window.addEventListener('lostpointercapture', lost);
    window.addEventListener('keydown', escape, true);
    window.addEventListener('blur', cancel);
    window.addEventListener('resize', cancel);
    return () => {
      if (drag.current) cancelAnimationFrame(drag.current.frame);
      drag.current = undefined;
      window.removeEventListener('pointermove', moving);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', lost);
      window.removeEventListener('lostpointercapture', lost);
      window.removeEventListener('keydown', escape, true);
      window.removeEventListener('blur', cancel);
      window.removeEventListener('resize', cancel);
    };
  }, []);
  function grip(source: string) {
    return {
      onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
        if (drag.current || !e.isPrimary || e.button !== 0) return;
        const target = e.currentTarget;
        target.focus({ preventScroll: true });
        target.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          source,
          startX: e.clientX,
          startY: e.clientY,
          x: e.clientX,
          y: e.clientY,
          active: false,
          slot: null,
          grip: target,
          frame: 0,
          order: [...current.current.ids],
        };
      },
      onClick: (e: React.MouseEvent) => e.preventDefault(),
    };
  }
  function row(id: string, index: number) {
    return {
      'data-reorder-id': id,
      'data-drag-source': position?.source === id || undefined,
      'data-drop-before': position?.slot === index || undefined,
      'data-drop-after': (position?.slot === ids.length && index === ids.length - 1) || undefined,
    };
  }
  return { list, grip, row };
}
