import type { Counter } from '../types';
import { PUBLIC_PROJECT_COUNT } from './projectCount';

export const counters: Counter[] = [
  { n: '4+', key: 'years' },
  { n: String(PUBLIC_PROJECT_COUNT), key: 'projects' },
  { n: '1.5k+', key: 'contributions' },
];
