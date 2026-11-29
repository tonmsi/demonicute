# Ale_beta — 29 novembre 2026

Modalità automatica separata da Tom Beta, dal tavolo manuale e da `tom-no-artifacts`. Si seleziona nel menu **Modalità** della home. Accetta da 2 a 5 Magisti, umani o bot, tramite il preset `ale-beta`.

## Fonti e composizione

- PDF originale autorizzato dall'autore: [copia conservata](sources/ale-beta-2026-11-15.pdf). Le 26 pagine comprendono carte complete, tabelle di proposte e riferimenti di folklore.
- [Trascrizione](sources/ale-beta-2026-11-15.json): 55 Demoni con nome, elemento, stelle, costo, timing e testo; 5 Famigli; varianti storiche dei 5 folletti; 10 Boss con valori e associazioni elementali stampate.
- Per i cinque folletti prevale l'[immagine allegata](sources/ale-beta-sprites-2026-11-29.png): Lenghelo, Bannik, Mazmurello, Imp e Leprecauno. L'Imp folletto è distinto dall'Imp Demone LV 1 del PDF.
- Le [conferme in chat](sources/ale-beta-confirmations-2026-11-29.json) autorizzano modalità automatica, precedenza dell'immagine, setup dei Famigli, proprietà dei Boss conquistati, sfide individuali, equivalenza addormentare/bloccare e abilità di Dullahan.
- [Manifest grafico](sources/ale-beta-assets-2026-11-15.json) con hash SHA-256, pagina, immagine incorporata e rettangolo di estrazione. [Importatore riproducibile](../scripts/import-ale-beta.py): usa pypdf/Pillow e non modifica gli originali.

Nel gioco sono disponibili **75 carte illustrate distinte**: 55 Demoni, 5 folletti aggiornati, 5 Famigli e 10 Boss. Le 5 varianti storiche dei folletti sono conservate come fonte, ma non mescolate con quelle prevalenti. Nomi e disegni delle pagine di folklore senza una carta completa non diventano carte giocabili; non sono stati inventati costi, effetti o illustrazioni.

I nuovi identificativi `ale-*` impediscono di sovrascrivere i testi, i costi o le immagini di Tom Beta. Il catalogo grafico Ale_beta è consultabile nella pagina **Carte Tributo**. Le carte del PDF sono usate integralmente, anche quando contengono discrepanze rispetto alle tabelle di sintesi: le tabelle restano consultabili nella fonte.

## Regole confermate

- Ogni Magista inizia con il Famiglio del proprio elemento, in una zona separata dalle Pile. Non può lasciarla. Durante un'evocazione può fornire 3 energia del proprio elemento; si blocca e resta bloccato finché un effetto lo risveglia. Il pagamento lo rende una scelta esplicita, separata dalle carte da spendere.
- I folletti rivelati entrano gratis in una Pila scelta dal Magista che rivela. L'entrata è forzata anche se la Pila ha già tre carte, come nel percorso di entrata forzata esistente.
- I Boss conquistati restano al vincitore, con la propria illustrazione e abilità. Scambi e sostituzioni di Boss agiscono sui Boss posseduti. Il successivo Boss da sfidare rimane coperto: nome, valori, immagine e testo non passano nella vista di rete finché non viene rivelato.
- La sfida Boss è individuale. «Squadra» indica la Cerchia del promotore; non introduce alleanze o ulteriori premi.
- Addormentare significa **bloccare**, distinto dal semplice essere coperto da un'altra carta. La conferma non introduce una nuova durata generale: per i Demoni rimane la scadenza del blocco a fine turno già presente nel motore; il Famiglio conserva l'eccezione esplicita descritta sopra.
- Dullahan usa abilità Entrata e Azione, una volta ciascuna per turno. La scelta è privata e il registro delle abilità copiate si azzera all'inizio del turno del proprietario.

## Convenzioni tecniche ereditate e limiti

Restano dichiaratamente di playtest: 16 copie per identità Demone/folletto; 73 Tributi dalla lista corrente; una copia per ciascuno dei 2 Fato esistenti; 5 carte iniziali; Limbo da 5; 2 azioni; 4 Pile da massimo 3 salvo entrate forzate; mano massima 6, estesa a 9 da Quetzy; una Gemma iniziale e vittoria confermata a 5 Gemme. I mazzi sono finiti, senza riciclo generale. Nessuna quantità del PDF viene dedotta dal numero di immagini.

Il numero nel cerchio è trattato come quota generica aggiuntiva al minimo elementale stampato, coerentemente con la notazione del motore. Per esempio Bunjip costa 2 generiche + 4 Acqua. Il sovrapagamento non dà resto. Le carte prive di costo stampato (Famigli e folletti) non mostrano un costo ufficiale inventato.

Ogni copia di Dullahan tiene un registro delle abilità usate nel turno del proprietario, identificandole per identità della carta fonte. Le abilità Passive non sono copiabili da Dullahan. Scambi e sostituzioni non attivano Entrata; l'aggiunta/evocazione di un Demone invece la risolve. Le scelte obbligatorie non hanno timeout, mentre rimangono le finestre di reazione iniettate del motore condiviso.

I valori dei Boss sono trascritti nell'ordine fisico basso, basso sinistra, alto sinistra, alto destra, basso destra, conservando i simboli secondari che associano i lati ai Magisti. La rotazione usa questi cinque lati e il tempo/RNG condivisi. I premi Boss restano quelli della sfida individuale di Tom Beta; non viene aggiunta una penalità di sconfitta non confermata. Surtr mantiene quindi l'assenza di liberazioni nella sconfitta Boss già prevista da quel percorso.

Le condizioni che richiedono specificamente Demoni (Ryutou, Nyami Nyami, Ymir, Chtulu e Belfagor) contano i Demoni, tenendo distinta la carta Famiglio. Il Famiglio attivo contribuisce la propria stella, con i modificatori del proprio elemento.

I Famigli non sono bersagli di furto, liberazione o trasferimento. Succo di demone e Necronomicon possono risvegliarli. Gli effetti di protezione della mano di Banshee e di Amuleto, le scelte dei mazzi, il recupero casuale dagli scarti e le ricerche usano solo lo stato autorizzato. I bot ricevono esclusivamente `getView`, come nel resto del progetto.

Leprecauno riusa gli esecutori dei Manufatti e perde la copia quando viene bloccato, coperto/sostituito o quando il Manufatto fonte lascia il campo. Le combinazioni con più copie del medesimo passivo e gli effetti descritti con termini nuovi rimangono oggetto di playtest; questa integrazione non attesta il bilanciamento o un'alpha ufficiale completa.

La modalità è disponibile nel server e nel motore condiviso. Il CLI del simulatore mantiene i suoi preset preesistenti; i test Ale_beta eseguono direttamente il medesimo motore con bot e seed riproducibili.

## Verifiche

Esiti aggiornati in `PLAN.md` e `docs/CHANGELOG.md` soltanto dopo esecuzione. Test specifici in `tests/ale-beta.test.ts` e `tests/ale-beta-browser.spec.ts`; immagini di verifica in `artifacts/ale-beta/`.
