import { useMemo, useState } from 'react';
import { profileKey, type CharacterProfile } from './utils/characterProfiles';
import { readProfiles, writeProfiles } from './utils/characterStorage';
import { libraryFor, selected, type Collection } from './utils/designLibrary';
import { loadGlobals, persistGlobal } from './utils/globalTemplates';
import type { Kind, Layout } from './utils/outputDesign';

export function useOutputDesign(character: string) {
  const [owner, setOwner] = useState<CharacterProfile>();
  const [globalState, setGlobalState] = useState(loadGlobals);
  const globals = globalState.library;
  const owns = !!owner && profileKey(owner.name) === profileKey(character);
  const privateLibrary = useMemo(() => owner && libraryFor(owner), [owner]);
  const library = owns && privateLibrary ? privateLibrary : globals;
  type Override = { layout: Layout; name: string; fromGlobal?: boolean; owner?: string };
  const [session, setSession] = useState<Partial<Record<Kind, Override>>>({});
  const ownerKey = owns ? profileKey(character) : undefined;
  function activeOverride(kind: Kind) {
    const value = session[kind];
    return value?.owner === ownerKey ? value : undefined;
  }
  const override = { summary: activeOverride('summary'), sheet: activeOverride('sheet') };
  const applied = {
    summary: override.summary?.layout ?? selected(library.summary),
    sheet: override.sheet?.layout ?? selected(library.sheet),
  };
  const inUse = {
    summary: override.summary?.name ?? library.summary.active,
    sheet: override.sheet?.name ?? library.sheet.active,
  };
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
  function load(profile?: CharacterProfile) {
    setSession({});
    setOwner(profile);
    setPlain(false);
  }
  function check(current?: CharacterProfile) {
    if (owns && JSON.stringify(current) !== JSON.stringify(owner))
      throw new Error('Saved templates changed. Load this character again before editing templates.');
  }
  function persist(kind: Kind, next: Collection, global: boolean) {
    if (global) {
      const updated = persistGlobal(kind, globals, next);
      setGlobalState({ library: updated, errors: { ...globalState.errors, [kind]: undefined } });
      return;
    }
    if (!owns) throw new Error('Load this character before editing its templates.');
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
  }
  // A global layout used on a character is a session snapshot, never a stored link.
  function applyLayout(kind: Kind, asPlain: boolean, temporary?: Omit<Override, 'owner'>) {
    setSession((prev) => ({ ...prev, [kind]: temporary && { ...temporary, owner: ownerKey } }));
    if (kind === 'summary') setPlain(asPlain);
    setMode(kind);
    open(undefined);
  }
  function select(kind: Kind, active: string) {
    persist(kind, { ...library[kind], active }, !owns);
    applyLayout(kind, plain);
  }
  return {
    library,
    globals,
    globalErrors: globalState.errors,
    override,
    unload: () => load(),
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
