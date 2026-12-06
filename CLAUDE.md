# Garasjefest 2026

Presentasjonen «Fra C:\> til AI» ligger i `presentasjon/` (én `index.html` og `server.js`, start med `node server.js`, port 8080).
Se `presentasjon/README.md` for scener, taster og funksjoner. `Start presentasjon.command` i roten starter alt på Mac.
`ekstra/` inneholder Jarvis som eget Python-program, planleggingsnotater og `kutt.sh` (klipper video); ikke nødvendig for presentasjonen.

## Stemmer med VoiceStudio

`.mcp.json` kobler Claude Code til VoiceStudio-appen på denne maskinen (`http://127.0.0.1:3900/mcp/`).
Appen må være åpen. Skillen `voicestudio` beskriver API-et og verktøyene.

- Jarvis er en tørrvittig britisk butler-AI som snakker norsk. Lag stemmen hans med `design_voice`
  (for eksempel «calm, deep, older British male butler, dry wit») og test på norsk med `generate_speech` (language `no`).
- Presentasjonen bruker VoiceStudio automatisk for Jarvis når appen kjører og ingen ElevenLabs-nøkkel er lagt inn.
  Stemmen velges under ⚙️ i presentasjonen.
- Lydfiler som skal brukes i presentasjonen, legges i `presentasjon/media/`.
- Klon bare stemmer eieren har gitt lov til.
