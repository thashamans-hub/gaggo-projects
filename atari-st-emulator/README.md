# Retro Emulator Hub Pro

Multi-emulator webapp i webbläsaren: **Atari ST** (EstyJS + EmuTOS), **NES** (jsnes), **CHIP-8** (inbyggd) och **Fler system** via EmulatorJS.

![Retro Hub](https://img.shields.io/badge/Retro-Emulator%20Hub-7c8cff?style=for-the-badge) ![Version](https://img.shields.io/badge/Version-2.4-41e2ba?style=for-the-badge)

## Funktioner
- **Atari ST:** Drive A/B, skärmdump, snapshot-load, CRT, skalning, FPS, auto-reset, touch/gamepad, inställningspersistens.
- **NES:** ROM-laddning, FPS, ljud-toggle + volym, skärmdump, auto-paus vid tabbyte.
- **CHIP-8:** Demo, beep-volym, skärmdump, auto-paus.
- **Fler system:** EmulatorJS (CDN) för GB/GBA/SNES/MD m.fl. (kräver internet).
- **Globalt:** Inställningsexport/import/återställ, PWA-shell, dubbelklick-fullskärm.

## Snabbstart
```bash
cd atari-st-emulator
python -m http.server 8000
# http://localhost:8000
```

## Juridik
Inga kommersiella ROM:ar/spel ingår. Använd endast lagliga filer.

## Licens
EstyJS GPL-2.0, jsnes Apache-2.0, EmuTOS fri, EmulatorJS extern CDN.