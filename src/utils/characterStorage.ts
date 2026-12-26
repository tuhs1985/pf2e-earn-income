import { parseProfiles, profileKey, serializeProfiles, withSheetSettings, type CharacterProfile } from './characterProfiles';
import { loadSheetSettings, type SheetSettings } from './sheetTemplates';

const legacyKey = 'pf2e-earn-income.characters.v1';
const storageKey = 'pf2e-earn-income.characters.v2';
type ProfileStorage = Pick<Storage, 'getItem' | 'setItem'>;

// Resolve storage at the point of use so the form still works when access is denied.
export function readProfiles(storage: ProfileStorage = localStorage): CharacterProfile[] {
  const text = storage.getItem(storageKey) ?? storage.getItem(legacyKey);
  return text ? parseProfiles(text) : [];
}

export function writeProfiles(profiles: CharacterProfile[], storage: ProfileStorage = localStorage) {
  storage.setItem(storageKey, serializeProfiles(profiles));
}

type TemplateUpdate = {
  owner: string;
  character: string;
  templates: SheetSettings['templates'];
  next: SheetSettings;
};

export function persistSheetSettings(
  { owner, character, templates, next }: TemplateUpdate,
  storage: ProfileStorage = localStorage,
) {
  if (!owner || owner !== profileKey(character)) {
    throw new Error('Load or save this character first, then save the sheet template.');
  }
  const profiles = readProfiles(storage);
  const index = profiles.findIndex(profile => profileKey(profile.name) === owner);
  if (index < 0) throw new Error('Save this character first, then save the sheet template.');

  // Compare with the loaded baseline before changing a profile another import may have replaced.
  const stored = loadSheetSettings(profiles[index]);
  if (JSON.stringify(stored.templates) !== JSON.stringify(templates)) {
    throw new Error('Saved templates changed. Load this character again before editing templates.');
  }

  profiles[index] = withSheetSettings(profiles[index], next);
  writeProfiles(profiles, storage);
}
