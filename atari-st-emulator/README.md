# Retro Emulator Hub Pro

En proffsig multi-emulator webapp som kör **flera system** i webbläsaren.  
Inkluderar **Atari ST** (EstyJS + EmuTOS), **NES** (jsnes) och **CHIP-8** (inbyggd). Använd dina egna lagliga ROM:ar/diskimages.

![Retro Hub](https://img.shields.io/badge/Retro-Emulator%20Hub-7c8cff?style=for-the-badge) ![Version](https://img.shields.io/badge/Version-2.0-41e2ba?style=for-the-badge) ![Systems](https://img.shields.io/badge/Systems-Atari%20ST%20%7C%20NES%20%7C%20CHIP--8-9aa0b5?style=for-the-badge)

## System

| System | Kärna | Format | Kontroller |
|---|---|---|---|
| **Atari ST** | EstyJS + EmuTOS 192K | `.st .msa .zip .sts` | Pilar + Ctrl, touch, gamepad |
| **NES** | jsnes | `.nes` | Pilar, Z=A, X=B, Enter/Shift |
| **CHIP-8** | Inbyggd | `.ch8 .c8 .rom` | 1-4/Q-R/A-F/Z-V |

## Funktioner

- **Multi-system hub:** Växla system via flikar.
- **Atari ST Pro:** Drive A/B, skärmdump, snapshot-load, CRT-scanlines, skalning, FPS, inställningspersistens.
- **NES:** ROM-laddning, drag/drop, reset/paus/fullscreen, FPS.
- **CHIP-8:** Programladdning, drag/drop, reset/paus/fullscreen, hex-keypad.
- **Input:** Touch-kontroller (Atari ST), grundläggande Gamepad API, tangentbordsisolering per system.
- **PWA-light:** Manifest, ikon, service worker för app-shell.
- **Säkerhet:** Inga kommersiella ROM:ar/spel medföljer.

## Snabbstart

> Kör via lokal HTTP-server (inte `file://`).

```bash
cd atari-st-emulator
python -m http.server 8000
```

Öppna `http://localhost:8000`.

Alternativ: `npx serve .`

## Kontroller

### Atari ST
- Pilar: rörelse, `Ctrl`: fire, `Alt+P`: paus, `Alt+R`: reset, `Alt+S`: skärmdump
- Touch D-pad/FIRE på touch-enheter, Gamepad (grundläggande)

### NES
- Pilar: D-pad, `Z`: A, `X`: B, `Enter`: Start, `Shift`: Select

### CHIP-8
- `1 2 3 4` → 1 2 3 C
- `Q W E R` → 4 5 6 D
- `A S D F` → 7 8 9 E
- `Z X C V` → A 0 B F

## Projektstruktur

```text
atari-st-emulator/
├── index.html              # Hub UI
├── style.css               # Styling
├── app.js                  # Hub + emulator wiring
├── chip8.js                # Inbyggd CHIP-8
├── jsnes.min.js            # NES emulator
├── sw.js                   # Service worker
├── manifest.webmanifest
├── icon.svg
├── EstyJS core files...    # Atari ST
├── emutos.img              # EmuTOS 192K
├── MEGA_PLAN.md
├── REQUIREMENTS.md
├── CHANGELOG.md
├── README.md
└── LICENSE
```

## Felsökning

- **Svart skärm:** vänta på ROM-laddning, använd HTTP-server, tryck Reset.
- **NES färger/fel:** kontrollera att ROM är giltig `.nes` (iNES).
- **Tangenter går till fel system:** klicka i aktiv panel; tangenter isoleras per aktiv flik.
- **Inget ljud (Atari ST):** klicka “Ljud på”.
- **`.stx` problem:** EstyJS fungerar bäst med `.st/.msa`.

## Juridik

Inga kommersiella ROM:ar/spel ingår. Använd endast filer du äger/rättighet att använda.

## Licens & attribution

- **EstyJS** (Darren Coles): GPL-2.0 — se `LICENSE`.
- **jsnes**: Apache-2.0.
- **EmuTOS**: fri TOS-ersättning.
- **CHIP-8 / Hub UI**: byggd för detta projekt.