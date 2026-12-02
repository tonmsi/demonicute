import type { CardInstance, GameEvent, GameView } from '../shared/game.js';
import { moveMessages } from './move-messages.js';

export type Pace = 'fast' | 'normal' | 'guided';
export type MovePhase = 'actor' | 'selection' | 'movement' | 'result';
export interface MoveZone {
  kind: 'hand' | 'pile' | 'limbo' | 'discard' | 'supply' | 'invocations' | 'artifact' | 'familiar' | 'boss' | 'unknown';
  playerId?: string;
  slot?: number;
}
export interface CardMove {
  from: MoveZone;
  to: MoveZone;
  card?: CardInstance;
  count: number;
  covered: boolean;
}
export interface MovePlan {
  version: number;
  actorId: string;
  label: string;
  events: GameEvent[];
  moves: CardMove[];
  targets: MoveZone[];
  changedPlayers: string[];
  changes: { playerId: string; stars: number; gems: number; hand: number }[];
}
interface Located { card: CardInstance; zone: MoveZone; index: number }
const unknown: MoveZone = { kind: 'unknown' };
const labels: Record<string, string> = {
  draw: 'Pesca', summon: 'Evocazione', endTurn: 'Fine turno', turnStarted: 'Cambio turno',
  challengeDeclared: 'Dichiarazione di sfida', challengeBoss: 'Sfida al Boss',
  challengePass: 'Passaggio di priorità', challengeResolved: 'Esito della sfida',
  challengeCommit: 'Scelta coperta', challengeReady: 'Preparazione della sfida',
  magicResolved: 'Magia', magicEffect: 'Magia', artifactInstalled: 'Manufatto',
  artifactResolved: 'Effetto Manufatto', entryEffect: 'Effetto Entrata',
  gameWon: 'Vittoria', gameStopped: 'Partita conclusa', manualAction: 'Movimento manuale',
};

function locate(game: GameView): Map<string, Located> {
  const result = new Map<string, Located>();
  const add = (cards: readonly CardInstance[], zone: MoveZone) => cards.forEach((card, index) => result.set(card.instanceId, { card, zone, index }));
  add(game.limbo, { kind: 'limbo' }); add(game.discard, { kind: 'discard' });
  for (const player of game.players) {
    // This module receives only getView output, never engine state or legal action payloads.
    add(player.hand ?? player.revealedHand, { kind: 'hand', playerId: player.id });
    player.piles.forEach((pile, slot) => add(pile, { kind: 'pile', playerId: player.id, slot }));
    if (player.artifact) add([player.artifact], { kind: 'artifact', playerId: player.id });
    if (player.familiar) add([player.familiar], { kind: 'familiar', playerId: player.id });
  }
  return result;
}
const sameZone = (a: MoveZone, b: MoveZone) => a.kind === b.kind && a.playerId === b.playerId && a.slot === b.slot;

/** Describe observed public changes, not inferred bot intentions or intermediate effects.
 * Unknown origins stay unknown. Hidden acquisitions are represented only by counts. */
export function planMove(before: GameView, after: GameView): MovePlan {
  const seen = new Set(before.events.map(event => event.id));
  const events = after.events.filter(event => !seen.has(event.id));
  const actorId = events.find(event => event.actorId)?.actorId ?? before.pendingEffect?.actorId ?? before.challenge?.window?.actorId ?? before.currentPlayerId;
  const plan: MovePlan = { version: after.version, actorId, label: labels[events[0]?.type] ?? (before.pendingEffect ? 'Risoluzione dell’effetto' : before.challenge ? 'Sfida e reazioni' : 'Mossa'), events, moves: [], targets: [], changedPlayers: [], changes: [] };
  const oldCards = locate(before), newCards = locate(after);
  const publicPayments = new Map<string, string>();
  for (const event of events) if (event.type === 'summon' && event.actorId && Array.isArray(event.data?.paymentInstanceIds)) {
    for (const id of event.data.paymentInstanceIds) if (typeof id === 'string') publicPayments.set(id, event.actorId);
  }
  const ids = new Set([...oldCards.keys(), ...newCards.keys()]);
  const target = (zone: MoveZone) => { if (!plan.targets.some(item => sameZone(item, zone))) plan.targets.push(zone); };
  for (const id of ids) {
    const old = oldCards.get(id), next = newCards.get(id);
    if (old && next && sameZone(old.zone, next.zone)) {
      if ((old.zone.kind === 'pile' && old.index !== next.index) || old.card.blocked !== next.card.blocked || old.card.bonusStars !== next.card.bonusStars || old.card.copiedEffect !== next.card.copiedEffect || old.card.actionUsedTurn !== next.card.actionUsedTurn) target(next.zone);
      continue;
    }
    // A card disappearing from a revealed hand may simply become private again.
    // Its destination cannot be established from these snapshots.
    if (old?.zone.kind === 'hand' && !next) continue;
    let from = old?.zone ?? unknown, to = next?.zone ?? unknown;
    // These IDs became public when paid. Attribute only those exact cards to the payer's hand.
    if (!old && to.kind === 'discard' && publicPayments.has(id)) from = { kind: 'hand', playerId: publicPayments.get(id) };
    if (!old && to.kind === 'limbo' && after.invocationCount < before.invocationCount) from = { kind: 'invocations' };
    if (!old && to.kind === 'hand') continue; // counted below, without assuming its identity was visible while acquired
    const card = old?.card ?? next?.card;
    plan.moves.push({ from, to, card, covered: to.kind === 'hand' || to.kind === 'unknown', count: 1 });
    if (old) target(from); if (next) target(to);
  }
  for (const player of after.players) {
    const previous = before.players.find(item => item.id === player.id);
    if (!previous) continue;
    const knownIn = plan.moves.filter(move => move.to.kind === 'hand' && move.to.playerId === player.id).length;
    const knownOut = plan.moves.filter(move => move.from.kind === 'hand' && move.from.playerId === player.id).length;
    const acquired = player.handCount - previous.handCount - knownIn + knownOut;
    if (acquired > 0) {
      const from: MoveZone = events.some(event => event.type === 'draw' && event.actorId === player.id) && before.supplyCount - after.supplyCount >= acquired ? { kind: 'supply' } : unknown;
      plan.moves.push({ from, to: { kind: 'hand', playerId: player.id }, count: acquired, covered: true });
      target({ kind: 'hand', playerId: player.id });
    }
    if (player.stars !== previous.stars || player.gems.length !== previous.gems.length || player.handCount !== previous.handCount) {
      plan.changedPlayers.push(player.id);
      plan.changes.push({ playerId: player.id, stars: player.stars - previous.stars, gems: player.gems.length - previous.gems.length, hand: player.handCount - previous.handCount });
    }
  }
  const source = before.pendingEffect && oldCards.get(before.pendingEffect.sourceCardId);
  if (source && source.zone.kind !== 'hand') target(source.zone);
  if (JSON.stringify(before.boss) !== JSON.stringify(after.boss)) target({ kind: 'boss' });
  return plan;
}

export function phaseDurations(pace: Pace, messages?: { intention: string; execution: string }): Record<MovePhase, number> {
  const durations = pace === 'fast' ? { actor: 200, selection: 300, movement: 400, result: 700 }
    : pace === 'guided' ? { actor: 900, selection: 1600, movement: 1000, result: 3500 }
    : { actor: 600, selection: 900, movement: 800, result: 1700 };
  if (messages && pace !== 'fast') {
    const readingTime = (text: string) => 500 + text.trim().split(/\s+/).length * (pace === 'guided' ? 380 : 300);
    durations.selection = Math.max(durations.selection, Math.min(3200, readingTime(messages.intention) - durations.actor));
    durations.result = Math.max(durations.result, Math.min(6000, readingTime(messages.execution) - durations.movement));
  }
  return durations;
}
export interface PresentationFrame { game: GameView; plan: MovePlan | null; phase: MovePhase | null }
interface PresenterOptions {
  frame: (frame: PresentationFrame) => void;
  complete: (version: number) => void;
  pace: () => Pace;
  schedule?: (callback: () => void, delay: number) => unknown;
  cancel?: (handle: unknown) => void;
}

/** No DOM or wall clock dependencies: tests can drive the same lifecycle with injected time. */
export class MovePresenter {
  private latest: GameView | null = null;
  private current: { before: GameView; after: GameView; plan: MovePlan } | null = null;
  private queue: GameView[] = [];
  private timeout: unknown;
  private generation = 0;
  private currentPhase: MovePhase | null = null;
  private schedule: NonNullable<PresenterOptions['schedule']>;
  private cancel: NonNullable<PresenterOptions['cancel']>;
  constructor(private options: PresenterOptions) {
    this.schedule = options.schedule ?? ((fn, delay) => setTimeout(fn, delay));
    this.cancel = options.cancel ?? (handle => clearTimeout(handle as ReturnType<typeof setTimeout>));
  }
  get busy(): boolean { return !!this.current; }
  reset(): void {
    this.generation++; this.cancel(this.timeout); this.current = null; this.latest = null; this.queue = []; this.currentPhase = null;
  }
  receive(game: GameView): void {
    if (this.latest && game.version < this.latest.version) return;
    if (!this.latest) {
      this.latest = game; this.options.frame({ game, plan: null, phase: null }); this.options.complete(game.version); return;
    }
    if (game.version === this.latest.version) {
      this.latest = game;
      if (this.current?.after.version === game.version) {
        this.current.after = game;
        // Preserve the old table until arrival, even if ready/pause messages repeat this version.
        this.emit(this.currentPhase!);
      } else if (this.queue.length) this.queue[this.queue.length - 1] = game;
      else this.options.frame({ game, plan: null, phase: null });
      return;
    }
    const before = this.latest; this.latest = game;
    if (this.current) { this.queue.push(game); return; }
    this.start(before, game);
  }
  private start(before: GameView, after: GameView): void {
    this.current = { before, after, plan: planMove(before, after) };
    this.step('actor');
  }
  private emit(phase: MovePhase): void {
    if (this.current) this.options.frame({ game: phase === 'result' ? this.current.after : this.current.before, plan: this.current.plan, phase });
  }
  private step(phase: MovePhase): void {
    this.currentPhase = phase; this.emit(phase);
    const generation = this.generation;
    this.timeout = this.schedule(() => {
      if (generation !== this.generation || !this.current) return;
      const next = ({ actor: 'selection', selection: 'movement', movement: 'result', result: null } as const)[phase];
      if (next) { this.step(next); return; }
      const completed = this.current.after; this.current = null; this.currentPhase = null;
      const queued = this.queue.shift();
      // Clear the busy frame before sending acknowledgement (which may synchronously deliver a view).
      this.options.frame({ game: completed, plan: null, phase: null });
      if (queued) this.start(completed, queued);
      this.options.complete(completed.version);
    }, phaseDurations(this.options.pace(), moveMessages(this.current!.plan, this.current!.before))[phase]);
  }
}
