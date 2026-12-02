# Requirements — Retro Emulator Hub Pro

## Runtime

- **Webbläsare:** Modern Chromium/Edge/Chrome/Firefox (senaste version rekommenderas).
- **Lokal HTTP-server:** Krävs (ROM/asset-laddning via XHR/fetch; `file://` fungerar inte).
- **JavaScript:** Aktiverat.
- **Ljud:** Atari ST-ljud kräver användargest (klicka “Ljud på”).

## System

- **OS:** Windows/macOS/Linux.
- **RAM:** 4 GB+ rekommenderat.
- **CPU:** Modern dual-core eller bättre.
- **Valfritt:** Gamepad (Gamepad API), touch-skärm.

## Kör lokalt

```bash
cd atari-st-emulator
python -m http.server 8000
# öppna http://localhost:8000
```

Alternativ: `npx serve .`

## Inkluderade emulatorer

| System | Kärna | Format | Licens/anteckning |
|---|---|---|---|
| Atari ST | EstyJS + EmuTOS 192K | .st, .msa, .zip, .sts | EstyJS GPL-2.0 |
| NES | jsnes | .nes | jsnes Apache-2.0 |
| CHIP-8 | Inbyggd (denna app) | .ch8, .c8, .rom | Inbyggd |

## PWA / Offline

- `manifest.webmanifest` + `sw.js` cachar app-shell (statiska filer).
- Användarfiler/ROM:ar cachas inte som bibliotek.

## Säkerhet & juridik

- Inga kommersiella ROM:ar eller spel distribueras.
- Använd endast lagliga filer du äger.