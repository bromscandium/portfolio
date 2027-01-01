import { useContributions } from '@/hooks/useContributions';
import { useStrings } from '@/hooks/useStrings';
import { GITHUB_USER, SEPARATOR } from '@/lib/config';
import { counters } from '@/lib/data';

const Counter = ({ n, label, first }: { n: string; label: string; first: boolean }) => (
  <span className="flex items-baseline gap-3">
    {!first && <span className="hidden text-fg-8 lg:inline">{SEPARATOR}</span>}
    <span>
      <span className="font-semibold text-orange">{n}</span> {label}
    </span>
  </span>
);

export const Counters = ({ className = '' }: { className?: string }) => {
  const strings = useStrings();
  const liveContrib = useContributions(GITHUB_USER);
  const counterN = (key: string, fallback: string) => (key === 'contributions' && liveContrib ? liveContrib : fallback);

  return (
    <div className={`flex flex-col gap-1.5 lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-x-3 lg:gap-y-1.5 ${className}`}>
      {counters.map((c, i) => (
        <Counter key={c.key} n={counterN(c.key, c.n)} label={strings.counterLabels[c.key]} first={i === 0} />
      ))}
    </div>
  );
};
