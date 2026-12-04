# Legg inn filer her – presentasjonen henter dem automatisk

| Mappe / fil | Hva |
|---|---|
| `bilder/1-gutterom-1992.png` … `6-nordlys-finale.png` | Eksempelbildene fra OpenArt (last ned fra «Personal Project») |
| `bilder/quiz-1.jpg`, `quiz-2.jpg`, `quiz-3.jpg` | «AI eller ekte?»: 1 og 3 = AI, 2 = ekte foto |
| `prosjekter/kurtsandnes.png`, `workinnrental.png`, `mypdf.png`, `prosale.png` | Skjermbilder av nettsidene (eller video/*.mp4 med samme navn) |
| `video/emergent-raw-*.mp4` | **Råfilmene fra Emergent** – jeg klipper dem til `emergent-spinder.mp4` og `emergent-planm8.mp4` (8–10 s hver) |
| `video/v1-oppstart.mp4`, `v2-ai-hjernen.mp4`, `v3-elg.mp4`, `v5-vennene.mp4` | AI-videoene (maks 10 s) når bildene er godkjent |

Mangler en fil, vises en fargeflate i stedet – presentasjonen virker uansett.

Klipp en film: `./kutt.sh inn.mp4 00:12 9 video/emergent-spinder.mp4 1.5`
