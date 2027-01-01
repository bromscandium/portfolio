import { useCommandLine } from '@/hooks/useCommandLine';
import { displayPwd, type CmdContext } from '@/lib/commands';
import { SHELL } from '@/lib/config';
import { useTerminal } from '@/store/terminal';
import { useEffect, useRef, useState } from 'react';
import { CommandRow } from './CommandRow';
import { PathLine } from './PathLine';
import { TreeView } from './TreeView';

interface Props {
  hidden?: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  actions: Omit<CmdContext, 'clear' | 'close' | 'pwd' | 'setPwd'>;
}

export const CommandLine = ({ hidden = false, open, onOpen, onClose, actions }: Props) => {
  const { rows, input, onInputChange, height, inputRef, bodyRef, suggestion, menu, treeOpen, closeTree, busy, onKeyDown, startResize, pwd } = useCommandLine(
    open && !hidden,
    onClose,
    actions,
  );
  const ghost = suggestion && suggestion.startsWith(input) ? suggestion.slice(input.length) : '';
  const [closing, setClosing] = useState(false);
  const closeT = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestClose = () => {
    if (closeT.current) return;
    setClosing(true);
    closeT.current = setTimeout(() => {
      closeT.current = null;
      setClosing(false);
      onClose();
    }, 230);
  };

  useEffect(() => {
    if (!open || hidden) return;
    const onKey = (e: KeyboardEvent) => {
      const st = useTerminal.getState();
      if (st.matrixOn) return; // cmatrix owns the keyboard
      if (e.key !== 'Escape' && e.key !== '`') return;
      if (treeOpen) return; // the tree view owns Esc/q while open
      // an overlay above the terminal owns Esc/` — let it handle the key first
      if (st.expandedId !== null || st.paletteOpen || st.helpOpen || st.closeConfirm || st.searchOpen || st.plusOpen) return;
      e.preventDefault();
      e.stopPropagation();
      requestClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, hidden, treeOpen]);

  if (!open) {
    return (
      <button
        onClick={onOpen}
        aria-hidden={hidden || undefined}
        className={`fixed inset-x-0 bottom-6.5 z-[150] flex h-6.5 w-full cursor-pointer items-center gap-2 border-t border-line-0 bg-panel-0 px-4 text-left font-mono text-[11px] text-fg-6 transition-colors hover:text-orange ${hidden ? 'pointer-events-none invisible' : ''}`}
      >
        <span className="text-orange">❯</span>
        <span>open terminal</span>
      </button>
    );
  }

  return (
    <div
      aria-hidden={hidden || undefined}
      className={`fixed inset-x-0 bottom-6.5 z-[150] flex flex-col border-t border-line-4 bg-bg ${hidden ? 'pointer-events-none invisible' : ''}`}
      style={{
        height,
        animation: closing ? 'termOut .22s ease-in forwards' : 'termIn .26s ease-out',
      }}
    >
      <div
        onPointerDown={startResize}
        className="flex h-6 shrink-0 cursor-ns-resize items-center gap-2 border-b border-line-2 bg-panel-5 px-3 text-[11px] text-fg-6"
      >
        <span className="text-orange">❯</span>
        <span
          onClick={requestClose}
          onPointerDown={(e) => e.stopPropagation()}
          className="cursor-pointer transition-colors hover:text-orange"
          title="click to close"
        >
          {SHELL}
        </span>
        <span className="mx-auto text-fg-9">⠿ drag to resize</span>
        <button
          onClick={requestClose}
          className="cursor-pointer border-none bg-transparent text-fg-6 transition-colors hover:text-orange"
          aria-label="close terminal"
        >
          ✕
        </button>
      </div>
      {treeOpen ? (
        <div className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-[1.55]">
          <TreeView actions={actions} onExit={closeTree} />
        </div>
      ) : (
        <div ref={bodyRef} onClick={() => inputRef.current?.focus()} className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-[1.55]">
          {rows.map((r) => (
            <CommandRow key={r.id} row={r} />
          ))}
          <div className="mt-2" style={{ display: busy ? 'none' : undefined }}>
            <PathLine path={displayPwd(pwd)} />
            <div className="flex items-center gap-2">
              <span className="text-orange">❯</span>
              <div className="relative min-w-0 flex-1">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => onInputChange(e.target.value)}
                  onKeyDown={onKeyDown}
                  className="w-full border-none bg-transparent font-mono text-[13px] text-fg outline-none"
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                />
                {ghost && !menu && (
                  <span className="pointer-events-none absolute left-0 top-0 whitespace-pre font-mono text-[13px] text-fg-6" aria-hidden>
                    <span className="invisible">{input}</span>
                    {ghost}
                  </span>
                )}
              </div>
            </div>
            {menu && (
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 pl-4">
                {menu.options.map((o, i) => (
                  <span
                    key={o.value}
                    className="whitespace-pre"
                    style={{
                      background: i === menu.index ? 'var(--color-panel-4)' : 'transparent',
                      color: i === menu.index ? 'var(--color-orange)' : 'var(--color-fg-4)',
                    }}
                  >
                    {o.label ?? o.value}
                    {o.dir && <span className="text-fg-8">/</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
