import { CARD_DEFINITIONS } from '../content/catalog.js';
import type { GameEvent, GameView } from '../shared/game.js';
import type { MovePlan } from './move-presentation.js';

export interface MoveMessages { intention: string; execution: string }
const cardName = (id: string) => CARD_DEFINITIONS[id]?.name ?? 'una carta';
const quoted = (id: string) => `«${cardName(id)}»`;
const playerName = (game: GameView, id: unknown) => game.players.find(player => player.id === id)?.name;
const singleMessage = (execution: string): MoveMessages => ({ intention: execution, execution });
function list(names: string[]): string {
  const counts = new Map<string, number>();
  names.forEach(name => counts.set(name, (counts.get(name) ?? 0) + 1));
  const items = [...counts].map(([name, count]) => count > 1 ? `${count} × ${name}` : name);
  return items.length < 2 ? items[0] ?? '' : `${items.slice(0, -1).join(', ')} e ${items.at(-1)}`;
}

export function moveEventText(event: GameEvent, game: GameView): string {
  const name = playerName(game, event.actorId) ?? 'Un Magista';
  switch (event.type) {
    case 'challengeWindow': {
      const deadline = event.data?.expiresAt;
      return typeof deadline === 'number' ? `${name} ha ${(deadline - event.timestamp) / 1000} secondi per rispondere.` : `${name} può rispondere alla sfida.`;
    }
    case 'challengeWindowExpired': return `Tempo scaduto per ${name}.`;
    case 'challengePreparation': return 'I partecipanti preparano le loro scelte coperte.';
    case 'challengePassed': return `${name} passa la priorità.`;
    case 'challengeCommitted': return `${name} conferma una scelta coperta.`;
    case 'challengeReady': return `${name} è pronto per la sfida.`;
    case 'challengeStarshifterAttempt': return `${name} gioca uno Spostastelle. In attesa della risposta Stoppastella.`;
    case 'challengeStarshifter': {
      const mode = event.data?.mode;
      if (mode === 'rotate') return `${name} usa uno Spostastelle per ruotare il Boss.`;
      if (mode === 'refuse') return `${name} usa uno Spostastelle per rifiutare la sfida.`;
      if (mode === 'redirect') return `${name} usa uno Spostastelle per deviare la sfida.`;
      return event.text;
    }
    default: return event.text;
  }
}

/** Only confirmed events and filtered public transitions supply names and payment details. */
export function moveMessages(plan: MovePlan, game: GameView): MoveMessages {
  const name = playerName(game, plan.actorId) ?? 'Un Magista';
  const eventOf = (type: string) => plan.events.find(event => event.type === type);
  const victory = eventOf('gameWon');
  if (victory) return singleMessage(victory.text);
  const outcome = eventOf('challengeOutcome');
  if (outcome?.data?.outcome === 'tie') return singleMessage('La sfida finisce in parità.');
  if (outcome) {
    const winner = playerName(game, outcome.data?.winnerId);
    if (winner) return singleMessage(`${winner} vince la sfida.${eventOf('bossGemAwarded') ? ' Ottiene 1 Gemma.' : ''}`);
    const loser = playerName(game, outcome.data?.loserId);
    if (outcome.data?.outcome === 'defender-wins' && eventOf('challengeCounted')?.data?.bossCount) {
      return singleMessage(loser ? `Il Boss batte ${loser}.` : 'Il Boss vince la sfida.');
    }
    return singleMessage(outcome.text);
  }
  const declared = eventOf('challengeDeclared');
  if (declared) {
    if (declared.data?.kind === 'boss') return singleMessage(`${name} sfida il Boss.`);
    const participants = declared.data?.participantIds;
    const defender = Array.isArray(participants) ? playerName(game, participants.find(id => id !== declared.actorId)) : undefined;
    const stake = declared.data?.stake;
    return singleMessage(`${name} ${defender ? `sfida ${defender} a duello` : 'lancia un duello'}.${typeof stake === 'number' ? ` Posta di ${stake} ${stake === 1 ? 'tesoro' : 'tesori'}.` : ''}`);
  }
  const summon = plan.events.find(event => event.type === 'summon');
  const data = summon?.data;
  const observed = plan.moves.find(move => move.from.kind === 'limbo' && move.to.kind === 'pile' && move.to.playerId === plan.actorId && move.card);
  const demonId = typeof data?.demonDefinitionId === 'string' ? data.demonDefinitionId : observed?.card?.definitionId;
  const slot = typeof data?.slot === 'number' ? data.slot : observed?.to.slot;
  if (summon && demonId && slot !== undefined) {
    const payments = Array.isArray(data?.paymentDefinitionIds)
      ? data.paymentDefinitionIds.filter((id): id is string => typeof id === 'string').map(quoted)
      : plan.moves.filter(move => move.from.kind === 'hand' && move.from.playerId === plan.actorId && move.to.kind === 'discard' && move.card).map(move => quoted(move.card!.definitionId));
    const familiar = typeof data?.familiarDefinitionId === 'string' ? quoted(data.familiarDefinitionId) : '';
    const payment = payments.length ? `scarta ${list(payments)} ed evoca` : 'evoca';
    return {
      intention: `${name} sceglie ${quoted(demonId)} dal Limbo.`,
      execution: `${name} ${payment} ${quoted(demonId)} nello Slot ${slot + 1}.${familiar ? ` Usa il Famiglio ${familiar}.` : ''}`,
    };
  }
  const artifact = eventOf('artifactInstalled') ? plan.moves.find(move => move.to.kind === 'artifact' && move.to.playerId === plan.actorId && move.card) : undefined;
  if (artifact?.card) return singleMessage(`${name} mette in gioco il Manufatto ${quoted(artifact.card.definitionId)}.`);
  if (eventOf('endTurn')) {
    const next = playerName(game, eventOf('turnStarted')?.actorId);
    return singleMessage(next ? `${name} passa il turno a ${next}.` : `${name} termina il turno.`);
  }
  const draw = eventOf('draw');
  if (draw && draw === plan.events[0]) {
    const count = plan.moves.filter(move => move.to.kind === 'hand' && move.to.playerId === plan.actorId && move.from.kind === 'supply').reduce((total, move) => total + move.count, 0);
    return singleMessage(count ? `${name} pesca ${count} ${count === 1 ? 'carta' : 'carte'}.` : draw.text);
  }
  const shift = eventOf('challengeStarshifter');
  const shiftDraw = eventOf('challengeShiftDraw') ? ' e pesca 1 carta' : '';
  if (shift?.data?.mode === 'rotate') return singleMessage(`${name} ruota il Boss con uno Spostastelle.`);
  if (shift?.data?.mode === 'refuse') return singleMessage(`${name} rifiuta la sfida${shiftDraw}.`);
  if (shift?.data?.mode === 'redirect') {
    const defender = playerName(game, eventOf('challengeRedirected')?.data?.defenderId);
    return singleMessage(`${name} devia la sfida${defender ? ` verso ${defender}` : ''}${shiftDraw}.`);
  }
  const first = plan.events[0];
  if (!first) return singleMessage('');
  const text = moveEventText(first, game);
  const actor = playerName(game, first.actorId);
  const effect = /^(ale|actionEffect|entryEffect|artifact|magic|passiveEffect|forcedEntry|fate)/.test(first.type);
  return singleMessage(effect && actor && !text.includes(actor) ? `${actor} · ${text}` : text);
}
