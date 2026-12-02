import { ALE_BETA, ALE_BETA_DEMON_IDS, ALE_BETA_FAMILIARS, ALE_BETA_BOSSES, ALE_BETA_POLICY } from '../content/ale-beta.js';
import { aleFamiliarDiscount, aleAfterCommand, aleHas, aleForceRevealed } from './ale-effects.js';
import { isAuthorPreset, isAutomaticAuthorPreset, TOM_NO_ARTIFACTS } from '../shared/game.js';
import type { BossView, CardInstance, ChallengeRecord, Command, GameAction, GameEvent, GameView, PlayerSetup, PlayerView, PresetId } from '../shared/game.js';
import { CARD_DEFINITIONS, CATALOG_VERSION, PRESET, PUBLIC_DEMON_COPIES, RULES_VERSION } from '../content/catalog.js';
import { CHALLENGE_BLOCKERS, CHALLENGE_POLICY, FIXTURE_BOSS } from '../content/challenges.js';
import { AUTHOR_FATE_IDS, AUTHOR_PLAYTEST_BLOCKERS, AUTHOR_PLAYTEST_DEMON_IDS, AUTHOR_PLAYTEST_POLICY, AUTHOR_PLAYTEST_SUPPLY_IDS, TOM_NO_ARTIFACTS_DEMON_IDS, TOM_NO_ARTIFACTS_SUPPLY_IDS, TOM_NO_ARTIFACTS_POLICY, TOM_NO_ARTIFACTS_BLOCKERS } from '../content/author-playtest.js';
import { AUTHOR_PROVISIONAL_BOSSES } from '../content/author-bosses.js';
import { AUTHOR_MANUAL_DEMON_IDS } from '../content/author-manual.js';
import { applyChallengeMutable, cancelChallengeShiftMutable, challengeLegalActions, challengeView, countPlayerStars, declareChallengeMutable, expireChallengeWindowMutable, interruptChallengeMutable, mayDeclareDuel, resolveChallengeShiftMutable, type ChallengeState } from './challenges.js';
import { beginSpecchioMutable, enforceHandLimitMutable, applyAuthorActionMutable, applyAuthorEntryMutable, authorEffectLegalActions, beginKarmaForActionMutable, beginKarmaForEntryMutable, beginBelfagorForEntryMutable, beginPranayamaDrawMutable, beginStellaReactionMutable, canActivateAuthorAction, hocusActions, pendingAuthorEffectView, resolveAuthorEffectMutable, revealInvocationMutable, triggerMammonAfterMagicMutable, triggerAkerbeltzAfterMagicMutable, triggerBehemothChallengeMutable, triggerStartTurnAuthorEffectsMutable, triggerOriasAfterStarshifterMutable, triggerSibillaAfterDrawMutable, type PendingAuthorEffect } from './author-effects.js';
import { artifactAdjustedDemon, adjustedSummonDefinition, artifactSources, artifactEffect, findPayment, paysElement, resourceValue, validatePayment } from './payments.js';
import { random, shuffle } from './rng.js';
import { applyManualActionMutable, manualLegalActions } from './manual.js';
export { countElementalStars, countPlayerStars } from './challenges.js';

export interface PlayerState extends PlayerSetup {
  familiar?: CardInstance;
  acquiredBosses?: BossView[];
  aleTurn?: { bossId?: string; forbiddenPlayerId?: string };
  element: string; hand: CardInstance[]; piles: CardInstance[][]; artifact: CardInstance | null; gems: string[];
  effectUses: { sibillaChangedTurn: number | null; oraUsedTurn: number | null };
  temporaryTotalStars?: number;
  temporaryEarthWildcard?: boolean;
}
interface Receipt { actorId: string; id: string; fingerprint: string }
/** Private authoritative state. Only getView may cross the network or reach a bot. */
export interface GameState {
  version: number; rulesVersion: string; catalogVersion: string; presetId: string;
  phase: 'playing' | 'ended'; turnNumber: number; currentPlayerId: string; actionsRemaining: number;
  players: PlayerState[]; limbo: CardInstance[]; discard: CardInstance[];
  supply: CardInstance[]; invocations: CardInstance[]; events: GameEvent[];
  seed: number; rngState: number; receipts: Receipt[];
  acceptedCommands: number; maxTurns: number; maxActions: number; lastNow: number;
  stopReason?: string; winner: string | null;
  capabilities: { bossChallenges: boolean; magistDuels: boolean };
  challenge: ChallengeState | null; challengeHistory: ChallengeRecord[]; boss: BossView | null;
  pendingEffect: PendingAuthorEffect | null;
  effectQueue: PendingAuthorEffect[];
  bossDeck: CardInstance[]; bossDrawPile: BossView[]; gemSupply: string[];
  bossDiscardPile: BossView[]; revealedHandCardIds: string[];
  aleTriggers?: string[];
}
export interface CommandResult { ok: boolean; state: GameState; error?: string; duplicate?: boolean }

/** Zin returns only when a previously active copy becomes covered. */
function returnCoveredZinMutable(before: GameState, state: GameState, now: number): void {
  if (state.phase !== 'playing') return;
  for (const owner of before.players) for (const previousPile of owner.piles) {
    const previous = previousPile.at(-1);
    if (!previous || previous.blocked || CARD_DEFINITIONS[previous.definitionId].effect !== 'author-zin') continue;
    for (const player of state.players) for (const pile of player.piles) {
      const index = pile.findIndex(card => card.instanceId === previous.instanceId);
      if (index < 0 || index === pile.length - 1 || pile[index].blocked) continue;
      const covering = pile.at(-1)!;
      const [zin] = pile.splice(index, 1);
      state.limbo.push(zin);
      event(state, 'passiveEffectResolved', `ZIN di ${player.name} viene coperto da ${CARD_DEFINITIONS[covering.definitionId].name} e torna nel Limbo.`, now, player.id);
    }
  }
}
function releaseDepartedKarma(state: GameState): void {
  const activeIds = new Set(state.players.flatMap(player => player.piles.flatMap(pile => pile.at(-1) ? [pile.at(-1)!.instanceId] : [])));
  const owners = new Map(state.players.flatMap(player => player.piles.flat().map(card => [card.instanceId, player.id] as const)));
  const cards = [...state.supply, ...state.invocations, ...state.limbo, ...state.discard, ...state.players.flatMap(player => [...player.hand, ...player.piles.flat()])];
  for (const card of cards) {
    if (card.amyBonusStars && !activeIds.has(card.instanceId)) { card.bonusStars = (card.bonusStars ?? 0) - card.amyBonusStars; delete card.amyBonusStars; }
    if (card.copiedEffectPersistent && !owners.has(card.instanceId)) { delete card.copiedEffect; delete card.copiedEffectSourceId; delete card.copiedEffectPersistent; }
    // Legacy saves no longer attach Karma suppression to Circle ownership.
    delete card.karmaCircleId;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function hasKeys(value: Record<string, unknown>, keys: string[], optional: string[] = []): boolean {
  return keys.every(key => Object.hasOwn(value, key)) && Object.keys(value).every(key => keys.includes(key) || optional.includes(key));
}
const validId = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 120 && !/[\x00-\x1f\x7f]/.test(id);
const validTime = (now: number): boolean => Number.isFinite(now) && now >= 0;

function parseCommand(input: unknown): Command | undefined {
  if (!isRecord(input) || !hasKeys(input, ['id', 'expectedVersion', 'action']) || !validId(input.id) || !Number.isSafeInteger(input.expectedVersion) || (input.expectedVersion as number) < 0 || !isRecord(input.action)) return;
  const action = input.action;
  switch (action.type) {
    case 'aleChoose':
      if (!hasKeys(action, ['type', 'choiceId']) || !validId(action.choiceId)) return;
      break;
    case 'draw': case 'endTurn': case 'challengeBoss': case 'challengePass': case 'challengeReady':
      if (!hasKeys(action, ['type'])) return;
      break;
    case 'challengeMagist':
      if (!hasKeys(action, ['type'], ['targetId', 'stake']) || (action.targetId !== undefined && !validId(action.targetId)) || (action.stake !== undefined && action.stake !== 1 && action.stake !== 2)) return;
      break;
    case 'challengeCommit':
      if (!hasKeys(action, ['type', 'cardId'], ['elementChoice']) || (action.cardId !== null && !validId(action.cardId)) || (action.elementChoice !== undefined && !validId(action.elementChoice))) return;
      break;
    case 'challengeShift':
      if (!hasKeys(action, ['type', 'cardId', 'mode'], ['targetId', 'steps']) || !validId(action.cardId) || !['rotate', 'refuse', 'redirect'].includes(action.mode as string) || (action.targetId !== undefined && !validId(action.targetId)) || (action.steps !== undefined && ![-2, -1, 1, 2].includes(action.steps as number))) return;
      break;
    case 'resolveHocus':
      if (!hasKeys(action, ['type', 'cardId'], ['slot']) || (action.cardId !== null && !validId(action.cardId)) || (action.slot !== undefined && (!Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer))) return;
      break;
    case 'challengeMagic':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'challengeReplace':
      if (!hasKeys(action, ['type', 'cardId', 'slot']) || !validId(action.cardId) || !Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer) return;
      break;
    case 'activate': case 'challengeLoseDemon':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'resolveMagicGive':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'resolvePranayama':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'resolveAnemosTarget':
      if (!hasKeys(action, ['type', 'targetId']) || !validId(action.targetId)) return;
      break;
    case 'resolveDemonPlayer':
      if (!hasKeys(action, ['type', 'targetId']) || !validId(action.targetId)) return;
      break;
    case 'resolveDemonCard':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'resolveDemonSlot':
      if (!hasKeys(action, ['type', 'slot']) || !Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer) return;
      break;
    case 'resolveForcedEntry':
      if (!hasKeys(action, ['type', 'cardId', 'slot']) || !validId(action.cardId) || !Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer) return;
      break;
    case 'resolveEchidna':
      if (!hasKeys(action, ['type', 'cardId'], ['slot']) || (action.cardId !== null && !validId(action.cardId)) || (action.slot !== undefined && (!Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer))) return;
      break;
    case 'resolveEchidnaPile':
      if (!hasKeys(action, ['type', 'slot']) || !Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer) return;
      break;
    case 'installArtifact': case 'activateArtifact': case 'resolveArtifactDiscard': case 'resolveCrystal':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'resolveArtifactPlace': case 'resolveTengu':
      if (!hasKeys(action, ['type', 'cardId', 'slot']) || !validId(action.cardId) || !Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer) return;
      break;
    case 'playMagic':
      if (!hasKeys(action, ['type', 'cardId'], ['targetId', 'paymentIds', 'demonId', 'sourceCardId', 'slot']) || !validId(action.cardId)
        || (action.targetId !== undefined && !validId(action.targetId)) || (action.demonId !== undefined && !validId(action.demonId))
        || (action.sourceCardId !== undefined && !validId(action.sourceCardId))
        || (action.paymentIds !== undefined && (!Array.isArray(action.paymentIds) || action.paymentIds.length > 9 || !action.paymentIds.every(validId)))
        || (action.slot !== undefined && (!Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer))) return;
      break;
    case 'resolveEffect':
      if (!hasKeys(action, ['type', 'definitionId']) || !validId(action.definitionId)) return;
      break;
    case 'resolveOptionalEffect':
      if (!hasKeys(action, ['type', 'accept']) || typeof action.accept !== 'boolean') return;
      break;
    case 'resolveDemonRotation':
      if (!hasKeys(action, ['type', 'steps']) || ![-2, -1, 0, 1, 2].includes(action.steps as number)) return;
      break;
    case 'resolveFateGive':
      if (!hasKeys(action, ['type', 'cardId', 'targetId']) || !validId(action.cardId) || !validId(action.targetId)) return;
      break;
    case 'resolveFateDemon':
      if (!hasKeys(action, ['type', 'cardId']) || !validId(action.cardId)) return;
      break;
    case 'manualCard':
      if (!hasKeys(action, ['type', 'cardId', 'operation'], ['targetId', 'slot']) || !validId(action.cardId)
      || !['show', 'hide', 'discard', 'shuffle', 'limbo', 'circle', 'star'].includes(action.operation as string)
        || (action.targetId !== undefined && !validId(action.targetId))
        || (action.slot !== undefined && (!Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer))) return;
      break;
    case 'manualBoss':
      if (!hasKeys(action, ['type', 'operation'], ['direction']) || !['reveal', 'shuffle', 'rotate', 'discard'].includes(action.operation as string)
        || (action.direction !== undefined && !['clockwise', 'counterclockwise'].includes(action.direction as string))) return;
      break;
    case 'resolveBelleth':
      if (!hasKeys(action, ['type', 'cardId', 'sourcePlayerId', 'sourceSlot', 'targetSlot']) || !validId(action.cardId) || !validId(action.sourcePlayerId)
        || !Number.isInteger(action.sourceSlot) || (action.sourceSlot as number) < 0 || (action.sourceSlot as number) >= PRESET.slotsPerPlayer
        || !Number.isInteger(action.targetSlot) || (action.targetSlot as number) < 0 || (action.targetSlot as number) >= PRESET.slotsPerPlayer) return;
      break;
    case 'summon':
      if (!hasKeys(action, ['type', 'cardId', 'slot', 'paymentIds'], ['useFamiliar']) || (action.useFamiliar !== undefined && typeof action.useFamiliar !== 'boolean') || !validId(action.cardId) || !Number.isInteger(action.slot) || (action.slot as number) < 0 || (action.slot as number) >= PRESET.slotsPerPlayer || !Array.isArray(action.paymentIds) || action.paymentIds.length > 9 || !action.paymentIds.every(validId)) return;
      break;
    default: return;
  }
  return input as unknown as Command;
}

function fingerprint(command: Command): string {
  // Canonical property order also makes retries independent of JSON key ordering.
  const action = command.action;
  const entries = Object.entries(action).filter(([, value]) => value !== undefined).sort(([left], [right]) => left.localeCompare(right)).map(([key, value]) => [key, key === 'paymentIds' ? [...value as string[]].sort() : value]);
  return JSON.stringify([command.expectedVersion, entries]);
}
function event(state: GameState, type: string, text: string, now: number, actorId?: string, data?: GameEvent['data']): void {
  state.events.push({ id: `event-${state.events.length + 1}`, version: state.version, type, text, timestamp: now, ...(actorId ? { actorId } : {}), ...(data ? { data } : {}) });
}
const canDraw = (state: GameState, player: PlayerState): boolean => state.supply.length > 0 && ((isAuthorPreset(state.presetId)) || player.hand.length < PRESET.handLimit);
export const PLAYER_ELEMENT_ORDER = Object.freeze(['Etere', 'Acqua', 'Fuoco', 'Terra', 'Aria'] as const);
function assignPlayerElements(seed: number, count: number): string[] {
  let local = (seed ^ 0x9e3779b9) >>> 0;
  const localRandom = (): number => {
    local ^= local << 13; local ^= local >>> 17; local ^= local << 5;
    return (local >>> 0) / 0x1_0000_0000;
  };
  const shuffled = [...PLAYER_ELEMENT_ORDER];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const target = Math.floor(localRandom() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  const selected = shuffled.slice(0, count)
    .sort((left, right) => PLAYER_ELEMENT_ORDER.indexOf(left) - PLAYER_ELEMENT_ORDER.indexOf(right));
  const start = Math.floor(localRandom() * selected.length);
  return [...selected.slice(start), ...selected.slice(0, start)];
}
function effectTools(now: number) {
  return {
    resumeCommand: (state: GameState, actorId: string, action: GameAction) => {
      const version = state.version, acceptedCommands = state.acceptedCommands, receipts = state.receipts, maxActions = state.maxActions;
      const result = applyCommand({ ...state, maxActions: maxActions + 1 }, actorId, { id: `specchio-resume-${version}`, expectedVersion: version, action }, now, true, true);
      if (!result.ok) throw new Error(result.error);
      Object.assign(state, result.state, { version, acceptedCommands, receipts, maxActions });
    },
    random, shuffle, draw: (state: GameState, player: PlayerState, triggerPassives = true) => drawResource(state, player, now, triggerPassives), event,
    resolveStarshifter: (state: GameState, actorId: string, card: CardInstance, mode: 'rotate' | 'refuse' | 'redirect', targetId?: string, steps?: number) => {
      const starshifterDraw = mode !== 'rotate' && CARD_DEFINITIONS[card.definitionId].starshifter?.refuseOrRedirectAndDraw ? state.supply[0] : undefined;
      resolveChallengeShiftMutable(state, actorId, card, mode, targetId, now, steps);
      const effectPlayer = state.players.find(candidate => candidate.id === actorId)!;
      if (starshifterDraw) triggerSibillaAfterDrawMutable(state, effectPlayer, starshifterDraw, now, effectTools(now));
      triggerOriasAfterStarshifterMutable(state, effectPlayer, now, effectTools(now));
    },
    cancelStarshifter: (state: GameState, actorId: string) => cancelChallengeShiftMutable(state, actorId, now),
  };
}
function drawResource(state: GameState, player: PlayerState, now?: number, triggerPassives = true): boolean {
  if (!canDraw(state, player)) return false;
  const drawn = state.supply.shift()!;
  player.hand.push(drawn);
  if (triggerPassives && now !== undefined) triggerSibillaAfterDrawMutable(state, player, drawn, now, effectTools(now));
  return true;
}
function stars(player: PlayerState): number {
  return countPlayerStars(player).after;
}
function summonDefinition(player: PlayerState, definition: typeof CARD_DEFINITIONS[string], turnNumber: number): typeof CARD_DEFINITIONS[string] {
  return adjustedSummonDefinition(player, definition, turnNumber);
}

function elementalMagicPayments(player: PlayerState, element: string, minimum: number, excludedId: string): string[][] {
  const candidates = player.hand.filter(card => {
    const definition = CARD_DEFINITIONS[card.definitionId];
    return card.instanceId !== excludedId && resourceValue(definition) > 0 && paysElement(definition, element);
  });
  const singles = candidates.filter(card => resourceValue(CARD_DEFINITIONS[card.definitionId]) >= minimum).map(card => [card.instanceId]);
  const pairs: string[][] = [];
  for (let left = 0; left < candidates.length; left++) for (let right = left + 1; right < candidates.length; right++) {
    const first = resourceValue(CARD_DEFINITIONS[candidates[left].definitionId]);
    const second = resourceValue(CARD_DEFINITIONS[candidates[right].definitionId]);
    if (first < minimum && second < minimum && first + second >= minimum) pairs.push([candidates[left].instanceId, candidates[right].instanceId]);
  }
  return [...singles, ...pairs];
}

function magicLegalActions(state: GameState, player: PlayerState): Extract<GameAction, { type: 'playMagic' }>[] {
  const actions: Extract<GameAction, { type: 'playMagic' }>[] = [];
  for (const card of player.hand) {
    const effect = CARD_DEFINITIONS[card.definitionId].effect;
    if (effect === 'author-magic-bididi' && player.gems.length < 4) {
      const payments = elementalMagicPayments(player, 'Aria', 3, card.instanceId);
      for (const target of state.players.filter(target => target.id !== player.id && target.gems.length > 0)) {
        for (const paymentIds of payments) actions.push({ type: 'playMagic', cardId: card.instanceId, targetId: target.id, paymentIds });
      }
    } else if (effect === 'author-magic-abracadabra') {
      for (const target of state.players.filter(target => target.id !== player.id && target.hand.length > 0 && !aleHas(target, 'banshee'))) actions.push({ type: 'playMagic', cardId: card.instanceId, targetId: target.id });
    } else if (effect === 'author-magic-psicacogia') {
      for (const demon of state.limbo.filter(candidate => CARD_DEFINITIONS[candidate.definitionId].category === 'demon')) {
        for (let slot = 0; slot < player.piles.length; slot++) if (player.piles[slot].length < PRESET.pileLimit) {
          for (const paymentIds of elementalMagicPayments(player, 'Fuoco', 1, card.instanceId)) actions.push({ type: 'playMagic', cardId: card.instanceId, demonId: demon.instanceId, slot, paymentIds });
        }
      }
    } else if (effect === 'author-magic-richiamo' && state.boss) {
      actions.push({ type: 'playMagic', cardId: card.instanceId });
    } else if (effect === 'author-magic-hocus' && hocusActions(player).length) {
      actions.push({ type: 'playMagic', cardId: card.instanceId });
    } else if (effect === 'author-magic-illuminazione') {
      const targets = player.piles.map(pile => pile.at(-1)).filter((candidate): candidate is CardInstance => Boolean(candidate && !candidate.blocked));
      const sources = state.players.flatMap(candidate => candidate.piles.map(pile => pile.at(-1))).filter((candidate): candidate is CardInstance => Boolean(candidate && !candidate.blocked));
      for (const target of targets) for (const source of sources) {
        if (source.instanceId === target.instanceId) continue;
        const sourceDefinition = CARD_DEFINITIONS[source.definitionId];
        if (sourceDefinition.effect === 'none' || (sourceDefinition.timing !== 'A' && sourceDefinition.timing !== 'P')) continue;
        if (sourceDefinition.timing === 'A') {
          const usable = sourceDefinition.effect === 'action-draw' ? canDraw(state, player) : canActivateAuthorAction(state, player, { ...target, actionUsedTurn: undefined }, sourceDefinition.effect);
          if (!usable) continue;
        }
        actions.push({ type: 'playMagic', cardId: card.instanceId, demonId: target.instanceId, sourceCardId: source.instanceId });
      }
    }
  }
  return actions;
}
function canActivateArtifact(state: GameState, player: PlayerState, artifact = player.artifact): boolean {
  if (!artifact || artifact.actionUsedTurn === state.turnNumber) return false;
  const effect = artifactEffect(artifact);
  if (effect === 'author-artifact-abadir') return state.actionsRemaining === PRESET.actionsPerTurn && Boolean(state.boss);
  if (effect === 'author-artifact-succo') return state.supply.length > 0;
  if (effect === 'author-artifact-unto') return state.players.some(owner => ![...owner.piles.flat(), ...(owner.familiar ? [owner.familiar] : [])].some(card => card.blocked) && owner.piles.some(pile => pile.length));
  if (effect === 'author-artifact-grimorium') return player.piles.flat().some(card => CARD_DEFINITIONS[card.definitionId].stars === 1);
  if (effect === 'author-artifact-sfera') return state.actionsRemaining === PRESET.actionsPerTurn && state.supply.length >= 2;
  return effect === 'author-artifact-anello'
    && player.hand.some(card => CARD_DEFINITIONS[card.definitionId].category === 'magic')
    && state.invocations.length > 0
    && player.piles.some(pile => pile.length < PRESET.pileLimit);
}
function activateArtifactMutable(state: GameState, player: PlayerState, artifact: CardInstance, now: number): void {
      artifact.actionUsedTurn = state.turnNumber;
      const definition = { ...CARD_DEFINITIONS[artifact.definitionId], effect: artifactEffect(artifact) };
      if (definition.effect === 'author-artifact-abadir') {
        state.pendingEffect = { actorId: player.id, sourceCardId: artifact.instanceId, sourceDefinitionId: artifact.definitionId, kind: 'artifact-abadir' };
      } else if (definition.effect === 'author-artifact-unto') {
        state.pendingEffect = { actorId: player.id, sourceCardId: artifact.instanceId, sourceDefinitionId: artifact.definitionId, kind: 'artifact-unto-target' };
      } else if (definition.effect === 'author-artifact-succo') {
        const drawn = state.supply[0];
        if (drawResource(state, player, now) && CARD_DEFINITIONS[drawn.definitionId].tribute?.kind === 'element' && state.players.some(owner => [...owner.piles.flat(), ...(owner.familiar ? [owner.familiar] : [])].some(card => card.blocked))) {
          const effect: PendingAuthorEffect = { actorId: player.id, sourceCardId: artifact.instanceId, sourceDefinitionId: artifact.definitionId, kind: 'artifact-succo-wake' };
          if (state.pendingEffect) state.effectQueue.push(effect); else state.pendingEffect = effect;
        }
        event(state, 'artifactResolved', `${definition.name}: rivela ${drawn ? CARD_DEFINITIONS[drawn.definitionId].name : 'nessuna carta'}.`, now, player.id);
      } else if (definition.effect === 'author-artifact-grimorium') {
        for (const card of player.piles.flat()) if (CARD_DEFINITIONS[card.definitionId].stars === 1) card.temporaryBaseStars = 3;
        event(state, 'artifactResolved', `${definition.name}: i Demoni LV 1 di ${player.name} sono LV 3 fino a fine turno.`, now, player.id);
      } else if (definition.effect === 'author-artifact-sfera') {
        state.pendingEffect = { actorId: player.id, sourceCardId: artifact.instanceId, sourceDefinitionId: artifact.definitionId, kind: 'artifact-sfera-order' };
        event(state, 'artifactEffect', `${definition.name}: ${player.name} guarda privatamente le prime 2 carte Tributo e sceglie quale lasciare in cima.`, now, player.id);
      } else {
        state.pendingEffect = { actorId: player.id, sourceCardId: artifact.instanceId, sourceDefinitionId: artifact.definitionId, kind: 'artifact-anello-discard' };
        event(state, 'artifactEffect', `${definition.name}: scegli una Magia da scartare, poi rivela la prima carta Evocazioni.`, now, player.id);
      }
}
function validateLimit(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1 || value > 100_000) throw new TypeError(`${name} deve essere un intero tra 1 e 100000 (limite tecnico).`);
  return value;
}

export function createGame(players: PlayerSetup[], seed: number, options: { maxTurns?: number; maxActions?: number; now?: number; preset?: PresetId } = {}): GameState {
  const manual = options.preset === 'author-manual';
  if (!Array.isArray(players) || players.length < (manual ? 1 : 2) || players.length > 5) throw new TypeError(manual ? 'Sono richiesti da 1 a 5 giocatori.' : 'Sono richiesti da 2 a 5 giocatori.');
  if (!Number.isSafeInteger(seed)) throw new TypeError('Seed non valido: richiesto un intero sicuro.');
  if (!isRecord(options) || !Object.keys(options).every(key => ['maxTurns', 'maxActions', 'now', 'preset'].includes(key)) || (options.preset !== undefined && !['technical-fixtures', 'challenge-fixtures', 'author-playtest', 'author-manual', TOM_NO_ARTIFACTS, ALE_BETA].includes(options.preset))) throw new TypeError('Opzioni non valide.');
  const challenges = options.preset === 'challenge-fixtures';
  const author = isAutomaticAuthorPreset(options.preset);
  const noArtifacts = options.preset === TOM_NO_ARTIFACTS;
  const ale = options.preset === ALE_BETA;
  const now = options.now ?? 0;
  if (!validTime(now)) throw new TypeError('Timestamp non valido.');
  const ids = new Set<string>();
  for (const player of players) {
    if (!isRecord(player) || !hasKeys(player, ['id', 'name', 'kind'], ['difficulty']) || !validId(player.id) || ids.has(player.id) || typeof player.name !== 'string' || player.name.trim().length === 0 || player.name.length > 80 || !['human', 'bot'].includes(player.kind as string) || (player.difficulty !== undefined && !['easy', 'medium', 'hard'].includes(player.difficulty as string))) throw new TypeError('Configurazione giocatore non valida.');
    ids.add(player.id);
  }
  const state: GameState = {
    version: 0, rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION, presetId: options.preset ?? PRESET.id,
    phase: 'playing', turnNumber: 1, currentPlayerId: players[0].id, actionsRemaining: PRESET.actionsPerTurn,
    players: players.map(player => ({ ...player, element: '', name: player.name.trim(), hand: [], piles: Array.from({ length: PRESET.slotsPerPlayer }, () => []), artifact: null, gems: [], effectUses: { sibillaChangedTurn: null, oraUsedTurn: null } })),
    limbo: [], discard: [], supply: [], invocations: [], events: [], seed, rngState: seed >>> 0, receipts: [],
    acceptedCommands: 0, maxTurns: validateLimit(options.maxTurns ?? PRESET.defaultMaxTurns, 'maxTurns'), maxActions: validateLimit(options.maxActions ?? PRESET.defaultMaxActions, 'maxActions'), lastNow: now,
    winner: null, capabilities: { bossChallenges: challenges || author || manual, magistDuels: challenges || author || manual },
    challenge: null, pendingEffect: null, effectQueue: [], challengeHistory: [], boss: challenges ? structuredClone(FIXTURE_BOSS) : null, bossDeck: [], bossDrawPile: [], bossDiscardPile: [], gemSupply: [], revealedHandCardIds: [],
  };
  assignPlayerElements(seed, state.players.length).forEach((element, index) => { state.players[index].element = element; });
  if (author || manual) {
    state.bossDrawPile = shuffle(structuredClone([...AUTHOR_PROVISIONAL_BOSSES]), state);
    state.boss = state.bossDrawPile.shift() ?? null;
  }
  if (ale) {
    state.bossDrawPile = shuffle(structuredClone([...ALE_BETA_BOSSES]), state);
    state.boss = state.bossDrawPile.shift() ?? null;
    for (const player of state.players) {
      player.familiar = { instanceId: `familiar-${player.id}`, definitionId: ALE_BETA_FAMILIARS.find(c => c.element === player.element)!.id };
      player.acquiredBosses = [];
    }
  }
  const supplyDefinitions = noArtifacts ? TOM_NO_ARTIFACTS_SUPPLY_IDS : manual || author ? AUTHOR_PLAYTEST_SUPPLY_IDS : challenges ? ['fixture-resource', 'fixture-plus-earth', 'fixture-minus-earth', 'fixture-zero-earth', 'fixture-protect-earth', 'fixture-choice', 'fixture-shifter'] : ['fixture-resource'];
  state.supply = manual || author
    ? shuffle(supplyDefinitions.map(definitionId => ({ instanceId: `${definitionId}-${manual ? 'manual-' : ''}1`, definitionId })), state)
    : shuffle(Array.from({ length: PRESET.resourceCopies }, (_, index) => ({ instanceId: `resource-${index + 1}`, definitionId: supplyDefinitions[index % supplyDefinitions.length] })), state);
  const demonDefinitions = manual
    ? AUTHOR_MANUAL_DEMON_IDS.map(id => CARD_DEFINITIONS[id])
    : author
      ? (ale ? ALE_BETA_DEMON_IDS : noArtifacts ? TOM_NO_ARTIFACTS_DEMON_IDS : AUTHOR_PLAYTEST_DEMON_IDS).map(id => CARD_DEFINITIONS[id])
      : Object.values(CARD_DEFINITIONS).filter(card => card.category === 'demon' && card.fixture && (challenges ? card.challengeFixture : !card.challengeFixture));
  const demonCopies = author || manual ? PUBLIC_DEMON_COPIES : PRESET.demonCopiesPerDefinition;
  state.invocations = shuffle(demonDefinitions.flatMap(card => Array.from({ length: demonCopies }, (_, index) => ({ instanceId: `${card.id}-${manual ? 'manual-' : ''}${index + 1}`, definitionId: card.id }))), state);
  for (const player of state.players) for (let index = 0; index < PRESET.startingHandSize; index++) drawResource(state, player);
  if (challenges) {
    state.bossDeck = shuffle(Array.from({ length: 48 }, (_, index) => ({ instanceId: `boss-response-${index + 1}`, definitionId: supplyDefinitions[index % supplyDefinitions.length] })), state);
    state.gemSupply = Array.from({ length: 60 }, (_, index) => `fixture-gem-${index + 1}`);
    for (const player of state.players) {
      player.gems.push(state.gemSupply.shift()!);
      for (let slot = 0; slot < 2; slot++) player.piles[slot].push(...state.invocations.splice(0, 2));
    }
  }
  if (author || manual) {
    state.gemSupply = Array.from({ length: 60 }, (_, index) => `${manual ? 'manual' : 'playtest'}-gem-${index + 1}`);
    for (const player of state.players) player.gems.push(state.gemSupply.shift()!);
  }
  state.limbo = state.invocations.splice(0, PRESET.limboSize);
  if (author || manual) state.invocations = shuffle([...state.invocations, ...AUTHOR_FATE_IDS.map(definitionId => ({ instanceId: `${definitionId}-${manual ? 'manual-' : ''}1`, definitionId }))], state);
  event(state, 'gameStarted', ale ? 'Ale_beta: 55 Demoni, 5 folletti, Famiglio iniziale, 10 Boss illustrati con abilità dopo la conquista. Vince chi raggiunge 5 Gemme.' : manual ? 'Tavolo manuale giocabile: mano iniziale 5, Limbo 5, pesca ed evocazione attive; i movimenti diretti restano liberi e gli effetti incompleti non vengono automatizzati.' : author ? 'Playtest autore: Demoni, 2 carte Fato, elementi dei Magisti, duelli e 20 Boss provvisori. Vince chi conquista 5 Gemme.' : challenges ? 'Preset sfide fixture: Boss e duelli abilitati con policy tecniche dichiarate; vittoria a 5 Gemme.' : 'Partita avviata con sole fixture tecniche. Le due sfide sono disabilitate in questo preset.', now);
  if (ale) for (const card of state.limbo) aleForceRevealed(state, state.players[0], card);
  return state;
}

function legalActions(state: GameState, viewerId: string): GameAction[] {
  if (state.phase !== 'playing') return [];
  const manual = state.presetId === 'author-manual';
  if (state.pendingEffect) return authorEffectLegalActions(state, viewerId);
  if (state.challenge) return challengeLegalActions(state, viewerId);
  if (state.currentPlayerId !== viewerId) return manual ? manualLegalActions(state, viewerId) : [];
  const player = state.players.find(player => player.id === viewerId);
  if (!player) return [];
  const actions: GameAction[] = [];
  for (const card of player.hand) if (CARD_DEFINITIONS[card.definitionId].category === 'artifact') actions.push({ type: 'installArtifact', cardId: card.instanceId });
  if (state.actionsRemaining > 0) {
    if (state.capabilities.bossChallenges && state.boss && state.gemSupply.length && (isAuthorPreset(state.presetId) || state.bossDeck.length)) actions.push({ type: 'challengeBoss' });
    if (state.capabilities.magistDuels) for (const defender of state.players) for (const stake of [1, 2] as const) {
      if (mayDeclareDuel(state, player, defender, stake)) actions.push({ type: 'challengeMagist', targetId: defender.id, stake });
    }
    if (canDraw(state, player)) actions.push({ type: 'draw' });
    for (const card of state.limbo) {
      const definition = CARD_DEFINITIONS[card.definitionId];
      if (state.presetId === ALE_BETA && player.familiar && !player.familiar.blocked) {
        const withFamiliar = findPayment(player.hand, aleFamiliarDiscount(player, summonDefinition(player, definition, state.turnNumber), true));
        if (withFamiliar) for (let slot = 0; slot < PRESET.slotsPerPlayer; slot++) if (player.piles[slot].length < PRESET.pileLimit) actions.push({ type: 'summon', cardId: card.instanceId, slot, paymentIds: withFamiliar, useFamiliar: true });
      }
      const paymentIds = findPayment(player.hand, summonDefinition(player, definition, state.turnNumber), player.temporaryEarthWildcard ? 'Terra' : undefined);
      if (!paymentIds) continue;
      for (let slot = 0; slot < PRESET.slotsPerPlayer; slot++) {
        if (player.piles[slot].length < PRESET.pileLimit) actions.push({ type: 'summon', cardId: card.instanceId, slot, paymentIds });
      }
    }
    for (const pile of player.piles) {
      const top = pile.at(-1);
      if (top && !top.blocked && (top.actionUsedTurn !== state.turnNumber || top.definitionId === 'ale-dullahan') && ((CARD_DEFINITIONS[top.definitionId].effect === 'action-draw' && canDraw(state, player)) || canActivateAuthorAction(state, player, top) || (top.definitionId.startsWith('ale-') && top.copiedEffectPersistent && canActivateArtifact(state, player, top)))) actions.push({ type: 'activate', cardId: top.instanceId });
    }
    if (isAuthorPreset(state.presetId)) actions.push(...magicLegalActions(state, player));
    if (canActivateArtifact(state, player)) actions.push({ type: 'activateArtifact', cardId: player.artifact!.instanceId });
  }
  actions.push({ type: 'endTurn' });
  return manual ? [...actions, ...manualLegalActions(state, viewerId)] : actions;
}

export function getView(state: GameState, viewerId: string): GameView {
  const players: PlayerView[] = state.players.map(player => ({
    ...(player.temporaryTotalStars ? { temporaryTotalStars: player.temporaryTotalStars } : {}),
    ...(player.temporaryEarthWildcard ? { temporaryEarthWildcard: true } : {}),
    ...(player.familiar ? { familiar: player.familiar, acquiredBosses: player.acquiredBosses } : {}),
    id: player.id, name: player.name, kind: player.kind, element: player.element, ...(player.difficulty ? { difficulty: player.difficulty } : {}),
    handCount: player.hand.length, ...(viewerId === player.id ? { hand: player.hand } : {}), revealedHand: player.hand.filter(card => state.revealedHandCardIds.includes(card.instanceId)), piles: player.piles, artifact: player.artifact, stars: stars(player), gems: player.gems,
  }));
  const boss = state.boss && (isAuthorPreset(state.presetId)) && !state.boss.revealed
    ? { id: 'author-boss-covered', name: 'Boss coperto', fixture: false, provisional: true, revealed: false, orientation: state.boss.orientation, sides: [] }
    : state.boss;
  return structuredClone({
    version: state.version, rulesVersion: state.rulesVersion, catalogVersion: state.catalogVersion, presetId: state.presetId,
    phase: state.phase, turnNumber: state.turnNumber, currentPlayerId: state.currentPlayerId, actionsRemaining: state.actionsRemaining,
    players, limbo: state.limbo, discard: state.discard, supplyCount: state.supply.length, invocationCount: state.invocations.length,
    events: state.events, legalActions: legalActions(state, viewerId), ...(state.stopReason ? { stopReason: state.stopReason } : {}),
    winner: state.winner, capabilities: state.capabilities, manualMode: state.presetId === 'author-manual',
    challenge: challengeView(state, viewerId), challengeHistory: state.challengeHistory, boss,
    pendingEffect: pendingAuthorEffectView(state, viewerId),
    pendingActorIds: state.players.filter(player => legalActions(state, player.id).length > 0).map(player => player.id),
    challengePolicy: state.presetId === ALE_BETA ? ALE_BETA_POLICY : state.presetId === TOM_NO_ARTIFACTS ? TOM_NO_ARTIFACTS_POLICY : isAuthorPreset(state.presetId) ? AUTHOR_PLAYTEST_POLICY : CHALLENGE_POLICY, blockedCapabilities: state.presetId === ALE_BETA ? [] : state.presetId === TOM_NO_ARTIFACTS ? TOM_NO_ARTIFACTS_BLOCKERS : isAuthorPreset(state.presetId) ? AUTHOR_PLAYTEST_BLOCKERS : CHALLENGE_BLOCKERS,
  });
}

export function applyCommand(state: GameState, actorId: string, input: Command, now: number, skipSpecchio = false, skipAleHooks = false): CommandResult {
  const fail = (error: string): CommandResult => ({ ok: false, state, error });
  const command = parseCommand(input);
  if (!command) return fail('Comando malformato.');
  const player = state.players.find(player => player.id === actorId);
  if (!player) return fail('Giocatore sconosciuto.');
  if (command.action.type === 'challengeBoss' && !state.capabilities.bossChallenges) return fail('Sfide Boss disabilitate in questo preset.');
  if (command.action.type === 'challengeMagist' && !state.capabilities.magistDuels) return fail('Duelli Magisti disabilitati in questo preset.');
  const print = fingerprint(command);
  const receipt = state.receipts.find(receipt => receipt.actorId === actorId && receipt.id === command.id);
  if (receipt) return receipt.fingerprint === print ? { ok: true, state, duplicate: true } : fail('ID comando già usato con un contenuto diverso.');
  if (command.expectedVersion !== state.version) return fail('Versione non aggiornata: sincronizza lo stato e riprova.');
  if (state.phase !== 'playing') return fail(state.winner ? 'La partita è terminata con un vincitore.' : 'La partita è terminata senza vincitore.');
  if (!validTime(now) || now < state.lastNow) return fail('Timestamp non valido o precedente allo stato corrente.');
  const action = command.action;
  const interceptSpecchio = (): CommandResult | undefined => {
    if (skipSpecchio) return;
    let sourceId = ['playMagic', 'installArtifact', 'activateArtifact', 'challengeMagic', 'challengeShift'].includes(action.type) && 'cardId' in action ? action.cardId
      : action.type === 'resolveDemonRotation' && action.steps !== 0 && state.pendingEffect ? state.pendingEffect.sourceCardId
      : action.type === 'resolveOptionalEffect' && action.accept && state.pendingEffect && !['artifact-specchio-offer', 'artifact-abadir', 'artifact-succo-wake', 'hand-overflow', 'sibilla-redraw', 'orias-draw', 'ora-replace'].includes(state.pendingEffect.kind) ? state.pendingEffect.sourceCardId : undefined;
    if (!sourceId && ['challengeBoss', 'challengeMagist', 'challengePass'].includes(action.type) && state.players.some(owner => owner.artifact && CARD_DEFINITIONS[owner.artifact.definitionId].effect === 'author-artifact-specchio') && state.players.some(owner => owner.artifact && CARD_DEFINITIONS[owner.artifact.definitionId].effect === 'author-artifact-necronomicon' && [...owner.piles.flat(), ...(owner.familiar ? [owner.familiar] : [])].some(card => card.blocked))) {
      const preview = applyCommand(state, actorId, command, now, true);
      const wake = preview.ok && preview.state.events.slice(state.events.length).find(event => event.type === 'artifactPassive' && event.text.includes('Necronomicon'));
      if (wake) sourceId = state.players.find(owner => owner.id === wake.actorId)?.artifact?.instanceId;
    }
    if (!sourceId) return;
    const sourceOwner = state.players.find(owner => owner.hand.some(card => card.instanceId === sourceId) || owner.artifact?.instanceId === sourceId || owner.piles.flat().some(card => card.instanceId === sourceId));
    const card = sourceOwner && [...sourceOwner.hand, ...sourceOwner.piles.flat(), ...(sourceOwner.artifact ? [sourceOwner.artifact] : [])].find(card => card.instanceId === sourceId);
    if (!sourceOwner || !card) return;
    const next = structuredClone(state);
    if (!beginSpecchioMutable(next, next.players.find(owner => owner.id === sourceOwner.id)!, card, now, effectTools(now), { mirrorCommand: { actorId, action }, ...(state.pendingEffect ? { mirrorOriginalEffect: structuredClone(state.pendingEffect) } : {}) })) return;
    next.version++; next.lastNow = now; next.acceptedCommands++;
    next.receipts.push({ actorId, id: command.id, fingerprint: print });
    return { ok: true, state: next };
  };
  if (state.pendingEffect && (action.type === 'manualCard' || action.type === 'manualBoss')) return fail('Completa prima la scelta dell’effetto o gli scarti per il limite mano.');
  if (state.presetId === 'author-manual' && (action.type === 'manualCard' || action.type === 'manualBoss')) {
    if (!manualLegalActions(state, actorId).some(candidate => fingerprint({ ...command, action: candidate }) === print)) return fail('Movimento manuale non disponibile per questa carta.');
    const next = structuredClone(state);
    next.version++; next.lastNow = now; next.acceptedCommands++;
    next.receipts.push({ actorId, id: command.id, fingerprint: print });
    applyManualActionMutable(next, actorId, action, now);
    releaseDepartedKarma(next);
    if (!skipAleHooks) aleAfterCommand(state, next, actorId, now, effectTools(now));
    enforceHandLimitMutable(next);
    return { ok: true, state: next };
  }
  if (action.type === 'manualCard' || action.type === 'manualBoss') return fail('I movimenti manuali sono disponibili soltanto nel tavolo manuale.');
  if (state.pendingEffect) {
    if ((action.type !== 'aleChoose' && action.type !== 'resolveEffect' && action.type !== 'resolveBelleth' && action.type !== 'resolveOptionalEffect' && action.type !== 'resolveDemonRotation' && action.type !== 'resolveFateGive' && action.type !== 'resolveFateDemon' && action.type !== 'resolveMagicGive' && action.type !== 'resolvePranayama' && action.type !== 'resolveAnemosTarget' && action.type !== 'resolveDemonPlayer' && action.type !== 'resolveDemonCard' && action.type !== 'resolveDemonSlot' && action.type !== 'resolveForcedEntry' && action.type !== 'resolveEchidnaPile' && action.type !== 'resolveEchidna' && action.type !== 'resolveArtifactDiscard' && action.type !== 'resolveArtifactPlace' && action.type !== 'resolveCrystal' && action.type !== 'resolveTengu' && action.type !== 'resolveHocus') || !authorEffectLegalActions(state, actorId).some(candidate => fingerprint({ ...command, action: candidate }) === print)) return fail('Completa la scelta dell’effetto con un’opzione disponibile.');
    const mirror = interceptSpecchio(); if (mirror) return mirror;
    const next = structuredClone(state);
    next.version++;
    next.lastNow = now;
    next.acceptedCommands++;
    next.receipts.push({ actorId, id: command.id, fingerprint: print });
    resolveAuthorEffectMutable(next, actorId, action, now, effectTools(now));
    if (next.phase === 'playing' && next.acceptedCommands >= next.maxActions) endMutable(next, now, `Limite tecnico: ${next.maxActions} comandi accettati (fine turno incluso).`);
    returnCoveredZinMutable(state, next, now);
    releaseDepartedKarma(next);
    if (!skipAleHooks) aleAfterCommand(state, next, actorId, now, effectTools(now));
    enforceHandLimitMutable(next);
    return { ok: true, state: next };
  }
  if (action.type === 'aleChoose' || action.type === 'resolveEffect' || action.type === 'resolveBelleth' || action.type === 'resolveOptionalEffect' || action.type === 'resolveDemonRotation' || action.type === 'resolveFateGive' || action.type === 'resolveFateDemon' || action.type === 'resolveMagicGive' || action.type === 'resolvePranayama' || action.type === 'resolveAnemosTarget' || action.type === 'resolveDemonPlayer' || action.type === 'resolveDemonCard' || action.type === 'resolveDemonSlot' || action.type === 'resolveForcedEntry' || action.type === 'resolveEchidnaPile' || action.type === 'resolveEchidna' || action.type === 'resolveArtifactDiscard' || action.type === 'resolveArtifactPlace' || action.type === 'resolveCrystal' || action.type === 'resolveTengu' || action.type === 'resolveHocus') return fail('Nessun effetto in attesa di scelta.');
  if (state.challenge || action.type.startsWith('challenge')) {
    if (state.challenge?.window && now >= state.challenge.window.expiresAt) return fail('Finestra facoltativa scaduta; sincronizza il tempo di gioco.');
    const legal = legalActions(state, actorId);
    if (!legal.some(candidate => fingerprint({ ...command, action: candidate }) === print)) {
      if (action.type === 'challengeCommit' && action.cardId && player.hand.some(card => card.instanceId === action.cardId && CARD_DEFINITIONS[card.definitionId].modifier?.kind === 'per-gem-undefined')) return fail('−1 per Gemma bloccato: formula non definita.');
      return fail('Azione sfida non legale: verifica partecipante, fase, carta, scelta già impegnata e disponibilità della posta.');
    }
    const mirror = interceptSpecchio(); if (mirror) return mirror;
    const next = structuredClone(state);
    next.version++;
    next.lastNow = now;
    next.acceptedCommands++;
    next.receipts.push({ actorId, id: command.id, fingerprint: print });
    if (action.type === 'challengeBoss' || action.type === 'challengeMagist') {
      next.actionsRemaining--;
      if (action.type === 'challengeBoss' && next.presetId === ALE_BETA) {
        const chosen = next.players.find(p => p.id === actorId)!.aleTurn?.bossId;
        const index = next.bossDrawPile.findIndex(b => b.id === chosen);
        if (index >= 0 && next.boss) [next.boss, next.bossDrawPile[index]] = [next.bossDrawPile[index], next.boss];
      }
      if (action.type === 'challengeBoss') triggerBehemothChallengeMutable(next, next.players.find(candidate => candidate.id === actorId)!);
      declareChallengeMutable(next, actorId, action, now);
    } else {
      const intercepted = action.type === 'challengeShift' && beginStellaReactionMutable(next, actorId, action, now, effectTools(now));
      const starshifterDraw = !intercepted && action.type === 'challengeShift' && action.mode !== 'rotate' && CARD_DEFINITIONS[player.hand.find(card => card.instanceId === action.cardId)!.definitionId].starshifter?.refuseOrRedirectAndDraw ? next.supply[0] : undefined;
      if (!intercepted) applyChallengeMutable(next, actorId, action, now);
      if (!intercepted && action.type === 'challengeShift') {
        const effectPlayer = next.players.find(candidate => candidate.id === actorId)!;
        if (starshifterDraw) triggerSibillaAfterDrawMutable(next, effectPlayer, starshifterDraw, now, effectTools(now));
        triggerOriasAfterStarshifterMutable(next, effectPlayer, now, effectTools(now));
      }
    }
    if (!next.challenge) checkVictoryMutable(next, now);
    if (next.phase === 'playing' && next.acceptedCommands >= next.maxActions) endMutable(next, now, `Limite tecnico: ${next.maxActions} comandi accettati (fine turno incluso).`);
    returnCoveredZinMutable(state, next, now);
    releaseDepartedKarma(next);
    if (!skipAleHooks) aleAfterCommand(state, next, actorId, now, effectTools(now));
    enforceHandLimitMutable(next);
    return { ok: true, state: next };
  }
  if (state.currentPlayerId !== actorId) return fail('Non è il tuo turno.');
  if (action.type !== 'endTurn' && action.type !== 'installArtifact' && state.actionsRemaining <= 0) return fail('Azioni esaurite: termina il turno.');
  switch (action.type) {
    case 'draw':
      if (!canDraw(state, player)) return fail(state.supply.length === 0 ? 'Mazzo risorse esaurito: nessun riciclo nel preset tecnico.' : 'Limite della mano raggiunto (6).');
      break;
    case 'summon': {
      const card = state.limbo.find(card => card.instanceId === action.cardId);
      if (!card) return fail('Demone non presente nel Limbo.');
      if (player.piles[action.slot].length >= PRESET.pileLimit) return fail('Pila piena: massimo 3 carte.');
      const definition = CARD_DEFINITIONS[card.definitionId];
      if (definition.category !== 'demon') return fail('La carta non è un demone.');
      if (action.useFamiliar && (state.presetId !== ALE_BETA || !player.familiar || player.familiar.blocked)) return fail('Famiglio non disponibile.');
      const paymentError = validatePayment(player.hand, aleFamiliarDiscount(player, summonDefinition(player, definition, state.turnNumber), action.useFamiliar), action.paymentIds, player.temporaryEarthWildcard ? 'Terra' : undefined);
      if (paymentError) return fail(paymentError);
      break;
    }
    case 'activate': {
      const card = player.piles.map(pile => pile.at(-1)).find(card => card?.instanceId === action.cardId);
      if (!card) return fail('Solo un Demone A in cima alla tua Pila può attivarsi.');
      if (card.blocked) return fail('Questo Demone è bloccato e non può attivare effetti.');
      if (card.actionUsedTurn === state.turnNumber && card.definitionId !== 'ale-dullahan') return fail('Ogni effetto A può essere usato al massimo una volta per turno.');
      const effect = CARD_DEFINITIONS[card.definitionId].effect;
      if (effect !== 'action-draw' && !canActivateAuthorAction(state, player, card) && !(card.definitionId.startsWith('ale-') && card.copiedEffectPersistent && canActivateArtifact(state, player, card))) return fail(effect === 'author-huli' ? 'Huli richiede una carta da scartare e uno Spostastelle recuperabile.' : 'Questo Demone non ha un effetto A attivabile.');
      if (effect === 'action-draw' && !canDraw(state, player)) return fail('La fixture A non può pescare: mano piena o mazzo esaurito.');
      break;
    }
    case 'playMagic':
      if (!magicLegalActions(state, player).some(candidate => fingerprint({ ...command, action: candidate }) === print)) return fail('Questa Magia non può essere giocata con i bersagli o Tributi indicati.');
      break;
    case 'installArtifact': {
      const card = player.hand.find(card => card.instanceId === action.cardId);
      if (!card || CARD_DEFINITIONS[card.definitionId].category !== 'artifact') return fail('Puoi giocare come Manufatto attivo soltanto un Manufatto presente nella tua mano.');
      break;
    }
    case 'activateArtifact':
      if (player.artifact?.instanceId !== action.cardId || !canActivateArtifact(state, player)) return fail('Questo Manufatto non può essere attivato ora.');
      break;
  }
  const mirror = interceptSpecchio(); if (mirror) return mirror;
  // All validation precedes the copy and every mutation. Failures preserve the original object.
  const next = structuredClone(state);
  const current = next.players.find(player => player.id === actorId)!;
  next.version++;
  next.lastNow = now;
  next.acceptedCommands++;
  next.receipts.push({ actorId, id: command.id, fingerprint: print });
  const activatedArtifact = action.type === 'activateArtifact' ? current.artifact : action.type === 'activate' ? current.piles.flat().find(c => c.instanceId === action.cardId && c.definitionId.startsWith('ale-') && c.copiedEffectPersistent) : undefined;
  const freeCrystal = activatedArtifact && ['author-artifact-sfera', 'author-artifact-abadir'].includes(artifactEffect(activatedArtifact));
  if (action.type !== 'endTurn' && action.type !== 'installArtifact' && !freeCrystal) next.actionsRemaining--;
  switch (action.type) {
    case 'draw':
      if (!beginPranayamaDrawMutable(next, current, now, effectTools(now))) {
        drawResource(next, current, now, false);
        event(next, 'draw', `${current.name} pesca una risorsa.`, now, actorId);
        triggerSibillaAfterDrawMutable(next, current, current.hand.at(-1)!, now, effectTools(now));
      }
      break;
    case 'summon': {
      const index = next.limbo.findIndex(card => card.instanceId === action.cardId);
      const [card] = next.limbo.splice(index, 1);
      if (action.useFamiliar && current.familiar) current.familiar.blocked = true;
      const paymentHand = [...current.hand];
      const payments = new Set(action.paymentIds);
      next.discard.push(...current.hand.filter(card => payments.has(card.instanceId)));
      current.hand = current.hand.filter(card => !payments.has(card.instanceId));
      current.piles[action.slot].push(card);
      const definition = CARD_DEFINITIONS[card.definitionId];
      const artifact = current.artifact;
      const installedEffect = artifact ? CARD_DEFINITIONS[artifact.definitionId].effect : undefined;
      const adjusted = summonDefinition(current, definition, next.turnNumber);
      const usedKit = installedEffect === 'author-artifact-kit-goetia' && Boolean(validatePayment(paymentHand, definition, action.paymentIds)) && !validatePayment(paymentHand, adjusted, action.paymentIds);
      if (usedKit && artifact) artifact.actionUsedTurn = next.turnNumber;
      const copiedKit = artifactSources(current).find(c => c !== artifact && artifactEffect(c) === 'author-artifact-kit-goetia' && c.actionUsedTurn !== next.turnNumber);
      if (copiedKit) {
        const withoutKit = artifactSources(current).filter(c => artifactEffect(c) !== 'author-artifact-kit-goetia').reduce((adjusted, c) => artifactAdjustedDemon(adjusted, artifactEffect(c)), definition);
        const familiar = current.familiar ? { ...current.familiar, blocked: false } : undefined;
        if (validatePayment(paymentHand, aleFamiliarDiscount({ familiar }, withoutKit, action.useFamiliar), action.paymentIds)) copiedKit.actionUsedTurn = next.turnNumber;
      }
      event(next, 'summon', `${current.name} evoca ${definition.name} nello slot ${action.slot + 1}, pagando ${adjusted.cost}.${usedKit ? ' Kit Goetia permette di ignorare il requisito elementale.' : installedEffect === 'author-artifact-distributore' ? ' Distributore di caramelle riduce di 1 il Tributo.' : ''}`, now, actorId, {
        demonDefinitionId: card.definitionId, slot: action.slot,
        paymentDefinitionIds: paymentHand.filter(paid => payments.has(paid.instanceId)).map(paid => paid.definitionId),
        paymentInstanceIds: paymentHand.filter(paid => payments.has(paid.instanceId)).map(paid => paid.instanceId),
        ...(action.useFamiliar && current.familiar ? { familiarDefinitionId: current.familiar.definitionId } : {}),
      });
      returnCoveredZinMutable(state, next, now);
      const hasEntryEffect = definition.effect === 'entry-draw' || (definition.timing === 'E' && definition.effect !== 'none');
      if (hasEntryEffect && beginKarmaForEntryMutable(next, current, card, action.slot, index, now, effectTools(now))) break;
       if (hasEntryEffect && beginBelfagorForEntryMutable(next, current, card, now, effectTools(now))) break;
      if (definition.effect === 'entry-draw') {
        const drawn = drawResource(next, current, now);
        event(next, 'entryEffect', drawn ? 'Effetto E fixture: una risorsa pescata.' : 'Effetto E fixture senza pesca: mano piena o mazzo esaurito.', now, actorId);
      }
      applyAuthorEntryMutable(next, current, card, action.slot, now, effectTools(now));
       if (!next.limbo.some(candidate => candidate.instanceId === card.instanceId)) revealInvocationMutable(next, current, index, now, effectTools(now));
      break;
    }
    case 'activate':
      {
        const card = current.piles.map(pile => pile.at(-1)).find(card => card?.instanceId === action.cardId)!;
        card.actionUsedTurn = next.turnNumber;
        if (card.definitionId.startsWith('ale-') && card.copiedEffectPersistent && card.copiedEffect?.startsWith('author-artifact-')) { activateArtifactMutable(next, current, card, now); break; }
        if (beginKarmaForActionMutable(next, current, card, now, effectTools(now))) break;
        applyAuthorActionMutable(next, current, card, now, effectTools(now));
      }
      break;
    case 'playMagic': {
      const magicIndex = current.hand.findIndex(card => card.instanceId === action.cardId);
      const [magic] = current.hand.splice(magicIndex, 1);
      const definition = CARD_DEFINITIONS[magic.definitionId];
      next.discard.push(magic);
      const paymentIds = new Set(action.paymentIds ?? []);
      if (paymentIds.size) {
        next.discard.push(...current.hand.filter(card => paymentIds.has(card.instanceId)));
        current.hand = current.hand.filter(card => !paymentIds.has(card.instanceId));
      }
      if (definition.effect === 'author-magic-bididi') {
        const target = next.players.find(player => player.id === action.targetId)!;
        current.gems.push(target.gems.pop()!);
        event(next, 'magicResolved', `${current.name} usa Bididi Bodidi Bu!, scarta almeno 3 Aria e ruba una Gemma a ${target.name}.`, now, actorId);
      } else if (definition.effect === 'author-magic-abracadabra') {
        const target = next.players.find(player => player.id === action.targetId)!;
        [current.hand, target.hand] = [target.hand, current.hand];
        next.pendingEffect = { actorId, sourceCardId: magic.instanceId, sourceDefinitionId: magic.definitionId, kind: 'magic-abracadabra-give', targetCardId: target.id };
        event(next, 'magicEffect', `${current.name} usa Abracadabra: le mani vengono scambiate; ora deve dare una carta a ${target.name}.`, now, actorId);
      } else if (definition.effect === 'author-magic-psicacogia') {
        const index = next.limbo.findIndex(card => card.instanceId === action.demonId);
        const [demon] = next.limbo.splice(index, 1);
        current.piles[action.slot!].push(demon);
        event(next, 'magicResolved', `${current.name} usa Psicacogia, scarta almeno 1 Fuoco e sposta ${CARD_DEFINITIONS[demon.definitionId].name} dal Limbo nello Slot ${action.slot! + 1}, senza pagarne il costo.`, now, actorId);
        revealInvocationMutable(next, current, index, now, effectTools(now));
      } else if (definition.effect === 'author-magic-richiamo') {
        next.boss!.revealed = true;
        next.boss!.orientation = (next.boss!.orientation + 1) % next.boss!.sides.length;
        current.temporaryTotalStars = (current.temporaryTotalStars ?? 0) + 2;
        event(next, 'magicResolved', `${current.name} usa Richiamo magico (effetto provvisorio): scopre il Boss, lo ruota di 1 posizione in senso orario e aggiunge 2 ★ al proprio totale fino a fine turno.`, now, actorId);
      } else if (definition.effect === 'author-magic-hocus') {
        next.pendingEffect = { actorId, sourceCardId: magic.instanceId, sourceDefinitionId: magic.definitionId, kind: 'hocus-move', hocusMovedIds: [] };
        event(next, 'magicEffect', `${current.name} usa Hocus Pocus: può spostare fino a 2 Demoni non attivi fra le proprie pile.`, now, actorId);
      } else if (definition.effect === 'author-magic-illuminazione') {
        const target = current.piles.flat().find(card => card.instanceId === action.demonId)!;
        const source = next.players.flatMap(player => player.piles.flat()).find(card => card.instanceId === action.sourceCardId)!;
        const sourceDefinition = CARD_DEFINITIONS[source.definitionId];
        target.copiedEffect = sourceDefinition.effect;
        if (sourceDefinition.effect === 'ale-demon') target.aleCopiedDefinitionId = source.definitionId;
        target.copiedEffectSourceId = source.instanceId;
        event(next, 'magicResolved', `${current.name} usa Illuminazione: ${CARD_DEFINITIONS[target.definitionId].name} aggiunge l’effetto di ${sourceDefinition.name} fino a fine turno.`, now, actorId);
        if (sourceDefinition.timing === 'A') {
          if (!beginKarmaForActionMutable(next, current, target, now, effectTools(now), sourceDefinition.effect)) applyAuthorActionMutable(next, current, target, now, effectTools(now), sourceDefinition.effect);
        }
      }
      triggerMammonAfterMagicMutable(next, actorId);
      break;
    }
    case 'installArtifact': {
      const index = current.hand.findIndex(card => card.instanceId === action.cardId);
      const previous = current.artifact;
      current.artifact = current.hand.splice(index, 1)[0];
      if (previous) next.discard.push(previous);
      event(next, 'artifactInstalled', previous
        ? `${current.name} gioca ${CARD_DEFINITIONS[current.artifact.definitionId].name}: sostituisce ${CARD_DEFINITIONS[previous.definitionId].name}, che viene scartato. Il nuovo Manufatto resta attivo finché non viene sostituito o distrutto.`
        : `${current.name} gioca ${CARD_DEFINITIONS[current.artifact.definitionId].name}: resta attivo finché non viene sostituito o distrutto.`, now, actorId);
      break;
    }
    case 'activateArtifact': { activateArtifactMutable(next, current, current.artifact!, now); break; }
    case 'endTurn':
      event(next, 'endTurn', `${current.name} termina il turno.`, now, actorId);
      for (const participant of next.players) {
        delete participant.temporaryTotalStars;
        delete participant.temporaryEarthWildcard;
      }
      for (const participant of next.players) for (const pile of participant.piles) for (const card of pile) {
        if (card.blocked) delete card.blocked;
        delete card.temporaryBonusStars;
        delete card.temporaryBaseStars;
        delete card.aleCopiedDefinitionId;
        if (!card.copiedEffectPersistent) { delete card.copiedEffect; delete card.copiedEffectSourceId; }
      }
      if (next.presetId === ALE_BETA) for (const card of [...next.limbo, ...next.invocations, ...next.discard]) { delete card.temporaryBonusStars; delete card.temporaryBaseStars; delete card.aleCopiedDefinitionId; if (!card.copiedEffectPersistent) { delete card.copiedEffect; delete card.copiedEffectSourceId; } }
      if (next.turnNumber >= next.maxTurns) endMutable(next, now, `Limite tecnico: ${next.maxTurns} turni.`);
      else {
        const index = next.players.findIndex(player => player.id === actorId);
        next.currentPlayerId = next.players[(index + 1) % next.players.length].id;
        next.turnNumber++;
        next.actionsRemaining = PRESET.actionsPerTurn;
        const nextPlayer = next.players[(index + 1) % next.players.length];
        event(next, 'turnStarted', `Turno di ${nextPlayer.name}.`, now, next.currentPlayerId);
        triggerStartTurnAuthorEffectsMutable(next, nextPlayer, now, effectTools(now));
      }
      break;
  }
  if (next.phase === 'playing' && next.acceptedCommands >= next.maxActions) endMutable(next, now, `Limite tecnico: ${next.maxActions} comandi accettati (fine turno incluso).`);
  returnCoveredZinMutable(state, next, now);
  releaseDepartedKarma(next);
    if (!skipAleHooks) aleAfterCommand(state, next, actorId, now, effectTools(now));
    enforceHandLimitMutable(next);
  return { ok: true, state: next };
}

function endMutable(state: GameState, now: number, reason: string): void {
  interruptChallengeMutable(state, now);
  state.pendingEffect = null;
  state.effectQueue = [];
  state.phase = 'ended';
  state.actionsRemaining = 0;
  state.stopReason = reason;
  event(state, 'gameStopped', `${reason} Nessun vincitore.`, now);
}
function checkVictoryMutable(state: GameState, now: number): void {
  if (state.phase !== 'playing' || (!isAuthorPreset(state.presetId))) return;
  const winner = state.players.find(player => player.gems.length >= 5);
  if (!winner) return;
  state.phase = 'ended';
  state.winner = winner.id;
  state.actionsRemaining = 0;
  state.stopReason = `${winner.name} conquista 5 Gemme.`;
  event(state, 'gameWon', `${winner.name} conquista 5 Gemme e vince la partita.`, now, winner.id);
}
/** Advances only optional reaction windows. Mandatory preparation and loss choices never expire. */
export function advanceTime(state: GameState, now: number): CommandResult {
  if (!validTime(now) || now < state.lastNow) return { ok: false, state, error: 'Timestamp non valido o precedente allo stato corrente.' };
  if (state.phase !== 'playing' || state.pendingEffect || !state.challenge?.window || now < state.challenge.window.expiresAt) return { ok: true, state };
  const next = structuredClone(state);
  next.version++;
  next.lastNow = now;
  expireChallengeWindowMutable(next, now);
  returnCoveredZinMutable(state, next, now);
  releaseDepartedKarma(next);
    aleAfterCommand(state, next, state.challenge.attackerId, now, effectTools(now));
    enforceHandLimitMutable(next);
  return { ok: true, state: next };
}
export function stopGame(state: GameState, now: number, reason: string): GameState {
  if (state.phase === 'ended') return state;
  if (!validTime(now) || now < state.lastNow || typeof reason !== 'string' || !reason.trim() || reason.length > 300) throw new TypeError('Interruzione non valida.');
  const next = structuredClone(state);
  next.version++;
  next.lastNow = now;
  endMutable(next, now, reason.trim());
  return next;
}


