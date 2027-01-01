import { SEPARATOR } from '@/lib/config';
import { ArchLogo } from './ArchLogo';

interface Props {
  navRoot: string;
  names: string[];
  active: number;
  open: boolean;
  onToggle: () => void;
  onNav: (i: number) => void;
}

const NavItem = ({ label, branch, active, onClick }: { label: string; branch: string; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex cursor-pointer items-center gap-2 border-none bg-transparent py-1.25 text-left font-mono text-[13px] transition-colors hover:!text-orange"
    style={{ color: active ? 'var(--color-orange)' : 'var(--color-fg-4)' }}
  >
    <span className="text-fg-10">{branch}</span>
    <span>{label}</span>
  </button>
);

export const Sidebar = ({ navRoot, names, active, open, onToggle, onNav }: Props) => {
  return (
    <>
      <nav
        className={`fixed bottom-6.5 left-0 top-9.5 z-[100] hidden w-55 overflow-hidden border-r border-line-1 bg-bg px-5.5 py-7 transition-transform duration-200 ease-out md:block ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-3.5 text-[13px] font-bold text-cyan">{navRoot}</div>
        <div className="flex flex-col gap-1.5">
          {names.map((label, i) => (
            <NavItem key={label} label={label} branch={i === names.length - 1 ? '└─' : '├─'} active={active === i} onClick={() => onNav(i)} />
          ))}
        </div>
        <ArchLogo />
        <div className="absolute bottom-8 left-5.5 text-[10px] tracking-[1px] text-fg-8">© 2027 {SEPARATOR} bromscandium</div>
      </nav>
      <button
        onClick={onToggle}
        title={open ? 'Hide sidebar' : 'Show sidebar'}
        aria-label={open ? 'Hide sidebar' : 'Show sidebar'}
        className={`fixed top-14 z-[110] hidden h-7 w-4.5 cursor-pointer items-center justify-center rounded-r-btn border border-l-0 border-line-2 bg-panel-3 p-0 font-mono text-[11px] text-fg-6 transition-[left,color,border-color] duration-200 ease-out hover:border-orange hover:text-orange md:flex ${
          open ? 'left-55' : 'left-0'
        }`}
      >
        {open ? '‹' : '›'}
      </button>
    </>
  );
};
