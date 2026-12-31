import type { CharacterProfile } from './characterProfiles';
import { fields, migrate, numeric, starter, type Block, type Kind, type Layout } from './outputDesign';
import { parseSheetLayout } from './sheetLayout';
import { loadSheetSettings } from './sheetTemplates';

export type Collection = { active: string; templates: { name: string; layout: Layout }[] };
export type Library = Record<Kind, Collection>;
const key = (s: string) => s.trim().toLowerCase();
const app = 'pf2e-earn-income';
function ensure(ok: unknown, message = 'Invalid layout. Check the fields and formatting.'): asserts ok {
  if (!ok) throw new Error(message);
}
function record(v: unknown): asserts v is Record<string, unknown> {
  ensure(v && typeof v === 'object' && !Array.isArray(v));
}
function validText(v: unknown, max: number): v is string {
  return typeof v === 'string' && v.length <= max && !/[\p{Cc}\u2028\u2029]/u.test(v);
}
function shape(v: unknown, allowed: string[]): asserts v is Record<string, unknown> {
  record(v);
  ensure(Object.keys(v).every((k) => allowed.includes(k)));
}
function bounded(text: string) {
  ensure(new TextEncoder().encode(text).length <= 100000, 'This layout is too large (100 KB maximum).');
  return text;
}
export function validateDesign(value: unknown, kind: Kind): Layout {
  ensure(Array.isArray(value) && value.length && value.length <= 64, 'Use 1–64 blocks or columns.');
  const ids = new Set<string>();
  const sheet = kind === 'sheet';
  for (const block of value) {
    shape(block, [
      'id',
      'enabled',
      'label',
      'parts',
      ...(sheet ? ['negative'] : ['quote', 'gap', 'emphasis']),
    ]);
    ensure(validText(block.id, 64) && /^[\w-]+$/.test(block.id) && !ids.has(block.id));
    ids.add(block.id);
    ensure(validText(block.label, 60) && typeof block.enabled === 'boolean');
    for (const k of ['negative', 'quote', 'gap'])
      ensure(block[k] === undefined || typeof block[k] === 'boolean');
    ensure(block.emphasis === undefined || ['normal', 'bold', 'italic', 'heading'].some((x) => x === block.emphasis));
    ensure(Array.isArray(block.parts) && block.parts.length <= 16, 'Use up to 16 values per block.');
    ensure(
      sheet ? (block.parts.length ? !!block.label.trim() : block.label === '') : block.parts.length,
      'Give each populated column a header and each summary block a value.',
    );
    for (const p of block.parts) {
      shape(p, ['key', 'text', 'prefix', 'suffix', 'separator', ...(sheet ? [] : ['label'])]);
      ensure(
        p.key === undefined
          ? validText(p.text, 300) && p.text.trim()
          : p.text === undefined && fields.some((f) => f.key === p.key),
        'Choose a field or enter literal text.',
      );
      for (const k of ['prefix', 'suffix', 'separator', 'label'])
        ensure(p[k] === undefined || validText(p[k], 60));
    }
    ensure(!block.negative || numeric(block as Block));
  }
  ensure(
    value.some((b) => b.enabled && b.parts.length),
    'Show at least one populated block or column.',
  );
  bounded(JSON.stringify({ app, version: 2, kind, layout: value }));
  return value;
}
export function exportLayout(layout: Layout, kind: Kind) {
  return JSON.stringify({ app, version: 2, kind, layout: validateDesign(layout, kind) });
}
export function importLayout(text: string, kind: Kind) {
  const data = JSON.parse(bounded(text));
  if (kind === 'sheet' && data?.version === 1) return migrate(parseSheetLayout(text));
  ensure(
    data?.app === app && data.version === 2 && data.kind === kind,
    'Choose an Earn Income ' + kind + ' layout.',
  );
  return validateDesign(data.layout, kind);
}
export function validateCollection(value: unknown, kind: Kind): Collection {
  record(value);
  ensure(
    Array.isArray(value.templates) && value.templates.length && value.templates.length <= 10,
    'Use up to 10 templates per format.',
  );
  const names = new Set<string>();
  const templates = value.templates.map((t: unknown) => {
    record(t);
    ensure(
      validText(t.name, 50) && t.name.trim() && !names.has(key(t.name)),
      'Use unique names of 1–50 characters.',
    );
    names.add(key(t.name));
    return { name: t.name.trim(), layout: validateDesign(t.layout, kind) };
  });
  const active = value.active;
  ensure(
    typeof active === 'string' &&
      templates.some((t) => t.name === active) &&
      templates.some((t) => t.name === 'Default'),
    'Missing active or Default template.',
  );
  return { active, templates };
}
export function validateLibrary(data: unknown): Library {
  record(data);
  return { summary: validateCollection(data.summary, 'summary'), sheet: validateCollection(data.sheet, 'sheet') };
}
export function libraryFor(profile: Partial<CharacterProfile> = {}): Library {
  if (profile.designs) return validateLibrary(profile.designs);
  const old = loadSheetSettings(profile);
  return {
    summary: { active: 'Default', templates: [{ name: 'Default', layout: starter('summary') }] },
    sheet: {
      active: old.active,
      templates: old.templates.map((t) => ({ name: t.name, layout: migrate(t.layout) })),
    },
  };
}
export function saveTemplate(c: Collection, name: string, layout: Layout, kind: Kind, replace = false) {
  const next = { name: name.trim(), layout };
  const templates = replace ? c.templates.map((t) => (t.name === name ? next : t)) : [...c.templates, next];
  return validateCollection({ templates, active: next.name }, kind);
}
export const selected = (c: Collection) => c.templates.find((t) => t.name === c.active)!.layout;
