# Audit iniziale Magie - 2 ottobre 2026

Fonte corrente: dieci righe Magia del mazzo Tributi autorizzato, non le dieci righe storiche di author-magics prese da sole. Tutte hanno un effetto collegato nel motore. Questa ricognizione separa collegamento e completezza delle finestre.

| Magia | Stato osservato nel codice |
| --- | --- |
| Bididi Bodidi Bu! | Pagamento Aria, furto Gemma e divieto di ottenere la vittoria con questa Magia collegati. |
| Pranayama | Intercetta soltanto il comando normale di pesca. Le pescate da effetti chiamano drawResource direttamente senza questa reazione. La gestione di una richiesta di piu carte non e collegata a un batch riprendibile. |
| Abracadabra | Scambio mani, poi scelta privata della carta da dare; eventuali eccessi risolti dagli scarti obbligatori. |
| Karma istantaneo | Reazioni A/E/P collegate. Nuovo testo confermato: annulla la singola attivazione e blocca il Demone. Blocco ordinario della Pila fino al risveglio generale a fine turno; il precedente legame con l'uscita dalla Cerchia e rimosso. |
| Psicacogia | Pagamento Fuoco e spostamento dal Limbo senza costo Demone. Non attiva Entrata secondo il chiarimento storico sul verbo sposta. |
| Illuminazione | Copia A/P fino a fine turno; A copiata attivata immediatamente, abilita originale conservata. |
| Geomanzia | Rotazione di due posizioni e blocco Spostastelle nella sfida Boss durante le reazioni. |
| Richiamo magico | Effetto provvisorio del 24 settembre: scopre Boss, ruota una posizione, +2 al totale fino a fine turno. Non e la vecchia meccanica Famiglio. |
| Venerare altri | Interrompe la sfida Boss, rimescola e copre. Giocabile soltanto nel giro di reazioni della sfida Boss, nella priorita corrente. Ogni carta riavvia il giro; Venerare conclude subito senza vincitori. Testo in qualsiasi momento sostituito dalla conferma autore. |
| Hocus Pocus | Fino a due Demoni non attivi distinti, soltanto fra proprie Pile; limite Pila rispettato. |

Resta da implementare la copertura di Pranayama sulle pescate da carte e sui batch. Karma e Venerare sono aggiornate alle conferme del 2 ottobre e verificate: 254 test completi, typecheck/build, browser catalogo Tributi 1/1, dieci simulazioni senza errori. Questi esiti non attestano i percorsi Pranayama ancora mancanti.
