import { LOCATION, SEPARATOR, TERMINAL_ROOT } from './config';
import { skillMap } from './data/skills';
import { STATUS_HASH, statusCopy } from './data/status';
import type { Combo, Lang, Mode, Theme } from './modes';
import { LOCALE_LABEL, MODE_META, MODES, splitCombo, THEME_LABEL, THEMES } from './modes';
import type { JobCopy, Option } from './types';

export type { Combo, Lang, Mode } from './modes';

export const comboLabel = (combo: Combo, short: boolean): string => {
  const [mode, lang] = splitCombo(combo);
  if (short) {
    const langName = lang === 'uk' ? 'українська' : 'english';
    return `${MODE_META[mode].label[lang]} ${SEPARATOR} ${langName}`;
  }
  if (mode === 'dev') return `${TERMINAL_ROOT} ${SEPARATOR} ${MODE_META.dev.label[lang]}`;
  return lang === 'uk' ? 'портфоліо' : 'portfolio';
};

export interface Strings {
  navRoot: string;
  navNames: string[];
  heroName: [string, string];
  roleWord: string;
  statement: string;
  location: string;
  stmtColor: string;
  counterLabels: Record<'years' | 'projects' | 'hackathons' | 'contributions', string>;
  btnWork: string;
  btnContact: string;
  hExp: string;
  hSkills: string;
  hWork: string;
  hContact: string;
  hEdu: string;
  hHacks: string;
  skillsNote: string;
  contactNote: string;
  privateNote: string;
  workHint: string;
  catLabels: Option[];
  catBadge: Record<string, string>;
  projectDesc: (id: number) => string[];
  jobCopy: (hash: string) => JobCopy;
  regionName: (region: string) => string;
  yLabel: (y: number) => string;
  regionStatus: (maxY: number) => string;
  projCount: (n: number) => string;
  moreBtn: (n: number) => string;
  modalPath: (title: string, slug: string) => string;
  langValue: (hovering: boolean) => string;
  viewValue: (hovering: boolean) => string;
  themeValue: (theme: Theme, hovering: boolean) => string;
  lastUpdated: (iso: string) => string;
}

const regionUk: Record<string, string> = {
  Frontend: 'Фронтенд',
  Backend: 'Бекенд',
  Data: 'Дані',
  DevOps: 'DevOps',
  Testing: 'Тестування',
};

export const getStrings = (mode: Mode, lang: Lang): Strings => {
  const human = mode === 'human';
  const uk = lang === 'uk';

  return {
    navRoot: human ? (uk ? 'Портфоліо' : 'Portfolio') : TERMINAL_ROOT,
    navNames: human && uk ? ['вступ', 'досвід', 'стек', 'проєкти', 'контакти'] : ['intro', 'experience', 'skills', 'projects', 'contact'],
    heroName: uk ? ['ЯРОСЛАВ', 'ЄРЬОМЕНКО'] : ['YAROSLAV', 'YEROMENKO'],
    roleWord: uk ? 'FULL-STACK ІНЖЕНЕР' : 'FULL-STACK ENGINEER',
    statement:
      (human ? '' : '# ') +
      (uk
        ? '4+ роки будую масштабовані продукти від початку до кінця: React/Next.js, Python/FastAPI, автоматизовані DevOps-деплої. B2B E-commerce, НГО, LLM-системи.'
        : '4+ years shipping scalable products end-to-end: React/Next.js, Python/FastAPI, automated DevOps. B2B E-commerce, NGOs, LLM systems.'),
    location: LOCATION[lang],
    stmtColor: human ? 'var(--color-text)' : 'color-mix(in srgb, var(--color-green) 35%, var(--color-fg-6))',
    counterLabels: {
      years: uk ? 'роки досвіду' : 'yrs experience',
      projects: uk ? 'публічних проєктів' : 'public projects',
      hackathons: uk ? 'хакатонів' : 'hackathons',
      contributions: uk ? 'контрибуцій' : 'contributions',
    },
    btnWork: human ? (uk ? 'Дивитись проєкти' : 'View projects') : 'cd ~/projects',
    btnContact: human ? (uk ? 'Звʼязатися' : 'Contact me') : 'contact --open',
    hExp: uk ? 'Досвід' : 'Experience',
    hSkills: uk ? 'Навички' : 'Skills',
    hWork: uk ? 'Проєкти' : 'Projects',
    hContact: uk ? 'Контакти' : 'Contact',
    hEdu: uk ? 'ОСВІТА' : 'EDUCATION',
    hHacks: uk ? 'ХАКАТОНИ' : 'HACKATHONS',
    skillsNote: human ? '' : uk ? `${skillMap.length} контейнерів запущено` : `${skillMap.length} containers running`,
    contactNote:
      (human ? '' : uk ? 'Зʼєднання встановлено. ' : 'Connection established. ') +
      (uk ? `Відкритий до full-time ${SEPARATOR} remote.` : `Available for full-time ${SEPARATOR} remote.`),
    privateNote: uk ? '// приватний проєкт — без публічних лінків' : '// private build — no public links',
    workHint: human
      ? uk
        ? 'наведіть курсор на вікно — воно відкриється'
        : 'hover a window to view more'
      : uk
        ? '// наведіть курсор на вікно й потримайте — воно відкриється'
        : '// hover a window to view more',
    catLabels: human
      ? uk
        ? [
            { key: 'all', label: 'Всі' },
            { key: 'professional', label: 'Комерційні' },
            { key: 'hackathon', label: 'Хакатони' },
            { key: 'university', label: 'Університет' },
            { key: 'pet', label: 'Пет-проєкти' },
          ]
        : [
            { key: 'all', label: 'All' },
            { key: 'professional', label: 'Professional' },
            { key: 'hackathon', label: 'Hackathons' },
            { key: 'university', label: 'University' },
            { key: 'pet', label: 'Pet projects' },
          ]
      : [
          { key: 'all', label: '--all' },
          { key: 'professional', label: '--professional' },
          { key: 'hackathon', label: '--hackathons' },
          { key: 'university', label: '--university' },
          { key: 'pet', label: '--pet' },
        ],
    catBadge: uk
      ? { pet: 'пет', hackathon: 'хакатон', university: 'універ', professional: 'комерційний' }
      : { pet: 'pet', hackathon: 'hackathon', university: 'university', professional: 'professional' },
    projectDesc: (id: number) => PROJECT_DESC[id]?.[uk ? 'uk' : 'en'] ?? [],
    jobCopy: (hash: string) => JOB_COPY[hash]?.[uk ? 'uk' : 'en'] ?? { role: '', loc: '', summary: '', points: [] },
    regionName: (region: string) => (human ? (uk ? (regionUk[region] ?? region) : region) : `stack/${region.toLowerCase()}:latest`),
    yLabel: (y: number) => (human ? (uk ? `${y} р.` : `${y} y`) : `Up ${y.toFixed(1)}y`),
    regionStatus: (maxY: number) =>
      human ? (uk ? `${maxY} ${maxY === 1 ? 'рік' : 'роки'}` : `${maxY} ${maxY === 1 ? 'year' : 'years'}`) : `Up ${maxY} ${maxY === 1 ? 'year' : 'years'}`,
    projCount: (n: number) => (human ? `${n}${uk ? ' проєктів' : ' projects'}` : `${n} entries`),
    moreBtn: (n: number) => (human ? (uk ? `Показати ще ${n}` : `Show ${n} more`) : `more ~/projects  # +${n}`),
    modalPath: (title: string, slug: string) => (human ? `${title} ${SEPARATOR} ${uk ? 'деталі' : 'details'}` : `~/projects/${slug} ${SEPARATOR} maximized`),
    langValue: (hovering: boolean) => LOCALE_LABEL[hovering ? (uk ? 'en' : 'uk') : uk ? 'uk' : 'en'],
    lastUpdated: (iso: string) => {
      const d = iso ? new Date(iso) : new Date(0);
      if (!human) return `updated ${Math.floor(d.getTime() / 1000)}`;
      const date = d.toLocaleDateString(uk ? 'uk-UA' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
      return `${uk ? 'оновлено' : 'updated'} ${date}`;
    },
    viewValue: (hovering: boolean) => {
      const other = MODES.find((m) => m !== mode) ?? mode;
      return MODE_META[hovering ? other : mode].label[lang];
    },
    themeValue: (theme: Theme, hovering: boolean) => {
      const other = THEMES.find((t) => t !== theme) ?? theme;
      return THEME_LABEL[hovering ? other : theme][lang];
    },
  };
};

export const slugify = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

export const PROJECT_DESC: Record<number, { en: string[]; uk: string[] }> = {
  26: {
    en: [
      'A fast CLI scanner for fragment.com/gifts that lets users filter Telegram gift listings by backdrop, model, symbol, collection, and price directly from the terminal.',
      'Built in Python with uv, async HTTP requests, HTML catalog parsing, automatic retries, rate-limit detection, and table/CSV/JSON export.',
      'Replaces manual catalog browsing with reproducible filtered queries and structured exports in seconds.',
    ],
    uk: [
      'Швидкий CLI-сканер для fragment.com/gifts, який фільтрує подарунки Telegram за фоном, моделлю, символом, колекцією та ціною прямо в терміналі.',
      'Написаний на Python з uv, асинхронним HTTP-клієнтом, парсингом HTML-каталогу, автоповторами, обробкою rate-limit та експортом у таблицю, CSV або JSON.',
      'Замінює ручний перегляд каталогу швидкими фільтрованими запитами та готовим експортом даних за секунди.',
    ],
  },
  25: {
    en: [
      'A Windows audio bridge and game mod that streams your Spotify music into the in-game PocketRadio in S.T.A.L.K.E.R. 2 with live walkie-talkie sound effects.',
      'Built in Rust for real-time audio routing and DSP filtering (bandpass, overdrive, static/crackle) over VB-CABLE and Hi-Fi Cable, paired with a Lua patch for UE4SS PocketRadio.',
      'Works with the official Spotify desktop client (including free accounts), automatically switches audio devices while the game runs, and syncs play/pause, skip, and volume with in-game radio controls.',
    ],
    uk: [
      'Аудіоміст для Windows і мод, що транслює вашу музику зі Spotify у внутрішньоігрове радіо PocketRadio в S.T.A.L.K.E.R. 2 з живим ефектом рації.',
      'Написаний на Rust для маршрутизації звуку та DSP-фільтрації в реальному часі (вузька смуга, овердрайв, шум/тріск) через VB-CABLE і Hi-Fi Cable разом із Lua-патчем для UE4SS PocketRadio.',
      'Працює з офіційним клієнтом Spotify (включно з безкоштовним акаунтом), автоматично перемикає аудіопристрої під час гри та синхронізує паузу, перемикання треків і гучність із радіо в грі.',
    ],
  },
  24: {
    en: [
      'An internal cross-platform desktop app for a B2B support team to review incoming production alert queues and verify each alert against live production state.',
      'Built in Python 3.12 with uv, pywebview, boto3 for AWS checks, Intercom API for queue actions, system keychain storage, and rotating audit logs.',
      'Cuts false-positive noise and manual triage time by checking real production status before closing alerts, signing actions per engineer, and tracking closure stats accurately.',
    ],
    uk: [
      'Внутрішній кросплатформний десктопний застосунок для команди підтримки B2B-платформи, який перевіряє чергу продакшн-алертів на реальних даних перед закриттям.',
      'Побудований на Python 3.12 з uv, pywebview, boto3 для перевірок в AWS, Intercom API для роботи з чергою, системним keychain і журналами аудиту з ротацією.',
      'Прибирає шум від хибних спрацьовувань і прискорює тріаж: закриває лише реально вирішені алерти від імені інженера та веде точну статистику.',
    ],
  },
  23: {
    en: [
      'A local-first open-source personal finance tracker for Android and iOS supporting accounts, budgets, reports, recurring payments, and multi-currency.',
      'Built with Expo, React Native, strict TypeScript, SQLite + Drizzle ORM live queries, custom Kotlin native modules, Monobank/Binance API sync, and optional bring-your-own-key AI.',
      'Eliminates brittle bank notification parsers where real APIs exist, keeps all financial data and keys on-device with integer micro-unit accounting, and ships with full unit, DB, component, and Maestro e2e test coverage.',
    ],
    uk: [
      'Local-first open-source трекер особистих фінансів для Android та iOS із рахунками, бюджетами, звітами, регулярними платежами та мультивалютністю.',
      'Побудований на Expo, React Native, строгому TypeScript, SQLite + live-запитах Drizzle ORM, власних Kotlin-модулях, синхронізації через API Monobank/Binance та опціональному BYOK AI.',
      'Замінює ламкі парсери сповіщень на прямі банківські API, тримає всі дані й ключі локально на пристрої з цілочисельним обліком мікроодиниць і покритий unit-, DB-, компонентними та Maestro e2e тестами.',
    ],
  },
  22: {
    en: [
      'A real-time multiplayer workshop simulation platform built for a civil-society event in Brussels, with a live facilitator console and automated personal PDF reports.',
      'Built with Next.js 16, React 19, Bun, strict TypeScript, PostgreSQL (with an in-memory fallback), HMAC-signed cookies, @react-pdf/renderer, Docker, and Railway.',
      'Runs deterministic timed sessions for participants with zero personal-data storage and can operate reliably even from a single laptop over a local hotspot.',
    ],
    uk: [
      'Платформа для групових тренінг-симуляцій у реальному часі для воркшопу в Брюсселі з живою консоллю ведучого та автоматичними персональними PDF-звітами.',
      'Побудована на Next.js 16, React 19, Bun, строгому TypeScript, PostgreSQL (з in-memory fallback), HMAC-підписаних cookies, @react-pdf/renderer, Docker і Railway.',
      'Забезпечує детерміновані сесії з таймером без збереження персональних даних і може автономно працювати навіть з одного ноутбука через хотспот.',
    ],
  },
  21: {
    en: [
      'A multi-language full-stack quiz platform with dynamic workflows and real-time analytics dashboards built during the Meduzzen engineering internship.',
      'Uses Next.js 16, Redux Toolkit, MUI, and Auth0 on the frontend, paired with a modular FastAPI backend (Unit of Work pattern), PostgreSQL, Redis, Docker, and AWS CI/CD.',
      'Delivers end-to-end user authentication, live quiz tracking, and automated testing via Pytest and Jest.',
    ],
    uk: [
      'Багатомовна full-stack платформа для квізів із динамічними сценаріями та аналітичними дашбордами в реальному часі, створена під час стажування в Meduzzen.',
      'Використовує Next.js 16, Redux Toolkit, MUI та Auth0 на фронтенді й модульний FastAPI бекенд (Unit of Work), PostgreSQL, Redis, Docker та AWS CI/CD.',
      'Забезпечує автентифікацію, відстеження результатів у реальному часі та автоматизоване тестування через Pytest і Jest.',
    ],
  },
  19: {
    en: [
      'A custom signal-based TypeScript UI framework built for a bachelor thesis, combining Vue-style reactivity, JSX virtual DOM diffing, and file-based routing.',
      'Uses TypeScript, Proxy reactivity primitives, a custom JSX runtime, and a Vite plugin with HMR in a modular monorepo.',
      'Benchmarked head-to-head by rebuilding the same demo application in BromiumJS, React, Vue, and Angular to measure bundle size and rendering behavior.',
    ],
    uk: [
      'Власний реактивний UI-фреймворк на TypeScript для бакалаврської роботи, що поєднує проксі-реактивність, JSX із віртуальним DOM і файлову маршрутизацію.',
      'Використовує TypeScript, примітиви реактивності на Proxy, власний JSX-рантайм і Vite-плагін з HMR у модульному монорепозиторії.',
      'Протестований у прямому порівнянні: той самий демо-сайт реалізовано на BromiumJS, React, Vue та Angular для оцінки розміру бандла й швидкодії.',
    ],
  },
  16: {
    en: [
      'A collaborative OSINT and market-analysis platform built at a hackathon to track blockchain activity and web-based intelligence.',
      'Uses Next.js 15, FastAPI, Python, Celery, TimescaleDB, Redis, and pandas for scraping, background ingestion, and time-series analysis.',
      'Automates large-dataset collection and turns raw trading/holder signals into structured investigative reports and live metrics.',
    ],
    uk: [
      'Платформа OSINT і ринкового аналізу, створена в команді на хакатоні для відстеження блокчейн-активності та веб-розвідки.',
      'Використовує Next.js 15, FastAPI, Python, Celery, TimescaleDB, Redis і pandas для збору даних, фонових черг і аналізу часових рядів.',
      'Автоматизує обробку великих датасетів і перетворює сирі сигнали активності на структуровані звіти та метрики в реальному часі.',
    ],
  },
  15: {
    en: [
      'A corporate web platform for a legal consulting firm, rebuilt from a legacy WordPress site into a decoupled modern frontend.',
      'Uses Next.js, GraphQL, Node.js, Docker, and Headless WordPress so editors keep their familiar CMS while the frontend serves fast static/SSR pages.',
      'Doubled monthly organic traffic from 500 to 1,000 users through faster page loads, Core Web Vitals fixes, and technical SEO improvements.',
    ],
    uk: [
      'Корпоративна веб-платформа для юридичного консалтингу, повністю перенесена зі старого WordPress на сучасний розділений фронтенд.',
      'Використовує Next.js, GraphQL, Node.js, Docker і Headless WordPress: редактори працюють у звичному CMS, а фронтенд віддає швидкі сторінки.',
      'Подвоїла місячний органічний трафік із 500 до 1 000 користувачів завдяки оптимізації швидкості завантаження, Core Web Vitals і технічного SEO.',
    ],
  },
  13: {
    en: [
      'A no-code AI agent builder prototype for small and medium businesses to configure and deploy customer-facing chat workflows.',
      'Uses Next.js, Python, FastAPI, PostgreSQL, Docker, and OpenAI APIs integrated with WhatsApp, Instagram, and web chat widgets.',
      'Automates repetitive customer inquiries and basic intake tasks without requiring custom engineering per business.',
    ],
    uk: [
      'Прототип платформи для малого й середнього бізнесу, що дозволяє налаштовувати та запускати клієнтських AI-агентів без розробки з нуля.',
      'Використовує Next.js, Python, FastAPI, PostgreSQL, Docker і OpenAI API з інтеграціями у WhatsApp, Instagram та веб-чат.',
      'Автоматизує типові звернення клієнтів і первинну обробку запитів без окремої кастомної розробки під кожен бізнес.',
    ],
  },
  10: {
    en: [
      'A decentralized real-estate tokenization and auction marketplace that won the EURØP Challenge track at the ETH Bratislava hackathon.',
      'Uses React, Python/FastAPI, Solidity smart contracts on Sepolia, MetaMask wallet integration, and MapLibre interactive maps.',
      'Demonstrates end-to-end on-chain property listing, bidding, and ownership transfer with lower intermediary overhead.',
    ],
    uk: [
      'Децентралізований маркетплейс токенізації та аукціонів нерухомості, який переміг у треку EURØP Challenge на хакатоні ETH Bratislava.',
      'Використовує React, Python/FastAPI, смартконтракти Solidity в мережі Sepolia, інтеграцію MetaMask та інтерактивні карти MapLibre.',
      'Демонструє повний цикл лістингу, ставок і передачі права власності ончейн без зайвих посередників.',
    ],
  },
  4: {
    en: [
      'An interactive developer portfolio styled as a Linux terminal with both developer (CLI/filesystem) and human-readable views.',
      'Built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zustand, and Bun, deployed as a static export on GitHub Pages.',
      'Presents projects, work history, skills, and live GitHub activity in a fast single-page interface without backend overhead.',
    ],
    uk: [
      'Інтерактивне портфоліо розробника у стилі Linux-термінала з двома режимами: CLI/файлова система для розробників і звичайний вигляд.',
      'Побудоване на Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zustand і Bun, деплоїться як статичний експорт на GitHub Pages.',
      'Показує проєкти, досвід, навички й живу активність GitHub у швидкому односторінковому інтерфейсі без бекенду.',
    ],
  },
  3: {
    en: [
      'An async Telegram community bot and fine-tuned LLM engine built for a university student community to handle moderation, schedules, and contextual Q&A.',
      'Uses Python, python-telegram-bot, FastAPI, PostgreSQL/pgvector, Tortoise ORM, Redis, PyTorch, and QLoRA/ORPO fine-tuning on Gemma in Docker.',
      'Automates group moderation (homoglyph/leetspeak filtering, warnings) and answers recurring student questions using custom domain data.',
    ],
    uk: [
      'Асинхронний Telegram-бот і доточений LLM-рушій для університетської спільноти, який закриває модерацію, розклад і контекстні відповіді в чаті.',
      'Використовує Python, python-telegram-bot, FastAPI, PostgreSQL/pgvector, Tortoise ORM, Redis, PyTorch і QLoRA/ORPO fine-tuning на Gemma в Docker.',
      'Автоматизує модерацію чату (фільтрація гомогліфів/leetspeak, попередження) та відповідає на типові студентські запитання на основі локальних даних.',
    ],
  },
  1: {
    en: [
      'An organizational web hub for Promote Ukraine showcasing NGO initiatives, cultural events, and community programs.',
      'Built on Wix Studio so non-technical coordinators can publish events and pages independently.',
      'Centralizes public outreach and partner information across multiple European advocacy campaigns.',
    ],
    uk: [
      'Організаційний веб-хаб для Promote Ukraine із проєктами, культурними подіями та програмами спільноти.',
      'Зроблений на Wix Studio, щоб нетехнічні координатори могли самостійно публікувати події й сторінки.',
      'Обʼєднує публічну комунікацію та інформацію для партнерів у межах європейських адвокаційних кампаній.',
    ],
  },
};

export const JOB_COPY: Record<string, { en: JobCopy; uk: JobCopy }> = {
  [STATUS_HASH]: statusCopy,
  b6e2c11: {
    en: {
      role: 'Production & Integration Engineer (Support)',
      loc: 'Remote',
      summary:
        'Owned customer-facing production diagnostics, live ERP/integration hotfixes, internal triage tooling, and AI support workflows for a B2B E-commerce platform.',
      points: [
        'Client-Facing Diagnostics & Hotfixing: Worked directly with B2B customers during live incidents, tracing Django/Python and ERP order-exporter failures from AWS CloudWatch logs to reviewed PR hotfixes.',
        'Alert Triage & Internal Tooling: Partnered with engineering to cut noisy false-positive alerts and co-built a Python desktop triage app (pywebview, boto3, Intercom API) to verify queues against live production data.',
        'AI Support Automation: Built an internal AI support bot and Claude Code workflows connected to AWS, Redash, Slack, and GitHub to automate routine tickets and speed up shift handoffs.',
        'Data Parity & System Health: Monitored platform health in Grafana and ran SQL parity checks in Redash across PostgreSQL and Redis to isolate and resolve customer data-sync drift.',
      ],
    },
    uk: {
      role: 'Production & Integration Engineer (Support)',
      loc: 'Віддалено',
      summary: 'Клієнтська діагностика продакшену, хотфікси ERP-інтеграцій, внутрішні інструменти тріажу та AI-процеси підтримки для B2B E-commerce платформи.',
      points: [
        'Клієнтська діагностика та хотфікси: працював напряму з B2B-клієнтами під час інцидентів, відстежував збої Django/Python та ERP-експортерів від логів AWS CloudWatch до продакшн-фіксів через PR.',
        'Тріаж алертів і внутрішні інструменти: разом із командою зменшив шум хибних алертів і долучився до створення Python-застосунку (pywebview, boto3, Intercom API), який перевіряє чергу на живих даних.',
        'AI-автоматизація підтримки: побудував внутрішнього AI-бота підтримки та воркфлоу в Claude Code з інтеграцією AWS, Redash, Slack і GitHub для автоматизації рутинних тікетів.',
        'Цілісність даних і моніторинг: стежив за станом системи в Grafana і запускав SQL-перевірки в Redash по PostgreSQL та Redis, щоб усувати розсинхрон клієнтських даних.',
      ],
    },
  },
  f8ad40e: {
    en: {
      role: 'Full-Stack & Applied AI Engineer',
      loc: 'Remote',
      summary: 'Built production web platforms, local-first apps, async Python/RAG backends, and developer tools across commercial and open-source projects.',
      points: [
        'Web Migration & Performance: Migrated a legacy client platform to Next.js and Headless WordPress over GraphQL, doubling monthly organic users from 500 to 1,000 via Core Web Vitals and SEO work.',
        'LLM & RAG Infrastructure: Built a FastAPI + PostgreSQL/pgvector RAG pipeline and QLoRA/ORPO fine-tuning workflow on Gemma using custom datasets in Docker.',
        'Open-Source & Product Engineering: Built OSB (local-first finance tracker with Monobank/Binance API sync and BYOK AI), BromiumJS (custom TypeScript UI framework), and Rust/Python CLI utilities.',
      ],
    },
    uk: {
      role: 'Full-Stack & Applied AI інженер',
      loc: 'Віддалено',
      summary:
        'Розробляв веб-платформи, local-first застосунки, асинхронні Python/RAG бекенди та девелоперські інструменти для комерційних і опенсорс-проєктів.',
      points: [
        'Міграція та продуктивність: переніс клієнтський сайт зі старого WordPress на Next.js + Headless WordPress через GraphQL, подвоївши органічний трафік із 500 до 1 000 користувачів на місяць.',
        'LLM та RAG-інфраструктура: зібрав пайплайн на FastAPI + PostgreSQL/pgvector і донавчання Gemma через QLoRA/ORPO на власних датасетах у Docker.',
        'Опенсорс і продуктові інструменти: створив OSB (local-first трекер фінансів із API Monobank/Binance і BYOK AI), BromiumJS (UI-фреймворк на TypeScript) та утиліти на Rust і Python.',
      ],
    },
  },
  c76a1e2: {
    en: {
      role: 'Full-Stack Engineer Intern',
      loc: 'Remote',
      summary: 'Shipped a multi-language full-stack cloud application under senior mentorship in an Agile engineering workflow.',
      points: [
        'Frontend Engineering: Built a responsive multi-language UI with Next.js 16, Redux Toolkit, MUI, real-time analytics dashboards, and Auth0 authentication.',
        'Backend & Infrastructure: Built a modular FastAPI service (Unit of Work pattern) over PostgreSQL and Redis with Docker and automated AWS deployments via GitHub Actions.',
        'Testing & Code Quality: Participated in senior code reviews and wrote automated Pytest and Jest test suites.',
      ],
    },
    uk: {
      role: 'Full-Stack інженер (інтерн)',
      loc: 'Віддалено',
      summary: 'Розробив багатомовний full-stack хмарний застосунок під менторством сеньйорів у командному Agile-процесі.',
      points: [
        'Фронтенд: реалізував адаптивний багатомовний UI на Next.js 16, Redux Toolkit, MUI з аналітичними дашбордами в реальному часі та Auth0.',
        'Бекенд та інфраструктура: побудував модульний FastAPI-сервіс (Unit of Work) на PostgreSQL і Redis із Docker та автодеплоєм на AWS через GitHub Actions.',
        'Тестування та якість: проходив код-ревʼю сеньйорів і покривав сервіс автотестами на Pytest та Jest.',
      ],
    },
  },
  '2f2022a': {
    en: {
      role: 'Software Engineer',
      loc: 'Brussels, Belgium',
      summary: 'Partnered with non-technical teams to scope, launch, and automate production web platforms for a major European NGO.',
      points: [
        'Stakeholder-Facing Delivery: Scoped requirements directly with coordinators and launched 4 production platforms end-to-end, including Promote Ukraine, Ukrainian Civil Society Hub, and Preventia.',
        'Workflow Automation: Built a custom asset-tracking app and SharePoint/Power Platform automations with ops teams, cutting manual administrative workload by ~30%.',
      ],
    },
    uk: {
      role: 'Software Engineer',
      loc: 'Брюссель, Бельгія',
      summary: 'Працював напряму з нетехнічними командами над запуском і автоматизацією продакшн веб-платформ для великої європейської НГО.',
      points: [
        'Запуск платформ: збирав вимоги з координаторами й запустив 4 продакшн-платформи енд-ту-енд, зокрема Promote Ukraine, Ukrainian Civil Society Hub та Preventia.',
        'Автоматизація процесів: створив кастомний застосунок обліку активів і автоматизації в SharePoint / Power Platform, скоротивши ручну адмінроботу приблизно на 30%.',
      ],
    },
  },
};

export const CLOSE_COPY: Record<Lang, { title: string; q: string; desc: string; close: string; cancel: string }> = {
  en: {
    title: 'close session',
    q: 'are you sure you want to close this tab?',
    desc: 'This ends the session and asks you to pick a profile again.',
    close: 'close',
    cancel: 'cancel',
  },
  uk: {
    title: 'закрити сесію',
    q: 'справді закрити цю вкладку?',
    desc: 'Це завершить сесію і знову запропонує вибір профілю.',
    close: 'закрити',
    cancel: 'скасувати',
  },
};

export const MAILTO_COPY: Record<Lang, { subject: string; greeting: string; track: (source: string) => string }> = {
  en: {
    subject: "Let's work together",
    greeting: 'Hi Yaroslav,\n\n',
    track: (source) => `\n\n— sent from: ${source} (please keep this line — I like tracking where hires come from) —`,
  },
  uk: {
    subject: 'Попрацюймо разом',
    greeting: 'Привіт, Ярославе,\n\n',
    track: (source) => `\n\n— надіслано з: ${source} (лишіть цей рядок — цікаво відстежувати, звідки приходять) —`,
  },
};

export const HIRE_COPY: Record<
  Lang,
  {
    title: string;
    prompt: string;
    sub: string;
    yes: string;
    noLabels: string[];
    attempts: (n: number) => string;
    cancelHuman: string;
    cancelDev: string;
    clickTaunt: string;
    steps: string[];
    baited: string[];
  }
> = {
  en: {
    title: 'hire_check.sh',
    prompt: 'Sure you want to hire me?',
    sub: 'Think it through, weigh the role, the timezone, the coffee budget. This decision is final, and one of the buttons below really means it.',
    yes: 'Yes',
    noLabels: ['No', 'Nope', 'Really?', "C'mon", 'Stop it', '…'],
    attempts: (n) => `rejection attempts: ${n}`,
    cancelHuman: 'to cancel, switch to terminal mode and run `sudo reject-me`',
    cancelDev: 'to cancel, open the terminal and run `sudo reject-me`',
    clickTaunt: "haha — doesn't work anyway, the hire button is right there ;)",
    steps: ['processing rejection…', 'reject-me: operation not permitted.'],
    baited: ['heh, the bait worked.', 'opening the draft…'],
  },
  uk: {
    title: 'hire_check.sh',
    prompt: 'Точно хочете найняти мене?',
    sub: 'Зважте все: роль, часовий пояс, бюджет на каву. Рішення остаточне, і одна з кнопок унизу справді це підтверджує.',
    yes: 'Так',
    noLabels: ['Ні', 'Ні-ні', 'Серйозно?', 'Ну куди ви', 'Годі', '…'],
    attempts: (n) => `спроб відмовитись: ${n}`,
    cancelHuman: 'щоб відмінити, перейдіть у термінальний режим і пропишіть `sudo reject-me`',
    cancelDev: 'щоб відмінити, відкрийте термінал і пропишіть `sudo reject-me`',
    clickTaunt: 'ха-ха, все одно не працює — кнопка «найняти» ось тут ;)',
    steps: ['опрацювання відмови…', 'reject-me: операцію не дозволено.'],
    baited: ['хах, байт працював.', 'відкриваю чернетку…'],
  },
};

export const PICKER_COPY: Record<Lang, { title: string; who: string; locale: string; note: string }> = {
  en: {
    title: 'select session view',
    who: 'choose a view',
    locale: 'locale',
    note: '// switch anytime with + in the tab bar',
  },
  uk: {
    title: 'вибір вигляду сесії',
    who: 'оберіть вигляд',
    locale: 'локаль',
    note: '// змінити будь-коли через + у таб-барі',
  },
};
