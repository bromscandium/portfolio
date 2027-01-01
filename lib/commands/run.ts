import { CTF_BEACON, CTF_DECOY, CTF_FLAG, LINKS, SHELL } from '../config';
import { education, experience, hackathons, portfolio, PROJECT_COUNT, skillMap } from '../data';
import { mailto, projectPath } from '../helpers';
import { JOB_COPY, PROJECT_DESC, slugify } from '../i18n';
import { ACCENTS, BRANCH_TO_MODE, isAccent, isTheme, MODE_META, MODES, THEMES } from '../modes';
import { readLS, STORAGE_KEYS } from '../storage';
import { NEOFETCH } from './constants';
import { children, displayPwd, resolvePath } from './fs';
import { COMMANDS, findCommand } from './registry';
import type { CmdContext, CmdLine, Tone } from './types';

const ok = (text: string, tone: Tone = 'default'): CmdLine => {
  return { text, tone };
};

// ignore-with-warning: a muted line naming any flags/args the command didn't understand.
// `allowed` = flags the command accepts; `maxPos` = how many positional args are meaningful.
const warnArgs = (args: string[], allowed: string[] = [], maxPos = 0): CmdLine[] => {
  const extra = [...args.filter((a) => a.startsWith('-') && !allowed.includes(a)), ...args.filter((a) => !a.startsWith('-')).slice(maxPos)];
  if (!extra.length) return [];
  return [ok(`warning: ignoring unknown ${extra.length > 1 ? 'arguments' : 'argument'} ${extra.map((t) => `'${t}'`).join(', ')}`, 'muted')];
};

const pacman = (flags: string[]): CmdLine[] => {
  const f = flags[0] ?? '';
  if (!f.startsWith('-') || !/[Syu]/.test(f)) {
    return [ok('error: no operation specified (use `sudo pacman -Syu`)', 'error')];
  }
  return [
    ok(':: Synchronizing package databases...', 'cyan'),
    ok(' core is up to date', 'muted'),
    ok(' extra is up to date', 'muted'),
    ok(' multilib is up to date', 'muted'),
    ok(':: Starting full system upgrade...', 'cyan'),
    ok('resolving dependencies...', 'muted'),
    ok('looking for conflicting packages...', 'muted'),
    ok(''),
    ok('Packages (1) yaroslav-skills-5.4.0  ->  5.4.1'),
    ok(''),
    ok('(1/1) upgrading yaroslav-skills   [########################] 100%', 'green'),
    ok(':: run `git log` to see what actually changed.', 'yellow'),
  ];
};

const workStatus = (): CmdLine => {
  if (experience.some((job) => job.seeking)) return ok('Looking for a job', 'shimmer');

  const current = experience.find((job) => !job.org.includes('Open Source'));
  if (!current) return ok('no position yet', 'muted');

  return ok(`${JOB_COPY[current.hash]?.en.role ?? ''} @ ${current.org}`);
};

const sizeOf = (p: { id: number; technologies: string[] }): string => {
  const chars = (PROJECT_DESC[p.id]?.en.join(' ').length ?? 0) + p.technologies.join('').length;
  return `${(chars / 170).toFixed(1)}k`;
};

export const runCommand = (raw: string, ctx: CmdContext): CmdLine[] => {
  const input = raw.trim();
  if (!input) return [];
  const [cmd, ...args] = input.split(/\s+/);
  const arg = args.join(' ').toLowerCase();

  const script = cmd.replace(/^\.\//, '');
  if (script === 'close.sh' || script.endsWith('/close.sh')) {
    const dirArg = script.slice(0, -'close.sh'.length).replace(/\/+$/, '');
    const dir = dirArg ? resolvePath(ctx.pwd, dirArg) : ctx.pwd;
    if (!dir || dir.length !== 0) return [ok(`${cmd}: no such file or directory`, 'error')];
    ctx.requestClose();
    return [ok('❯ closing terminal…', 'yellow')];
  }
  if (script === 'hire-me' || script.endsWith('/hire-me')) {
    ctx.setContactClosed(false);
    ctx.goTo(4);
    return [ok('❯ redirecting to hire_check.exe…', 'cyan')];
  }

  switch (cmd) {
    case 'hex': {
      const ac: string | null = readLS(STORAGE_KEYS.accent);
      const th: string | null = readLS(STORAGE_KEYS.theme);

      let ac2 = '';
      let th2 = '';

      if (ac?.localeCompare('default') == 0) {
        ac2 = ac2.concat('#ff0000\n#00ff00\n#0000ff\n#ffff00\n#ff00ff\n#00ffff\n#ffffff\n#000000\n#808080\n#c0c0c0');
      } else if (ac?.localeCompare('red') == 0) {
        ac2 = ac2.concat('#ff0000\n#cc0000\n#990000\n#660000\n#330000\n#ff6666\n#ff9999\n#ffcccc\n#ffe6e6\n#fff2f2');
      } else if (ac?.localeCompare('cyan') == 0) {
        ac2 = ac2.concat('#00ffff\n#00cccc\n#009999\n#006666\n#003333\n#66ffff\n#99ffff\n#ccffff\n#e6ffff\n#f2ffff');
      } else if (ac?.localeCompare('blue') == 0) {
        ac2 = ac2.concat('#0000ff\n#0000cc\n#000099\n#000066\n#000033\n#6666ff\n#9999ff\n#ccccff\n#e6e6ff\n#f2f2ff');
      }

      if (th?.localeCompare('dark') == 0) {
        th2 = th2.concat('#1a1a1a\n#2b2b2b\n#3c3c3c\n#4d4d4d\n#5e5e5e\n#6f6f6f\n#808080\n#919191\n#a2a2a2\n#b3b3b3');
      } else if (th?.localeCompare('light') == 0) {
        th2 = th2.concat('#f5f5f5\n#e6e6e6\n#d7d7d7\n#c8c8c8\n#b9b9b9\n#aaaaaa\n#9b9b9b\n#8c8c8c\n#7d7d7d\n#6e6e6e');
      }

      if (th2 === '' || ac2 === '') {
        return [ok('No hex colors found :(', 'muted')];
      }

      return [ok(`Current hex colors of website\nTheme:\n${ac2}\n\nAccent:\n${th2}`, 'muted')];
    }
    case 'help': {
      if (arg) {
        const spec = findCommand(args[0]);
        return spec ? [ok(`${spec.name.padEnd(10)} ${spec.usage || '(easter egg — just try it)'}`)] : [ok(`help: no such command: ${args[0]}`, 'error')];
      }
      return [
        ok('available commands:', 'muted'),
        ...COMMANDS.filter((c) => !c.hidden).map((c) => ok(`  ${c.name.padEnd(10)} ${c.usage}`)),
        ok('  help <command> for details · ? for shortcuts', 'muted'),
      ];
    }

    case 'clear':
      ctx.clear();
      return [];

    case 'exit':
      ctx.exitSession();
      return [ok('logout', 'muted')];

    case ':q':
    case ':q!':
    case ':wq':
      ctx.close();
      return [];

    case 'cd': {
      const path = args.find((a) => !a.startsWith('-')) ?? '~';
      const dest = resolvePath(ctx.pwd, path);
      if (!dest) return [ok(`cd: no such file or directory: ${path}`, 'error')];
      ctx.setPwd(dest);
      return [...warnArgs(args, [], 1), ok(`❯ ${displayPwd(dest)}`, 'cyan')];
    }

    case 'ls':
    case 'l':
    case 'la':
    case 'll': {
      const raw = args.find((a) => !a.startsWith('-')) ?? '';
      const dir = resolvePath(ctx.pwd, raw || '.');
      if (!dir) return [ok(`ls: cannot access '${raw}': no such directory`, 'error')];
      const warn = warnArgs(args, ['-l', '-a', '-la', '-al', '-lah', '-A', '-R', '-h', '-t'], 1);
      const entries = children(dir);
      if (!entries.length) return [ok('total 0', 'muted')];
      const inProjects = dir.length === 2 && dir[0] === 'portfolio' && dir[1] === 'projects';
      const head: CmdLine = { row: { head: true, perms: 'Permissions', size: 'Size', name: 'Name' } };
      const rows = entries.map((e) => {
        const proj = e.dir && inProjects ? portfolio.find((x) => slugify(x.title) === e.name) : undefined;
        return {
          row: {
            perms: e.dir ? 'drwxr-xr-x' : '-rwxr-xr-x',
            size: proj ? sizeOf(proj) : e.dir ? '—' : '0.1k',
            name: e.dir ? `${e.name}/` : e.name,
          },
        };
      });
      const showHidden = args.some((a) => /^-[a-z]*a/i.test(a));
      if (showHidden && dir.length === 0) rows.unshift({ row: { perms: '-rw-------', size: '0.1k', name: '.flag' } });
      return [...warn, head, ...rows];
    }

    case 'pwd':
      return [...warnArgs(args), ok(`/home/yaroslav${ctx.pwd.length ? '/' + ctx.pwd.join('/') : ''}`)];

    case 'cat': {
      if (arg === '.flag' || arg.endsWith('/.flag')) {
        return [
          ok(CTF_DECOY, 'green'),
          ok('# too easy, right? that one is bait.', 'muted'),
          ok('# the real flag never sits in a file. secrets live in the environment —', 'muted'),
          ok('# have you tried to `echo` one?', 'muted'),
        ];
      }
      const f = arg.replace(/\.txt$/, '');
      if (f === 'cat') {
        return [
          ok('   /\\_/\\', 'yellow'),
          ok('  ( o.o )', 'yellow'),
          ok('   > ^ <', 'yellow'),
          ok('  meow — nothing to see here. try `ls`, `git log` or `git tag`.', 'muted'),
        ];
      }
      return [ok(`cat: ${arg || 'cat.txt'}: No such file (hint: cat cat.txt)`, 'error')];
    }

    case 'open': {
      const warn = warnArgs(args, ['--live'], Infinity);
      const live = args.includes('--live');
      const q = args
        .filter((a) => !a.startsWith('-'))
        .join(' ')
        .toLowerCase();
      if (!q) return [...warn, ok('usage: open [--live] <project>', 'muted')];
      const p = portfolio.find((x) => slugify(x.title) === q || x.title.toLowerCase() === q) ?? portfolio.find((x) => slugify(x.title).includes(q));
      if (!p) return [ok(`open: project not found: ${q}`, 'error')];
      if (live) {
        if (!p.live) return [ok(`open: ${p.title} has no live URL`, 'error')];
        ctx.openUrl(p.live);
        return [...warn, ok(`opening ${p.title} (live)…`, 'cyan')];
      }
      ctx.goTo(3);
      ctx.openProject(p.id);
      return [...warn, ok(`opening ${p.title}…`, 'cyan')];
    }

    case 'grep': {
      const warn = warnArgs(args, [], Infinity);
      const term = args
        .filter((a) => !a.startsWith('-'))
        .join(' ')
        .toLowerCase();
      if (!term) return [...warn, ok('usage: grep <term>', 'muted')];
      const hits: CmdLine[] = [];
      portfolio.forEach((p) => {
        if (`${p.title} ${p.technologies.join(' ')} ${p.category} ${PROJECT_DESC[p.id]?.en.join(' ') ?? ''}`.toLowerCase().includes(term)) {
          hits.push(ok(`${projectPath(p.title)}: ${p.technologies.slice(0, 4).join(', ')}`));
        }
      });
      skillMap.forEach((r) => {
        const m = r.items.filter((s) => s.name.toLowerCase().includes(term));
        if (m.length) hits.push(ok(`stack/${r.region.toLowerCase()}: ${m.map((s) => s.name).join(', ')}`, 'cyan'));
      });
      return hits.length ? [...warn, ...hits] : [...warn, ok(`grep: no matches for "${term}"`, 'muted')];
    }

    case 'date':
      return [...warnArgs(args), ok(new Date().toString())];

    case 'uname':
      return [...warnArgs(args, ['-a', '-r', '-s', '-m', '-n']), ok('Linux bromscandium 6.6.0-arch x86_64 GNU/Linux')];

    case 'theme': {
      const eq = args.find((a) => a.startsWith('--color='));
      const at = args.indexOf('--color');
      const hasColor = Boolean(eq) || at >= 0;
      const color = (eq ? eq.slice('--color='.length) : at >= 0 ? args[at + 1] : undefined)?.toLowerCase();
      const rest = args.filter((a, k) => a !== eq && k !== at && !(at >= 0 && k === at + 1));
      const mode = rest.find((a) => !a.startsWith('-'))?.toLowerCase();
      const warn = warnArgs(rest, [], 1);
      const colors = ACCENTS.join(', ');
      if (!hasColor && !mode)
        return [...warn, ok(`usage: theme [${THEMES.join('|')}] [--color <${ACCENTS.join('|')}>]`, 'muted'), ok(`current: ${ctx.theme} · color ${ctx.accent}`)];
      if (mode && !isTheme(mode)) return [...warn, ok(`theme: unknown theme '${mode}' (choose: ${THEMES.join(', ')} · colors go in --color)`, 'error')];
      if (hasColor && !color) return [...warn, ok(`theme: option '--color' requires a value (${colors})`, 'error')];
      if (hasColor && !isAccent(color ?? null)) return [...warn, ok(`theme: invalid color '${color}' (choose: ${colors})`, 'error')];
      const out = [...warn];
      if (mode && isTheme(mode)) {
        if (mode === ctx.theme) out.push(ok(`theme is already ${mode}`, 'muted'));
        else {
          ctx.setTheme(mode);
          out.push(ok(`theme set to ${mode}`, 'accent'));
        }
      }
      if (color && isAccent(color)) {
        if (color === ctx.accent) out.push(ok(`color is already ${color}`, 'muted'));
        else {
          ctx.setAccent(color);
          out.push(ok(`color set to ${color}`, 'accent'));
        }
      }
      return out;
    }

    case 'uptime':
      return [...warnArgs(args), ok('up 4+ years,  1 user,  load average: 0.19, 0.42, 0.69', 'muted')];

    case 'docker': {
      const sub = args[0];
      if (!sub) return [ok('usage: docker <ps|images|inspect> [--filter label=<region>]', 'muted')];

      if (sub === 'inspect') {
        const target = (args[1] ?? '')
          .replace(/^stack\//, '')
          .replace(/:latest$/, '')
          .toLowerCase();
        const r = skillMap.find((x) => x.region.toLowerCase() === target);
        if (!r) return [ok(`docker inspect: no such container (try: ${skillMap.map((x) => x.region.toLowerCase()).join(', ')})`, 'error')];
        ctx.goTo(2);
        const maxY = Math.max(...r.items.map((s) => s.y));
        return [
          ...warnArgs(args.slice(1), [], 1),
          ok(`stack/${r.region.toLowerCase()}:latest`, 'cyan'),
          ok(`  Id:      ${r.cid}`, 'muted'),
          ok(`  Status:  Up ${maxY} years`, 'muted'),
          ok(`  Names:   ${r.region.toLowerCase()}_1`, 'muted'),
          ok('  Layers:'),
          ...r.items.map((s, i) => ok(`  ${i === r.items.length - 1 ? '└─' : '├─'} ${s.name.padEnd(28)} ${s.y.toFixed(1)}y`)),
        ];
      }

      if (sub === 'ps') {
        const fi = args.findIndex((a) => a === '--filter');
        const raw = fi >= 0 ? (args[fi + 1] ?? '') : '';
        const label = raw
          .replace(/^['"]?label=/, '')
          .replace(/['"]$/, '')
          .toLowerCase();
        let regions = skillMap;
        if (label && label !== 'stack') regions = skillMap.filter((r) => r.region.toLowerCase() === label);
        if (!regions.length) {
          return [ok(`docker: no containers matching label "${label}" (try: ${skillMap.map((r) => r.region.toLowerCase()).join(', ')})`, 'error')];
        }
        ctx.goTo(2);
        const psExtra = args.filter((t, i) => i !== 0 && i !== fi && i !== fi + 1);
        const out: CmdLine[] = [
          ...warnArgs(psExtra, ['-a', '-q', '-l', '-n', '-s', '--all', '--quiet']),
          ok('CONTAINER ID   IMAGE                          STATUS          NAMES', 'muted'),
        ];
        regions.forEach((r) => {
          const maxY = Math.max(...r.items.map((s) => s.y));
          const image = `stack/${r.region.toLowerCase()}:latest`;
          out.push(ok(`${r.cid}   ${image.padEnd(30)} ${`Up ${maxY} years`.padEnd(15)} ${r.region.toLowerCase()}_1`));
        });
        return out;
      }

      if (sub === 'images') {
        ctx.goTo(2);
        const out: CmdLine[] = [...warnArgs(args.slice(1)), ok('REPOSITORY            TAG       IMAGE ID       SIZE', 'muted')];
        skillMap.forEach((r) => {
          out.push(ok(`${`stack/${r.region.toLowerCase()}`.padEnd(21)} ${'latest'.padEnd(9)} ${r.cid.slice(0, 12)}   ${r.items.length * 37}MB`));
        });
        return out;
      }

      return [ok(`docker: '${sub}' is not a docker command`, 'error')];
    }

    case 'git': {
      const sub = args[0];
      const rest = args.slice(1);
      const gitUsage = (): CmdLine[] => [
        ok('usage: git <command> [<args>]', 'muted'),
        ok('  log [--graph]   commit history (work experience)'),
        ok('  tag -l <glob>   work/* · study/* · hackathons/*'),
        ok('  branch          list branches (views)'),
        ok(`  checkout <br>   switch view (${MODES.map((m) => MODE_META[m].branch).join(' · ')})`),
        ok('  status          working tree status'),
      ];
      if (!sub || sub === '--help' || sub === 'help') return gitUsage();

      if (sub === 'log' || sub === 'lg') {
        ctx.goTo(1);
        const graph = sub === 'lg' || rest.includes('--graph');
        const out: CmdLine[] = warnArgs(rest, ['--graph'], 0);
        experience.forEach((j, i) => {
          const jc = JOB_COPY[j.hash]?.en;
          const g = graph ? '* ' : '';
          out.push(ok(`${g}commit ${j.hash}${i === 0 ? ' (HEAD -> main)' : ''}`, i === 0 ? 'accent' : 'yellow'));
          out.push(ok(`${graph ? '| ' : ''}  ${jc?.role ?? ''}${j.org ? ` — ${j.org}` : ''}`));
          out.push(ok(`${graph ? '| ' : ''}  ${j.period} · ${jc?.loc ?? ''}`, 'muted'));
          if (graph && i < experience.length - 1) out.push(ok('|', 'muted'));
        });
        return out;
      }

      if (sub === 'checkout' || sub === 'co') {
        const target = (rest.find((a) => !a.startsWith('-')) ?? '').toLowerCase();
        if (!target) return [ok(`git checkout: missing branch (try: ${MODES.map((m) => MODE_META[m].branch).join(' · ')})`, 'error')];
        const mode = BRANCH_TO_MODE[target];
        if (!mode) return [ok(`error: pathspec '${target}' did not match any file(s) known to git`, 'error')];
        ctx.checkout(mode);
        return [...warnArgs(rest, [], 1), ok(`Switched to branch '${MODE_META[mode].branch}'`, 'green')];
      }

      if (sub === 'branch' || sub === 'br') {
        return [...warnArgs(rest), ...MODES.map((m) => ok(`${m === 'dev' ? '* ' : '  '}${MODE_META[m].branch}`, m === 'dev' ? 'green' : 'default'))];
      }

      if (sub === 'status' || sub === 'st')
        return [...warnArgs(rest), ok(`On branch ${MODE_META.dev.branch} · nothing to commit, working tree clean`, 'green')];
      if (sub === 'blame') return [...warnArgs(rest), ok('me. always me. -_-', 'yellow')];
      if (sub === 'commit' && !rest.includes('-m')) return [ok('Aborting commit due to empty commit message.', 'error')];
      if (sub === 'commit') return [...warnArgs(rest, ['-m'], Infinity), ok(`[${MODE_META.dev.branch} 4a1f2e0] shipped something at 2am`, 'green')];
      if (sub === 'push') {
        const w = warnArgs(rest, ['--force', '-f'], Infinity);
        if (rest.includes('--force') || rest.includes('-f'))
          return [...w, ok('❯ force-pushed to origin/main. hope you knew what you were doing. ^^"', 'yellow')];
        return [...w, ok('Everything up-to-date', 'muted')];
      }
      if (sub === 'pull') return [...warnArgs(rest), ok('Already up to date.', 'muted')];
      if (sub === 'fetch') return [...warnArgs(rest), ok('remote: Enumerating objects: 0, done.', 'muted')];
      if (sub === 'diff') return [...warnArgs(rest), ok('no changes staged — working tree clean', 'muted')];
      if (sub === 'stash') return [...warnArgs(rest), ok('Saved working directory (nothing worth stashing, honestly)', 'yellow')];
      if (sub === 'reset') return [...warnArgs(rest, ['--hard', '--soft', '--mixed'], Infinity), ok('HEAD is now at 4a1f2e0 — the past is gone.', 'yellow')];
      if (sub === 'rebase') return [...warnArgs(rest, [], Infinity), ok('do not rebase what you cannot force-push.', 'yellow')];
      if (sub === 'remote')
        return [...warnArgs(rest, ['-v'], 1), ok(`origin  ${LINKS.github}.git (fetch)`, 'cyan'), ok(`origin  ${LINKS.github}.git (push)`, 'cyan')];
      if (sub === 'config') return [...warnArgs(rest, [], Infinity), ok('user.name=yaroslav', 'muted'), ok('user.email=hidden', 'muted')];
      if (sub === 'tag') {
        ctx.goTo(1);
        const tags: { name: string; line: CmdLine }[] = [
          ...experience.map((j) => {
            const jc = JOB_COPY[j.hash]?.en;
            const name = `work/${slugify(j.org || (jc?.role ?? ''))}`;
            return { name, line: ok(`${name}   ${jc?.role ?? ''} · ${j.period}`, 'accent') };
          }),
          ...education.map((e) => {
            const name = `study/${slugify(e.title)}`;
            return { name, line: ok(`${name}   ${e.title} · ${e.period}`, 'cyan') };
          }),
          ...hackathons.map((h) => {
            const name = `hackathons/${slugify(h.event)}`;
            return { name, line: ok(`${name}   ${h.project}${h.win ? ' (WINNER)' : ''} · ${h.place}`, h.win ? 'green' : 'default') };
          }),
        ];
        const warn = warnArgs(rest, ['-l'], 1);
        const pattern = rest.find((a) => !a.startsWith('-'));
        const rx = pattern ? new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`) : null;
        const shown = rx ? tags.filter((t) => rx.test(t.name)) : tags;
        if (!shown.length) return [...warn, ok(`git tag: no tags matching '${pattern}'`, 'muted')];
        return [...warn, ...shown.map((t) => t.line)];
      }
      return [ok(`git: '${sub}' is not a git command. See 'git --help'.`, 'error')];
    }

    case 'contact': {
      const warn = warnArgs(args, ['--open', '--close']);
      if (args.includes('--open')) {
        ctx.setContactClosed(false);
        ctx.goTo(4);
        return [...warn, ok('Connection established. Available for full-time · remote.', 'green')];
      }
      if (args.includes('--close')) {
        ctx.setContactClosed(true);
        return [...warn, ok('Connection closed — contact section unmounted. (run `contact --open` to reconnect)', 'yellow')];
      }
      return [
        ...warn,
        ok(`email      ${LINKS.email.replace('mailto:', '')}`, 'cyan'),
        ok(`github     ${LINKS.github.replace('https://', '')}`, 'cyan'),
        ok(`linkedin   ${LINKS.linkedin.replace('https://', '')}`, 'cyan'),
        ok('❯ contact --open to jump to the section · --close to hang up', 'muted'),
      ];
    }

    case 'email':
      ctx.openUrl(mailto('terminal · email', ctx.lang));
      return [...warnArgs(args), ok('opening mail client…', 'cyan')];

    case 'github':
      ctx.openUrl(LINKS.github);
      return [...warnArgs(args), ok('opening github.com/bromscandium…', 'cyan')];

    case 'linkedin':
      ctx.openUrl(LINKS.linkedin);
      return [...warnArgs(args), ok('opening linkedin.com/in/yaroslav-yeromenko…', 'cyan')];

    case 'man':
      ctx.openHelp();
      return [...warnArgs(args), ok('opening keybindings…', 'cyan')];

    case 'whoami': {
      const warn = warnArgs(args, ['-v', '--verbose']);
      if (args.includes('--verbose') || args.includes('-v')) {
        return [
          ...warn,
          ok('yaroslav yeromenko · full-stack engineer'),
          ok('prague · remote · open to full-time', 'muted'),
          ok('stack: React · Next.js · Python · FastAPI · Docker', 'muted'),
          ok(`4+ yrs · ${PROJECT_COUNT} projects · 10+ hackathons · 1.5k+ commits`, 'muted'),
        ];
      }
      return [...warn, ok('yaroslav')];
    }

    case 'status':
      return [...warnArgs(args), workStatus()];

    case 'neofetch':
      return [...warnArgs(args), ...NEOFETCH.map((t) => ok(t, 'accent'))];

    case 'echo': {
      if (args.length === 1 && args[0] === '$FLAG') {
        return [ok(CTF_BEACON, 'green'), ok('# encoded — peel the layers: base64, then rot13.', 'muted')];
      }
      const vars: Record<string, string> = { $USER: 'yaroslav', $SHELL: `/bin/${SHELL}`, $HOME: '/home/yaroslav', $PWD: '/home/yaroslav/portfolio' };
      return [ok(args.map((a) => vars[a] ?? a).join(' '))];
    }

    case 'flag': {
      const guess = args.join(' ').trim();
      if (!guess) return [ok('flag: missing operand', 'error')];
      if (guess.toLowerCase() === CTF_DECOY.toLowerCase()) {
        return [ok('flag: that is the bait. 🐟 too easy — the real one is not a file you can `cat`. keep digging.', 'yellow')];
      }
      if (guess.toLowerCase() === CTF_FLAG.toLowerCase()) {
        return [
          ok('  ┌────────────────────────────────┐', 'green'),
          ok('  │  ✓ flag captured — well played.  │', 'green'),
          ok('  └────────────────────────────────┘', 'green'),
          ok('reading between the lines is exactly what I hire for.', 'muted'),
          ok('mention "arch wizard" in your message and you have my attention → `sudo hire`.', 'yellow'),
        ];
      }
      return [ok(`flag: nope — "${guess}" is not it. keep digging.`, 'error')];
    }

    case 'sudo':
      if (arg.startsWith('hire')) {
        ctx.openUrl(mailto('terminal · sudo hire', ctx.lang));
        return [ok('[sudo] password for recruiter: ********', 'muted'), ok('✓ access granted. opening mail draft…', 'green')];
      }
      if (args[0] === 'pacman') return pacman(args.slice(1));
      return [ok(`${args[0] ?? ''}: Permission denied (nice try)`, 'error')];

    case 'reject-me':
      return [ok('reject-me: permission denied. try with sudo (sudo reject-me)', 'error')];

    case 'pacman':
      return [ok('error: you cannot perform this operation unless you are root. (try `sudo pacman -Syu`)', 'error')];

    case 'yay':
    case 'paru':
      return [...warnArgs(args), ok(`${cmd}: nothing to do — the AUR is already perfect here`, 'muted')];

    case 'vim':
      return [ok("you're stuck in vim now. try :q! … just kidding. (Esc, then close)", 'yellow')];

    case 'rm':
      if (arg.includes('-rf') && arg.includes('/')) return [ok('rm: it is a good day to NOT delete everything. :)', 'yellow')];
      return [ok('rm: missing operand', 'error')];

    case 'mkdir': {
      const name = args.find((a) => !a.startsWith('-'));
      if (!name) return [ok('mkdir: missing operand', 'error')];
      return [...warnArgs(args, ['-p'], Infinity), ok(`mkdir: cannot create directory '${name}': Read-only filesystem (this portfolio is immutable)`, 'error')];
    }

    case 'touch': {
      const name = args.find((a) => !a.startsWith('-'));
      if (!name) return [ok('touch: missing file operand', 'error')];
      return [...warnArgs(args, [], Infinity), ok(`touch: cannot touch '${name}': Read-only filesystem (nice try :))`, 'error')];
    }

    case 'ps':
      return [
        ...warnArgs(args, ['-e', '-f', '-a', '-u', '-x', '-ef', '-aux']),
        ok('  PID TTY          TIME CMD', 'muted'),
        ok(` 1337 pts/0    04:00:00 ${SHELL}`),
        ok(' 2026 pts/0    00:04:20 portfolio'),
        ok(' 9001 pts/0    00:00:01 coffee --refill'),
      ];

    case 'top':
    case 'htop':
      return [
        ...warnArgs(args),
        ok('Tasks: 3 total, 1 running · load average: 0.19 0.42 0.69', 'muted'),
        ok('  PID  %CPU  %MEM  COMMAND'),
        ok(' 2026  4.0   1.4   portfolio'),
        ok(' 9001  0.1   0.0   coffee'),
        ok('  q to quit (or just Esc)', 'muted'),
      ];

    case 'ping': {
      const positional = args.filter((a) => !a.startsWith('-'));
      const host = positional[positional.length - 1] ?? 'localhost';
      return [...warnArgs(args, ['-c', '-i', '-t', '-4', '-6'], Infinity), ok(`PING ${host}: 64 bytes · time=0.42 ms · always reachable`, 'green')];
    }

    case 'curl':
    case 'wget':
      return [ok(`${cmd}: try \`open <project> --live\` or \`github\` instead :)`, 'muted')];

    default:
      return [ok(`${SHELL}: command not found: ${cmd}`, 'error')];
  }
};
