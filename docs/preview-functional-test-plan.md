# V2 preview: percorso verso una verifica funzionale

## Scopo
Questa checklist definisce cosa deve essere provato prima che la preview venga considerata utilizzabile per una valutazione completa e prima di qualsiasi decisione di pubblicazione. Non sostituisce test manuali reali.

## Stato attuale
- [x] Route `/anteprima` disponibile nel branch di sviluppo.
- [x] Navigazione dimostrativa tra Home, Società, Squadre, News, Calendario, Classifiche e Area gestione.
- [x] Contenuti demo dichiarati come tali nell'interfaccia.
- [x] CI: unit test, audit dipendenze e build/type-check superati per il commit documentazione più recente.
- [ ] Avvio locale e verifica browser manuale.
- [ ] Verifica responsive su smartphone reale e desktop.
- [ ] Nessuna integrazione live: database, autenticazione, salvataggi e pubblicazione non sono testabili in questa demo.

## Prove manuali per la preview
### Navigazione e layout
- [ ] Navigare ciascuna sezione usando la nav desktop.
- [ ] Navigare ciascuna sezione dal menu mobile e chiudere il menu.
- [ ] Verificare che gli avvisi dismiss/feedback non persistano in modo inatteso.
- [ ] Controllare overflow, leggibilità e focus/tastiera.

### Home
- [ ] Verificare call to action verso squadre e calendario.
- [ ] Verificare che i contenuti demo non siano confusi con comunicazioni ufficiali.

### Società e squadre
- [ ] Verificare layout e chiarezza delle sezioni placeholders.
- [ ] Confermare che nessun recapito, staff o roster inventato sia presentato come reale.

### News
- [ ] Verificare card e avviso di apertura articolo demo.
- [ ] Confirmare che il comportamento sia esplicitamente simulato e non suggerisca un salvataggio.

### Calendario
- [ ] Verificare card fixtures demo e label che date e avversarie non sono ufficiali.

### Classifiche
- [ ] Cambiare competizione e verificare selettore e label demo.
- [ ] Non utilizzare la tabella demo per decisioni sportive o comunicazioni.

### Area gestione (simulazione)
- [ ] Provare titolo e corpo.
- [ ] Provare i pulsanti Bozza e In revisione e verificare gli avvisi.
- [ ] Confermare che nessun dato viene salvato o pubblicato.
- [ ] Non utilizzare questa simulazione per credenziali o contenuti reali.

## Gate per una preview funzionale reale
La preview grafica non è la preview completa. Prima di dichiarare un MVP funzionale occorre:
1. Separare i contenuti demo dalle fixture verificate e dalle fonti ufficiali.
2. Integrare un backend di test e un account di test senza privilegi di produzione.
3. Verificare autenticazione, ruoli e autorizzazioni server-side.
4. Verificare flussi di creazione, modifica, approvazione, pubblicazione e rollback.
5. Collegare squadre, calendario, risultati e classifica al modello dati verificato.
6. Testare caricamento media, errori, stati vuoti e accessibilità.
7. Eseguire QA browser e mobile manuale.
8. Non effettuare deploy pubblico, merge o scritture database senza approvazione separata.

## Limiti
Questa checklist è un piano di test; non afferma che le prove non ancora marcate siano state eseguite.