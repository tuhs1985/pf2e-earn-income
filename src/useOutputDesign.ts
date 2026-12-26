import { useState } from 'react';
import { profileKey, type CharacterProfile } from './utils/characterProfiles';
import { readProfiles, writeProfiles } from './utils/characterStorage';
import { libraryFor, selected, type Collection } from './utils/designLibrary';
import type { Kind, Layout } from './utils/outputDesign';

export function useOutputDesign(character: string) {
  const [owner, setOwner] = useState<CharacterProfile>();
  const [library, setLibrary] = useState(() => libraryFor());
  const [applied, setApplied] = useState(() => ({
    summary: selected(library.summary),
    sheet: selected(library.sheet),
  }));
  const [inUse, setInUse] = useState({ summary: 'Default', sheet: 'Default' });
  const [plain, setPlain] = useState(false);
  const [editor, setEditor] = useState<Kind>();
  const [imported, setImported] = useState<{ kind: Kind; layout: Layout }>();
  const open = (kind?: Kind) => {
    setImported(undefined);
    setEditor(kind);
  };
  const stageLayout = (kind: Kind, layout: Layout) => {
    setImported({ kind, layout });
    setEditor(kind);
  };
  const [mode, setMode] = useState<Kind>('summary');
  const owns = owner && profileKey(owner.name) === profileKey(character);

  function load(profile: CharacterProfile) {
    const next = libraryFor(profile);
    setLibrary(next);
    setInUse({ summary: next.summary.active, sheet: next.sheet.active });
    setApplied({ summary: selected(next.summary), sheet: selected(next.sheet) });
    setOwner(profile);
    setPlain(false);
  }
  function check(current?: CharacterProfile) {
    if (owns && JSON.stringify(current) !== JSON.stringify(owner))
      throw new Error('Saved templates changed. Load this character again before editing templates.');
  }
  function persist(kind: Kind, next: Collection) {
    if (!owns) throw new Error('Load or save this character first, or export the layout.');
    const profiles = readProfiles();
    const index = profiles.findIndex((p) => profileKey(p.name) === profileKey(character));
    const current = profiles[index];
    check(current);
    const designs = { ...library, [kind]: next };
    const profile: CharacterProfile = {
      name: current.name,
      skills: current.skills,
      selectedSkill: current.selectedSkill,
      ...(current.level === undefined ? {} : { level: current.level }),
      designs,
    };
    profiles[index] = profile;
    writeProfiles(profiles);
    setOwner(profile);
    setLibrary(designs);
  }
  function applyLayout(kind: Kind, layout: Layout, asPlain: boolean, name = 'Temporary layout') {
    setInUse((prev) => ({ ...prev, [kind]: name }));
    setApplied((prev) => ({ ...prev, [kind]: layout }));
    if (kind === 'summary') setPlain(asPlain);
    setMode(kind);
    open(undefined);
  }
  function select(kind: Kind, active: string) {
    const collection = { ...library[kind], active };
    if (owns) persist(kind, collection);
    else setLibrary({ ...library, [kind]: collection });
    applyLayout(kind, selected(collection), plain, active);
  }
  return {
    library,
    imported,
    stageLayout,
    inUse,
    applied,
    plain,
    setPlain,
    editor,
    open,
    mode,
    setMode,
    load,
    check,
    persist,
    applyLayout,
    select,
    owns,
  };
}
export type OutputDesign = ReturnType<typeof useOutputDesign>;
