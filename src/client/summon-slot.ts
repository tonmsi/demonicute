import type { CardInstance } from '../shared/game.js';

/** Keep an explicit valid choice; otherwise prefer the first legal empty Slot. */
export function preferredSummonSlot(legalSlots: readonly number[], piles: readonly (readonly CardInstance[])[], selected?: number): number | undefined {
  if (selected !== undefined && legalSlots.includes(selected)) return selected;
  return legalSlots.find(slot => (piles[slot]?.length ?? 0) === 0) ?? legalSlots[0];
}
