# Salvia 🌿

Applicazione self-hosted su Docker per supportare le persone che convivono con **endometriosi e adenomiosi**, con interfaccia in **verde salvia**.

## Funzionalità principali

- **Oggi (Dashboard)**: riepilogo giornaliero con terapie da assumere (spunta rapida), prossimi controlli, spese del mese e check-in giornaliero di dolore ed energia.
- **Calendario controlli**: vista mensile ed elenco di visite ginecologiche, ecografie, risonanze e analisi, con promemoria automatici su Telegram.
- **Archivio esami e referti**: caricamento di PDF e immagini (fino a 20 MB) su volume persistente locale, con filtri per categoria e apertura diretta.
- **Terapie e orari**: gestione di farmaci, integratori e terapia al bisogno con più orari giornalieri e notifiche Telegram puntuali.
- **Spese mediche**: tracciamento spese, totale mensile/annuale, flag per spese detraibili (730) ed esportazione CSV.
- **Alimentazione & Ricette**: guida ragionata agli alimenti consigliati e da moderare, ricette antinfiammatorie già pronte, preferiti e possibilità di aggiungere note o ricette personali.
- **Privacy (PIN opzionale)**: blocco opzionale con PIN/password configurabile dalle impostazioni.

## Avvio rapido con Docker Compose

1. Copia il file di esempio delle variabili d'ambiente:
   ```bash
   cp .env.example .env
   ```
2. Modifica `.env` impostando almeno `POSTGRES_PASSWORD` e `AUTH_SECRET`.
3. Avvia i container:
   ```bash
   docker compose up -d --build
   ```
4. Apri nel browser: `http://localhost:3000` (o la porta configurata in `APP_PORT`).

## Configurare i promemoria su Telegram

1. Apri Telegram e cerca `@BotFather`, crea un nuovo bot con `/newbot` e copia il **Bot Token**.
2. Avvia una chat con il tuo bot (premi **Avvia** / `/start`).
3. Recupera il tuo **Chat ID** (ad esempio tramite `@userinfobot`).
4. In **Salvia → Impostazioni**, inserisci Bot Token e Chat ID, attiva le notifiche e clicca **Invia messaggio di test**.

## Persistenza e backup

- **Database PostgreSQL**: salvato nel volume Docker `salvia_pgdata`.
- **Referti caricati**: salvati nella cartella locale `./data/uploads`.
