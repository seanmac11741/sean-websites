/**
 * The Tools catalogue: the tools Sean built, in the order the homepage Tools
 * section and `/tools` show them. Both pages render a Tool Card per entry.
 */

/**
 * Which live preview a Tool Card mounts into its preview area: `cube` (Speed
 * Cubing), `royale` (RPS Royale) or `stars` (Flowstate Timer).
 */
export const PREVIEW_KINDS = ['cube', 'royale', 'stars'] as const;
export type PreviewKind = (typeof PREVIEW_KINDS)[number];

export type Tool = {
  name: string;
  /** The tool's page, under /tools/. */
  href: string;
  /** One line, shown under the name. */
  description: string;
  preview: PreviewKind;
};

export const TOOLS: readonly Tool[] = [
  {
    name: 'Flowstate Timer',
    href: '/tools/flowstate-timer',
    description: 'A focus and break timer under a drifting star field. Lock in, then rest — on repeat.',
    preview: 'stars',
  },
  {
    name: 'RPS Royale',
    href: '/tools/rps-royale',
    description: 'A rock, paper, scissors battle royale. Pick a fighter and watch the brawl.',
    preview: 'royale',
  },
  {
    name: 'Speed Cubing',
    href: '/tools/speed-cubing',
    description: 'A Rubik’s cube in your browser that scrambles, solves, and teaches you CFOP.',
    preview: 'cube',
  },
];
