import type { BossView } from './game.js';

export const BOSS_ELEMENTS = ['Etere', 'Acqua', 'Fuoco', 'Terra', 'Aria'] as const;

/** The fixed elemental seats receive different printed values as the Boss turns. */
export function bossSideIndex(boss: BossView, element?: string, orientation = boss.orientation): number {
  if (boss.id.startsWith('ale-boss-')) {
    const printedIndex = element === boss.element ? 0 : boss.sides.findIndex(side => side.secondaryElements.includes(element ?? ''));
    return ((Math.max(0, printedIndex) - orientation) % boss.sides.length + boss.sides.length) % boss.sides.length;
  }
  const playerIndex = BOSS_ELEMENTS.findIndex(value => value === element);
  const index = boss.provisional && playerIndex >= 0 ? playerIndex - orientation : orientation;
  return ((index % boss.sides.length) + boss.sides.length) % boss.sides.length;
}
