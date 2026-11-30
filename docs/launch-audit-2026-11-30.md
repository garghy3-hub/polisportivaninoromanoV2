# Verifica fattibilità rilascio V2 — 30 novembre 2026

## Esito

**Non pronta per la pubblicazione pubblica oggi nello stato verificato.** La build e la CI sono verdi, ma questo attesta la correttezza tecnica del codice, non la completezza dei contenuti, la configurazione di produzione o l'autorizzazione al rilascio.

## Verifiche effettuate

- GitHub Actions sul commit `fae3ec4b91cbd1ccd5dcf7914a68d30c2e7db2b7`: installazione, audit dipendenze, unit test, build e TypeScript completati con successo.
- Sono presenti le route pubbliche Home, Società, Squadre, News e Calendario.
- La homepage e le pagine usano contenuti locali in `src/lib/site-data.ts`.
- `src/lib/content-data.ts` contiene collezioni vuote per news, squadre ed eventi.
- `src/lib/club-data.ts` contiene soltanto il nome della società; recapiti, profilo, staff e partner non sono stati forniti nel seed.
- Il servizio `localContentService` dichiara esplicitamente di essere un backing locale temporaneo, da sostituire con un adapter remoto in una fase separata.
- `.env.example` contiene soltanto segnaposto per Supabase; non dimostra che le variabili di produzione siano configurate.
- `wrangler.jsonc` identifica il worker Cloudflare, ma non prova che account, secrets, dominio e ambiente di produzione siano pronti.
- La checklist di pre-lancio richiede verifiche manuali di contenuti, mobile/desktop, privacy, accessibilità, dominio e rollback.

## Blocchi al rilascio pubblico

1. **Contenuti:** mancano contenuti verificati per roster, staff, news, calendario, risultati e informazioni societarie. Non sostituirli con dati inventati o segnaposto.
2. **Dati e runtime:** l'applicazione pubblica usa il servizio locale; l'integrazione dati remota non è completata e verificata.
3. **Produzione:** configurazione Cloudflare, variabili e secrets, dominio/DNS e verifica su URL di preview non risultano dimostrati da questa verifica.
4. **QA visuale:** non è stata eseguita una prova browser end-to-end su smartphone e desktop.
5. **Autorizzazioni:** il rilascio richiede approvazione esplicita per merge e deploy. Questo audit non autorizza nessuna delle due operazioni.

## MVP realistico

È possibile valutare una prima versione istituzionale ridotta con homepage, presentazione societaria e navigazione, purché la società confermi i testi e fornisca logo, recapiti e immagini autorizzate. News, squadre, calendario e risultati devono mostrare stati vuoti chiari finché non arrivano dati ufficiali. Prima della pubblicazione restano obbligatori preview, QA manuale e approvazione del rilascio.

## Prossimi passi

- Raccogliere i contenuti istituzionali approvati e gli asset autorizzati.
- Decidere se l'MVP iniziale può essere pubblicato senza news, roster, calendario e risultati.
- Configurare e verificare un ambiente Cloudflare di preview senza toccare la V1.
- Eseguire QA browser e completare la checklist pre-lancio.
- Richiedere conferma esplicita prima di merge e deploy.

**Confini rispettati:** nessuna modifica a V1 o `main`; nessuna scrittura Supabase, migration, seed, merge o deploy.
