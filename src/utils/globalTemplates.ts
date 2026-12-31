import { libraryFor, validateCollection, type Collection, type Library } from './designLibrary';
import type { Kind } from './outputDesign';

const key = (kind: Kind) => 'pf2e-earn-income.guest.' + kind + '.v1';

function read(kind: Kind): Collection {
  const raw = localStorage.getItem(key(kind));
  if (raw === null) return libraryFor()[kind];
  try {
    return validateCollection(JSON.parse(raw), kind);
  } catch {
    throw new Error(
      'Cannot read global ' +
        kind +
        ' templates. Existing data was kept. Export your draft before reloading.',
    );
  }
}

export function loadGlobals() {
  const library = libraryFor();
  const errors: Partial<Record<Kind, string>> = {};
  for (const kind of ['summary', 'sheet'] as const) {
    try {
      library[kind] = read(kind);
    } catch {
      errors[kind] =
        'Global ' + kind + ' templates unavailable. Showing Default. Use Files to export your draft.';
    }
  }
  return { library, errors };
}

export function persistGlobal(kind: Kind, baseline: Library, next: Collection) {
  const stored = read(kind);
  if (JSON.stringify(stored) !== JSON.stringify(baseline[kind]))
    throw new Error('Global templates changed in another tab. Export your draft and reload before saving.');
  const valid = validateCollection(next, kind);
  localStorage.setItem(key(kind), JSON.stringify(valid));
  return { ...baseline, [kind]: valid };
}

export function copyName(name: string, destination: Collection) {
  const used = new Set(destination.templates.map((t) => t.name.toLowerCase()));
  let candidate = name.trim() || 'Copy';
  for (let n = 1; used.has(candidate.toLowerCase()); n++) {
    const suffix = n === 1 ? ' (copy)' : ' (copy ' + n + ')';
    candidate = name.slice(0, 50 - suffix.length).trim() + suffix;
  }
  return candidate;
}
