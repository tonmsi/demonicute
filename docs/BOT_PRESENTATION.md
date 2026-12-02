# Presentazione delle mosse

L'interfaccia presenta le mosse confermate con **due messaggi**, mantenendo quattro fasi tecniche: attore/selezione mostrano la scelta; movimento/risultato mostrano l'esecuzione. Per esempio: «Bot 1 decide di evocare RYUTO», poi «Bot 1 scarta X e Y ed evoca RYUTO nello Slot 3». I nomi sono ricavati dal catalogo effettivo e le carte si muovono all'inizio del secondo messaggio. La sequenza vale anche per le mosse umane. Non cambia regole, turni, effetti o decisioni dei bot; la scelta viene narrata dopo la conferma del comando, non anticipa il ragionamento del bot.

## Dati e privacy

`src/client/move-presentation.ts` costruisce un piano tipizzato confrontando due `GameView` già filtrate dal motore. Non accede a `GameState`, mazzi, mani private altrui o payload delle azioni legali. Gli eventi pubblici forniscono attore, categoria e racconto; gli spostamenti derivano dagli identificativi e dalle zone osservabili, senza analizzare il testo narrativo.

Una carta pubblica che cambia zona collega origine e destinazione. L'evento di evocazione contiene definizione del Demone, Slot, definizioni e identificativi delle sole carte effettivamente pagate e l'eventuale Famiglio usato. Le carte pagate sono già pubbliche: questi dati consentono di mostrare il pagamento corretto e animarlo dalla mano del pagante, senza confonderlo con scarti prodotti da altri effetti. Le carte non pagate e gli ordini dei mazzi restano privati. Pescate e acquisizioni in mano vengono rappresentate con un dorso e un conteggio, anche per il proprietario: la nuova faccia appare solo nel risultato. Altre origini non stabilibili restano riservate. Una mano che smette di essere rivelata non genera un falso spostamento.

## Ordine e sincronizzazione

`MovePresenter` conserva la vista precedente durante attore, selezione e movimento; mostra quella nuova nel risultato e invia `presented` soltanto alla fine. Eventi dello stesso aggiornamento, compresi pagamento, evocazione e conseguenze, appartengono a una sola presentazione. Versioni successive vengono accodate; viste duplicate e aggiornamenti di disponibilità/pausa non riavviano la sequenza. Il controller ha tempo iniettato per i test.

Il server continua a imporre sia il tempo minimo della stanza sia le conferme di tutti i client. Timer delle reazioni e bot conservano le garanzie server esistenti. Rapido (1,6 s), Normale (almeno 4 s) e Guidato (almeno 7 s) sono preferenze visive locali, salvate nel browser. Normale e Guidato adattano il tempo alla lunghezza dei due messaggi, entro 12 secondi complessivi e sotto la scadenza server di 15 secondi. La scelta normale resta visibile almeno 1,5 secondi; l'esecuzione almeno 2,5 secondi. Il secondo messaggio resta consultabile alla fine e indica anche di chi è il turno. Le preferenze non consentono di anticipare gli altri partecipanti o il tempo minimo della stanza. Ogni fase legge la preferenza corrente; cambiarla durante una fase già avviata vale dalle successive.

## Tavolo e navigazione

Fino a cinque Magisti: un umano con quattro avversari, oppure cinque posti osservati. Su desktop gli avversari condividono una fila; su telefono la fila si scorre lateralmente. Posizione della pagina, degli scorrimenti e focus vengono conservati durante gli aggiornamenti. La Cerchia personale resta sopra alla mano. Pesca, Fine turno e azioni rimaste sono nella parte sinistra del riepilogo flottante; sul telefono stanno sopra al messaggio. Ritmo e turno sono nella testata compatta. Logo e avviso introduttivo non occupano spazio durante la partita. I pulsanti «La tua mano», «Limbo e Boss» e «Altri Magisti» permettono spostamenti espliciti, con margine per non nascondere la zona sotto al riepilogo fisso. Non c'è scorrimento automatico verso le mosse dei bot.

Riquadri, Pile e Slot Manufatto conservano le dimensioni quando entrano carte. Il riepilogo resta disponibile durante lo scorrimento; testi lunghi possono scorrere al suo interno. La colonna laterale è sostituita da menu nella stessa barra dei pulsanti di navigazione: ultima mossa, duelli/sfide, ultima sfida, regole e cronologia. Una sola tendina resta aperta; Escape la chiude. Le scelte attive si aprono automaticamente; il contenuto scorre entro l'altezza disponibile. Il campo usa tutta la larghezza e il pulsante Boss compatto è sotto alla carta. La nota tecnica sostituita dal pulsante non viene confusa con la descrizione dell'abilità Boss, che resta disponibile.

Uscita, perdita del socket e riconnessione cancellano presentazioni e animazioni pendenti. Il primo snapshot al rientro si mostra direttamente e riceve una nuova conferma sul nuovo socket, senza riprodurre tutta la cronologia. Durante la presentazione i comandi restano bloccati; ispezione e scorrimento restano disponibili.

## Segnali visivi

Durante la sfida, sotto al messaggio compare il confronto fra nomi e stelle: `Bot 5 ⭐ VS Ymir 4 ⭐`. Prima della rivelazione delle scelte mostra solo totali pubblici attuali; dopo la risoluzione usa i conteggi della sfida. Il lato del Boss segue l'elemento del promotore e la rotazione condivisa. Un Boss ancora coperto resta anonimo e senza valore esposto. La zona destra contiene domanda di reazione, passaggio e timer; l'intervento apre le modalità legali nel menu. Preparazione, posta ed effetti indicano quando è richiesta una scelta. I conteggi sotto gli avversari dicono «carte in mano», senza rivelarne le identità.

- Posto dell'attore con contorno dorato; origine tratteggiata e destinazione continua, accompagnate dal riepilogo testuale delle zone.
- Evidenziazioni per Pile, Limbo, mano, Manufatti, Famigli e Boss. Blocco/risveglio e cambi di ordine in una Pila evidenziano la zona coinvolta.
- Nel risultato compaiono le differenze di stelle, Gemme e numero di carte in mano. Scelte di effetti e priorità di reazione indicano chi deve rispondere, anche fuori turno.
- I movimenti completamente visibili nel viewport usano carte volanti. Durante il tragitto vengono nascoste le copie della carta nel tavolo, conservandone lo spazio; nel risultato appare la destinazione definitiva. Vengono animate fino a otto rappresentanti per un batch, mantenendo tutte le destinazioni evidenziate.
- Con origine/destinazione sconosciuta o fuori schermo restano testo e contorni, senza scorrimento automatico. Scorrimento o ridimensionamento rimuovono il volo senza accelerare la conferma.
- `prefers-reduced-motion` disattiva i voli, conservando ordine, testi e contorni. Un annuncio stabile per lettore di schermo comunica il risultato una volta per sequenza. Il selettore del ritmo mantiene il focus durante i ridisegni.

## Limiti dichiarati

Il confronto fra snapshot descrive il risultato osservabile del comando. Non ricostruisce passaggi intermedi che il server non pubblica: una carta che attraversa più zone nello stesso comando è mostrata dall'origine osservata alla destinazione finale. Gli eventi conseguenti restano consultabili nel racconto e nella cronologia; non vengono inventate animazioni separate per ogni effetto. Per una futura regia esatta delle singole conseguenze servono transizioni pubbliche ordinate e filtrate prodotte dal motore. I dati privati restano esclusi.

Questa presentazione non attesta copertura ufficiale di carte o effetti e non modifica asset o testi dell'autore. Le fixture usate nelle regressioni restano tecniche.

## Verifiche

Le regressioni unitarie in `tests/move-presentation.test.ts` coprono privacy della pesca, pagamento/evocazione raggruppati, spostamenti e variazioni, origini ignote, sequenza dei frame, conferma finale, duplicati, versioni accodate e reset al rientro. Le prove in `tests/move-presentation-browser.spec.ts` usano il tavolo reale con fixture consentite dal server di test: pesca e dorso, blocco degli input fino al risultato, preferenza persistente, osservatore con cinque bot e movimento ridotto su mobile. Gli esiti delle esecuzioni sono registrati in `PLAN.md` e nel changelog.
