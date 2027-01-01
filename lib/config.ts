export const TERMINAL_ROOT = '~/portfolio';

export const SHELL = 'zsh';

export const SEPARATOR = '|';

export const LOCATION = {
  en: `Prague, Czech Republic ${SEPARATOR} Remote`,
  uk: `Прага, Чехія ${SEPARATOR} Remote`,
} as const;

export const GITHUB_USER = 'bromscandium';

export const HOST = 'bromscandium.com';

export const SITE_URL = `https://${HOST}`;

export const CTF_FLAG = 'flag{arch_wizard_hire_me}';
export const CTF_DECOY = 'flag{th1s_1s_ba1t_keep_digging}';
export const CTF_BEACON = 'c3ludHtuZXB1X2p2bW5lcV91dmVyX3pyfQ==';

export const MACHINE = {
  os: 'Arch Linux',
  cpu: 'AMD Ryzen 7 250',
  threads: 16,
  gpu: 'NVIDIA RTX 5060 Laptop',
  vram: '8 GB',
  ram: '24 GiB DDR5',
};

export const LINKS = {
  email: 'mailto:yy@bromscandium.com',
  github: `https://github.com/${GITHUB_USER}`,
  linkedin: 'https://www.linkedin.com/in/yaroslav-yeromenko/',
};

export const REPO_URL = `${LINKS.github}/portfolio`;

export const prUrl = (n: number): string => `${REPO_URL}/pull/${n}`;

export const SECTION_LABELS = ['Intro', 'Experience', 'Skills', 'Projects', 'Contact'] as const;

export const ARCH_LOGO = `      /\\
     /  \\
    /    \\
   /      \\
  /   ..   \\
 /   |  |   \\
/_-\`\`    \`\`-_\\`;
