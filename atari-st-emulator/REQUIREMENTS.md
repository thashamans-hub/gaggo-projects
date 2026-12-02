# Requirements — Atari ST Emulator Pro

## Runtime

- **Webbläsare:** Modern Chromium/Edge/Chrome/Firefox (senaste version rekommenderas).
- **Lokal HTTP-server:** Krävs (ROM laddas via XHR; `file://` fungerar inte).
- **JavaScript:** Aktiverat.
- **Ljud:** Kräver användargest i många webbläsare (klicka “Ljud på”).

## System

- **OS:** Windows/macOS/Linux (valfritt som kan köra en modern webbläsare).
- **RAM:** 2 GB+ rekommenderat.
- **CPU:** Vilken modern dual-core som helst räcker för normal körning.
- **Valfritt:** Gamepad (Gamepad API) eller touch-skärm för on-screen kontroller.

## För lokal körning

Välj ett av alternativen:

- **Python 3**: `python -m http.server 8000`
- **Node.js** (valfritt): `npx serve .`

## Projektberoenden

- **EstyJS** (incheckad i repo) — Atari ST-emulatorkärna, GPL-2.0.
- **EmuTOS 192K** (`emutos.img`) — fri TOS-ersättning.
- Inga externa npm-paket krävs för att köra appen.

## PWA / Offline

- Appen inkluderar `manifest.webmanifest` och `sw.js` för app-shell caching.
- Service worker cachar statiska appfiler; användarfiler/diskimages cachas inte som bibliotek.
- För bästa resultat: kör via localhost/HTTPS.

## Filformat som stöds

- Diskimages: `.st`, `.msa`, `.zip`
- Snapshots: `.sts` (laddning)

## Säkerhet & juridik

- Inga kommersiella ROM:ar eller spel distribueras.
- Användaren ansvarar för att endast använda lagliga diskimages.