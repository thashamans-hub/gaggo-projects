# Requirements — Retro Emulator Hub Pro

## Runtime

- **Webbläsare:** Modern Chromium/Edge/Chrome/Firefox (senaste version rekommenderas).
- **Lokal HTTP-server:** Krävs (ROM/asset-laddning via XHR/fetch; `file://` fungerar inte).
- **JavaScript:** Aktiverat.
- **Ljud:** Atari ST-ljud kräver användargest (klicka “Ljud på”).
- **Internet (valfritt):** Krävs för panelen “Fler system (EmulatorJS)”, som laddar kärnor från CDN vid start.

## System

- **OS:** Windows/macOS/Linux.
- **RAM:** 4 GB+ rekommenderat (8 GB+ för tyngre EmulatorJS-system).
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
| Fler system | EmulatorJS (CDN) | Beror på system | Extern laddning vid start |

## PWA / Offline

- `manifest.webmanifest` + `sw.js` cachar app-shell (statiska filer).
- Användarfiler/ROM:ar cachas inte som bibliotek.
- EmulatorJS-panelen kräver nätverk för att hämta kärnor/data.

## Säkerhet & juridik

- Inga kommersiella ROM:ar eller spel distribueras.
- Använd endast lagliga filer du äger.