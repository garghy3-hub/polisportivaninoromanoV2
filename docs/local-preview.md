# Anteprima locale privata

Questa modalità serve a consultare l'interfaccia V2 senza pubblicare il sito su Internet.

## Requisiti

- Git
- Node.js e npm (usa una versione LTS recente compatibile con Vite 8)

## Avvio

Da terminale:

```bash
git clone https://github.com/garghy3-hub/polisportivaninoromanoV2.git
cd polisportivaninoromanoV2
git fetch origin
git checkout feature/volleyball-competition-foundation
npm install
npm run dev
```

Apri nel browser l'indirizzo locale stampato dal terminale da Vite (normalmente `http://localhost:5173`) e vai a:

```
http://localhost:5173/anteprima
```

Il server rimane sul computer: non è un sito pubblicato e non crea un indirizzo pubblico. Per fermarlo, torna al terminale e premi `Ctrl+C`.

## Cosa contiene

La pagina `/anteprima` permette di navigare tra Home, Società, Squadre, News, Calendario, Classifiche e una simulazione dell'area gestione. È una demo di interfaccia: i dati dimostrativi sono marcati come tali e le azioni amministrative modificano solo lo stato temporaneo della pagina.

## Limiti da conoscere

- La simulazione di gestione non è un login, non salva contenuti e non pubblica articoli.
- Calendario e classifica nella demo sono esempi grafici, non dati ufficiali.
- La demo non prova il collegamento al database né le autorizzazioni reali.
- Le pagine pubbliche ordinarie V2 e i relativi loader sono separati dalla pagina dimostrativa.
- Non configurare credenziali di produzione per questa anteprima.
- Non eseguire `npm run deploy`: quel comando pubblica il progetto su Cloudflare.

## Verifica automatica

La route è inclusa nella build e nel type-check CI. Ultimo controllo associato all'aggiunta della pagina: GitHub Actions run 46442724169, esito `success`.
