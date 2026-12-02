import { CARD_DEFINITIONS } from '../content/catalog.js';
import { cardArtworkMarkup, cardPresentationFromDefinition } from './card-presentation.js';
import type { MoveZone, Pace, PresentationFrame } from './move-presentation.js';
import { moveMessages, type MoveMessages } from './move-messages.js';
import { challengeMatchup, addReactionPrompt } from './challenge-banner.js';

export function zoneLabel(zone: MoveZone, frame: PresentationFrame): string {
  const name = frame.game.players.find(player => player.id === zone.playerId)?.name;
  const label = { hand: 'Mano', pile: `Pila ${(zone.slot ?? 0) + 1}`, limbo: 'Limbo', discard: 'Scarti', supply: 'Mazzo Tributi', invocations: 'Mazzo Evocazioni', artifact: 'Manufatto', familiar: 'Famiglio', boss: 'Boss', unknown: 'Zona riservata' }[zone.kind];
  return name ? `${label} · ${name}` : label;
}

function zoneNode(root: HTMLElement, zone: MoveZone): HTMLElement | null {
  const player = zone.playerId ? root.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(zone.playerId)}"]`) : null;
  if (zone.kind === 'pile') return root.querySelector(`[data-pile-player="${CSS.escape(zone.playerId ?? '')}"][data-pile-slot="${zone.slot}"]`);
  if (zone.kind === 'hand') {
    const hand = root.querySelector<HTMLElement>(`[data-move-hand="${CSS.escape(zone.playerId ?? '')}"]`);
    return hand?.closest('.hand-drawer[inert]') ? root.querySelector('.hand-toggle') : hand ?? player;
  }
  if (zone.kind === 'artifact') return player?.querySelector('.artifact-slot, .opponent-artifact') ?? player ?? null;
  if (zone.kind === 'familiar') return player?.querySelector('.ale-companions') ?? player ?? null;
  return root.querySelector(`[data-move-zone="${zone.kind}"]`);
}
function onScreen(rect: DOMRect): boolean {
  return rect.width > 0 && rect.height > 0 && rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
}

function addStationBadge(station: Element | null, badge: HTMLElement): void {
  const header = station?.querySelector('.player-header');
  if (station?.classList.contains('own-station')) header?.querySelector('.star')?.before(badge);
  else header?.after(badge);
}

/** Overlay is outside the rerendered app. Repeated views do not restart its flights. */
export class MovePresentationDOM {
  private key = '';
  private layer: HTMLElement | null = null;
  private flyingIds = new Set<string>();
  private announcement: HTMLElement;
  private lastMessage: MoveMessages | null = null;
  private announced = '';
  constructor() {
    this.announcement = document.createElement('div');
    this.announcement.className = 'visually-hidden';
    this.announcement.setAttribute('aria-live', 'polite');
    this.announcement.setAttribute('aria-atomic', 'true');
    document.body.append(this.announcement);
    window.addEventListener('resize', () => this.clearFlights());
    window.addEventListener('scroll', () => this.clearFlights(), true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => this.clearFlights());
  }
  clearFlights(): void {
    this.layer?.remove(); this.layer = null; this.flyingIds.clear();
    document.querySelectorAll('.move-flight-hidden').forEach(node => node.classList.remove('move-flight-hidden'));
  }
  reset(): void { this.clearFlights(); this.key = ''; this.announcement.textContent = ''; this.lastMessage = null; this.announced = ''; }
  update(root: HTMLElement, frame: PresentationFrame | null, pace: Pace, movementMs: number): void {
    const plan = frame?.plan, phase = frame?.phase;
    const key = `${plan?.version ?? ''}:${phase ?? ''}`;
    const changed = this.key !== key;
    if (changed) { this.clearFlights(); this.key = key; }
    const header = root.querySelector('.table-header');
    if (!frame || !header) return;
    const priorityId = frame.game.pendingEffect?.actorId ?? frame.game.challenge?.window?.actorId;
    if (priorityId) {
      const station = root.querySelector(`[data-player-id="${CSS.escape(priorityId)}"]`);
      station?.classList.add('move-priority');
      const badge = document.createElement('span'); badge.className = 'move-priority-label';
      badge.textContent = frame.game.pendingEffect ? 'Scelta in corso' : 'Priorità di reazione';
      addStationBadge(station, badge);
    }
    const banner = document.createElement('section');
    banner.className = 'move-banner';
    banner.setAttribute('aria-label', 'Presentazione delle mosse');
    const controls = root.querySelector<HTMLElement>('.floating-controls, .observer-controls');
    if (controls) {
      controls.classList.add('floating-controls');
      const reason = controls.querySelector('.disabled-reason')?.textContent ?? '';
      controls.querySelectorAll<HTMLButtonElement>('button').forEach(button => { button.title = reason; });
      const draw = controls.querySelector<HTMLButtonElement>('[data-action="draw"]');
      const end = controls.querySelector<HTMLButtonElement>('[data-action="end-turn"]');
      if (draw) { draw.setAttribute('aria-label', draw.textContent?.trim() ?? 'Pesca una risorsa'); draw.textContent = 'Pesca'; }
      if (end) { end.setAttribute('aria-label', 'Termina il turno'); end.textContent = 'Fine turno'; }
      banner.append(controls);
    }
    if (phase) banner.dataset.movePhase = phase;
    const copy = document.createElement('div');
    copy.className = 'move-copy';
    const messages = plan ? moveMessages(plan, frame.game) : null;
    const executing = phase === 'movement' || phase === 'result';
    const twoMessages = !!messages && messages.intention !== messages.execution;
    if (messages?.execution && executing) this.lastMessage = messages;
    if (plan) banner.dataset.messageStep = executing ? '2' : '1';
    const step = document.createElement('span'); step.className = 'move-step';
    if (!plan && this.lastMessage) {
      step.textContent = 'Ultima mossa';
      copy.append(step);
    }
    const title = document.createElement('strong');
    title.textContent = (executing ? messages?.execution : messages?.intention) || this.lastMessage?.execution
      || (frame.game.phase === 'ended' ? 'Partita conclusa.' : 'La partita è iniziata.');
    if (title.textContent) copy.append(title);
    const matchup = challengeMatchup(frame.game);
    if (matchup) {
      const comparison = document.createElement('span'); comparison.className = 'challenge-matchup'; comparison.textContent = matchup.text;
      copy.append(comparison);
      const description = document.createElement('span');
      description.className = 'move-description'; description.textContent = matchup.note;
      copy.append(description);
    }
    banner.append(copy);
    addReactionPrompt(root, banner, frame.game);
    const label = document.createElement('label');
    label.className = 'move-pace'; label.textContent = 'Ritmo visivo';
    const select = document.createElement('select'); select.dataset.movePace = '';
    select.setAttribute('aria-label', 'Ritmo visivo delle mosse');
    select.title = 'Preferenza locale. La partita aspetta tutti i partecipanti e il tempo di presentazione della stanza.';
    for (const [value, text] of [['fast', 'Rapido'], ['normal', 'Normale'], ['guided', 'Guidato']]) {
      const option = document.createElement('option'); option.value = value; option.textContent = text; option.selected = value === pace; select.append(option);
    }
    label.append(select); header.insertBefore(label, header.querySelector('.turn-chip')); header.after(banner);
    const announcementKey = `${plan?.version}:${twoMessages && !executing ? 1 : 2}`;
    if (messages?.execution && announcementKey !== this.announced) { this.announcement.textContent = title.textContent; this.announced = announcementKey; }
    if (!plan || !phase) return;
    root.querySelector('.table-surface')?.setAttribute('data-move-phase', phase);
    root.querySelector(`[data-player-id="${CSS.escape(plan.actorId)}"]`)?.classList.add('move-actor');
    if (phase !== 'actor') {
      for (const target of plan.targets) zoneNode(root, target)?.classList.add(phase === 'result' ? 'move-destination' : 'move-target');
      for (const move of plan.moves) {
        zoneNode(root, move.from)?.classList.add('move-origin');
        zoneNode(root, move.to)?.classList.add('move-destination');
        if (move.card && phase !== 'result') root.querySelector(`[data-move-card="${CSS.escape(move.card.instanceId)}"]`)?.classList.add('move-selected-card');
      }
    }
    if (phase === 'result') {
      plan.changedPlayers.forEach(id => root.querySelector(`[data-player-id="${CSS.escape(id)}"] .star`)?.classList.add('move-changed-value'));
      for (const change of plan.changes) {
        const delta = document.createElement('small'); delta.className = 'move-value-delta';
        delta.textContent = ([['Stelle', change.stars], ['Gemme', change.gems], ['Mano', change.hand]] as const).filter(([, value]) => value !== 0).map(([label, value]) => `${label} ${value > 0 ? '+' : '−'}${Math.abs(value)}`).join(' · ');
        addStationBadge(root.querySelector(`[data-player-id="${CSS.escape(change.playerId)}"]`), delta);
      }
    }
    if (phase !== 'movement' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (changed) {
      const layer = document.createElement('div'); layer.className = 'move-flight-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer); this.layer = layer;
      // A large batch remains one move; animate up to eight representatives, keep every destination highlighted.
      for (const move of plan.moves.slice(0, 8)) {
        const cardNode = move.card && root.querySelector<HTMLElement>(`[data-move-card="${CSS.escape(move.card.instanceId)}"]`);
        const from = cardNode && !cardNode.closest('[inert]') ? cardNode : zoneNode(root, move.from);
        const to = zoneNode(root, move.to);
        if (!from || !to) continue;
        const start = from.getBoundingClientRect(), end = to.getBoundingClientRect();
        // No auto-scroll: keep the text and outlines as the fallback for offscreen targets.
        if (!onScreen(start) || !onScreen(end)) continue;
        const ghost = document.createElement('div'); ghost.className = 'move-flight-card';
        const definition = move.card && CARD_DEFINITIONS[move.card.definitionId];
        if (definition && !move.covered) ghost.innerHTML = cardArtworkMarkup(cardPresentationFromDefinition(definition));
        else { ghost.classList.add('move-card-back'); ghost.textContent = move.count > 1 ? `▧ × ${move.count}` : '▧'; }
        const width = Math.min(90, start.width), height = width * 1.4;
        const x = start.left + (start.width - width) / 2, y = start.top + (start.height - height) / 2;
        ghost.style.cssText = `width:${width}px;height:${height}px;left:${x}px;top:${y}px`;
        layer.append(ghost);
        ghost.animate([{ transform: 'translate(0, 0) rotate(-3deg)' }, { transform: `translate(${end.left + end.width / 2 - x - width / 2}px, ${end.top + end.height / 2 - y - height / 2}px) rotate(0deg)` }], { duration: movementMs, easing: 'ease-in-out', fill: 'forwards' });
        if (move.card && cardNode) root.querySelectorAll(`[data-move-card="${CSS.escape(move.card.instanceId)}"]`).forEach(node => node.classList.add('move-flight-hidden'));
        if (cardNode && move.card) this.flyingIds.add(move.card.instanceId);
      }
    } else if (this.layer) {
      // Renders caused by clocks, sync or fullscreen must not expose a second copy underneath a flight.
      for (const id of this.flyingIds) root.querySelectorAll(`[data-move-card="${CSS.escape(id)}"]`).forEach(node => node.classList.add('move-flight-hidden'));
    }
  }
}
