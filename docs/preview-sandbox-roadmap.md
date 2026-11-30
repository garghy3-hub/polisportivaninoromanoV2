# Roadmap per una preview verificabile (non pubblicata)

## Principio
La preview deve essere testabile, ma non deve confondere simulazioni client-side con backend reale. Nessuna pubblicazione, migrazione, scrittura Supabase o modifica del sito Aruba durante questa fase.

## Fase 1 — Demo UI (attuale)
- Navigazione e schermate demo in `/anteprima`.
- Contenuti mock etichettati.
- Interazioni limitate e non persistenti.
- CI verde, QA manuale browser ancora da eseguire.

## Fase 2 — Sandbox funzionale isolata (prossimo obiettivo)
- Fixture demo versionate e visibilmente marcate, non provenienti da production.
- Editing di news in stato locale, preview dell'articolo, cancellazione e reset della sessione.
- Fixture di calendario: creare/modificare/eliminare fixture demo; validazione campi e stati scheduled/postponed/cancelled.
- Inserimento risultati a set con validazione delle regole di pallavolo e calcolo classifica nel client; distinguere i risultati simulati da quelli verificati.
- UI per cambiare competizione e verificare empty/error states.
- Test automatici delle interazioni e delle regole, con reset garantito e nessuna persistenza backend.
- Nessuna credenziale, endpoint o segreto di produzione.

## Fase 3 — Test backend dedicato (solo dopo approvazione separata)
- Ambiente Supabase test dedicato, mai production.
- Bootstrap e account test, ruoli minimi.
- Verificare RLS, audit, revisioni, media storage e flussi editoriale.
- Scritture consentite solo nell'ambiente test e dopo autorizzazione esplicita.
- Test automatizzati e manuali end-to-end.

## Fase 4 — QA gate
- Browser desktop e mobile; navigazione tastiera, accessibilità, error states, refresh, sessione e reset.
- Verificare che gli stati non si perdano o siano chiaramente dichiarati.
- Checklist di accettazione con esiti e difetti.
- Non dichiarare 100%: riportare test svolti, limiti residui e rischi.

## Gate release
Nessun deploy, merge in main, DNS change, upload Aruba, scrittura database production, migration o seed senza autorizzazione esplicita separata.
