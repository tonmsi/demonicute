import type { BossView, CardDefinition, CardInstance, GameAction, PendingEffectView } from '../shared/game.js';
import { CARD_DEFINITIONS, PRESET } from '../content/catalog.js';
import type { GameState, PlayerState } from './index.js';
import { finishEffect, queueEffect, revealInvocationMutable, resumeAleRevelationMutable, resolveAleFateMutable, activateRevealedFateMutable, type EffectTools, type PendingAuthorEffect } from './author-effects.js';
import { findPayment, resourceValue, artifactSources, artifactEffect } from './payments.js';
import { random, shuffle } from './rng.js';

export interface AleOption { id: string; label: string; cardId?: string; definitionId?: string; playerId?: string; slot?: number; bossId?: string; value?: number }
export interface AlePending { step: string; prompt: string; options: AleOption[]; selected?: string; remaining?: number; ability?: string; artifact?: CardInstance }
type Owner = Pick<PlayerState, 'piles'> & Partial<Pick<PlayerState, 'gems' | 'acquiredBosses' | 'element' | 'familiar'>>;
const def = (card: CardInstance) => CARD_DEFINITIONS[card.definitionId];
const slug = (card: CardInstance) => card.definitionId.replace(/^ale-/, '');
export const aleHas = (player: Owner, name: string): boolean => player.piles.some(pile => { const top = pile.at(-1); return top && !top.blocked && (slug(top) === name || top.aleCopiedDefinitionId === `ale-${name}`); });
export const aleHasBoss = (player: Partial<Pick<PlayerState, 'acquiredBosses'>>, name: string): boolean => Boolean(player.acquiredBosses?.some(boss => boss.id === `ale-boss-${name}`));
export const aleHandLimit = (player: Partial<Pick<PlayerState, 'acquiredBosses'>>): number => aleHasBoss(player, 'quetzy') ? 9 : PRESET.handLimit;
const handProtected = (player: PlayerState) => aleHas(player, 'banshee');
const active = (state: GameState) => state.players.flatMap(owner => owner.piles.flatMap((pile, slot) => pile.at(-1) && !pile.at(-1)!.blocked ? [{ owner, card: pile.at(-1)!, slot }] : []));
const cardOptions = (cards: CardInstance[]): AleOption[] => cards.map(card => ({ id: card.instanceId, label: def(card).name, cardId: card.instanceId, definitionId: card.definitionId }));
const playerOptions = (players: PlayerState[]): AleOption[] => players.map(player => ({ id: player.id, label: player.name, playerId: player.id }));
const activeOptions = (state: GameState, filter: (owner: PlayerState, card: CardInstance) => boolean = () => true) => active(state).filter(({ owner, card }) => filter(owner, card)).map(({ owner, card, slot }) => ({ id: card.instanceId, label: `${def(card).name} · ${owner.name} · Pila ${slot + 1}`, cardId: card.instanceId, definitionId: card.definitionId, playerId: owner.id, slot }));
const bosses = (state: GameState): AleOption[] => state.players.flatMap(player => (player.acquiredBosses ?? []).map(boss => ({ id: boss.id, label: `${boss.name} · ${player.name}`, bossId: boss.id, playerId: player.id })));
const skip: AleOption = { id: 'skip', label: 'Non usare' };
function emit(state: GameState, player: PlayerState, text: string, now: number): void {
  state.events.push({ id: `event-${state.events.length + 1}`, version: state.version, type: 'aleEffect', text, actorId: player.id, timestamp: now });
}
function ask(state: GameState, player: PlayerState, source: CardInstance, step: string, prompt: string, options: AleOption[], extra: Partial<AlePending> = {}): void {
  if (!options.length) return;
  queueEffect(state, { actorId: player.id, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: 'ale-choice', ale: { step, prompt, options, ...extra } });
}
/** Queued triggers must use current zones, never an earlier hand snapshot. */
export function availableAleOptions(state: GameState, effect: PendingAuthorEffect): AleOption[] {
  const pending = effect.ale; const player = state.players.find(p => p.id === effect.actorId);
  if (!pending || !player) return [];
  const optional = pending.options.some(o => o.id === 'skip') ? [skip] : [];
  if (['discard','el-coco-discard','huli-discard','jakalope-return','boss-astaroth-give'].includes(pending.step)) return [...cardOptions(player.hand), ...optional];
  if (pending.step === 'boss-mahakala') return [...cardOptions(player.hand.filter(c => def(c).category === 'magic')), ...optional];
  if (pending.step === 'ziz-discard') return cardOptions(player.hand.filter(c => hasElement(c,'Aria')));
  if (pending.step === 'boss-cipactli') return state.discard.length ? [...cardOptions(player.hand), ...optional] : optional;
  const inCards = (cards: CardInstance[], id: string) => cards.some(c => c.instanceId === id);
  const hands = state.players.flatMap(p => p.hand);
  return pending.options.filter(option => {
    if (option.id === 'skip' || option.id === 'no') return true;
    if (pending.step === 'optional-draw') return state.supply.length > 0 && player.hand.length < aleHandLimit(player);
    if (['forced-place','place-limbo'].includes(pending.step)) return inCards(state.limbo,pending.selected ?? '');
    if (['ora','fate-offer','ora-anello','fate-anello','anello-place'].includes(pending.step)) return inCards(state.limbo,pending.selected ?? '');
    if (pending.step === 'rotate') return Boolean(state.boss);
    if (option.cardId) {
      if (pending.step === 'wake') return state.players.some(p => [...p.piles.flat(), ...(p.familiar ? [p.familiar] : [])].some(c => c.instanceId === option.cardId && c.blocked));
      if (['recover','artifact-recover'].includes(pending.step)) return inCards(state.discard,option.cardId);
      if (['jakalope-take','search-shifter','yowie-deck'].includes(pending.step)) return inCards(state.supply,option.cardId);
      if (pending.step === 'sibilla') return inCards(state.supply.slice(0,2),option.cardId);
      if (pending.step === 'swap-deck') return inCards(state.invocations,option.cardId);
      if (pending.step === 'beleth') return inCards(state.limbo,option.cardId);
      if (pending.step === 'aamon-steal') return Boolean(state.players.find(p => p.id === pending.selected)?.hand.some(c => c.instanceId === option.cardId));
      if (['artifact-destroy','artifact-first','artifact-second','artifact-copy'].includes(pending.step)) return state.players.some(p => p.artifact?.instanceId === option.cardId);
      if (pending.step === 'yowie-hand') return inCards(player.hand,option.cardId);
      if (pending.step === 'dullahan' || pending.step === 'orione-second' || pending.step === 'bunjip-replace') return inCards(player.piles.flat(),option.cardId) || pending.step === 'bunjip-replace' && state.players.some(p => inCards(p.piles.flat(),option.cardId!));
      return state.players.some(p => inCards(p.piles.flat(),option.cardId!)) || inCards(hands,option.cardId);
    }
    return true;
  });
}
export function alePendingView(state: GameState, viewerId: string): PendingEffectView | null {
  const effect = state.pendingEffect;
  if (!effect?.ale || effect.actorId !== viewerId) return null;
  return { actorId: viewerId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: 'ale-choice', prompt: effect.ale.prompt, options: [], aleChoices: availableAleOptions(state,effect).map(({ id, label, cardId, definitionId }) => ({ id, label, ...(cardId ? { cardId } : {}), ...(definitionId ? { definitionId } : {}) })) };
}
export function aleLegalChoices(state: GameState, actorId: string): GameAction[] {
  return state.pendingEffect?.actorId === actorId ? availableAleOptions(state,state.pendingEffect).map(option => ({ type: 'aleChoose' as const, choiceId: option.id })) : [];
}
export function alePassiveStars(player: Owner, pile: CardInstance[]): number {
  const card = pile.at(-1);
  if (!card || card.blocked || !card.definitionId.startsWith('ale-')) return 0;
  return [slug(card), card.aleCopiedDefinitionId?.replace(/^ale-/, '')].reduce((total, effect) => total + (effect === 'moloch' ? player.gems?.length ?? 0 : effect === 'ryutou' ? player.piles.filter(p => p.at(-1) && !p.at(-1)!.blocked && def(p.at(-1)!).stars === 1).length : 0), 0);
}
export function aleFamiliarDiscount(player: Pick<PlayerState, 'familiar'>, definition: CardDefinition, use?: boolean): CardDefinition {
  if (!use || !player.familiar || player.familiar.blocked) return definition;
  const element = def(player.familiar).element;
  const eligible = element === 'Etere' || definition.costRequirement?.element === element;
  return { ...definition, cost: Math.max(0, definition.cost - 3), ...(definition.costRequirement ? { costRequirement: { ...definition.costRequirement, minimum: Math.max(0, definition.costRequirement.minimum - (eligible ? 3 : 0)) } } : {}) };
}
function draw(state: GameState, player: PlayerState, count: number, tools: EffectTools, reveal = false): CardInstance[] {
  const cards: CardInstance[] = [];
  for (let i = 0; i < count; i++) { const next = state.supply[0]; if (!next || !tools.draw(state, player)) break; cards.push(next); }
  if (reveal) for (const card of cards) if (!state.revealedHandCardIds.includes(card.instanceId)) state.revealedHandCardIds.push(card.instanceId);
  return cards;
}
function discard(state: GameState, player: PlayerState, cardId: string): void { const i = player.hand.findIndex(card => card.instanceId === cardId); if (i >= 0) state.discard.push(...player.hand.splice(i, 1)); state.revealedHandCardIds = state.revealedHandCardIds.filter(id => id !== cardId); }
function discardPrompt(state: GameState, player: PlayerState, source: CardInstance, count: number, step = 'discard', selected?: string): void {
  if (count && player.hand.length) ask(state, player, source, step, `Scegli una carta (${count} da ${step === 'jakalope-return' ? 'rimescolare' : 'scartare'}).`, cardOptions(player.hand), { remaining: count, selected });
}
function recover(state: GameState, player: PlayerState, card: CardInstance, now: number, tools: EffectTools): void {
  const index = state.discard.findIndex(item => item.instanceId === card.instanceId); if (index < 0) return;
  player.hand.push(...state.discard.splice(index, 1));
  emit(state, player, `${player.name} recupera ${def(card).name} dagli scarti.`, now);
}
function sleep(state: GameState, owner: PlayerState, card: CardInstance, now: number): void {
  if (card.blocked) return; card.blocked = true;
  delete card.copiedEffect; delete card.copiedEffectPersistent; delete card.copiedEffectSourceId;
  emit(state, owner, `${def(card).name} si addormenta.`, now);
}
function release(state: GameState, owner: PlayerState, card: CardInstance, now: number): void {
  const pile = owner.piles.find(p => p.at(-1)?.instanceId === card.instanceId); if (!pile) return;
  pile.pop(); state.invocations.push(card); emit(state, owner, `${def(card).name} viene liberato.`, now);
}
function place(state: GameState, owner: PlayerState, card: CardInstance, slot: number, now: number, tools: EffectTools): void {
  owner.piles[slot].push(card); if (def(card).timing === 'E') applyAleAbility(state, owner, card, now, tools);
}
const slots = (player: PlayerState, force = false): AleOption[] => player.piles.flatMap((pile, slot) => force || pile.length < PRESET.pileLimit ? [{ id: `slot-${slot}`, label: `Pila ${slot + 1}`, slot }] : []);
const deckDemons = (state: GameState, filter: (card: CardInstance) => boolean) => state.invocations.filter(card => def(card).category === 'demon' && filter(card));
const uniqueCards = (cards: CardInstance[]) => cards.filter((c, i) => cards.findIndex(x => x.definitionId === c.definitionId) === i);
const elementCard = (card: CardInstance) => def(card).tribute?.kind === 'element';
const hasElement = (card: CardInstance, element: string) => (def(card).tribute?.elements ?? [def(card).element]).includes(element);

export function canActivateAle(state: GameState, player: PlayerState, card: CardInstance): boolean {
  if (def(card).timing !== 'A') return false;
  switch (slug(card)) {
    case 'kobolt': return Boolean(player.artifact) && state.supply.length > 0;
    case 'zin': return state.discard.some(elementCard);
    case 'huli': return player.hand.length > 0 && state.discard.some(c => def(c).starshifter);
    case 'ziz': return player.hand.some(c => hasElement(c, 'Aria')) && state.supply.length > 0;
    case 'boto-cor-de-rosa': return deckDemons(state, c => def(c).element === 'Acqua').length > 0;
    case 'beleth': return state.limbo.some(c => def(c).category === 'demon' && def(c).stars === 1) && slots(player).length > 0;
    case 'imp': return bosses(state).length >= 2;
    case 'dullahan': return player.piles.flat().some(c => c.instanceId !== card.instanceId && ['A', 'E'].includes(def(c).timing ?? '') && !(card.aleUsedAbilities?.turn === state.turnNumber ? card.aleUsedAbilities.definitionIds : []).includes(c.definitionId));
    case 'orione': return active(state).some(({ card: target }) => player.piles.flat().some(c => c.instanceId !== target.instanceId && def(c).element === def(target).element) && findPayment(player.hand, def(target)));
    case 'anemos': return state.invocations.some(c => def(c).category === 'demon');
    case 'aamon': return state.players.some(p => p.id !== player.id && p.hand.length && !handProtected(p));
    default: return true;
  }
}
export function applyAleAbility(state: GameState, player: PlayerState, card: CardInstance, now: number, tools: EffectTools, ability = slug(card)): void {
  const targets = (game: GameState, filter: (owner: PlayerState, card: CardInstance) => boolean = () => true) => activeOptions(game, (owner, target) => (owner.id === player.id || !artifactSources(owner).some(c => artifactEffect(c) === 'author-artifact-amuleto')) && filter(owner, target));
  emit(state, player, `${def(card).name}: attivazione ${def(card).timing ?? ''}.`, now);
  switch (ability) {
    case 'kobolt': if (player.artifact) { state.discard.push(player.artifact); player.artifact = null; draw(state, player, 2, tools); } break;
    case 'kukegen': draw(state, player, 2, tools); discardPrompt(state, player, card, 1); break;
    case 'selkie': case 'hafgufa': {
      for (let i = 0; i < (ability === 'hafgufa' ? 2 : 1) && state.discard.length; i++) recover(state, player, state.discard[Math.floor(random(state) * state.discard.length)], now, tools);
      break;
    }
    case 'jakalope': ask(state, player, card, 'jakalope-take', 'Prendi fino a 2 Elementi Terra di valore 3.', [...cardOptions(uniqueCards(state.supply.filter(c => elementCard(c) && hasElement(c, 'Terra') && resourceValue(def(c)) === 3))), skip], { remaining: 2 }); break;
    case 'kappa': { const [next] = draw(state, player, 1, tools, true); if (next && hasElement(next, 'Acqua')) ask(state, player, card, 'release-target', 'Libera un Demone attivo LV 1.', targets(state, (_o, c) => def(c).stars === 1)); break; }
    case 'zin': ask(state, player, card, 'recover', 'Prendi un Elemento dagli scarti.', cardOptions(state.discard.filter(elementCard))); break;
    case 'nue': { const [next] = draw(state, player, 1, tools, true); if (next && hasElement(next, 'Aria')) ask(state, player, card, 'steal-player', 'Scegli un Magista da cui rubare una carta casuale.', playerOptions(state.players.filter(p => p.id !== player.id && p.hand.length && !handProtected(p)))); break; }
    case 'anemos': { const slot = player.piles.findIndex(p => p.at(-1)?.instanceId === card.instanceId); release(state, player, card, now); const index = state.invocations.findIndex(c => def(c).category === 'demon'); if (index >= 0) { const [next] = state.invocations.splice(index, 1); place(state, player, next, slot, now, tools); } break; }
    case 'jinn': ask(state, player, card, 'jinn', 'Scegli un effetto.', [{ id: 'stars', label: '+2 stelle fino a fine turno' }, { id: 'draw', label: 'Pesca 2 carte' }]); break;
    case 'imp': ask(state, player, card, 'boss-first', 'Scegli il primo Boss conquistato da scambiare o sostituire.', bosses(state)); break;
    case 'basan': ask(state, player, card, 'basan', 'Questo Magista non potrà intervenire nella sfida Boss in questo turno.', playerOptions(state.players.filter(p => p.id !== player.id))); break;
    case 'gaueko': { const [next] = draw(state, player, 1, tools, true); if (next && def(next).category === 'magic') draw(state, player, 1, tools); break; }
    case 'baku': ask(state, player, card, 'baku', 'Addormenta un tuo Demone per aumentarne il livello di Baku.', targets(state, owner => owner.id === player.id)); break;
    case 'yowie': ask(state, player, card, 'yowie-hand', 'Scegli un Elemento da scambiare con uno di pari valore nel mazzo.', cardOptions(player.hand.filter(c => elementCard(c) && state.supply.some(s => elementCard(s) && resourceValue(def(s)) === resourceValue(def(c)))))); break;
    case 'badalischio': ask(state, player, card, 'sleep', 'Addormenta un Demone attivo.', targets(state)); break;
    case 'kotobuki': { const cards = draw(state, player, 2, tools, true); cards.filter(c => def(c).category === 'artifact').forEach(c => discard(state, player, c.instanceId)); break; }
    case 'boto-cor-de-rosa': ask(state, player, card, 'swap-deck', 'Scegli un Demone Acqua dal mazzo Evocazioni.', cardOptions(uniqueCards(deckDemons(state, c => def(c).element === 'Acqua')))); break;
    case 'krampus': if ((player.piles.find(p => p.some(c => c.instanceId === card.instanceId))?.length ?? 3) < 3) ask(state, player, card, 'krampus', 'Ruba un Demone attivo LV 1 e mettilo sotto Krampus.', targets(state, (owner, c) => owner.id !== player.id && def(c).stars === 1)); break;
    case 'medusa': { const [next] = draw(state, player, 1, tools, true); if (next && hasElement(next, 'Acqua')) ask(state, player, card, 'sleep', 'Addormenta un Demone. Esclusi i Magisti con più di un Demone già addormentato.', targets(state, owner => asleepCount(owner) <= 1)); break; }
    case 'windigo': ask(state, player, card, 'windigo', 'Puoi liberare un tuo Demone per aumentarne il livello di Windigo.', [...targets(state, (owner, c) => owner.id === player.id && c.instanceId !== card.instanceId), skip]); break;
    case 'arpia': state.actionsRemaining++; break;
    case 'stolas': if (state.boss) ask(state, player, card, 'stolas', 'Scegli il Boss da affrontare se lo sfidi in questo turno.', [state.boss, ...state.bossDrawPile].map(b => ({ id: b.id, bossId: b.id, label: b.name }))); break;
    case 'babi': ask(state, player, card, 'search-shifter', 'Prendi uno Spostastelle dal mazzo.', cardOptions(uniqueCards(state.supply.filter(c => def(c).starshifter)))); break;
    case 'huli': discardPrompt(state, player, card, 1, 'huli-discard'); break;
    case 'nekomata': { const pile = player.piles.find(p => p.at(-1)?.instanceId === card.instanceId); if (pile) { pile.pop(); state.invocations.push(card); shuffle(state.invocations, state); draw(state, player, 3, tools); } break; }
    case 'glasyabo': ask(state, player, card, 'glasyabo-player', 'Scegli un Magista: sarà lui a scegliere il proprio Demone da liberare.', playerOptions(state.players.filter(p => p.piles.some(pile => pile.length)))); break;
    case 'ammit': { const [next] = draw(state, player, 1, tools, true); if (next && elementCard(next)) draw(state, player, 1, tools); break; }
    case 'sibilla': ask(state, player, card, 'sibilla', 'Guarda le prime 2 carte: prendine una e lascia coperta l’altra.', cardOptions(state.supply.slice(0, 2))); break;
    case 'beleth': ask(state, player, card, 'beleth', 'Scegli un Demone LV 1 dal Limbo.', cardOptions(state.limbo.filter(c => def(c).category === 'demon' && def(c).stars === 1))); break;
    case 'aamon': ask(state, player, card, 'aamon-player', 'Guarda 3 carte casuali nella mano di un Magista.', playerOptions(state.players.filter(p => p.id !== player.id && p.hand.length && !handProtected(p)))); break;
    case 'lilith': ask(state, player, card, 'lilith-first', 'Scegli il primo Magista per lo scambio delle mani.', playerOptions(state.players.filter(p => p.id === player.id || !handProtected(p)))); break;
    case 'ziz': ask(state, player, card, 'ziz-discard', 'Scarta una carta Vento per pescare 2 carte.', cardOptions(player.hand.filter(c => hasElement(c, 'Aria')))); break;
    case 'tifone': ask(state, player, card, 'tifone-release', 'Puoi liberare un tuo Demone per far scartare un Boss conquistato.', [...targets(state, owner => owner.id === player.id), skip]); break;
    case 'bafometto': card.temporaryBaseStars = 5; break;
    case 'mammon': { while (state.supply.length && player.hand.length < aleHandLimit(player)) { const [next] = draw(state, player, 1, tools, true); if (!next || resourceValue(def(next)) >= 3) break; } break; }
    case 'orione': ask(state, player, card, 'orione-first', 'Scegli un Demone attivo di cui pagare il Tributo.', targets(state, (_owner, target) => Boolean(findPayment(player.hand, def(target))) && player.piles.flat().some(c => c.instanceId !== target.instanceId && def(c).element === def(target).element))); break;
    case 'dullahan': ask(state, player, card, 'dullahan', 'Scegli un’abilità Entrata o Azione non ancora usata da Dullahan.', cardOptions(player.piles.flat().filter(c => c.instanceId !== card.instanceId && ['E', 'A'].includes(def(c).timing ?? '') && !(card.aleUsedAbilities?.turn === state.turnNumber ? card.aleUsedAbilities.definitionIds : []).includes(c.definitionId)))); break;
    case 'sprite-imp': ask(state, player, card, 'artifact-destroy', 'Distruggi un Manufatto in gioco.', cardOptions(state.players.flatMap(p => p.artifact ? [p.artifact] : []))); break;
    case 'sprite-bannik': ask(state, player, card, 'artifact-recover', 'Prendi un Manufatto dagli scarti e giocalo.', cardOptions(state.discard.filter(c => def(c).category === 'artifact'))); break;
    case 'sprite-mazmurello': { const i = state.supply.findIndex(c => def(c).category === 'artifact'); if (i >= 0) install(state, player, state.supply.splice(i, 1)[0]); break; }
    case 'sprite-lenghelo': if (state.players.filter(p => p.artifact).length >= 2) ask(state, player, card, 'artifact-first', 'Scegli il primo Manufatto da scambiare.', cardOptions(state.players.flatMap(p => p.artifact ? [p.artifact] : []))); break;
    case 'sprite-leprecauno': ask(state, player, card, 'artifact-copy', 'Scegli un Manufatto in campo da copiare.', cardOptions(state.players.flatMap(p => p.artifact ? [p.artifact] : []))); break;
  }
}
function install(state: GameState, player: PlayerState, card: CardInstance): void { if (player.artifact) state.discard.push(player.artifact); player.artifact = card; }
export function asleepCount(player: Owner): number { return player.piles.reduce((n, p) => n + p.filter(c => c.blocked).length, 0); }
export function resolveAleChoice(state: GameState, actorId: string, choiceId: string, now: number, tools: EffectTools): void {
  const effect = state.pendingEffect!; const pending = effect.ale!;
  const option = availableAleOptions(state,effect).find(o => o.id === choiceId)!;
  const player = state.players.find(p => p.id === actorId)!;
  const source = [...state.players.flatMap(p => [...p.piles.flat(), ...(p.familiar ? [p.familiar] : [])]), ...state.invocations, ...state.limbo].find(c => c.instanceId === effect.sourceCardId) ?? { instanceId: effect.sourceCardId, definitionId: effect.sourceDefinitionId };
  const allCards = [...state.players.flatMap(p => [...p.piles.flat(), ...p.hand, ...(p.familiar ? [p.familiar] : [])]), ...state.supply, ...state.invocations, ...state.limbo, ...state.discard];
  const selected = allCards.find(c => c.instanceId === option.cardId);
  const first = allCards.find(c => c.instanceId === pending.selected);
  const owner = state.players.find(p => p.id === option.playerId);
  state.pendingEffect = null;
  if (choiceId === 'skip') { if (pending.step === 'jakalope-take') discardPrompt(state, player, source, 2 - (pending.remaining ?? 2), 'jakalope-return'); if (!state.pendingEffect) finishEffect(state); return; }
  switch (pending.step) {
    case 'optional-draw': if (player.hand.length < aleHandLimit(player)) draw(state, player, 1, tools); break;
    case 'discard': case 'el-coco-discard': case 'huli-discard': case 'ziz-discard':
      discard(state, player, option.cardId!);
      if (pending.step === 'huli-discard') ask(state, player, source, 'recover', 'Recupera uno Spostastelle dagli scarti.', cardOptions(state.discard.filter(c => def(c).starshifter)));
      else if (pending.step === 'ziz-discard') draw(state, player, 2, tools);
      else if ((pending.remaining ?? 1) > 1) discardPrompt(state, player, source, pending.remaining! - 1, pending.step);
      break;
    case 'jakalope-take': {
      if (selected) { state.supply.splice(state.supply.findIndex(c => c.instanceId === selected.instanceId), 1); player.hand.push(selected); }
      if ((pending.remaining ?? 2) > 1 && state.supply.some(c => elementCard(c) && hasElement(c, 'Terra') && resourceValue(def(c)) === 3)) ask(state, player, source, 'jakalope-take', 'Prendi il secondo Elemento oppure fermati.', [...cardOptions(uniqueCards(state.supply.filter(c => elementCard(c) && hasElement(c, 'Terra') && resourceValue(def(c)) === 3))), skip], { remaining: 1 });
      else discardPrompt(state, player, source, 3 - (pending.remaining ?? 2), 'jakalope-return'); break;
    }
    case 'jakalope-return': if (selected) { player.hand.splice(player.hand.findIndex(c => c.instanceId === selected.instanceId), 1); state.supply.push(selected); shuffle(state.supply, state); } if ((pending.remaining ?? 1) > 1) discardPrompt(state, player, source, pending.remaining! - 1, 'jakalope-return'); break;
    case 'recover': if (selected) recover(state, player, selected, now, tools); break;
    case 'search-shifter': case 'sibilla': if (selected) { state.supply.splice(state.supply.findIndex(c => c.instanceId === selected.instanceId), 1); player.hand.push(selected); } break;
    case 'steal-player': if (owner?.hand.length && !handProtected(owner)) { player.hand.push(...owner.hand.splice(Math.floor(random(state) * owner.hand.length), 1)); } break;
    case 'jinn': if (choiceId === 'stars') source.temporaryBonusStars = (source.temporaryBonusStars ?? 0) + 2; else draw(state, player, 2, tools); break;
    case 'basan': player.aleTurn = { ...player.aleTurn, forbiddenPlayerId: owner?.id }; break;
    case 'baku': if (selected) { sleep(state, player, selected, now); source.bonusStars = (source.bonusStars ?? 0) + def(selected).stars; } break;
    case 'sleep': if (selected && owner) sleep(state, owner, selected, now); break;
    case 'release-target': if (selected && owner) release(state, owner, selected, now); break;
    case 'windigo': if (selected) { release(state, player, selected, now); source.bonusStars = (source.bonusStars ?? 0) + def(selected).stars; } break;
    case 'yowie-hand': ask(state, player, source, 'yowie-deck', 'Scegli un Elemento di pari valore.', cardOptions(uniqueCards(state.supply.filter(c => elementCard(c) && resourceValue(def(c)) === resourceValue(def(selected!))))), { selected: selected!.instanceId }); break;
    case 'yowie-deck': if (selected && first) { player.hand.splice(player.hand.findIndex(c => c.instanceId === first.instanceId), 1, selected); state.supply.splice(state.supply.findIndex(c => c.instanceId === selected.instanceId), 1, first); shuffle(state.supply, state); } break;
    case 'swap-deck': if (selected) { const pile = player.piles.find(p => p.at(-1)?.instanceId === source.instanceId)!; const slot = player.piles.indexOf(pile); pile.pop(); state.invocations.splice(state.invocations.findIndex(c => c.instanceId === selected.instanceId), 1); state.invocations.push(source); shuffle(state.invocations, state); player.piles[slot].push(selected); } break;
    case 'krampus': if (selected && owner) { owner.piles[option.slot!].pop(); const pile = player.piles.find(p => p.some(c => c.instanceId === source.instanceId))!; pile.splice(pile.length - 1, 0, selected); } break;
    case 'glasyabo-player': if (owner) ask(state, owner, source, 'release-target', 'Scegli il tuo Demone da liberare.', activeOptions(state, p => p.id === owner.id)); break;
    case 'beleth': if (selected) ask(state, player, source, 'place-limbo', 'Scegli la Pila di entrata.', slots(player), { selected: selected.instanceId }); break;
    case 'place-limbo': if (first) { const i = state.limbo.findIndex(c => c.instanceId === first.instanceId); if (i >= 0) { state.limbo.splice(i, 1); place(state, player, first, option.slot!, now, tools); refillAleLimbo(state, player, now, tools); } } break;
    case 'aamon-player': if (owner) ask(state, player, source, 'aamon-steal', 'Queste tre carte casuali sono visibili soltanto a te. Puoi rubarne una e addormentare Aamon.', [...cardOptions(shuffle([...owner.hand], state).slice(0, 3)), skip], { selected: owner.id }); break;
    case 'aamon-steal': { const victim = state.players.find(p => p.id === pending.selected); if (selected && victim) { victim.hand.splice(victim.hand.findIndex(c => c.instanceId === selected.instanceId), 1); player.hand.push(selected); sleep(state, player, source, now); } break; }
    case 'lilith-first': ask(state, player, source, 'lilith-second', 'Scegli il secondo Magista.', playerOptions(state.players.filter(p => p.id !== owner?.id && (p.id === player.id || !handProtected(p)))), { selected: owner?.id }); break;
    case 'lilith-second': { const other = state.players.find(p => p.id === pending.selected); if (owner && other) [owner.hand, other.hand] = [other.hand, owner.hand]; break; }
    case 'tifone-release': if (selected) { release(state, player, selected, now); ask(state, player, source, 'boss-discard', 'Scegli un Boss conquistato da scartare.', bosses(state)); } break;
    case 'boss-discard': if (owner) { const i = owner.acquiredBosses!.findIndex(b => b.id === option.bossId); if (i >= 0) state.bossDiscardPile.push(...owner.acquiredBosses!.splice(i, 1)); } break;
    case 'boss-first': ask(state, player, source, 'boss-second', 'Scambia con un altro Boss conquistato oppure sostituiscilo con uno casuale dal mazzo.', bosses(state).filter(o => o.id !== option.id), { selected: option.bossId }); break;
    case 'boss-second': ask(state, player, source, 'boss-operation', 'Scambia i due Boss oppure sostituiscili dal mazzo.', [{ id: 'swap', label: 'Scambia i due Boss' }, ...(state.bossDrawPile.length >= 2 ? [{ id: 'replace', label: 'Sostituisci entrambi dal mazzo Boss' }] : [])], { selected: pending.selected, ability: option.bossId }); break;
    case 'boss-operation': {
      const a = state.players.find(p => p.acquiredBosses?.some(b => b.id === pending.selected));
      const b = state.players.find(p => p.acquiredBosses?.some(b => b.id === pending.ability));
      if (a && b) { const ai = a.acquiredBosses!.findIndex(x => x.id === pending.selected), bi = b.acquiredBosses!.findIndex(x => x.id === pending.ability);
        if (choiceId === 'swap') [a.acquiredBosses![ai], b.acquiredBosses![bi]] = [b.acquiredBosses![bi], a.acquiredBosses![ai]];
        else { const old = [a.acquiredBosses![ai], b.acquiredBosses![bi]]; const replacements = state.bossDrawPile.splice(0, 2); a.acquiredBosses![ai] = { ...replacements[0], revealed: true }; b.acquiredBosses![bi] = { ...replacements[1], revealed: true }; state.bossDrawPile.push(...old); shuffle(state.bossDrawPile, state); }
      } break;
    }
    case 'stolas': player.aleTurn = { ...player.aleTurn, bossId: option.bossId }; break;
    case 'artifact-destroy': { const target = state.players.find(p => p.artifact?.instanceId === option.cardId); if (target?.artifact) { state.discard.push(target.artifact); target.artifact = null; } break; }
    case 'artifact-recover': if (selected) { state.discard.splice(state.discard.findIndex(c => c.instanceId === selected.instanceId), 1); install(state, player, selected); } break;
    case 'artifact-first': ask(state, player, source, 'artifact-second', 'Scegli il secondo Manufatto.', cardOptions(state.players.flatMap(p => p.artifact && p.artifact.instanceId !== option.cardId ? [p.artifact] : [])), { selected: option.cardId }); break;
    case 'artifact-second': { const a = state.players.find(p => p.artifact?.instanceId === pending.selected); const b = state.players.find(p => p.artifact?.instanceId === option.cardId); if (a && b) [a.artifact, b.artifact] = [b.artifact, a.artifact]; break; }
    case 'artifact-copy': { const target = state.players.find(p => p.artifact?.instanceId === option.cardId)?.artifact; if (target) { source.copiedEffect = def(target).effect; source.copiedEffectSourceId = target.instanceId; source.copiedEffectPersistent = true; } break; }
    case 'orione-first': if (selected) ask(state, player, source, 'orione-second', 'Scegli un Demone dello stesso elemento nella tua cerchia.', cardOptions(player.piles.flat().filter(c => c.instanceId !== selected.instanceId && def(c).element === def(selected).element)), { selected: selected.instanceId }); break;
    case 'orione-second': if (first && selected) { const payments = findPayment(player.hand, def(first)); if (payments) { payments.forEach(id => discard(state, player, id)); const a = state.players.flatMap(p => p.piles).find(p => p.some(c => c.instanceId === first.instanceId))!; const b = player.piles.find(p => p.some(c => c.instanceId === selected.instanceId))!; const ai = a.indexOf(first), bi = b.indexOf(selected); a[ai] = selected; b[bi] = first; sleep(state, player, source, now); } } break;
    case 'dullahan': if (selected) { if (source.aleUsedAbilities?.turn !== state.turnNumber) source.aleUsedAbilities = { turn: state.turnNumber, definitionIds: [] }; source.aleUsedAbilities.definitionIds.push(selected.definitionId); applyAleAbility(state, player, source, now, tools, slug(selected)); } break;
    case 'forced-place': { const card = state.limbo.find(c => c.instanceId === pending.selected); if (card) { state.limbo.splice(state.limbo.indexOf(card), 1); place(state, player, card, option.slot!, now, tools); refillAleLimbo(state, player, now, tools); } break; }
    case 'ora': if (choiceId === 'yes' && first) { const i = state.limbo.indexOf(first); if (i >= 0) { state.limbo.splice(i, 1); state.invocations.push(first); shuffle(state.invocations, state); player.effectUses.oraUsedTurn = state.turnNumber; refillAleLimbo(state, player, now, tools); } } else if (first) resumeAleRevelationMutable(state, player, first, now, tools); break;
    case 'fate-offer': if (first) { if (choiceId === 'yes') resolveAleFateMutable(state, player, first, now, tools); else { state.limbo.splice(state.limbo.indexOf(first), 1); state.discard.push(first); refillAleLimbo(state, player, now, tools); } } break;
    case 'ora-anello': if (first) { if (choiceId === 'yes') { state.limbo.splice(state.limbo.indexOf(first),1); state.invocations.push(first); shuffle(state.invocations,state); player.effectUses.oraUsedTurn=state.turnNumber; aleArtifactReveal(state,player,pending.artifact!,now,tools); } else continueArtifactReveal(state,player,pending.artifact!,first,now,tools); } break;
    case 'fate-anello': if (first) { state.limbo.splice(state.limbo.indexOf(first),1); if(choiceId==='yes')activateRevealedFateMutable(state,player,first,now,tools);else state.discard.push(first); } break;
    case 'anello-place': if (first) { state.limbo.splice(state.limbo.indexOf(first),1); place(state,player,first,option.slot!,now,tools); } break;
    case 'wake': { const target = allCards.find(c => c.instanceId === option.cardId); if (target) delete target.blocked; break; }
    case 'rotate': if (state.boss) { state.boss.revealed = true; state.boss.orientation = (state.boss.orientation + (option.value ?? 0) + 5) % 5; } break;
    case 'el-coco': if (choiceId === 'keep') { draw(state, player, 1, tools); if (player.hand.length >= 2) discardPrompt(state, player, source, 2, 'el-coco-discard'); else release(state, player, source, now); } else release(state, player, source, now); break;
    case 'bunjip': if (selected) ask(state, player, source, 'bunjip-replace', 'Scegli il sostituto nella stessa Pila.', cardOptions(state.players.flatMap(p => p.piles).find(p => p.at(-1)?.instanceId === selected.instanceId)?.slice(0, -1) ?? []), { selected: selected.instanceId }); else if (option.bossId) { const target = owner?.acquiredBosses?.find(b => b.id === option.bossId); const next = state.bossDrawPile.shift(); if (target && next && owner) { owner.acquiredBosses![owner.acquiredBosses!.indexOf(target)] = { ...next, revealed: true }; state.bossDrawPile.push(target); shuffle(state.bossDrawPile, state); } } break;
    case 'bunjip-replace': if (first && selected) { const pile = state.players.flatMap(p => p.piles).find(p => p.at(-1)?.instanceId === first.instanceId); if (pile) { pile.splice(pile.indexOf(selected), 1); pile.push(selected); } } break;
    case 'boss-cipactli': if (selected && player.hand.includes(selected) && state.discard.length) { const replacement = state.discard[Math.floor(random(state) * state.discard.length)]; const i = player.hand.indexOf(selected); state.discard.splice(state.discard.indexOf(replacement), 1, selected); player.hand[i] = replacement; } break;
    case 'boss-astaroth-give': if (selected) ask(state, player, source, 'boss-astaroth-target', 'Scegli un Magista cui cedere questa carta.', playerOptions(state.players.filter(p => p.id !== player.id && !handProtected(p))), { selected: selected.instanceId }); break;
    case 'boss-astaroth-target': if (first && owner && player.hand.includes(first)) { player.hand.splice(player.hand.indexOf(first), 1); owner.hand.push(first); player.hand.push(...owner.hand.splice(Math.floor(random(state) * owner.hand.length), 1)); } break;
    case 'boss-mahakala': discard(state, player, option.cardId!); draw(state, player, 2, tools); break;
    case 'raktabija-return': { const i = state.invocations.findIndex(c => c.instanceId === source.instanceId); if (i >= 0) { state.invocations.splice(i, 1); place(state, player, source, option.slot!, now, tools); } break; }
  }
  if (!state.pendingEffect) finishEffect(state);
}
export function aleForceRevealed(state: GameState, player: PlayerState, card: CardInstance): boolean {
  if (def(card).aleKind !== 'sprite') return false;
  ask(state, player, card, 'forced-place', 'Il folletto rivelato entra gratis: scegli la Pila.', slots(player, true), { selected: card.instanceId }); return true;
}
export function aleReveal(state: GameState, player: PlayerState, card: CardInstance): boolean {
  if (state.presetId !== 'ale-beta') return false;
  const ora = player.piles.map(p => p.at(-1)).find(c => c && slug(c) === 'ora' && !c.blocked);
  if (ora && player.effectUses.oraUsedTurn !== state.turnNumber) { ask(state, player, ora, 'ora', 'Vuoi rimescolare la carta rivelata senza attivarla?', [{ id: 'yes', label: 'Rimescola e rivela la successiva' }, { id: 'no', label: 'Tieni e risolvi la carta' }], { selected: card.instanceId }); return true; }
  return aleFateOffer(state, player, card) || aleForceRevealed(state, player, card);
}
export function aleFateOffer(state: GameState, player: PlayerState, card: CardInstance): boolean {
  if (def(card).category !== 'fate' || !aleHasBoss(player, 'baba-yaga')) return false;
  ask(state, player, card, 'fate-offer', 'Baba Yaga: vuoi attivare il Fato rivelato?', [{ id: 'yes', label: 'Attiva il Fato' }, { id: 'no', label: 'Scarta senza attivare' }], { selected: card.instanceId }); return true;
}
export function aleWakePrompt(state: GameState, player: PlayerState, source: CardInstance): void {
  ask(state, player, source, 'wake', 'Scegli un Demone o Famiglio da risvegliare.', cardOptions(state.players.flatMap(p => [...p.piles.flat(), ...(p.familiar ? [p.familiar] : [])]).filter(c => c.blocked)));
}
/** Anello reveals one invocation, including the same Ora/Baba/folletto rules. */
export function aleArtifactReveal(state: GameState, player: PlayerState, artifact: CardInstance, now: number, tools: EffectTools): void {
  const card=state.invocations.shift(); if(!card)return; state.limbo.push(card);
  const ora=player.piles.map(p=>p.at(-1)).find(c=>c&&!c.blocked&&slug(c)==='ora');
  if(ora&&player.effectUses.oraUsedTurn!==state.turnNumber)ask(state,player,ora,'ora-anello','Ora: vuoi rimescolare la carta rivelata dall’Anello e rivelarne un’altra?',[{id:'yes',label:'Rimescola e rivela la successiva'},{id:'no',label:'Risolvi la carta rivelata'}],{selected:card.instanceId,artifact});
  else continueArtifactReveal(state,player,artifact,card,now,tools);
}
function continueArtifactReveal(state: GameState, player: PlayerState, artifact: CardInstance, card: CardInstance, now: number, tools: EffectTools): void {
  if(def(card).category==='fate') {
    if(aleHasBoss(player,'baba-yaga'))ask(state,player,card,'fate-anello','Baba Yaga: vuoi attivare il Fato rivelato dall’Anello?',[{id:'yes',label:'Attiva il Fato'},{id:'no',label:'Scarta senza attivare'}],{selected:card.instanceId});
    else { state.limbo.splice(state.limbo.indexOf(card),1); activateRevealedFateMutable(state,player,card,now,tools); }
  } else ask(state,player,artifact,'anello-place','Scegli la Pila per il Demone rivelato dall’Anello.',slots(player,def(card).aleKind==='sprite'),{selected:card.instanceId});
}
function refillAleLimbo(state: GameState, player: PlayerState, now: number, tools: EffectTools): void {
  while (state.limbo.length < PRESET.limboSize && state.invocations.length) {
    const queued = state.effectQueue.length; const pending = state.pendingEffect;
    revealInvocationMutable(state, player, state.limbo.length, now, tools);
    if (state.pendingEffect !== pending || state.effectQueue.length > queued) break;
  }
}
export function aleStartTurn(state: GameState, player: PlayerState, now: number, tools: EffectTools): void {
  player.aleTurn = {};
  for (const pile of player.piles) { const card = pile.at(-1); if (!card || card.blocked) continue;
    if (slug(card) === 'camazotz' && player.hand.length % 2 === 0 && player.hand.length < aleHandLimit(player)) draw(state, player, 1, tools);
    if (slug(card) === 'el-coco') ask(state, player, card, 'el-coco', 'Pesca una carta e scartane 2 oppure libera El Coco.', [{ id: 'keep', label: 'Pesca e scarta 2 carte' }, { id: 'release', label: 'Libera El Coco' }]);
    if (slug(card) === 'bunjip') ask(state, player, card, 'bunjip', 'Prima delle azioni puoi sostituire un Demone o un Boss posseduto.', [...activeOptions(state, (_owner, c) => state.players.flatMap(p => p.piles).some(p => p.at(-1)?.instanceId === c.instanceId && p.length > 1)), ...bosses(state).filter(() => state.bossDrawPile.length > 0), skip]);
  }
  const familiar = player.familiar;
  if (!familiar) return;
  if (aleHasBoss(player, 'apep') && state.boss) ask(state, player, familiar, 'rotate', 'Apep: vuoi ruotare il Boss di una posizione?', [{ id: 'cw', label: 'Ruota in senso orario', value: 1 }, { id: 'ccw', label: 'Ruota in senso antiorario', value: -1 }, skip]);
  if (aleHasBoss(player, 'cipactli') && state.discard.length) ask(state, player, familiar, 'boss-cipactli', 'Cipactli: scambia una carta con una casuale dagli scarti.', [...cardOptions(player.hand), skip]);
  if (aleHasBoss(player, 'astaroth')) ask(state, player, familiar, 'boss-astaroth-give', 'Astaroth: puoi cedere una carta a un altro Magista per pescarne una casuale dalla sua mano.', [...cardOptions(player.hand), skip]);
  if (aleHasBoss(player, 'mahakala')) ask(state, player, familiar, 'boss-mahakala', 'Mahakala: puoi scartare una Magia per pescare 2 carte.', [...cardOptions(player.hand.filter(c => def(c).category === 'magic')), skip]);
}

/** Compare authoritative snapshots to catch departures caused by any shared rule. */
export function aleAfterCommand(before: GameState, state: GameState, actorId: string, now: number, tools: EffectTools): void {
  if (state.presetId !== 'ale-beta' || state.phase !== 'playing') return;
  const onTable = new Set(state.players.flatMap(p => p.piles.flat().map(c => c.instanceId)));
  const oldDiscard = new Set(before.discard.map(c => c.instanceId));
  const recovered = state.players.some(p => p.hand.some(c => oldDiscard.has(c.instanceId)));
  const once = (key: string): boolean => { state.aleTriggers ??= []; if (state.aleTriggers.includes(key)) return false; state.aleTriggers.push(key); return true; };
  for (const owner of state.players) {
    const prior = before.players.find(p => p.id === owner.id)!;
    for (const pile of prior.piles) {
      const departed = pile.at(-1);
      if (!departed || departed.blocked || onTable.has(departed.instanceId)) continue;
      if (slug(departed) === 'tengu' && once(`tengu-${departed.instanceId}-${state.version}`)) ask(state, owner, departed, 'steal-player', 'Tengu lascia la cerchia: scegli da chi rubare una carta casuale.', playerOptions(state.players.filter(p => p.id !== owner.id && p.hand.length && !handProtected(p))));
      if (slug(departed) === 'raktabija' && state.invocations.some(c => c.instanceId === departed.instanceId) && once(`raktabija-${departed.instanceId}-${state.version}`)) ask(state, owner, departed, 'raktabija-return', 'Vuoi far tornare Raktabija gratis nella tua cerchia?', [...slots(owner), skip]);
    }
    if (recovered && aleHas(owner, 'kraken') && owner.hand.length < aleHandLimit(owner) && state.supply.length && once(`kraken-${owner.id}-${state.version}`)) {
      const source = owner.piles.map(p => p.at(-1)).find(c => c && slug(c) === 'kraken' && !c.blocked)!;
      ask(state, owner, source, 'optional-draw', 'Kraken: vuoi pescare una carta?', [{ id: 'yes', label: 'Pesca' }, skip]);
    }
    if (aleHas(owner, 'nyami-nyami') && owner.hand.length < aleHandLimit(owner) && state.supply.length) {
      const previousActive = new Set(prior.piles.flatMap(p => p.at(-1) && !p.at(-1)!.blocked ? [p.at(-1)!.instanceId] : []));
      for (const pile of owner.piles) for (const card of pile) if (previousActive.has(card.instanceId) && card.blocked && once(`nyami-${card.instanceId}-${state.version}`)) {
        const source = owner.piles.map(p => p.at(-1)).find(c => c && slug(c) === 'nyami-nyami' && !c.blocked)!;
        ask(state, owner, source, 'optional-draw', 'Nyami Nyami: vuoi pescare una carta?', [{ id: 'yes', label: 'Pesca' }, skip]);
      }
    }
    for (const pile of owner.piles) for (const card of pile) if (slug(card) === 'sprite-leprecauno' && card.copiedEffect && (pile.at(-1)?.instanceId !== card.instanceId || card.blocked || !state.players.some(p => p.artifact?.instanceId === card.copiedEffectSourceId))) { delete card.copiedEffect; delete card.copiedEffectSourceId; delete card.copiedEffectPersistent; }
  }
  const events = state.events.slice(before.events.length);
  const player = state.players.find(p => p.id === actorId)!;
  const akerbeltz = player.piles.map(p => p.at(-1)).find(c => c && slug(c) === 'akerbeltz' && !c.blocked);
  if (akerbeltz && state.boss && events.some(e => (e.type === 'magicResolved' || e.type === 'magicEffect') && once(`akerbeltz-${akerbeltz.instanceId}-${e.id}`))) ask(state, player, akerbeltz, 'rotate', 'Akerbeltz: puoi ruotare il Boss di una posizione.', [{ id: 'cw', label: 'Ruota in senso orario', value: 1 }, { id: 'ccw', label: 'Ruota in senso antiorario', value: -1 }, skip]);
  if (events.some(e => e.type === 'challengeDeclared' && once(`declaration-${e.id}`))) {
    const golem = player.piles.map(p => p.at(-1)).find(c => c && slug(c) === 'golem' && !c.blocked);
    if (golem) draw(state, player, 1, tools);
    const behemoth = player.piles.map(p => p.at(-1)).find(c => c && slug(c) === 'behemoth' && !c.blocked);
    if (behemoth && before.boss?.revealed === false && state.challenge?.kind === 'boss') ask(state, player, behemoth, 'rotate', 'Behemoth: ruota il Boss di una posizione.', [{ id: 'cw', label: 'Ruota in senso orario', value: 1 }, { id: 'ccw', label: 'Ruota in senso antiorario', value: -1 }]);
  }
}
