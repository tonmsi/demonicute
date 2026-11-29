import { AUTHOR_TRIBUTE_DATA } from './author-tributes-data.js';
import type { CardDefinition } from '../shared/game.js';

const remainingEffects = { 'Specchio nero': 'author-artifact-specchio', 'Abadir': 'author-artifact-abadir', 'Amuleto protettivo': 'author-artifact-amuleto', "L'unto": 'author-artifact-unto', 'Succo di demone': 'author-artifact-succo' } as const;
export const AUTHOR_ARTIFACT_ROWS = Object.freeze([
  ...AUTHOR_TRIBUTE_DATA.filter(row => row.name in remainingEffects).map(row => ({
    id: `author-artifact-${row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, name: row.name, element: row.type1, timing: row.timing as 'A' | 'P',
    description: row.effect, effect: remainingEffects[row.name as keyof typeof remainingEffects], imagePath: null, sourceFile: `docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A${row.row}:H${row.row}`,
  })),
  {
    id: 'author-artifact-necronomicon', name: 'Necronomicon', element: 'Fuoco', timing: 'P' as const,
    description: 'Non usi azioni per sostituire i tuoi demoni. Se accetti una sfida i tuoi demoni addormentati si risvegliano.', effect: 'author-artifact-necronomicon' as const,
    imagePath: null, sourceFile: 'docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A64:H64',
  },
  {
    id: 'author-artifact-bacchetta-magica', name: 'Bacchetta magica', element: 'Aria', timing: 'P' as const,
    description: 'Tutti i demoni LV 1★ della tua Cerchia sono considerati LV 2★.', effect: 'author-artifact-bacchetta' as const,
    imagePath: null, sourceFile: 'docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A66:H66',
  },
  {
    id: 'author-artifact-sfera-cristallo', name: 'Sfera di cristallo', element: 'Acqua', timing: 'P' as const,
    description: 'Nel tuo turno, prima di svolgere azioni, puoi guardare le prime 2 carte del mazzo Risorse e metterle nell’ordine che desideri.', effect: 'author-artifact-sfera' as const,
    imagePath: null, sourceFile: 'docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A67:H67',
  },
  {
    id: 'author-artifact-kit-goetia', name: 'Kit Goetia del Magista', element: 'Aria', timing: 'P' as const,
    description: 'Una volta per turno puoi usare qualsiasi elemento per pagare il tributo di un demone.', effect: 'author-artifact-kit-goetia' as const,
    imagePath: null, sourceFile: 'docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A70:H70',
  },
  {
    id: 'author-artifact-distributore-caramelle', name: 'Distributore di caramelle', element: 'Fuoco', timing: 'P' as const,
    description: 'Riduci di 1 il Tributo 💧🔮🔥🪨🍃 richiesto dai demoni nel Limbo.', effect: 'author-artifact-distributore' as const,
    imagePath: null, sourceFile: 'docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A72:H72',
  },
  {
    id: 'author-artifact-grimorium-verum', name: 'Grimorium Verum', element: 'Terra', timing: 'A' as const,
    description: 'I tuoi demoni LV 1 sono 3 fino a fine turno.', effect: 'author-artifact-grimorium' as const,
    imagePath: '/cards/artifacts/grimorium-verum.png' as string | null, sourceFile: 'materiale/12 X MANUFATTI/11_GRIMORIUM VERUM.png',
  },
  {
    id: 'author-artifact-anello-salomone', name: "L'Anello di Salomone", element: 'Aria', timing: 'A' as const,
    description: 'Scarta una Magia. Rivela la prima carta Evocazioni: se è un Demone entra nella tua Cerchia; se è una carta Fato la attivi.', effect: 'author-artifact-anello' as const,
    imagePath: '/cards/artifacts/anello-di-salomone.png' as string | null, sourceFile: "materiale/12 X MANUFATTI/12_L'ANELLO DI SALOMONE.png",
  },
]);

export const AUTHOR_ARTIFACT_IDS = Object.freeze(AUTHOR_ARTIFACT_ROWS.map(row => row.id));

export const AUTHOR_ARTIFACT_CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze(Object.fromEntries(AUTHOR_ARTIFACT_ROWS.map(row => [row.id, Object.freeze({
  id: row.id, name: row.name, category: 'artifact' as const, element: row.element, stars: 0, cost: 0,
  description: row.description, effect: row.effect, timing: row.timing, imagePath: row.imagePath,
  resourceValue: 1, modifier: { kind: 'numeric' as const, element: 'Terra', amount: 1 }, fixture: false,
  source: `${row.sourceFile}; ${row.id === 'author-artifact-grimorium-verum' || row.id === 'author-artifact-anello-salomone' ? "effetto e caratteristiche confermati esplicitamente dall'autore il 19 settembre 2026. Il testo fornito prevale su quello visibile nel PNG." : 'effetto dalla lista Tributo corrente del 20 settembre 2026.'}`,
})])));
