# Garasjefest 2026 – «Fra C:\> til AI»

Presentasjonen til årets garasjefest hos Marko: en reise fra DOS i 1992 til AI i 2026, med Nova som AI-medprogramleder.

## Innhold
- `presentasjon/` – selve presentasjonen (én HTML-side + `server.js`), med bilder, filmer og musikk i `media/`. Se `presentasjon/README.md`.
- `jarvis/` – Jarvis, en stemmeassistent for Claude Code (kopi av ethanplusai/jarvis, MIT-lisens), med ElevenLabs-stemme. Se `jarvis/README.md`.
- `bilder/` – kildebilder.
- `PLAN.md`, `PROMPT.md` – planen og bestillingen bak presentasjonen.

## Start presentasjonen (Mac)
1. Installer Node.js (LTS) fra https://nodejs.org.
2. Dobbeltklikk `presentasjon/Start presentasjon.command` (første gang: høyreklikk → Åpne).
3. Presentasjonen åpner seg i Chrome. Trykk **F** for fullskjerm.

Eller i Terminal: `cd presentasjon && node server.js`, og åpne http://localhost:8080.
