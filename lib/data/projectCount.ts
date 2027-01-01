import { portfolio } from './portfolio';

export const PROJECT_COUNT = portfolio.length;
export const PUBLIC_PROJECT_COUNT = portfolio.filter((p) => Boolean(p.github || p.live || p.links?.length)).length;
