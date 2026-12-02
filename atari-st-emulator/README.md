# Retro Emulator Hub Pro

En proffsig multi-emulator webapp som kör **flera system** i webbläsaren.  
Inkluderar **Atari ST** (EstyJS + EmuTOS), **NES** (jsnes), **CHIP-8** (inbyggd) och en **Fler system**-panel via EmulatorJS.

![Retro Hub](https://img.shields.io/badge/Retro-Emulator%20Hub-7c8cff?style=for-the-badge) ![Version](https://img.shields.io/badge/Version-2.1-41e2ba?style=for-the-badge) ![Systems](https://img.shields.io/badge/Systems-Atari%20ST%20%7C%20NES%20%7C%20CHIP--8%20%7C%20More-9aa0b5?style=for-the-badge)

## System

| System | Kärna | Format | Notis |
|---|---|---|---|
| **Atari ST** | EstyJS + EmuTOS 192K | `.st .msa .zip .sts` | Full Pro-kontrollpanel |
| **NES** | jsnes | `.nes` | Lätt och snabbt |
| **CHIP-8** | Inbyggd | `.ch8 .c8 .rom` | Inbyggd demo/test |
| **Fler system** | EmulatorJS (CDN) | Beror på system | GB/GBC/GBA/SNES/MD m.fl. |

## Funktioner

- **Hub-flikar:** Växla system direkt.
- **Atari ST Pro:** Drive A/B, skärmdump, snapshot-load, CRT, skalning, FPS, persistens, touch/gamepad.
- **NES:** ROM-laddning, drag/drop, reset/paus/fullscreen, FPS.
- **CHIP-8:** Laddning, drag/drop, reset/paus/fullscreen, demo-knapp.
- **Fler system:** Välj system + ladda egen ROM via EmulatorJS (kräver internet vid start).
- **PWA-light:** Manifest, ikon, service worker för app-shell.

## Snabbstart

> Kör via lokal HTTP-server (inte `file://`).

```bash
cd atari-st-emulator
python -m http.server 8000
```

Öppna `http://localhost:8000`. Alternativ: `npx serve .`

## Kontroller

### Atari ST
- Pilar: rörelse, `Ctrl`: fire, `Alt+P`: paus, `Alt+R`: reset, `Alt+S`: skärmdump

### NES
- Pilar: D-pad, `Z`: A, `X`: B, `Enter`: Start, `Shift`: Select

### CHIP-8
- `1-4 / Q-R / A-F / Z-V` → CHIP-8 hex keypad

## Felsökning

- **Svart skärm:** vänta på ROM-laddning, använd HTTP-server, tryck Reset.
- **Fler system fungerar inte:** kontrollera internet (CDN) och att ROM-formatet passar valt system.
- **Inget ljud (Atari ST):** klicka “Ljud på”.
- **`.stx` problem:** EstyJS fungerar bäst med `.st/.msa`.

## Juridik

Inga kommersiella ROM:ar/spel ingår. Använd endast filer du äger/rättighet att använda.

## Licens & attribution

- **EstyJS** (Darren Coles): GPL-2.0 — se `LICENSE`.
- **jsnes**: Apache-2.0.
- **EmuTOS**: fri TOS-ersättning.
- **EmulatorJS**: extern CDN-integration (se deras licens/terms).
- **CHIP-8 / Hub UI**: byggd för detta projekt.