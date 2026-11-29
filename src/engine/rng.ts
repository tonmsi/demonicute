/** Single reproducible random stream for setup, author effects and private random transfers. */
export function random(state: { rngState: number }): number {
  state.rngState = (state.rngState + 0x6d2b79f5) >>> 0;
  let value = state.rngState;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
}
export function shuffle<T>(cards: T[], state: { rngState: number }): T[] {
  for (let index = cards.length - 1; index > 0; index--) {
    const other = Math.floor(random(state) * (index + 1));
    [cards[index], cards[other]] = [cards[other], cards[index]];
  }
  return cards;
}
