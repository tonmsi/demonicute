# Boss provvisori — 0.3.6

Fonte indicata dall'autore il 13 settembre 2026: `G:/Il mio Drive/demo/game/boss.json`, 2.674 byte, SHA-256 `5a13994df6c90700c669347149c31f2b6f6184f94ae2fb1be6ef23a8d7b0b683`. La [copia normalizzata](sources/author-provisional-bosses-2026-09-13.json) conserva tutti i nomi e valori. Lo stato **provvisorio** è esplicito: il file non contiene effetti, immagini o l'elemento proprio separato che l'autore ha confermato esistere ma non essere necessario in questa fase.

| Boss | E | W | F | T | A |
|---|---:|---:|---:|---:|---:|
| Quetzalcoatl | 5 | 6 | 11 | 7 | 3 |
| Sugaar | 10 | 9 | 9 | 5 | 4 |
| Susano | 6 | 8 | 9 | 10 | 4 |
| Morrigan | 8 | 7 | 9 | 13 | 4 |
| Dagon | 9 | 3 | 11 | 6 | 9 |
| Sachiel | 6 | 3 | 13 | 7 | 8 |
| Chtulu | 5 | 4 | 8 | 7 | 10 |
| Kali | 10 | 4 | 6 | 11 | 8 |
| Dio | 8 | 6 | 5 | 7 | 10 |
| Tezcalipoca | 6 | 8 | 3 | 5 | 11 |
| Ophanim | 6 | 10 | 4 | 8 | 7 |
| Shiva | 13 | 6 | 5 | 7 | 10 |
| Indra | 4 | 8 | 5 | 9 | 11 |
| Amaterasu | 5 | 13 | 9 | 8 | 7 |
| Ecate | 5 | 8 | 10 | 9 | 6 |
| Metatron | 5 | 8 | 8 | 10 | 10 |
| Uriel | 6 | 8 | 9 | 3 | 13 |
| Mari | 10 | 9 | 7 | 3 | 5 |
| Parvati | 8 | 11 | 5 | 4 | 7 |
| Ymir | 9 | 8 | 9 | 5 | 7 |

## Regole confermate implementate

- Mazzo separato, mescolato con RNG riproducibile; la carta corrente e le 19 successive non vengono inviate a client o bot.
- La carta corrente appare coperta a tutti. Nome e valori diventano pubblici soltanto quando viene dichiarata la sfida.
- I codici sono `E = Etere`, `W = Acqua`, `F = Fuoco`, `T = Terra`, `A = Aria`. A rotazione zero il valore corrisponde all'elemento del Magista; una rotazione oraria sposta i valori al successivo elemento del ciclo.
- La formula usa le stelle finali del Magista contro il valore che gli è rivolto; serve un superamento stretto. Pareggio e sconfitta non assegnano Gemme.
- Una vittoria assegna 1 Gemma, rimuove il Boss conquistato e prepara coperta la carta successiva a rotazione zero.
- Pareggio o sconfitta lasciano lo stesso Boss scoperto e nella rotazione raggiunta.
- Quando il mazzo Boss è esaurito, la partita continua senza Boss.
- Dichiarare una sfida Boss costa sempre un'azione.
- Nessun effetto o immagine viene inventato. Il pentagono generico è presentazione tecnica, non asset della carta.

Le risposte complete, incluso il bonus futuro del Boss e l'interazione ORA/Fato, sono conservate nelle [conferme del secondo ciclo](sources/author-boss-reaction-confirmations-2026-09-13.json).
