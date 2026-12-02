import type { GameView } from '../shared/game.js';
import { bossSideIndex } from '../shared/boss.js';

/** Uses public totals and revealed sides only; no private commitments enter the preview. */
export function challengeMatchup(game: GameView): { text: string; note: string } | null {
  const challenge = game.challenge;
  if (!challenge) return null;
  const attacker = game.players.find(player => player.id === challenge.attackerId);
  if (!attacker) return null;
  const stars = challenge.counts.find(count => count.playerId === attacker.id)?.after ?? attacker.stars;
  let opponent: string, opponentStars: number | string;
  if (challenge.kind === 'boss') {
    const boss = game.boss;
    const visible = !!boss && boss.revealed !== false && boss.sides.length > 0;
    opponent = visible ? boss.name : 'Boss coperto';
    opponentStars = visible ? challenge.bossCount?.final ?? boss.sides[bossSideIndex(boss, attacker.element)].stars : '?';
  } else {
    const defender = game.players.find(player => player.id === challenge.defenderId);
    opponent = defender?.name ?? 'Avversario';
    opponentStars = challenge.counts.find(count => count.playerId === defender?.id)?.after ?? defender?.stars ?? '?';
  }
  return { text: `${attacker.name} ${stars} ⭐ VS ${opponent} ${opponentStars} ⭐`,
    note: challenge.result ? 'Valori del confronto' : 'Valori attuali · scelte coperte escluse' };
}

export function addReactionPrompt(root: HTMLElement, banner: HTMLElement, game: GameView): void {
  const region = document.createElement('section'); region.className = 'move-reaction';
  region.setAttribute('aria-label', 'Reazioni alla mossa');
  const question = document.createElement('h4'); question.className = 'reaction-question';
  const actions = document.createElement('div'); actions.className = 'reaction-buttons';
  const challenge = root.querySelector('.challenge-panel');
  const effect = root.querySelector('.effect-panel');
  const pass = challenge?.querySelector<HTMLButtonElement>('[data-challenge-action="challengePass"]');
  const shift = challenge?.querySelector<HTMLButtonElement>('[data-challenge-action="challengeShift"]');
  const magic = challenge?.querySelector<HTMLButtonElement>('[data-challenge-action="challengeMagic"]');
  if (game.challenge?.phase === 'intervention' && pass) {
    region.toggleAttribute('data-request-active', !pass.disabled);
    question.textContent = shift && !magic ? 'Vuoi usare uno Spostastelle?' : shift || magic ? 'Vuoi intervenire nella sfida?' : 'Non hai reazioni disponibili.';
    if (shift || magic) {
      const use = document.createElement('button'); use.className = 'small primary'; use.dataset.action = 'open-challenge-reactions';
      use.textContent = shift && !magic ? 'Sì, scegli' : 'Intervieni'; use.disabled = pass.disabled; actions.append(use);
    }
    pass.textContent = shift || magic ? 'No, passo' : 'Passo'; pass.setAttribute('aria-label', 'Passa senza intervenire'); actions.append(pass);
  } else if (effect && game.pendingEffect) {
    region.toggleAttribute('data-request-active', !!effect.querySelector('button[data-command-index]:enabled'));
    question.textContent = `Completa la scelta: ${game.pendingEffect.sourceName}`;
    const choose = document.createElement('button'); choose.className = 'small primary'; choose.dataset.action = 'open-effect-reactions'; choose.textContent = 'Scegli'; actions.append(choose);
  } else if (game.challenge && challenge?.querySelector('[data-challenge-action]')) {
    region.toggleAttribute('data-request-active', !!challenge.querySelector('button[data-challenge-action]:enabled'));
    question.textContent = game.challenge.phase === 'stake' ? 'Scegli il Demone da rimettere nel mazzo.' : 'Prepara la sfida.';
    const choose = document.createElement('button'); choose.className = 'small primary'; choose.dataset.action = 'open-challenge-reactions'; choose.textContent = 'Scegli'; actions.append(choose);
  } else if (game.challenge?.window) {
    const name = game.players.find(player => player.id === game.challenge!.window!.actorId)?.name ?? 'un Magista';
    question.textContent = `Risposta di ${name}`;
  } else if (game.challenge?.phase === 'preparation') question.textContent = 'I partecipanti preparano la sfida.';
  else if (game.challenge?.phase === 'stake') question.textContent = 'Risoluzione della posta in corso.';
  region.append(question, actions);
  const clock = root.querySelector('.reaction-clock');
  if (clock) region.append(clock);
  if (question.textContent || clock) banner.append(region);
}
