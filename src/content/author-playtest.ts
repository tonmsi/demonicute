import type { CardDefinition } from '../shared/game.js';
import { CURRENT_AUTHOR_DEMONS } from './author-demon-confirmations.js';
import { getAuthorDemonPresentation } from './author-demon-enrichment.js';
import { AUTHOR_RESOURCE_ROWS } from './author-resources.js';
import { AUTHOR_MAGIC_CARD_DEFINITIONS } from './author-magics.js';
import { AUTHOR_ARTIFACT_CARD_DEFINITIONS } from './author-artifacts.js';
import { AUTHOR_TRIBUTE_CARDS, AUTHOR_TRIBUTE_CARD_DEFINITIONS, AUTHOR_TRIBUTE_IDS } from './author-tributes.js';
export { AUTHOR_FATE_IDS } from './author-fates.js';

/** Effects that have a verified engine implementation. Other Demons are drawable with neutral runtime effects. */
const executableEffects = {
  'author-demon-hafgufa': 'author-hafgufa',
  'author-demon-selkie': 'author-selkie',
  'author-demon-nekomata': 'author-nekomata',
  'author-demon-puka': 'author-puka',
  'author-demon-moloch': 'author-moloch',
  'author-demon-ryuto': 'author-ryuto',
  'author-demon-jakalope': 'author-jakalope',
  'author-demon-basan': 'author-basan',
  'author-demon-huli': 'author-huli',
  'author-demon-belleth': 'author-belleth',
  'author-demon-amy': 'author-amy',
  'author-demon-kotobuki': 'author-kotobuki',
  'author-demon-stolas': 'author-stolas',
  'author-demon-bafometto': 'author-bafometto',
  'author-demon-kukegen': 'author-kukegen',
  'author-demon-anemos': 'author-anemos',
  'author-demon-sibilla': 'author-sibilla',
  'author-demon-orias': 'author-orias',
  'author-demon-ora': 'author-ora',
  'author-demon-yowie': 'author-yowie',
  'author-demon-tengu': 'author-tengu',
  'author-demon-pazuzu': 'author-pazuzu',
  'author-demon-nue': 'author-nue',
  'author-demon-ziz': 'author-ziz',
  'author-demon-ammit': 'author-ammit',
  'author-demon-tifone': 'author-tifone',
  'author-demon-vodnik': 'author-vodnik',
  'author-demon-glasyabo': 'author-glasyabo',
  'author-demon-boto-cor-de-rosa': 'author-boto',
  'author-demon-babi': 'author-babi',
  'author-demon-imp': 'author-imp',
  'author-demon-mazmurello': 'author-mazmurello',
  'author-demon-lenghelo': 'author-lenghelo',
  'author-demon-guaeko': 'author-guaeko',
  'author-demon-echidna': 'author-echidna',
  'author-demon-arpia': 'author-arpia',
  'author-demon-belzebu': 'author-belzebu',
  'author-demon-lilith': 'author-lilith',
  'author-demon-mammon': 'author-mammon',
  'author-demon-kraken': 'author-kraken',
  'author-demon-banshee': 'author-banshee',
  'author-demon-raktabija': 'author-raktabija',
  'author-demon-windigo': 'author-windigo',
  'author-demon-kappa': 'author-kappa',
  'author-demon-zin': 'author-zin',
  'author-demon-medusa': 'author-medusa',
  'author-demon-baku': 'author-baku',
  'author-demon-leviatano': 'author-leviatano',
  'author-demon-badalischio': 'author-badalischio',
  'author-demon-krampus': 'author-krampus',
  'author-demon-leprechaun': 'author-leprechaun',
  'author-demon-bunjip': 'author-bunjip',
  'author-demon-el-coco': 'author-el-coco',
  'author-demon-samael': 'author-samael',
  'author-demon-lucifero': 'author-lucifero',
  'author-demon-jinn': 'author-jinn',
  'author-demon-akerbeltz': 'author-akerbeltz',
  'author-demon-euridice': 'author-euridice',
  'author-demon-behemoth': 'author-behemoth',
  'author-demon-belfagor': 'author-belfagor',
} as const satisfies Record<string, CardDefinition['effect']>;
export const AUTHOR_EXECUTABLE_DEMON_IDS = Object.freeze(Object.keys(executableEffects));
export const AUTHOR_PLAYTEST_DEMON_IDS = Object.freeze(CURRENT_AUTHOR_DEMONS.map(row => row.id));
export const AUTHOR_PLAYTEST_RESOURCE_IDS = Object.freeze(AUTHOR_TRIBUTE_CARDS.filter(card => card.category === 'resource').map(card => card.id));
export const AUTHOR_PLAYTEST_SUPPLY_IDS = AUTHOR_TRIBUTE_IDS;
export const FORCED_ENTRY_DEMON_IDS: readonly string[] = Object.freeze([
  'author-demon-vodnik', 'author-demon-mazmurello', 'author-demon-leprechaun', 'author-demon-imp', 'author-demon-lenghelo',
]);
export const TOM_NO_ARTIFACTS_DEMON_IDS = Object.freeze(AUTHOR_PLAYTEST_DEMON_IDS.filter(id => !FORCED_ENTRY_DEMON_IDS.includes(id)));
export const TOM_NO_ARTIFACTS_SUPPLY_IDS = Object.freeze(AUTHOR_TRIBUTE_CARDS.filter(card => card.category !== 'artifact').map(card => card.id));

const demons: CardDefinition[] = CURRENT_AUTHOR_DEMONS.map(row => {
  const id = row.id;
  const effect = executableEffects[id as keyof typeof executableEffects] ?? 'none';
  const cost = getAuthorDemonPresentation(id);
  return Object.freeze({ id, name: row.name, category: 'demon', element: row.element,
    stars: row.stars, cost: cost.costTotal, description: row.id === 'author-demon-euridice' ? `${row.effectRaw} (Il Demone che entra attiva il proprio effetto Entrata.)` : row.id === 'author-demon-el-coco' ? 'A inizio turno, se EL COCO è attivo, scegli: scarta una carta per tenerlo nella tua Cerchia, altrimenti rimettilo nel Limbo.' : row.effectRaw, effect,
    costNotation: cost.costRaw, timing: row.timing, condition: row.conditionRaw,
    ...(cost.costElement && cost.costMinimum !== null
      ? { costRequirement: { element: cost.costElement, minimum: cost.costMinimum } } : {}),
    imagePath: cost.imagePath, fixture: false,
    source: `${row.id === 'author-demon-zin' ? 'docs/sources/author-zin-confirmation-2026-12-02.json; ritorno nel Limbo solo quando coperto. ' : ''}${row.id === 'author-demon-anemos' ? 'docs/sources/author-anemos-confirmation-2026-09-19.json; testo confermato successivamente. ' : row.id === 'author-demon-el-coco' ? 'docs/sources/author-el-coco-confirmation-2026-10-10.json; testo confermato successivamente. ' : `${row.source.locator}; `}costo: ${cost.costSourceLabel}. Testo e note integrali nel catalogo autore.`,
  });
});
const resources: CardDefinition[] = AUTHOR_RESOURCE_ROWS.map(row => Object.freeze({
  id: row.id, name: row.name, category: 'resource', element: row.element, stars: 0, cost: 0,
  resourceValue: row.value, effect: 'none', imagePath: row.imagePath, fixture: false,
  ...(row.modifier ? { modifier: row.modifier } : {}), ...(row.starshifter ? { starshifter: row.starshifter } : {}),
  description: row.printedText ?? `Tributo: ${row.bottomSymbols}. Modificatore per le sfide: ${row.rawModifier}.`,
  source: `${row.source.locator}; SHA-256 ${row.source.sha256}. Trascrizione verificata del PNG originale.`,
}));
export const AUTHOR_PLAYTEST_CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze(
  Object.fromEntries([...demons, ...resources, ...Object.values(AUTHOR_MAGIC_CARD_DEFINITIONS), ...Object.values(AUTHOR_ARTIFACT_CARD_DEFINITIONS), ...Object.values(AUTHOR_TRIBUTE_CARD_DEFINITIONS)].map(card => [card.id, card])),
);

/** Playtest conventions, explicitly separate from printed author card rules. */
export const AUTHOR_PLAYTEST_POLICY = [
  'Carte autore: tutte le 60 identità Demone del workbook corrente sono estraibili dal Limbo; 60 effetti sono automatizzati.',
  'Mazzo Tributo: 73 carte corrispondenti alle 73 righe del foglio rifornimenti. Il mazzo Evocazioni contiene una copia per identità Demone e una per Fato. Il Limbo iniziale contiene 5 carte.',
  'Le Magie A si giocano dalla mano spendendo 1 azione e vengono scartate; Abracadabra e Psicacogia sono trattate come A per conferma esplicita dell’autore. Le Magie P si usano soltanto nella finestra descritta e vengono scartate.',
  'Il Limbo iniziale contiene soltanto Demoni; le due carte Fato vengono rimescolate nel mazzo Evocazioni dopo la preparazione del Limbo. Quantità e procedura sono convenzioni tecniche.',
  'Configurazione di prova: 2 azioni per turno, 4 postazioni, pile da massimo 3, mano iniziale da 5 e limite mano 6.',
  'Vodnik, Mazmurello, Leprechaun, Lenghelo e Imp rivelati entrano in cima a uno Slot scelto, anche con Pile al limite: questa Entrata forzata supera il limite tecnico di tre carte.',
  'Ogni effetto di tipo A può essere attivato al massimo una volta per turno, anche se il Magista dispone di azioni aggiuntive.',
  'I Manufatti si giocano dalla mano senza consumare azioni e restano attivi finché vengono sostituiti o distrutti; giocandone un altro, il precedente va negli scarti. Un loro effetto A costa 1 azione ed è usabile una volta per turno.',
  'Pagamento confermato: il totale può superare il costo, il minimo elementale resta obbligatorio, tutte le Risorse scelte sono spese e non esiste resto.',
  'Riserva tecnica di 60 Gemme, 1 iniziale per partecipante; vince il primo Magista che raggiunge 5 Gemme.',
  'Mazzo separato di 20 Boss provvisori: nome e valori E/W/F/T/A dalla fonte autore; carta coperta fino alla sfida, nessun effetto o immagine.',
  'Il valore iniziale rivolto al Magista corrisponde al suo elemento; ogni rotazione oraria sposta ciascun valore verso il successivo elemento al tavolo. Una vittoria conquista il Boss, assegna 1 Gemma e prepara coperto il successivo.',
  'Se un Boss non viene superato resta scoperto e nella rotazione raggiunta; quando il mazzo Boss finisce la partita continua senza Boss. La sfida costa sempre 1 azione.',
  'Mazzi finiti senza riciclo. Pescate, furti e recuperi si risolvono fino a disponibilità; dopo l’effetto il proprietario sceglie gli scarti per tornare a sei carte; effetto senza bersagli non annulla l’evocazione.',
  'Le ricerche di Jakalope e Basan fanno scegliere il tipo di carta tra le copie presenti; scelta privata, ordine del mazzo invariato.',
  'Sibilla, Orias e Ora usano domande sì/no private e riprendibili; il loro uso facoltativo è consumato soltanto quando il cambio o la pescata viene accettato.',
  'Sibilla considera ogni pescata dal mazzo Risorse; Ora considera il rabbocco del Limbo dopo un’evocazione. Questa estensione dei trigger è una lettura letterale del testo corrente.',
  'Solo il Demone in cima contribuisce stelle ed effetti. Moloch conta i livelli stampati 1 nella sua Pila; Ryuto usa le Gemme correnti.',
  'Nei duelli: finestre e timeout tecnici, pareggio senza trasferimenti, posta in ordine Gemme, Demoni in cima, carte casuali dalla mano.',
  'Tutti possono ricevere priorità di reazione in senso orario; dopo ogni risposta il giro riparte e termina soltanto dopo un’orbita completa senza risposte.',
  'La sostituzione delle pile durante una sfida non attiva effetti E. Gli Spostastelle seguono direzioni e modalità della propria riga senza consumare azioni; la nuova lista non prevede una pescata. Stoppastella annulla l’ultimo Spostastelle o devia una sfida.',
  'Tutte le carte Tributo possono pagare con il valore indicato. Un Mix paga tutto il suo valore in uno solo dei due elementi; Etere resta jolly. Il modificatore per Gemma si applica una sola volta al totale delle stelle di ogni Magista, contando le sue Gemme.',
  'Limiti di turni e comandi fermano la prova senza vincitore; non rappresentano una condizione di vittoria ufficiale.',
];
export const AUTHOR_PLAYTEST_BLOCKERS = [
  'Le cinque immagini Demone per elemento sono usate come artwork provvisori; non sono illustrazioni nominali delle singole identità.',
  'Boss soltanto provvisori: il file non contiene effetti, immagini o il loro elemento proprio separato; bonus ed elementi restano da integrare quando disponibili.',
  'Tutti i 12 Manufatti del workbook sono nel mazzo e utilizzabili come Tributo e modificatore. Tutti i 12 effetti sono automatizzati. Specchio nero reagisce a Demoni, Magie, Spostastelle e altri Manufatti; esclude pagamenti e Fato.',
  'Richiamo magico usa l’effetto provvisorio del 24 settembre: Boss scoperto, rotazione di una posizione e +2 stelle al totale fino a fine turno.',
  'Sono disponibili soltanto le due carte Fato consegnate il 15 settembre; quantità, grafica e regole generali del mazzo Fato restano da confermare.',
];
export const TOM_NO_ARTIFACTS_POLICY = [
  `${TOM_NO_ARTIFACTS_DEMON_IDS.length} identità Demone in copia unica e ${TOM_NO_ARTIFACTS_SUPPLY_IDS.length} Tributi. Il mazzo esclude Vodnik, Mazmurello, Leprechaun, Imp, Lenghelo e tutti i Manufatti.`,
  ...AUTHOR_PLAYTEST_POLICY.filter(rule => !/^(Carte autore:|Mazzo Tributo:|Vodnik,|I Manufatti)/.test(rule)),
];
export const TOM_NO_ARTIFACTS_BLOCKERS = AUTHOR_PLAYTEST_BLOCKERS.filter(rule => !rule.startsWith('Tutti i 12 Manufatti'));
