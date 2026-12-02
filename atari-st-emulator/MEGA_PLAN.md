# MEGA PLAN — Atari ST Emulator Pro

## 1. Nulägesanalys

**Utgångspunkt:** En fungerande webbaserad Atari ST-emulator (EstyJS + EmuTOS) med enkel UI, drag/drop för diskimage, grundläggande kontroller och lokal körning via HTTP-server.

**Identifierade gap:**
- UI var funktionell men inte “pro”: begränsad visuell hierarki, få verktyg, ingen tydlig statusmodell.
- Ingen snabb feedback kring ROM-laddning, drive-status eller användarflöde.
- Saknade kvalitet-av-liv-funktioner: skärmdump, snapshot-laddning, senaste filer, skalningsläge, CRT-overlay.
- Dokumentation var minimal (saknade requirements/changelog/plan).
- Ingen paketerad release-artifact på skrivbordet.

**Risker/tekniska hänsyn:**
- EstyJs-kärnan är känslig; undvik onödiga motorändringar.
- EmuTOS/TOS-kompatibilitet: använd 192KB EmuTOS för stabil mappning.
- Webbläsarsäkerhet: filuppladdning måste vara användarinitierad; inga kommersiella ROM:ar bundlas.
- Save-state-export finns inte i EstyJS-API:et, så vi implementerar snapshot-*laddning* och skärmdump istället för att fejka.

## 2. Målbild (Next Level)

En proffsig, cool, självklar retro-workstation i webbläsaren: snabb att starta, enkel att förstå, robust vid fel, och snygg att visa upp.

## 3. Plan (prioriterad)

### Fas A — Produkt & UX (hög impact)
- [x] Ny “Pro” visuell identitet: mörkt tema, neon-accenter, tydlig typografi, paneler.
- [x] Tydlig statusmodell: ROM-pill, statusdot, drive-status, användarvänliga meddelanden.
- [x] Förbättrad skärmyta: skalningslägen (Anpassa/1:1/Bred), CRT-scanlines toggle.
- [x] Snabbåtgärder: skärmdump, helskärm, reset/paus/ljud.

### Fas B — Funktioner
- [x] Drag/drop över hela skärmområdet + filväljare för Drive A/B.
- [x] Snapshot-laddning (.sts) via UI.
- [x] Senaste filer (metadata i localStorage, inga binärer).
- [x] Drive-rensa (UI) och tydligare filflöde.
- [x] Genvägar: Alt+P, Alt+R, Alt+S (krockar inte med emulatorns tangenter).

### Fas C — Robusthet
- [x] ROM-laddningsindikator (pollar debug-status).
- [x] Init-guard: undvik reset innan ROM är redo.
- [x] Felhantering med tydliga statusmeddelanden.
- [x] 192KB EmuTOS + dynamisk ROM-mask för korrekt mappning.

### Fas D — Dokumentation & Release
- [x] `README.md` uppdaterad med features, körning, kortkommandon, felsökning.
- [x] `REQUIREMENTS.md` med systemkrav och beroenden.
- [x] `CHANGELOG.md` med versionshistorik.
- [x] Ny `.zip` på skrivbordet med uppdaterad app.

## 4. Utförda förbättringar (sammanfattning)

| Område | Före | Efter |
|---|---|---|
| UI | Enkel panel | Pro-layout, statuspills, CRT, skalning |
| Media | Grundläggande filval | Drag/drop överallt, Drive A/B, senaste filer |
| Verktyg | Reset/Paus/Ljud | + Skärmdump, Snapshot-laddning, genvägar |
| Stabilitet | Svart skärm/ init-buggar | ROM-guard, 192KB EmuTOS, ROM-mask, jQuery-fix |
| Docs | Minimal README | README + REQUIREMENTS + CHANGELOG + MEGA_PLAN |
| Release | Ingen zip | Uppdaterad zip på skrivbordet |

## 5. Nästa nivå (framtida backlog)

- Spara/ladda riktiga emulator-states (kräver EstyJS snapshot-export).
- Inbyggd virtuell joystick/gamepad-overlay för touch.
- PWA/offline-cache för app-shell (med tydlig ROM-hantering).
- Konfigurerbara tangentbordslayouts och gamepad-mapping.
- Automatisk testsvit för UI-flöden (Playwright smoke).
- Optional CRT-shader via WebGL (prestanda-vänlig).