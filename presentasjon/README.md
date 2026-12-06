# «Fra C:\> til AI» – presentasjon med Nova

## Start (på maskinen som er koblet til TV-en)
1. Installer Node 18 eller nyere.
2. I denne mappa: `node server.js`
3. Åpne **http://localhost:8080** i Chrome og trykk **F** for fullskjerm.
4. Trykk **⚙️** nede til venstre (eller **V**), lim inn OpenAI API-nøkkelen og velg **Koble til**. Godta mikrofonen.
5. Hold inne **V** og snakk med Nova. Slipp, så svarer hun.

Nova kan bla («neste», «gå til scene 9»), styre musikken («spill synthwave», «skru ned til 30 prosent») og kjøre live oppdrag med nettsøk («Nova, finn ut …»).
Uten nøkkel eller nett: presentasjonen virker likevel, og **B** kjører lokal backup på scene 14 og 16.

## Taster
→ / mellomrom: neste · ←: forrige · F: fullskjerm · hold V: snakk · M: musikk · N: vis/skjul Nova · P: vennebilder (scene 15) · B: backup

## Mediefiler i `media/` (alt som mangler, får en pen reserve)
| Fil | Innhold | Status |
|---|---|---|
| nova_avatar.jpg | Nova sitt ansikt | ✅ |
| nova_loop.mp4 | Nova som beveger seg rolig (8–10 s loop) | ⏳ lages fra nova_avatar.jpg |
| nova_outro.mp4 | Nova sier avslutningsreplikken | ⏳ (ellers leser hun den opp) |
| F1–F5.jpg | Vennene (F1 = verten) | ✅ foto · ⏳ epokeversjoner |
| B1, B3, B4, B5, B6.jpg | OpenArt-bildene | ⏳ last ned fra OpenArt |
| V1, V2, V3, V5, V6.mp4 | Korte AI-videoer, maks 10 s | ⏳ |
| V7_backup.mp4 | Backup for «Live fra salen» | ⏳ |
| Q1–Q3.jpg | AI eller ekte (Q2 = ekte foto) | ⏳ |
| P1–P4.mp4 | Skjermopptak av nettsidene | ⏳ |
| E1.mp4, E2.mp4 | Utdrag fra Emergent-filmene (SaleM8, PlanM8) | ⏳ klippes med `kutt.sh` |
| music_90s.mp3, music_synth.mp3, music_finale.mp3 | Bakgrunnsmusikk | ⏳ |

Klipp en film: `./kutt.sh inn.mp4 00:12 9 media/E1.mp4 1.5`

## Personvern
- API-nøkkelen lagres bare i nettleseren og sendes kun til `server.js` på din egen maskin.
- Serveren lytter bare på denne maskinen (127.0.0.1).
- Bildene av personer er holdt utenfor git.
