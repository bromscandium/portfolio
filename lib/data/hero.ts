import type { PromptTool } from '../types';

export const heroPrompt: PromptTool[] = [
  { icon: '🍞︎', name: 'next', version: '16.5.3', color: 'text-fg' },
  { icon: '🐍︎', name: 'py', version: '3.15.3', color: 'text-yellow' },
  { icon: '🐳︎', name: 'docker', version: '29.10.2', color: 'text-cyan-img' },
];

export const heroRole = ['Next.js', 'Python', 'Docker'];
