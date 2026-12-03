# Requirements — Retro Emulator Hub Pro

## Runtime
- **Webbläsare:** Modern Chromium/Edge/Chrome/Firefox.
- **Lokal HTTP-server:** Krävs (`file://` fungerar inte).
- **JavaScript:** Aktiverat.
- **Ljud:** Kräver användargest (Atari ST “Ljud på”, NES-ljudknapp, CHIP-8 ljud vid interaktion).
- **Internet (valfritt):** För “Fler system (EmulatorJS)” som laddar kärnor från CDN.

## System
- **OS:** Windows/macOS/Linux.
- **RAM:** 4 GB+ rekommenderat (8 GB+ för tyngre EmulatorJS-system).
- **Valfritt:** Gamepad (Gamepad API), touch-skärm.

## Kör lokalt
```bash
cd atari-st-emulator
python -m http.server 8000
# öppna http://localhost:8000
```

## Inkluderade emulatorer
| System | Kärna | Format | Notis |
|---|---|---|---|
| Atari ST | EstyJS + EmuTOS 192K | .st, .msa, .zip, .sts | Auto-reset toggle |
| NES | jsnes | .nes | Ljud-toggle |
| CHIP-8 | Inbyggd | .ch8, .c8, .rom | Demo + beep |
| Fler system | EmulatorJS (CDN) | Beror på system | Kräver internet |

## Inställningar & data
- Inställningar och senaste-filer lagras i `localStorage`.
- Export/import/återställ finns i Om-modal.

## Säkerhet & juridik
- Inga kommersiella ROM:ar eller spel distribueras.
- Använd endast lagliga filer du äger.