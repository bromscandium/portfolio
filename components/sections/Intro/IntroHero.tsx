import { Counters } from '@/components/common/Counters';
import { Heading } from '@/components/common/Typography';
import { useStrings } from '@/hooks/useStrings';
import { SEPARATOR } from '@/lib/config';
import { heroRole } from '@/lib/data';

interface Props {
  onWork: () => void;
  onContact: () => void;
}

export const IntroHero = ({ onWork, onContact }: Props) => {
  const strings = useStrings();

  return (
    <div className="fade-up mt-9">
      <Heading variant="display" className="m-0">
        {strings.heroName[0]}
        <br />
        {strings.heroName[1]}
      </Heading>
      <div className="my-6.5 mb-3.5 flex flex-col gap-1 text-[15px] tracking-[2px] lg:flex-row lg:items-baseline lg:gap-2.5">
        <span className="text-orange">{strings.roleWord}</span>
        <span className="hidden text-fg-8 lg:inline">{SEPARATOR}</span>
        <span className="whitespace-nowrap text-fg-4">{heroRole.join(` ${SEPARATOR} `)}</span>
      </div>
      <div className="max-w-155 text-[14px] leading-[1.7]" style={{ color: strings.stmtColor }}>
        {strings.statement}
      </div>
      <div className="mt-3 text-[13px] tracking-[1px] text-fg-6">{strings.location}</div>
      <Counters className="mt-6 text-[14px] tracking-[1px] text-fg-5" />
      <div className="mt-10 flex flex-wrap gap-4">
        <button
          onClick={onWork}
          className="cursor-pointer rounded-btn border-none bg-orange px-6.5 py-3.5 font-mono text-[13px] font-semibold tracking-[1px] text-on-orange transition-colors duration-300 hover:bg-orange-dark"
        >
          {strings.btnWork}
        </button>
        <button
          onClick={onContact}
          className="cursor-pointer rounded-btn border border-line-6 bg-transparent px-6.5 py-3.5 font-mono text-[13px] tracking-[1px] text-text transition-all duration-300 hover:border-orange hover:!text-orange"
        >
          {strings.btnContact}
        </button>
      </div>
    </div>
  );
};
