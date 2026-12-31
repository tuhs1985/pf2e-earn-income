import { useEffect, useRef, useState } from "react";
import "./App.css";
import CharacterSaves from "./CharacterSaves";
import CharacterSkills from "./CharacterSkills";
import CheckList from "./CheckList";
import Downtime, { type WorkDraft } from "./Downtime";
import Instructions from "./Instructions";
import ManualCounts, { type ManualDraft } from "./ManualCounts";
import SheetOutput from "./SheetOutput";
import { type CharacterProfile, type SkillDraft } from "./utils/characterProfiles";
import {
  assuranceTotal, checkCounts, difficultyOptions, newCheck, updatePeriod, withCheckDefaults,
  type DiscordSummaryInput, type IncomeCheck, type PeriodField, type PeriodState,
} from "./utils/earnIncome";
import { snapshot, type Snapshot } from "./utils/sheetOutput";
import { summary } from "./utils/outputDesign";
import { useOutputDesign } from "./useOutputDesign";
import Designer from "./Designer";
import LayoutFiles from "./LayoutFiles";

function emptyPeriod(): PeriodState {
  return { startDate: "", days: "", endDate: "", edited: [], error: "" };
}

function useIsStandalone() {
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const checkStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      // Safari exposes this optional property for installed web apps.
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    setIsStandalone(checkStandalone());

    // Listen for changes to display-mode
    const mq = window.matchMedia('(display-mode: standalone)');
    const handler = () => setIsStandalone(checkStandalone());
    if (mq.addEventListener) {
      mq.addEventListener('change', handler);
    } else if (mq.addListener) {
      mq.addListener(handler);
    }
    return () => {
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handler);
      } else if (mq.removeListener) {
        mq.removeListener(handler);
      }
    };
  }, []);

  return isStandalone;
}

export function ReturnButton() {
  const [expanded, setExpanded] = useState(false);

  // Only used for touch devices
  const handleTouchEnd = (e: React.TouchEvent<HTMLAnchorElement>) => {
    if (!expanded) {
      e.preventDefault();
      setExpanded(true);
    }
    // If already expanded, allow navigation
  };

  return (
    <a
      href="https://tools.tuhsrpg.com/"
      className={`return-btn${expanded ? " expanded" : ""}`}
      onTouchEnd={handleTouchEnd}
    >
      <span className="dots">&#8942;</span>
      <span className="arrow">&larr;</span>
      <span className="return-text">Return</span>
    </a>
  );
}

export default function App() {
  const isStandalone = useIsStandalone();
  const [entryMode, setEntryMode] = useState<"checks" | "manual">("checks");
  const [checks, setChecks] = useState<IncomeCheck[]>(() => [newCheck(1)]);
  const [characterLevel, setCharacterLevel] = useState("");
  const [character, setCharacter] = useState("");
  const [period, setPeriod] = useState(emptyPeriod);
  const { startDate, days, endDate } = period;
  const [skills, setSkills] = useState<SkillDraft[]>([{ name: "", modifier: "", proficiency: "trained", experienced: false }]);
  const [selectedSkill, setSelectedSkill] = useState(0);
  const activeSkill = skills[selectedSkill];
  const skill = activeSkill.name;
  const proficiency = activeSkill.proficiency;
  const defaultAssurance = assuranceTotal(characterLevel, proficiency);
  const hasExperiencedProfessional = activeSkill.experienced;
  const [work, setWork] = useState<WorkDraft>({
    description: "", taskLevel: "", difficulty: 0, manualDCAdjustment: "",
  });
  const { description, taskLevel, difficulty, manualDCAdjustment } = work;
  const dcAdjustment = difficulty + Number(manualDCAdjustment);
  const [manual, setManual] = useState<ManualDraft>({
    criticalSuccess: "", success: "", failure: "", criticalFailure: "",
    applyOneResultToAllDays: false,
  });
  const [rollsLink, setRollsLink] = useState("");

  const [output, setOutput] = useState<Snapshot>();
  const design = useOutputDesign(character);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);

  const generation = useRef(0);
  const clearResult = () => {
    generation.current++;
    setOutput(undefined);
    setError("");
    setCopied(false);
  };

  const changePeriod = (field: PeriodField, value: string) => {
    setPeriod(previous => updatePeriod(previous, field, value));
    clearResult();
  };

  const clearPeriod = () => {
    setPeriod(emptyPeriod());
    clearResult();
  };

  const loadCharacter = (profile: CharacterProfile) => {
    design.load(profile);
    setCharacter(profile.name);
    setCharacterLevel(profile.level === undefined ? "" : String(profile.level));
    setSkills(profile.skills.map(saved => ({ ...saved, modifier: String(saved.modifier) })));
    setSelectedSkill(profile.selectedSkill);
    clearResult();
  };

  const buildInput = (): DiscordSummaryInput => ({
    character,
    characterLevel: characterLevel.trim() ? Number(characterLevel) : undefined,
    skillModifierExpression: activeSkill.modifier,
    difficultyAdjustment: difficulty,
    manualAdjustment: Number(manualDCAdjustment),
    endDate,
    days: Number(days),
    skill,
    description,
    taskLevel: Number(taskLevel),
    proficiency,
    dcAdjustment,
    dcAdjustmentLabel: manualDCAdjustment.trim()
      ? dcAdjustment
      : difficultyOptions.find(option => option.adjustment === difficulty)?.label,
    counts: {
      criticalSuccess: Number(manual.criticalSuccess),
      success: Number(manual.success),
      failure: Number(manual.failure),
      criticalFailure: Number(manual.criticalFailure),
    },
    rollsLink,
    hasExperiencedProfessional,
    applyOneResultToAllDays: manual.applyOneResultToAllDays,
  });

  // Generate summary
  const handleGenerate = () => {
    clearResult();
    const current = generation.current;
    if (period.error || !startDate || !days || !endDate) {
      setError(period.error || "Enter any two of Start Date, Days, and End Date to complete the downtime period.");
      return;
    }
    try {
      const safeInput = buildInput();
      const effectiveChecks = entryMode === "checks"
        ? checks.map(check => withCheckDefaults(check, activeSkill.modifier, defaultAssurance))
        : undefined;
      if (effectiveChecks) {
        safeInput.counts = checkCounts(effectiveChecks, safeInput.taskLevel, safeInput.days, safeInput.dcAdjustment);
        safeInput.applyOneResultToAllDays = false;
      }
      const result = snapshot(safeInput, effectiveChecks);
      setOutput(result);
      design.setMode("summary");
      const text = summary(result, design.applied.summary, design.plain);
      if (!text) return;
      navigator.clipboard?.writeText(text).then(() => {
        if (generation.current !== current) return;
        setCopied(true);
        setTimeout(() => {
          if (generation.current === current) setCopied(false);
        }, 2000);
      }).catch(() => {
        if (generation.current === current) setCopied(false);
      });
    } catch (err: unknown) {
      setError(err instanceof Error && err.message ? err.message : "An error occurred while generating the summary.");
    }
  };

  const renderHeader = (exit?: () => void, picker?: React.ReactNode) => (
    <div className="workspace-header">
      <div className="header-container" style={{ position: "relative" }}>
        {!isStandalone && <ReturnButton />}
        <h1 style={{ textAlign: "center", margin: 0 }}>PF2e Earn Income Generator</h1>
      </div>
      <div className="instructions-container">
        <button
          type="button"
          className="instructions-toggle"
          onClick={() => setShowInstructions((v) => !v)}
          aria-expanded={showInstructions}
          aria-controls="instructions-content"
        >
          {showInstructions ? "Hide Instructions" : "Show Instructions"}
        </button>
        {showInstructions && <Instructions />}
      </div>
      <nav className="design-bar modes" aria-label="Workspace">
        <button type="button" aria-pressed={!exit} onClick={exit}>Earn Income</button>
        <button type="button" aria-pressed={!!exit} onClick={() => {
          if (exit) return;
          generation.current++;
          setCopied(false);
          design.open(design.mode);
        }}>Designer</button>
        {picker ?? <>
          <select aria-label={design.mode==='sheet'?'Sheet template':'Summary template'} value={design.override[design.mode] ? '' : design.inUse[design.mode]}
            onChange={e=>{try{design.select(design.mode,e.target.value);}catch(e){setError((e as Error).message);}}}>
            {design.override[design.mode] && <option value="" disabled>{design.inUse[design.mode]}</option>}
            {design.library[design.mode].templates.map(t=><option key={t.name}>{t.name}</option>)}
          </select>
          <LayoutFiles kind={design.mode} layout={design.applied[design.mode]} onImport={layout=>design.stageLayout(design.mode,layout)}/>
        </>}
      </nav>
    </div>
  );

  return (
    <div className="app-container">
      <div className="inner-container">
        {design.editor && <Designer design={design} initial={design.editor} renderHeader={renderHeader} />}
        <form hidden={!!design.editor}
          className="income-workspace"
          onSubmit={e => {
            e.preventDefault();
            handleGenerate();
          }}
          autoComplete="off"
        >
          {!design.editor && renderHeader()}
          <section className="income-input-pane" aria-label="Earn Income inputs">
            <div className="form-card">
              <fieldset className="form-section">
                <legend>Character</legend>
                <div className="character-identity-row">
                  <label>
                    Character Name
                    <input
                      type="text"
                      value={character}
                      onChange={e => { setCharacter(e.target.value); clearResult(); }}
                      placeholder="Bob the Barbarian"
                    />
                  </label>
                  <label>
                    Level
                    <input
                      type="number"
                      min={1}
                      max={20}
                      step={1}
                      value={characterLevel}
                      placeholder="1–20"
                      onChange={e => { setCharacterLevel(e.target.value); clearResult(); }}
                    />
                  </label>
                </div>
                <CharacterSaves
                  level={characterLevel}
                  name={character}
                  skills={skills}
                  selectedSkill={selectedSkill}
                  design={design}
                  onSave={design.load}
                  onLoad={loadCharacter}
                />
                <CharacterSkills
                  skills={skills}
                  selected={selectedSkill}
                  onChange={(next, selected) => {
                    setSkills(next);
                    setSelectedSkill(selected);
                    clearResult();
                  }}
                />
              </fieldset>

              <Downtime
                period={period}
                work={work}
                onPeriodChange={changePeriod}
                onClearPeriod={clearPeriod}
                onWorkChange={patch => {
                  setWork(previous => ({ ...previous, ...patch }));
                  clearResult();
                }}
              />
            </div>
          </section>

          <section className="income-results-pane" aria-label="Earn Income results">
            <div className="form-card">
              <fieldset className="form-section">
                <legend>Results &amp; Rolls</legend>
                <div className="entry-mode" role="group" aria-label="Result entry mode">
                  <button type="button" aria-pressed={entryMode === "checks"} onClick={() => { setEntryMode("checks"); clearResult(); }}>Check List</button>
                  <button type="button" aria-pressed={entryMode === "manual"} onClick={() => { setEntryMode("manual"); clearResult(); }}>Manual Counts</button>
                </div>
                {entryMode === "checks" ? (
                  <CheckList
                    checks={checks}
                    defaultAssurance={defaultAssurance}
                    dcAdjustment={dcAdjustment}
                    defaultModifier={activeSkill.modifier}
                    days={Number(days)}
                    level={Number(taskLevel)}
                    proficiency={proficiency}
                    experienced={hasExperiencedProfessional}
                    onChange={value => { setChecks(value); clearResult(); }}
                  />
                ) : (
                  <ManualCounts
                    value={manual}
                    onChange={patch => {
                      setManual(previous => ({ ...previous, ...patch }));
                      clearResult();
                    }}
                  />
                )}

                {/* Discord Rolls Link */}
                <label>
                  Discord Rolls Link
                  <input
                    type="text"
                    value={rollsLink}
                    onChange={e => { setRollsLink(e.target.value); clearResult(); }}
                    autoComplete="off"
                  />
                </label>
              </fieldset>
              <button type="submit">Generate Summary</button>
            </div>

            {error && (
              <div className="error-message" role="alert" style={{ color: "red", marginTop: "1em" }}>
                {error}
              </div>
            )}

            {!output && <p className="workspace-empty">Generate a summary to see your results here.</p>}

            {copied && (
              <div className="copied-toast">
                Summary copied to clipboard!
              </div>
            )}

            {output && (
              <SheetOutput values={output} design={design} />
            )}

            <footer className="footer">
              <a
                href="https://github.com/tuhs1985/pf2e-earn-income"
                target="_blank"
                rel="noopener noreferrer"
              >
                View on GitHub / Report Issues
              </a>

              <p className="paizo-notice">
                This website uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Community Use Policy (paizo.com/licenses/communityuse).
                We are expressly prohibited from charging you to use or access this content. This website is not published, endorsed, or specifically approved by Paizo.
                For more information about Paizo Inc. and Paizo products, visit{' '}
                <a
                  href="https://paizo.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  paizo.com
                </a>.
              </p>
            </footer>
          </section>
        </form>
      </div>
    </div>
  );
}
