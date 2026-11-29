import type { RoomView } from '../shared/protocol.js';
import { preferredSummonSlot } from './summon-slot.js';
import { CARD_DEFINITIONS } from '../content/catalog.js';
import { cardFaceMarkup, cardPresentationFromDefinition } from './card-presentation.js';

const esc = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));

/** The server supplies these choices only to the player resolving the effect. */
export function pendingEffectPanel(room: RoomView, blocked: string, selectedForcedSlot?: number): string {
  const game = room.game;
  const effect = game?.pendingEffect;
  if (!game || !effect || effect.actorId !== room.viewerId) return '';
  if (effect.kind === 'ale-choice') return `<section class="effect-panel" aria-label="Scelta per ${esc(effect.sourceName)}"><div class="eyebrow">Ale_beta</div><h3>${esc(effect.sourceName)}</h3><p class="hint">${esc(effect.prompt)}</p><div class="effect-options">${(effect.aleChoices ?? []).map(choice => { const index = game.legalActions.findIndex(action => action.type === 'aleChoose' && action.choiceId === choice.id); const card = choice.definitionId && CARD_DEFINITIONS[choice.definitionId]; return index < 0 ? '' : `<button data-command-index="${index}" ${blocked ? 'disabled' : ''}>${card ? cardFaceMarkup(cardPresentationFromDefinition(card)) : ''}<span>${esc(choice.label)}</span></button>`; }).join('')}</div></section>`;
  if (effect.kind === 'artifact-abadir') {
    const preview = effect.bossPreview;
    return `<section class="effect-panel"><h3>Abadir · ${preview?.revealed ? 'cambia Boss' : 'guarda il Boss'}</h3><p>${esc(effect.prompt)}</p>${preview ? `<p>${esc(preview.name)}</p><p>${preview.sides.map(side => `${esc(side.element)}: ${side.stars}`).join(' · ')}</p>` : ''}${game.legalActions.map((action, index) => action.type === 'resolveOptionalEffect' ? `<button data-command-index="${index}" ${blocked ? 'disabled' : ''}>${action.accept ? 'Cambia Boss' : 'Chiudi'}</button>` : '').join('')}</section>`;
  }
  if (effect.kind === 'forced-entry-place') {
    const own = game.players.find(player => player.id === room.viewerId)!;
    const choices = game.legalActions.flatMap((action, index) => action.type === 'resolveForcedEntry' ? [{ slot: action.slot, index }] : []);
    const selected = preferredSummonSlot(choices.map(choice => choice.slot), own.piles, selectedForcedSlot);
    const index = choices.find(choice => choice.slot === selected)?.index ?? -1;
    const definition = CARD_DEFINITIONS[effect.options[0]?.definitionId];
    return `<section class="effect-panel" aria-label="Scelta per ${esc(effect.sourceName)}"><div class="eyebrow">Entrata forzata</div><h3>${esc(effect.sourceName)} · scegli lo Slot</h3><p class="hint">Preferito uno Slot vuoto; puoi scegliere anche una Pila occupata o al limite.</p>${definition ? cardFaceMarkup(cardPresentationFromDefinition(definition)) : ''}<label>Slot di destinazione <select data-forced-entry-slot ${blocked ? 'disabled' : ''}>${choices.map(choice => `<option value="${choice.slot}" ${choice.slot === selected ? 'selected' : ''}>Slot ${choice.slot + 1}${own.piles[choice.slot].length === 0 ? ' · Vuoto' : ' · Occupato'}</option>`).join('')}</select></label><button class="primary" data-command-index="${index}" ${blocked || index < 0 ? 'disabled' : ''}>Metti nello Slot ${(selected ?? 0) + 1}</button></section>`;
  }
  if (effect.kind === 'artifact-specchio-offer' || effect.kind === 'artifact-succo-wake' || effect.kind === 'sibilla-redraw' || effect.kind === 'orias-draw' || effect.kind === 'ora-replace' || effect.kind === 'mammon-draw' || effect.kind === 'kraken-draw' || effect.kind === 'banshee-draw' || effect.kind === 'leviatano-draw' || effect.kind === 'raktabija-save' || effect.kind === 'el-coco-choice' || effect.kind === 'jinn-choice' || effect.kind === 'belfagor-offer' || effect.kind === 'magic-pranayama-offer' || effect.kind === 'magic-karma-offer' || effect.kind === 'magic-stella-offer') {
    const yes = game.legalActions.findIndex(action => action.type === 'resolveOptionalEffect' && action.accept);
    const no = game.legalActions.findIndex(action => action.type === 'resolveOptionalEffect' && !action.accept);
    const target = effect.options[0] && CARD_DEFINITIONS[effect.options[0].definitionId];
    const eyebrow = effect.kind === 'magic-stella-offer' ? 'Magia Passiva · reazione a Spostastelle' : effect.kind === 'magic-karma-offer' ? 'Magia Passiva · reazione a un effetto' : effect.kind === 'magic-pranayama-offer' ? 'Magia Passiva · reazione alla pesca' : effect.kind === 'ora-replace' ? 'Abilità Passiva · rivelazione' : effect.kind === 'orias-draw' ? 'Abilità Passiva · Spostastelle' : 'Abilità Passiva · pescata';
    const yesLabel = effect.kind === 'el-coco-choice' ? 'Tienilo e scarta' : 'Sì';
    const noLabel = effect.kind === 'el-coco-choice' ? 'Mandalo nel Limbo' : 'No';
    return `<section class="effect-panel" aria-label="Scelta per ${esc(effect.sourceName)}"><div class="eyebrow">${eyebrow}</div><h3>${esc(effect.sourceName)} · scelta facoltativa</h3><p>${esc(effect.prompt)}</p>${target ? `<div class="optional-effect-card">${cardFaceMarkup(cardPresentationFromDefinition(target))}</div>` : ''}<div class="effect-confirm"><button class="primary" data-command-index="${yes}" data-effect-accept="yes" ${blocked || yes < 0 ? 'disabled' : ''}>${yesLabel}</button><button data-command-index="${no}" data-effect-accept="no" ${blocked || no < 0 ? 'disabled' : ''}>${noLabel}</button></div>${blocked ? `<p class="disabled-reason">${esc(blocked)}</p>` : ''}</section>`;
  }
  if (effect.kind === 'akerbeltz-rotate' || effect.kind === 'behemoth-rotate') return `<section class="effect-panel"><div class="eyebrow">Rotazione Boss</div><h3>${esc(effect.sourceName)} ? scegli direzione e distanza</h3><p>${esc(effect.prompt)}</p><div class="effect-confirm">${game.legalActions.map((action,index) => action.type === 'resolveDemonRotation' ? `<button data-command-index="${index}" ${blocked ? 'disabled' : ''}>${action.steps === 0 ? 'Non ruotare' : `${Math.abs(action.steps)} ${action.steps < 0 ? 'antiorario' : 'orario'}`}</button>` : '').join('')}</div></section>`;
  if (effect.kind === 'pazuzu-target' || effect.kind === 'anemos-target' || effect.kind === 'nue-target' || effect.kind === 'ziz-target' || effect.kind === 'ammit-target' || effect.kind === 'belzebu-target' || effect.kind === 'lilith-target') return `<section class="effect-panel" aria-label="Scelta per ${esc(effect.sourceName)}"><div class="eyebrow">Scelta bersaglio</div><h3>${esc(effect.sourceName)} · scegli un Magista</h3><p>${esc(effect.prompt)}</p><div class="effect-confirm">${effect.options.map(option => {
    const index = game.legalActions.findIndex(action => effect.kind === 'anemos-target' ? action.type === 'resolveAnemosTarget' && action.targetId === option.targetPlayerId : action.type === 'resolveDemonPlayer' && action.targetId === option.targetPlayerId);
    return `<button class="primary" data-command-index="${index}" data-effect-target="${esc(option.targetPlayerId)}" ${blocked || index < 0 ? 'disabled' : ''}>${esc(option.targetPlayerName)}</button>`;
  }).join('')}</div>${blocked ? `<p class="disabled-reason">${esc(blocked)}</p>` : ''}</section>`;
  if (effect.kind === 'hocus-move') return `<section class="effect-panel" aria-label="Scelta per Hocus Pocus"><h3>Hocus Pocus</h3><p>${esc(effect.prompt)}</p><div class="effect-options">${effect.options.map(option => {
    const index = game.legalActions.findIndex(action => action.type === 'resolveHocus' && action.cardId === option.cardId && action.slot === option.targetSlot);
    return `<div class="effect-option">${cardFaceMarkup(cardPresentationFromDefinition(CARD_DEFINITIONS[option.definitionId]))}<button class="primary" data-command-index="${index}" ${blocked ? 'disabled' : ''}>Sposta da Pila ${(option.sourceSlot ?? 0) + 1} a Pila ${(option.targetSlot ?? 0) + 1}</button></div>`;
  }).join('')}</div><button data-command-index="${game.legalActions.findIndex(action => action.type === 'resolveHocus' && action.cardId === null)}" ${blocked ? 'disabled' : ''}>Termina gli spostamenti</button></section>`;
  if (effect.kind === 'echidna-pile') {
    const stop = game.legalActions.findIndex(action => action.type === 'resolveEchidna' && action.cardId === null);
    return `<section class="effect-panel" aria-label="Scelta della Pila per Echidna"><div class="eyebrow">Abilità Azione</div><h3>${esc(effect.sourceName)} · scegli una Pila</h3><p>${esc(effect.prompt)}</p><div class="effect-confirm">${effect.options.map(option => {
      const index = game.legalActions.findIndex(action => action.type === 'resolveEchidnaPile' && action.slot === option.sourceSlot);
      return `<button class="primary" data-command-index="${index}" ${blocked || index < 0 ? 'disabled' : ''}>Pila ${(option.sourceSlot ?? 0) + 1}</button>`;
    }).join('')}</div>${stop >= 0 ? `<button data-command-index="${stop}" ${blocked ? 'disabled' : ''}>Termina</button>` : ''}${blocked ? `<p class="disabled-reason">${esc(blocked)}</p>` : ''}</section>`;
  }
  const copy = effect.kind === 'hand-overflow' ? { eyebrow: 'Limite mano', title: 'scegli una carta da scartare', hint: effect.prompt, verb: 'Scarta' }
    : effect.kind === 'discard-for-huli'
    ? { eyebrow: 'Abilità Azione', title: 'scegli una carta da scartare', hint: 'La scelta è privata. Dopo lo scarto sceglierai uno Spostastelle disponibile negli scarti.', verb: 'Scarta' }
    : effect.kind === 'tengu-place' ? { eyebrow: 'Abilità Azione', title: 'scegli un Demone Aria e lo Slot', hint: 'Aggiungi un Demone Aria dal Limbo alla tua Cerchia. La scelta non richiede altri Tributi o azioni.', verb: 'Aggiungi' }
    : effect.kind === 'discard-one' ? { eyebrow: 'Abilità di Entrata', title: 'scegli una carta da scartare', hint: 'La scelta è privata.', verb: 'Scarta' }
    : effect.kind === 'artifact-anello-discard' ? { eyebrow: 'Manufatto Azione', title: 'scegli una Magia da scartare', hint: 'La scelta è privata; dopo lo scarto verrà rivelata la prima carta Evocazioni.', verb: 'Scarta' }
    : effect.kind === 'artifact-anello-place' ? { eyebrow: 'Manufatto Azione', title: 'scegli lo Slot', hint: 'Il Demone rivelato entra nella tua Cerchia e attiva il proprio effetto E.', verb: 'Metti' }
    : effect.kind === 'artifact-sfera-order' ? { eyebrow: 'Manufatto Passivo', title: 'riordina le prime due carte', hint: 'La scelta resta privata. La carta selezionata sarà la prossima pescata.', verb: 'Lascia in cima' }
    : effect.kind === 'tifone-cost' ? { eyebrow: 'Abilità Azione', title: 'scegli il costo', hint: 'Libera un Demone sotto Tifone.', verb: 'Libera' }
    : effect.kind === 'tifone-target' ? { eyebrow: 'Abilità Azione', title: 'scegli un Demone attivo', hint: 'Il Demone scelto verrà liberato.', verb: 'Libera' }
    : effect.kind === 'ammit-release' ? { eyebrow: 'Abilità di Entrata', title: 'scegli un tuo Demone attivo', hint: 'Il Demone scelto verrà liberato.', verb: 'Libera' }
    : effect.kind === 'choose-discard' ? { eyebrow: 'Abilità di Entrata', title: 'scegli dagli scarti', hint: 'La finestra mostra soltanto le carte che rispettano le specifiche dell’effetto.', verb: 'Scegli' }
    : effect.kind === 'demon-swap' ? { eyebrow: 'Abilità Azione', title: 'scegli il Demone sostitutivo', hint: 'La finestra mostra soltanto i Demoni del mazzo che rispettano le specifiche dell’effetto.', verb: 'Scambia con' }
    : effect.kind === 'echidna-demon' ? { eyebrow: 'Abilità Azione', title: 'scegli un Demone LV1', hint: 'Il Demone selezionato sale in cima alla Pila scelta e attiva il proprio effetto Entrata.', verb: 'Porta in cima' }
    : effect.kind === 'arpia-limbo' ? { eyebrow: 'Abilità di Entrata', title: 'scegli dal Limbo', hint: 'Scegli un Demone LV1 da mettere sotto Arpia.', verb: 'Metti sotto Arpia' }
    : effect.kind === 'belzebu-cost' ? { eyebrow: 'Abilità Azione', title: 'scegli il costo', hint: 'Libera un Demone sotto Belzebù.', verb: 'Libera' }
    : effect.kind === 'belzebu-steal' ? { eyebrow: 'Abilità Azione', title: 'guarda la mano e scegli', hint: 'Queste carte sono visibili soltanto a te.', verb: 'Ruba' }
    : effect.kind === 'lilith-cost' ? { eyebrow: 'Abilità di Entrata', title: 'scarta una carta Aria', hint: 'Questa carta è il costo completo dell’effetto.', verb: 'Scarta' }
    : effect.kind === 'lilith-demon' ? { eyebrow: 'Abilità di Entrata', title: 'scegli un Demone', hint: 'Scegli un Demone nella Cerchia del Magista selezionato.', verb: 'Scegli' }
    : effect.kind === 'lilith-slot' ? { eyebrow: 'Abilità di Entrata', title: 'scegli lo Slot', hint: 'Aggiungi il Demone scelto alla tua Cerchia.', verb: 'Aggiungi' }
    : effect.kind === 'raktabija-discard' ? { eyebrow: 'Abilità Passiva', title: 'scegli una carta da scartare', hint: 'Raktabija resterà attivo nella tua Cerchia.', verb: 'Scarta' }
    : effect.kind === 'windigo-cost' ? { eyebrow: 'Abilità di Entrata', title: 'scegli il Demone da liberare', hint: 'Windigo aumenta del livello stampato del Demone scelto.', verb: 'Libera' }
    : effect.kind === 'kappa-release' ? { eyebrow: 'Abilità di Entrata', title: 'scegli un Demone LV1', hint: 'Il Demone attivo scelto viene liberato.', verb: 'Libera' }
    : effect.kind === 'block-pile' ? { eyebrow: 'Effetto Demone', title: 'scegli una Pila', hint: 'Tutti i Demoni della Pila saranno bloccati fino alla fine del turno.', verb: 'Blocca la Pila di' }
    : effect.kind === 'unblock-pile' ? { eyebrow: 'Effetto Demone', title: 'scegli una Pila bloccata', hint: 'Tutti i Demoni della Pila tornano attivi.', verb: 'Sblocca la Pila di' }
    : effect.kind === 'block-demon' ? { eyebrow: 'Effetto Demone', title: 'scegli un Demone o la sua Pila', hint: 'Tutti i Demoni della Pila saranno bloccati fino alla fine del turno.', verb: 'Blocca la Pila di' }
    : effect.kind === 'unblock-demon' ? { eyebrow: 'Effetto Demone', title: 'scegli un Demone bloccato', hint: 'Il Demone torna immediatamente attivo.', verb: 'Sblocca' }
    : effect.kind === 'artifact-target' ? { eyebrow: 'Abilità di Entrata', title: 'scegli un Manufatto attivo', hint: 'Il Manufatto scelto verrà distrutto.', verb: 'Distruggi' }
    : effect.kind === 'artifact-swap-first' || effect.kind === 'artifact-swap-second' ? { eyebrow: 'Abilità di Entrata', title: 'scegli un Manufatto attivo', hint: 'Scegli due Manufatti appartenenti a Magisti diversi.', verb: 'Scegli' }
    : effect.kind === 'fate-good-samaritan' ? { eyebrow: 'Fato · Imprevisto', title: 'dai una carta', hint: 'Scegli una carta della tua mano e il Magista che la riceverà.', verb: 'Dai' }
    : effect.kind === 'fate-holy-inquisition' ? { eyebrow: 'Fato · Imprevisto', title: 'scegli un Demone attivo', hint: 'Il Demone in cima alla Pila scelta verrà rimescolato nel mazzo Evocazioni.', verb: 'Rimetti' }
    : effect.kind === 'pazuzu-return' ? { eyebrow: 'Abilità di Entrata', title: 'scegli quale carta restituire', hint: 'Questa è la tua mano aggiornata: scegli una carta da restituire al Magista derubato.', verb: 'Restituisci' }
    : effect.kind === 'magic-abracadabra-give' ? { eyebrow: 'Magia Azione', title: 'completa lo scambio', hint: 'Scegli una carta della tua nuova mano da dare al Magista bersaglio.', verb: 'Dai' }
    : effect.kind === 'magic-pranayama-choose' ? { eyebrow: 'Magia Passiva', title: 'scegli una delle prime due carte', hint: 'La carta scelta resta a te; l’altra viene assegnata al Magista che aveva scelto di pescare.', verb: 'Tieni' }
    : effect.kind === 'recover-starshifter' ? { eyebrow: 'Abilità Azione', title: 'scegli uno Spostastelle', hint: 'Le opzioni degli scarti sono visibili soltanto a te. Scegli la carta da riprendere in mano.', verb: 'Recupera' }
    : effect.kind === 'belleth-move' ? { eyebrow: 'Abilità Azione', title: 'scegli il Demone non attivo', hint: 'Scegli una carta sotto la cima di una Pila avversaria e lo Slot attivo sotto cui inserirla. Le Pile non possono superare tre carte.', verb: 'Sposta' }
    : { eyebrow: 'Abilità di Entrata', title: 'scegli una carta', hint: 'Le opzioni del mazzo sono visibili soltanto a te. Scegli la carta da prendere in mano.', verb: 'Prendi' };
  return `<section class="effect-panel" aria-label="Scelta per ${esc(effect.sourceName)}"><div class="eyebrow">${copy.eyebrow}</div><h3>${esc(effect.sourceName)} · ${copy.title}</h3><p class="hint">${copy.hint}</p><div class="effect-options">${effect.options.map(option => {
    const definition = CARD_DEFINITIONS[option.definitionId];
    const index = game.legalActions.findIndex(action => effect.kind === 'forced-entry-place' ? action.type === 'resolveForcedEntry' && action.cardId === option.cardId && action.slot === option.targetSlot
      : effect.kind === 'echidna-demon' ? action.type === 'resolveEchidna' && action.cardId === option.cardId && action.slot === option.sourceSlot
      : effect.kind === 'lilith-slot' ? action.type === 'resolveDemonSlot' && action.slot === option.targetSlot
      : effect.kind === 'belleth-move'
      ? action.type === 'resolveBelleth' && action.cardId === option.cardId && action.sourcePlayerId === option.sourcePlayerId && action.sourceSlot === option.sourceSlot && action.targetSlot === option.targetSlot
      : effect.kind === 'fate-good-samaritan' ? action.type === 'resolveFateGive' && action.cardId === option.cardId && action.targetId === option.targetPlayerId
      : effect.kind === 'fate-holy-inquisition' ? action.type === 'resolveFateDemon' && action.cardId === option.cardId
      : effect.kind === 'magic-abracadabra-give' ? action.type === 'resolveMagicGive' && action.cardId === option.cardId
      : effect.kind === 'magic-pranayama-choose' ? action.type === 'resolvePranayama' && action.cardId === option.cardId
      : effect.kind === 'artifact-anello-discard' ? action.type === 'resolveArtifactDiscard' && action.cardId === option.cardId
      : effect.kind === 'artifact-anello-place' ? action.type === 'resolveArtifactPlace' && action.cardId === option.cardId && action.slot === option.targetSlot
      : effect.kind === 'artifact-sfera-order' ? action.type === 'resolveCrystal' && action.cardId === option.cardId
      : effect.kind === 'artifact-unto-target' || effect.kind === 'hand-overflow' || effect.kind === 'pazuzu-return' || effect.kind === 'tifone-cost' || effect.kind === 'tifone-target' || effect.kind === 'ammit-release' || effect.kind === 'demon-swap' || effect.kind === 'artifact-target' || effect.kind === 'artifact-swap-first' || effect.kind === 'artifact-swap-second' || effect.kind === 'arpia-limbo' || effect.kind === 'belzebu-cost' || effect.kind === 'belzebu-steal' || effect.kind === 'lilith-cost' || effect.kind === 'lilith-demon' || effect.kind === 'raktabija-discard' || effect.kind === 'windigo-cost' || effect.kind === 'kappa-release' || effect.kind === 'block-demon' || effect.kind === 'unblock-demon' || effect.kind === 'block-pile' || effect.kind === 'unblock-pile' || effect.kind === 'krampus-limbo' || effect.kind === 'leprechaun-artifact' || effect.kind === 'bunjip-target' || effect.kind === 'el-coco-discard' || effect.kind === 'samael-first' || effect.kind === 'samael-second' || effect.kind === 'lucifero-cost' || effect.kind === 'lucifero-entry' || effect.kind === 'euridice-cost' || effect.kind === 'euridice-active' || effect.kind === 'euridice-limbo' ? action.type === 'resolveDemonCard' && action.cardId === option.cardId
      : effect.kind === 'tengu-place' ? action.type === 'resolveTengu' && action.cardId === option.cardId && action.slot === option.targetSlot
      : action.type === 'resolveEffect' && action.definitionId === option.definitionId);
    if (!definition || index < 0) return '';
    const detail = effect.kind === 'belleth-move' ? `Da ${option.sourcePlayerName}, Slot ${(option.sourceSlot ?? 0) + 1} → tuo Slot ${(option.targetSlot ?? 0) + 1}`
      : effect.kind === 'fate-good-samaritan' ? `A ${option.targetPlayerName}`
      : effect.kind === 'fate-holy-inquisition' ? 'Demone attivo'
      : effect.kind === 'magic-abracadabra-give' ? 'Carta da consegnare'
      : effect.kind === 'magic-pranayama-choose' ? 'L’altra carta andrà al Magista che pesca'
      : effect.kind === 'artifact-anello-discard' ? 'Magia da scartare'
      : effect.kind === 'artifact-anello-place' || effect.kind === 'tengu-place' ? `Tuo Slot ${(option.targetSlot ?? 0) + 1}`
      : effect.kind === 'lilith-slot' ? `Tuo Slot ${(option.targetSlot ?? 0) + 1}`
      : effect.kind === 'lilith-demon' ? `${option.sourcePlayerName}, Pila ${(option.sourceSlot ?? 0) + 1}`
      : effect.kind === 'belzebu-steal' ? `Mano di ${option.targetPlayerName}`
      : effect.kind === 'echidna-demon' ? `Tua Pila ${(option.sourceSlot ?? 0) + 1}`
      : `${option.count} ${option.count === 1 ? 'copia disponibile' : 'copie disponibili'}`;
    return `<div class="effect-option">${cardFaceMarkup(cardPresentationFromDefinition(definition))}<button class="primary" data-command-index="${index}" data-effect-choice="${esc(option.cardId ?? option.definitionId)}" ${blocked ? 'disabled' : ''}>${copy.verb} ${esc(definition.name)}</button><span class="hint">${esc(detail)}</span></div>`;
  }).join('')}</div>${effect.kind === 'krampus-limbo' && game.legalActions.some(action => action.type === 'resolveOptionalEffect' && !action.accept) ? `<button data-command-index="${game.legalActions.findIndex(action => action.type === 'resolveOptionalEffect' && !action.accept)}" ${blocked ? 'disabled' : ''}>Termina le scelte</button>` : ''}${blocked ? `<p class="disabled-reason">${esc(blocked)}</p>` : ''}</section>`;
}
