import { type AuthorDemon } from '../content/author-demons.js';
import { CURRENT_AUTHOR_DEMONS, getAuthorDemonAliases, getAuthorDemonSourceVariants, resolveAuthorDemonId } from '../content/author-demon-confirmations.js';
import { AUTHOR_DEMON_ENRICHMENT_SUMMARY, getAuthorDemonPresentation } from '../content/author-demon-enrichment.js';
import { AUTHOR_EXECUTABLE_DEMON_IDS, AUTHOR_PLAYTEST_DEMON_IDS } from '../content/author-playtest.js';
import { AUTHOR_DEMON_EFFECT_AUDIT } from '../content/author-demon-effect-audit.js';
import { cardArtworkMarkup, cardElementMarkup, cardStarsMarkup, cardTimingMarkup, effectTextMarkup, type CardPresentation } from './card-presentation.js';

const esc = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
type DemonFilters = { query: string; element: string; timing: string };
/** Runtime verification is separate from author-supplied text and must be supplied explicitly. */
export type DemonRuntimeStatus = { status: 'active' | 'blocked' | 'in-progress'; reason: string };
let runtimeStatuses: Readonly<Record<string, DemonRuntimeStatus>> = Object.fromEntries(AUTHOR_PLAYTEST_DEMON_IDS.map(id => {
  const audit = AUTHOR_DEMON_EFFECT_AUDIT.find(row => row.id === id)!;
  return [id, audit.status === 'blocked'
    ? { status: 'in-progress', reason: `Nel mazzo ed estraibile dal Limbo; effetto neutro. ${audit.reason}` }
    : { status: 'active', reason: `${audit.status === 'implemented-with-reserve' ? 'Implementato con riserva. ' : ''}${audit.reason}` }];
}));
let filters: DemonFilters = { query: '', element: '', timing: '' };

export function setAuthorDemonRuntimeStatuses(statuses: Readonly<Record<string, DemonRuntimeStatus>>): void {
  runtimeStatuses = statuses;
}

function timingLabel(value: string): string {
  return ({ E: 'E · Entrata', A: 'A · Attivazione', P: 'P · Passivo' } as Record<string, string>)[value] ?? value;
}
function runtimeStatus(demon: AuthorDemon): string {
  const status = runtimeStatuses[demon.id];
  const label = status?.status === 'active' ? 'Effetto automatizzato' : status?.status === 'in-progress' ? 'Disponibile nel Limbo' : 'Non disponibile';
  return `<div class="demon-runtime ${status?.status ?? 'blocked'}"><strong>${label}</strong><span>${esc(status?.reason ?? 'Stato non disponibile.')}</span></div>`;
}
function costMarkup(demon: AuthorDemon): string {
  const cost = getAuthorDemonPresentation(demon.id);
  const explanation = cost.costElement && cost.costMinimum !== null
    ? `${cost.costTotal} totale · minimo ${cost.costMinimum} ${cost.costElement}`
    : `${cost.costTotal} totale`;
  return `<section class="demon-cost" data-cost-state="matched"><h4>Costo</h4><p class="demon-cost-formula"><strong data-demon-cost>${esc(cost.costRaw)}</strong><span>${esc(explanation)}</span></p><p>${esc(cost.costSourceLabel)}</p></section>`;
}
function aliasesMarkup(demon: AuthorDemon): string {
  const aliases = getAuthorDemonAliases(demon.id).filter(name => name !== demon.name);
  return aliases.length ? `<p class="demon-aliases">Nomi equivalenti confermati: ${aliases.map(esc).join(', ')}</p>` : '';
}
function sourceVariantsMarkup(demon: AuthorDemon): string {
  const variants = getAuthorDemonSourceVariants(demon.id);
  if (variants.length < 2) return '';
  return `<div class="demon-issues demon-profile-unresolved"><h4>Profilo da chiarire</h4><p>${variants.map(variant => esc(variant.name)).join(' e ')} indicano lo stesso Demone. Le righe originali riportano elementi e abilità differenti; la scheda mostra il primo profilo della lista in attesa di chiarire quello definitivo.</p></div><details class="demon-source-variants"><summary>Profili originali conservati · ${variants.length}</summary>${variants.map(variant => `<section class="demon-source-variant" data-source-variant="${esc(variant.id)}"><h4>${esc(variant.name)} · ${esc(variant.element)} · ${variant.stars} stelle</h4><p class="hint">Lista del 10 settembre · riga ${variant.source.row} · attivazione ${esc(variant.timingRaw || 'non indicata')}</p><p class="demon-variant-effect">${esc(variant.effectRaw)}</p>${variant.notesRaw ? `<p class="demon-variant-note">${esc(variant.notesRaw)}</p>` : ''}</section>`).join('')}</details>`;
}
function presentation(demon: AuthorDemon): CardPresentation {
  const enrichment = getAuthorDemonPresentation(demon.id);
  return { id: demon.id, name: demon.name, category: 'demon', element: demon.element, stars: demon.stars, cost: enrichment.costTotal, costRequirement: enrichment.costElement && enrichment.costMinimum !== null ? { element: enrichment.costElement, minimum: enrichment.costMinimum } : undefined, costNotation: enrichment.costRaw, timing: demon.timing, condition: demon.conditionRaw, imagePath: enrichment.imagePath, illustrationFile: enrichment.illustrationFile, artworkKind: enrichment.artworkKind, fixture: false, description: demon.effectRaw, source: demon.source.path };
}
function demonDetails(demon: AuthorDemon): string {
  const enrichment = getAuthorDemonPresentation(demon.id);
  return `
    <div class="demon-card-heading"><span class="demon-element">${cardElementMarkup(demon.element)}</span><span class="demon-stars" aria-label="${demon.stars} stelle">${cardStarsMarkup(demon.stars)}</span></div>
    <h3>${esc(demon.name)}</h3>
    ${aliasesMarkup(demon)}
    <div class="demon-source-line"><span>Workbook autore · 17 settembre 2026</span><span>Riga ${demon.source.row}</span></div>
    ${costMarkup(demon)}
    <div class="demon-effect"><h4>Effetto</h4><p><span class="demon-effect-symbol">${cardTimingMarkup(demon.timingRaw)}</span>${demon.conditionRaw ? `<strong>${effectTextMarkup(demon.conditionRaw)} </strong>` : ''}${effectTextMarkup(demon.effectRaw)}</p></div>
    ${demon.notesRaw ? `<div class="demon-note"><h4>Nota originale</h4><p>${esc(demon.notesRaw)}</p></div>` : ''}
    ${demon.issues.length ? `<div class="demon-issues"><h4>Da chiarire</h4><ul>${demon.issues.map(issue => `<li>${esc(issue.message)}</li>`).join('')}</ul></div>` : ''}
    ${runtimeStatus(demon)}
    ${enrichment.workbookSource ? `<p class="demon-workbook-source">Excel · ${esc(enrichment.workbookSource)}</p>` : ''}
    <p class="demon-missing">Pentagono non indicato nella lista dei Demoni.</p>`;
}
function demonCard(demon: AuthorDemon): string {
  const enrichment = getAuthorDemonPresentation(demon.id);
  return `<article class="author-demon" data-author-demon="${esc(demon.id)}" data-demon-element="${esc(demon.element)}" aria-label="${esc(demon.name)}">
    <button class="demon-art-button" data-author-demon-open="${esc(demon.id)}" data-demon-image-state="${enrichment.imageStatus}" aria-label="Ingrandisci ${esc(demon.name)}">${cardArtworkMarkup(presentation(demon))}<span class="demon-art-action">Apri scheda ↗</span></button>
    ${demonDetails(demon)}
  </article>`;
}
export function authorDemonInspection(id: string): string {
  const demon = CURRENT_AUTHOR_DEMONS.find(item => item.id === resolveAuthorDemonId(id));
  if (!demon) return '<p class="hint">Demone non disponibile.</p><button data-action="close-modal">Chiudi</button>';
  return `<div class="dialog-head"><div><h2>${esc(demon.name)}</h2><p class="hint">Scheda dell’autore · workbook 17 settembre 2026</p></div><button class="quiet" data-action="close-modal" aria-label="Chiudi finestra">✕</button></div><div class="author-demon-inspection"><div class="demon-inspection-art">${cardArtworkMarkup(presentation(demon), true)}</div><div class="demon-inspection-details">${demonDetails(demon)}</div></div>`;
}
function matchingDemons(): readonly AuthorDemon[] {
  const terms = filters.query.toLocaleLowerCase('it').trim().split(/\s+/).filter(Boolean);
  return CURRENT_AUTHOR_DEMONS.filter(demon => {
    const haystack = [demon.name, ...getAuthorDemonAliases(demon.id), ...getAuthorDemonSourceVariants(demon.id).flatMap(variant => [variant.element, variant.effectRaw, variant.notesRaw, variant.timingRaw])].join(' ').toLocaleLowerCase('it');
    return (!filters.element || demon.element === filters.element) && (!filters.timing || demon.timing === filters.timing) && terms.every(term => haystack.includes(term));
  });
}
function resultsMarkup(): string {
  const selected = matchingDemons();
  return `<p class="demon-result-count" role="status" aria-live="polite">${selected.length} ${selected.length === 1 ? 'demone mostrato' : 'demoni mostrati'} su ${CURRENT_AUTHOR_DEMONS.length}</p><div class="author-demon-grid">${selected.map(demonCard).join('') || '<div class="panel demon-no-results"><h3>Nessun demone corrisponde</h3><p class="hint">Prova un altro nome o testo, oppure azzera i filtri.</p><button data-action="reset-demon-filters">Azzera filtri</button></div>'}</div>`;
}
export function authorDemonsPage(): string {
  const elements = [...new Set(CURRENT_AUTHOR_DEMONS.map(demon => demon.element))].sort((a, b) => a.localeCompare(b, 'it'));
  const active = CURRENT_AUTHOR_DEMONS.filter(demon => runtimeStatuses[demon.id]?.status === 'active').length;
  return `<main class="page author-demons-page"><div class="page-head"><div><div class="eyebrow">Demonicute / catalogo dell’autore</div><h2>Demoni</h2><p class="muted">Le 60 identità del workbook aggiornato il 17 settembre 2026.</p></div><button class="quiet" data-action="home">← Indietro</button></div>
    <section class="panel demon-catalog-intro"><p><strong>${CURRENT_AUTHOR_DEMONS.length} demoni registrati</strong> · ${elements.length} elementi · <span data-demons-active>${active} effetti automatizzati</span></p><p class="demon-cost-summary"><strong>${AUTHOR_DEMON_ENRICHMENT_SUMMARY.costsAvailable} costi associati</strong> · ${AUTHOR_DEMON_ENRICHMENT_SUMMARY.costsMissing} da completare</p><p class="demon-art-summary">${AUTHOR_DEMON_ENRICHMENT_SUMMARY.imagesAvailable} artwork provvisori per elemento · illustrazioni nominali da reperire</p><p class="hint">Tutti i Demoni sono presenti nel mazzo Evocazioni ed estraibili dal Limbo. I testi sono visibili sulle carte; gli effetti non ancora automatizzati restano neutrali.</p><p class="hint">E: Entrata · A: Attivazione · P: Passivo. Esempio costo: 3A+2 significa 5 totale, con almeno 3 Aria.</p></section>
    <div class="demon-filters" role="search" aria-label="Cerca nel catalogo Demoni"><label class="field demon-search">Cerca Demoni<input type="search" data-demon-filter="query" value="${esc(filters.query)}" placeholder="Nome, abilità o nota…" autocomplete="off" /></label><label class="field">Elemento<select data-demon-filter="element"><option value="">Tutti gli elementi</option>${elements.map(element => `<option value="${esc(element)}" ${filters.element === element ? 'selected' : ''}>${esc(element)}</option>`).join('')}</select></label><label class="field">Attivazione<select data-demon-filter="timing"><option value="">Tutte le attivazioni</option>${['E', 'A', 'P'].map(timing => `<option value="${timing}" ${filters.timing === timing ? 'selected' : ''}>${timingLabel(timing)}</option>`).join('')}</select></label><button class="quiet small" data-action="reset-demon-filters">Azzera filtri</button></div>
    <div data-author-demon-results>${resultsMarkup()}</div>
  </main>`;
}
export function handleAuthorDemonFilter(event: Event): void {
  const input = event.target as HTMLInputElement | HTMLSelectElement;
  const field = input.dataset?.demonFilter;
  if (field !== 'query' && field !== 'element' && field !== 'timing') return;
  // A search field emits change on blur after its input events. Replacing results
  // again between mousedown and mouseup would remove the card before its click.
  if (filters[field] === input.value) return;
  filters[field] = input.value;
  const results = document.querySelector('[data-author-demon-results]');
  if (results) results.innerHTML = resultsMarkup();
}
export function resetAuthorDemonFilters(): void {
  filters = { query: '', element: '', timing: '' };
  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-demon-filter]').forEach(input => { input.value = ''; });
  const results = document.querySelector('[data-author-demon-results]');
  if (results) results.innerHTML = resultsMarkup();
}
