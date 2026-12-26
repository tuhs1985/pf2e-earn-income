import { useEffect, useRef, useState } from 'react';
import { exportLayout, importLayout } from './utils/designLibrary';
import type { Kind, Layout } from './utils/outputDesign';
import useInteractionNotice from './useInteractionNotice';

export default function LayoutFiles({
  kind,
  layout,
  onImport,
}: {
  kind: Kind;
  layout: Layout;
  onImport: (l: Layout) => void;
}) {
  const [opened, open] = useState(false);
  const [notice, tell] = useInteractionNotice();
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const modal = dialog.current;
    if (opened) modal?.showModal();
    return () => modal?.close();
  }, [opened]);
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([exportLayout(layout, kind)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'earn-income-' + kind + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      tell('Layout download requested.');
      open(false);
    } catch (e) {
      tell((e as Error).message);
    }
  }
  async function upload(file?: File) {
    if (!file) return;
    try {
      if (file.size > 100000) throw new Error('This layout exceeds 100 KB.');
      const layout = importLayout(await file.text(), kind);
      onImport(layout);
      open(false);
    } catch {
      tell('Invalid ' + kind + ' layout. Check the file type, version and fields.');
    } finally {
      if (input.current) input.current.value = '';
    }
  }
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => open(true)}>
        Files
      </button>
      <input
        type="file"
        ref={input}
        hidden
        accept=".json"
        aria-label="Layout file"
        onChange={(e) => upload(e.target.files?.[0])}
      />
      {opened && (
        <dialog className="layout-files" aria-label="Layout files" ref={dialog} onCancel={() => open(false)}>
          <h3>{kind === 'sheet' ? 'Sheet' : 'Summary'} layout files</h3>
          <div className="design-bar">
            <button type="button" onClick={download}>
              Export layout
            </button>
            <button type="button" onClick={() => input.current?.click()}>
              Import layout
            </button>
            <button type="button" onClick={() => open(false)}>
              Cancel
            </button>
          </div>
          {notice && <p role="status">{notice}</p>}
        </dialog>
      )}
      {!opened && notice && <span role="status">{notice}</span>}
    </>
  );
}
