# «Fra C:\> til AI» – presentasjon med Nova

## Start (på maskinen som er koblet til TV-en)

**Enklest på Mac:** dobbeltklikk `Start presentasjon.command` i mappa over denne (Garasjefest2026). Den starter serveren og åpner presentasjonen i Chrome. Første gang: høyreklikk → Åpne, hvis macOS spør.
1. Installer Node 18 eller nyere.
2. I denne mappa: `node server.js`
3. Åpne **http://localhost:8080** i Chrome og trykk **F** for fullskjerm.
4. Trykk **⚙️** nede til venstre (eller **V**), lim inn OpenAI API-nøkkelen og velg **Koble til**. Godta mikrofonen.
5. Hold inne **V** og snakk med Nova. Slipp, så svarer hun.

Nova kan bla («neste», «gå til scene 9»), styre musikken («spill synthwave», «skru ned til 30 prosent»), kjøre live oppdrag med nettsøk («Nova, finn ut …») og lage bilder live («Nova, lag et bilde av …»).
Uten nøkkel eller nett: presentasjonen virker likevel, og **B** kjører backup på scene 14 og 16.

## Quizen (scene 10): gjestene svarer på mobilen
1. Macen og gjestenes mobiler må være på **samme Wi-Fi** (gjestenett som isolerer enhetene virker ikke; da kan du dele nett fra mobilen din og koble Macen og de andre til den).
2. Første gang serveren startes, spør macOS om **node** skal få ta imot innkommende tilkoblinger. Trykk **Tillat**.
3. På scene 10 viser TV-en en QR-kode og adressen under. Gjestene skanner, skriver navnet sitt og dukker opp på TV-en (seks plasser, flere får plass).
4. **→** starter første spørsmål. Gjestene svarer på mobilen, TV-en teller ned. Når alle har svart eller tida er ute, vises fasiten med hvem som svarte hva. **→** viser poengtavla, **→** neste spørsmål. Etter siste spørsmål kommer pallen med konfetti, og Jarvis kårer vinneren. **→** går videre til scene 11.
5. Poeng: 500–1000 for riktig svar, mer jo raskere. Tre riktige på rad gir 100 i bonus.
6. **R R** (to trykk) nullstiller poengene og starter quizen på nytt; spillerne er fortsatt med.
7. Spørsmålene står i **`quiz.json`** (tekst, 2–4 svar, `riktig` er nummeret på riktig svar talt fra 0, valgfritt bilde, sekunder og en fakta-linje som vises med fasiten). Endringer leses inn når quizen nullstilles eller serveren startes.
8. Mobilene når bare quizen og bildene den bruker, ikke resten av presentasjonen eller nøklene dine.
9. Uten server (åpnet som fil) vises den gamle «rekk opp hånda»-versjonen.

## Ytelse
Presentasjonen laster video og musikk for neste scene mens du står på den forrige, i stedet for alt ved oppstart. Bakgrunnseffektene er tegnet så lett som mulig. For best resultat: kjør fra Macen med `Start presentasjon.command` (ikke Claude-lenken), bruk Chrome i fullskjerm (**F**), lukk andre tunge programmer, og ha Macen på strøm.

## Taster
→ / mellomrom: neste (på scene 10: styrer quizen) · ←: forrige · **R R** på scene 10: nullstill quizen · F: fullskjerm · hold V: snakk · M: musikk · N: vis/skjul Nova · B: backup
**Y** på scene 17: vis/skjul sluttvideoen (Instagram) · hold **J**: snakk med Jarvis · **S**: Novas sjarmemodus av/på (flørtende, men stueren; på som standard, kan slås av midt i samtalen) · **P** på scene 15: første trykk viser vennene i dag, andre trykk ruller inn epokeportrettene, tredje lukker.

## Det som skjer i presentasjonen
- **Musikken bytter selv** med en myk overgang og blir mer moderne utover: 90-tall (ventebilde, scene 1–2) → arkade i 90-talls fightingspill-stil (3–6) → synthwave (7–10) → moderne house (11–13) → trailer med 808-trommer under live-oppdraget (14) → house (15–16) → finale (17). Planen ligger i `MUSIC_PLAN` i index.html. Velger du eller Nova et bestemt spor, slutter den å bytte selv. **M** stopper, og neste **M** starter riktig spor og automatikken igjen.
- **Før start:** ventebilde med digitalt regn og «AI update from MrZahl». Det står og går til du trykker → / mellomrom / Enter eller klikker. **F** gir fullskjerm uten å starte. 90-tallsmusikken starter når siden åpnes, eller ved første tastetrykk hvis nettleseren blokkerer lyd (trykk **F** når gjestene kommer). **M** slår den av og på.
- **Scene 1:** DOS starter, skriver `type welcome.txt`, og en blå DOS-boks skriver ut den engelske velkomsten til garasjefesten hos Marko, med et blinkende **CHEERS!** til slutt. Trykker du → før den er ferdig, hopper den rett til slutten. Neste trykk skriver `WIN`. Teksten ligger i `WELCOME` i index.html.
- **Scene 11 (etter ProSale):** «For en selger er AI som en vektløfter på anabole steroider.» Neste trykk: hele ordrekontoret dukker opp (tilbud, kontrakter, e-signering, ordrebekreftelser, oppfølging under leveransen, logistikk, faktura og betaling, finansieringssøknader, e-poster, oppfølging av leads). Neste: «Én selger. En 10-manns jobb.» Neste: markedsføring, før og nå, med thegiftbox.no og en mobil som viser en AI-video. Mobilen viser reklamestuntet fra Instagram (instagram.com/reel/DfQkSSVIpG6) når du kjører lokalt. Musikken mutes når du klikker play i klippet, og kommer tilbake når du blar videre. Samme gjelder sluttvideoen. og knappen «Se reklamestuntet» går dit. Vil du heller ha videofila rett i mobilen (spiller automatisk, uten nett), lagre den som `media/GB1.mp4` (stående 9:16). Lenken står i `GIFTBOX_EXAMPLE`.
- **Scene 13:** «De fleste bruker AI som en chat-kompis» med typiske chat-spørsmål som dukker opp. Neste trykk: «Det er kjempebra.» Neste: «Men det er bare toppen av isfjellet», og alt under vannflaten kommer fram. Deretter går den over til agentdelen («AI som ikke bare svarer. Den gjør.»).
- **Scene 2 → 3:** skjermen slukkes som en gammel CRT før tidsreisen starter.
- **Tekstscenene:** et levende nevralt nettverk pulserer i bakgrunnen.
- **Scene 15:** V5 (gjengen snur seg under nordlyset) og så V6 (de jubler) når du trykker videre.
- **Scene 16:** idéen fra salen blir et *ekte* AI-bilde, levert av `/api/image`. Mens modellen jobber, vises støy, og bildet avsløres fra grov støy til skarpt, slik diffusjonsmodeller faktisk jobber. Tar ca. 15–40 s. **B** viser et ferdig backup-klipp (merket som backup).
- **Jarvis**, assistent nr. 2: en blå lyskule over Nova, en tørrvittig britisk butler-AI. **Hold J** og snakk (norsk talegjenkjenning, bare i Chrome), slipp, så svarer han høyt. Klikk på kula, eller slipp J uten å si noe, så presenterer han seg. Nova kan også spørre ham («Nova, hva sier Jarvis?»), og da svarer han før hun kommenterer. Svarene lages med OpenAI-nøkkelen. Stemmen hans, i denne rekkefølgen:
  1. **ElevenLabs**, hvis du har lagt inn en ElevenLabs-nøkkel under ⚙️ (valgfri stemme-ID; standard er «George», britisk).
  2. **VoiceStudio**, gratis og uten nøkkel. Installer appen fra github.com/debpalash/VoiceStudio (på Mac: last ned DMG-en og dra den til Programmer), åpne den og la den laste ned stemmemodellen første gang. Så lenge appen er åpen, bruker Jarvis den automatisk. Under ⚙️ står det om VoiceStudio er klar, og der kan du velge stemme. Lager du en egen stemme i VoiceStudio (klone eller «Voice design»), dukker den opp i lista.
  3. Ellers nettleserens innebygde stemme. Musikken dempes mens han snakker.
- **Nova** står som et lite vindu nede til høyre, og tekst og innhold holder seg unna henne. Hun skjules mens vennebildene vises.
- **Scene 17:** Nova bryter ut av rammen, midt på skjermen, og sier avslutningsreplikken (nova_outro.mp4, med lyd). DOS-teksten og undertekstene skjules så ingenting ligger over filmen.
- **Rett etter Nova-filmen:** «Hun tuller ikke. Dette er ikke science fiction lenger.» Ved siden av vises Instagram-reelen (instagram.com/reel/DgfAOD_pXPY) i en «mobil», som på scene 11. Kjører du lokalt med `node server.js`, bygges den inn i presentasjonen og musikken dempes; trykk play i videoen. Bytt video ved å endre `END_REEL` i index.html. → eller **Y** lukker.

## Mediefiler i `media/` (alt som mangler, får en pen reserve)
| Fil | Innhold | Status |
|---|---|---|
| GB1.mp4 | Valgfritt: reklamestuntet som videofil (ellers bygges Instagram-reelen inn) | valgfritt |
| nova_avatar.jpg, nova_loop.mp4, nova_loop2.mp4 | Nova i bilde-i-bilde. De to klippene går etter hverandre i loop med myk overgang (klipp 2: Nova i kveldsantrekk). | ✅ |
| nova_outro.mp4 | Nova sier avslutningsreplikken på norsk (Veo 3.1 med lyd) | ✅ – lytt gjennom én gang |
| F1–F5.jpg / F1–F5_era.jpg | Vennene i dag / i 1996, 2003, 2009, 2016, 2026 | ✅ |
| G1.jpg | Gjengen samlet under nordlyset (startbilde for V6) | ✅ |
| B1–B6.jpg | Scenebildene | ✅ |
| V1, V2, V3.mp4 | Gutterommet, AI-hjernen, elgen (8 s) | ✅ |
| V5, V6.mp4 | Finalen med gjengen (8 s hver) | ✅ |
| V7_backup.mp4 | Isbjørn som kaptein på hurtigruta (backup scene 16) | ✅ |
| Q1, Q3.jpg / Q2.jpg | AI-bilder / ekte foto (verten) | ✅ |
| music_90s.mp3, music_arcade.mp3, music_synth.mp3, music_house.mp3, music_trailer.mp3, music_finale.mp3 | Bakgrunnsmusikk (alt er originalmusikk laget med AI) | ✅ |
| P1–P4.mp4 | Skjermopptak av nettsidene | ⏳ ta opp selv (10–20 s, scroll rolig) |
| E1.mp4, E2.mp4 | Utdrag fra Emergent-filmene (SaleM8, PlanM8) | ⏳ klippes med `ekstra/kutt.sh` |

Klipp en film (fra presentasjon-mappa): `../ekstra/kutt.sh inn.mp4 00:12 9 media/E1.mp4 1.5`
Skjermopptak av en nettside (QuickTime/OBS) kan klippes på samme måte: `../ekstra/kutt.sh opptak.mov 0 15 media/P1.mp4`

## Personvern
- API-nøkkelen lagres bare i nettleseren og sendes kun til `server.js` på din egen maskin.
- Serveren lytter bare på denne maskinen (127.0.0.1).
- Vennene har godkjent at bildene brukes og lagres i prosjektet.
