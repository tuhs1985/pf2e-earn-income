import { useRef, useState } from 'react';
import useInteractionNotice from './useInteractionNotice';
import {
  type CharacterProfile, type SkillDraft, mergeProfiles, parseProfiles, profileFromDraft,
  profileKey, serializeProfiles, validateProfile,
} from './utils/characterProfiles';
import { readProfiles, writeProfiles } from './utils/characterStorage';
import type { OutputDesign } from './useOutputDesign';

type Props = {
  name: string;
  level: string;
  skills: SkillDraft[];
  selectedSkill: number;
  design: OutputDesign;
  onSave: (profile: CharacterProfile) => void;
  onLoad: (profile: CharacterProfile) => void | boolean;
};

export default function CharacterSaves({ name, level, skills, selectedSkill, design, onSave, onLoad }: Props) {
  const [loaded, setLoaded] = useState<string>();
  const [picker, setPicker] = useState<'load' | 'delete' | null>(null);
  const [profiles, setProfiles] = useState<CharacterProfile[]>([]);
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useInteractionNotice();
  const input = useRef<HTMLInputElement>(null);

  function write(next: CharacterProfile[]) {
    writeProfiles(next);
    setProfiles(next);
    setPicker(null);
  }
  function attempt(action: () => void) {
    try { action(); } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Browser storage is unavailable.');
    }
  }
  function save() { attempt(() => {
    const fields = profileFromDraft(name, skills, selectedSkill, level);
    const current = readProfiles();
    const replacing = current.filter(p => profileKey(p.name) === profileKey(fields.name));
    const existing = replacing[0];
    design.check(existing);
    // Character updates must never replace the target's templates with the editor's library.
    const settings = existing ?? { designs: design.globals };
    const profile = validateProfile({ ...settings, ...fields, level: fields.level });
    if (replacing.length && !window.confirm(`Overwrite saved character${replacing.length > 1 ? 's' : ''}: ${replacing.map(p => p.name).join(', ')}? Saved templates will be kept.`)) return;
    write(mergeProfiles(current, [profile]));
    setLoaded(profileKey(profile.name));
    onSave(profile);
    setNotice(`Saved ${profile.name}.`);
  }); }
  function openPicker(mode: 'load' | 'delete') { attempt(() => {
    const current = readProfiles();
    if (!current.length) { setPicker(null); setNotice('No saved characters yet.'); return; }
    setProfiles(current); setSelected(current.some(p => profileKey(p.name) === loaded) ? loaded! : profileKey(current[0].name));
    setPicker(mode); setNotice('');
  }); }
  function choose() { attempt(() => {
    const current = readProfiles();
    const profile = current.find(p => profileKey(p.name) === selected);
    if (!profile) { setPicker(null); setNotice('That save is no longer available. Open the list again.'); return; }
    if (picker === 'load') {
      if (onLoad(profile) === false) return;
      setLoaded(selected); setPicker(null); setNotice(`Loaded ${profile.name}.`);
    } else if (window.confirm(`Delete the saved character ${profile.name}?`)) {
      write(current.filter(p => profileKey(p.name) !== selected));
      if (loaded === selected) { setLoaded(undefined); design.unload(); }
      setNotice(`Deleted ${profile.name}. Current form values were kept.`);
    }
  }); }
  function exportAll() { attempt(() => {
    const current = readProfiles();
    if (!current.length) { setNotice('Save a character before exporting.'); return; }
    const url = URL.createObjectURL(new Blob([serializeProfiles(current)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'pf2e-earn-income-characters.json';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    setNotice('Character backup download requested. Check your Downloads.');
  }); }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('This backup is too large (maximum 1 MB).');
      const incoming = parseProfiles(await file.text());
      const current = readProfiles();
      const existingNames = new Set(current.map(p => profileKey(p.name)));
      const conflicts = incoming.filter(p => existingNames.has(profileKey(p.name)));
      if (conflicts.length && !window.confirm(`Replace ${conflicts.length} saved character(s) with matching names? Cancel keeps all saves unchanged.`)) return;
      write(mergeProfiles(current, incoming));
      setNotice(`Imported ${incoming.length} character(s). Use Load to select one.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not import this file.'); }
    finally { if (input.current) input.current.value = ''; }
  }
  return <div className="character-saves">
    <div className="character-save-buttons" role="group" aria-label="Saved characters">
      <button type="button" onClick={save}>Save</button>
      <button type="button" onClick={() => openPicker('load')}>Load</button>
      <button type="button" onClick={() => openPicker('delete')}>Delete</button>
      <button type="button" onClick={exportAll}>Export</button>
      <button type="button" onClick={() => input.current?.click()}>Import</button>
    </div>
    <input ref={input} type="file" accept=".json,application/json" aria-label="Import character backup" hidden onChange={e => void importFile(e.target.files?.[0])} />
    {picker && <div className="character-picker">
      <label>Saved character<select value={selected} onChange={e => setSelected(e.target.value)}>
        {profiles.map(p => <option key={profileKey(p.name)} value={profileKey(p.name)}>{p.name}  - {p.skills.length} skill(s)</option>)}
      </select></label>
      <div className="character-picker-actions"><button type="button" onClick={choose}>{picker === 'load' ? 'Load character' : 'Delete character'}</button>
      <button type="button" onClick={() => setPicker(null)}>Cancel</button></div>
    </div>}
    <p className="character-save-note" role="status">{notice}</p>
  </div>;
}
