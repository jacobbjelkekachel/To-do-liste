<<<<<<< HEAD
# To-do-liste
=======
# Oppgave-app med lokal "sky"-synk

En enkel fullstack app for å føre, lagre og gjenbruke oppgaver. Backend er en liten Node/Express-server som lagrer til `data/db.json` (fungerer som lokal "sky"). Frontend er en statisk side som snakker med API-et.

## Kjøring

1) Installer avhengigheter (krever Node 18+):

```bash
npm install
```

2) Start serveren:

```bash
npm start
```

3) Åpne i nettleser:

`http://localhost:3000`

## Funksjonalitet

- Legg til, rediger, merk ferdig og slett oppgaver
- Slett alle fullførte oppgaver
- Ved oppstart lastes tidligere lagrede oppgaver fra "skyen" (JSON-fil via API)

## API

- GET `/api/tasks` → liste av oppgaver
- POST `/api/tasks` body: `{ text }` → opprett
- PUT `/api/tasks/:id` body: `{ text?, completed? }` → oppdater
- DELETE `/api/tasks/:id` → slett
- DELETE `/api/tasks?completed=true` → slett alle fullførte

Data lagres i `data/db.json`. Filen opprettes automatisk første gang.


>>>>>>> 32d7af2 (Initial commit: todo app with local sync)
