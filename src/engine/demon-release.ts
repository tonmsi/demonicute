import { CARD_DEFINITIONS } from '../content/catalog.js';
import type { GameState, PlayerState } from './index.js';

/** Release removes only the active top; KUKEGEN retains its printed exception. */
export function releaseActiveDemonMutable(state: GameState, player: PlayerState, cardId: string) {
  const slot = player.piles.findIndex(pile => pile.at(-1)?.instanceId === cardId);
  if (slot < 0) throw new Error('Only an active Demon can be released.');
  const card = player.piles[slot].pop()!;
  const returnsToLimbo = CARD_DEFINITIONS[card.definitionId].effect === 'author-kukegen';
  (returnsToLimbo ? state.limbo : state.invocations).push(card);
  return { card, slot, returnsToLimbo };
}
