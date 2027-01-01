import { portfolio } from '../data';
import { slugify } from '../i18n';
import { ACCENTS, MODES, MODE_META, THEMES } from '../modes';
import type { CompletionOption } from './types';

export const CATEGORIES = ['pet', 'hackathon', 'university', 'professional'];

const opts = (values: string[], dir: boolean): CompletionOption[] => values.map((value) => ({ value, dir }));

export interface CommandSpec {
  name: string;
  usage: string;
  hidden?: boolean;
  options?: () => CompletionOption[];
}

export const COMMANDS: CommandSpec[] = [
  { name: 'help', usage: 'list commands · help <cmd> for one' },
  { name: 'cd', usage: 'change directory (cd <dir> · .. · ~)' },
  { name: 'ls', usage: 'list directory contents' },
  { name: './close.sh', usage: 'close the terminal (from ~)' },
  { name: './hire-me', usage: 'launch the hire check' },
  { name: 'pwd', usage: 'print working directory' },
  { name: 'cat', usage: 'cat cat.txt =^.^=', options: () => opts(['cat.txt'], false) },
  {
    name: 'open',
    usage: 'open a project window [--live]',
    options: () =>
      opts(
        portfolio.map((p) => slugify(p.title)),
        false,
      ),
  },
  { name: 'tree', usage: 'interactive site tree' },
  { name: 'grep', usage: 'search projects & skills' },
  {
    name: 'git',
    usage:
      'log [--graph] · tag -l <glob> · branch · checkout <view> · status · commit · push · pull · fetch · diff · stash · reset · rebase · remote · config · blame',
    options: () =>
      opts(
        [
          'log',
          'log --graph',
          'tag -l work/*',
          'tag -l study/*',
          'tag -l hackathons/*',
          'branch',
          ...MODES.map((m) => `checkout ${MODE_META[m].branch}`),
          'status',
        ],
        false,
      ),
  },
  { name: 'docker', usage: 'ps [--filter label=<region>] | images | inspect <region>', options: () => opts(['ps', 'images', 'inspect'], false) },
  { name: 'contact', usage: 'list contacts · --open jumps to section · --close hangs up', options: () => opts(['--open', '--close'], false) },
  { name: 'whoami', usage: 'identity (-v for details)' },
  { name: 'status', usage: 'looking for a job, or the current position' },
  { name: 'neofetch', usage: 'system + stack summary' },
  { name: 'man', usage: 'keyboard shortcuts' },
  { name: 'date', usage: 'current date' },
  { name: 'uname', usage: 'system info' },
  { name: 'uptime', usage: 'session uptime' },
  { name: 'history', usage: 'command history' },
  { name: 'cmatrix', usage: 'enter the matrix (any key exits)' },
  { name: 'crt', usage: 'toggle retro CRT mode' },
  {
    name: 'theme',
    usage: `dark/light + accent color · theme [${THEMES.join('|')}] [--color <${ACCENTS.join('|')}>]`,
    options: () => opts([...THEMES, ...ACCENTS.map((a) => `--color ${a}`)], false),
  },
  { name: 'echo', usage: 'print text ($USER, $SHELL…)' },
  { name: 'email', usage: 'open email' },
  { name: 'github', usage: 'open GitHub' },
  { name: 'linkedin', usage: 'open LinkedIn' },
  { name: 'clear', usage: 'clear the screen' },
  { name: 'exit', usage: 'log out — back to profile picker (:q closes the panel)' },
  { name: ':q', usage: 'quit the command line (:q · :q! · :wq)', hidden: true },
  { name: 'flag', usage: '', hidden: true },
  { name: 'sudo', usage: '', hidden: true },
  { name: 'reject-me', usage: '', hidden: true },
  { name: 'pacman', usage: '', hidden: true },
  { name: 'yay', usage: '', hidden: true },
  { name: 'paru', usage: '', hidden: true },
  { name: 'vim', usage: '', hidden: true },
  { name: 'rm', usage: '', hidden: true },
  { name: 'mkdir', usage: '', hidden: true },
  { name: 'touch', usage: '', hidden: true },
  { name: 'ps', usage: '', hidden: true },
  { name: 'top', usage: '', hidden: true },
  { name: 'htop', usage: '', hidden: true },
  { name: 'ping', usage: '', hidden: true },
  { name: 'curl', usage: '', hidden: true },
  { name: 'wget', usage: '', hidden: true },
  { name: 'l', usage: '', hidden: true },
  { name: 'la', usage: '', hidden: true },
  { name: 'll', usage: '', hidden: true },
  { name: 'hex', usage: '', hidden: true },
];

export const COMMAND_NAMES = COMMANDS.filter((c) => !c.hidden).map((c) => c.name);
export const findCommand = (name: string) => COMMANDS.find((c) => c.name === name);
