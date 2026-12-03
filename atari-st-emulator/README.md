# Retro Emulator Hub Pro

En proffsig multi-emulator webapp för webbläsaren.  
Inkluderar **Atari ST** (EstyJS + EmuTOS), **NES** (jsnes), **CHIP-8** (inbyggd) och **Fler system** via EmulatorJS.

![Retro Hub](https://img.shields.io/badge/Retro-Emulator%20Hub-7c8cff?style=for-the-badge) ![Version](https://img.shields.io/badge/Version-2.2-41e2ba?style=for-the-badge) ![Systems](https://img.shields.io/badge/Systems-Atari%20ST%20%7C%20NES%20%7C%20CHIP--8%20%7C%20More-9aa0b5?style=for-the-badge)

## Nytt i v2.2
- Export/import/återställ av inställningar (JSON).
- CHIP-8 beep-ljud + inbyggd demo.
- Senaste filer per system (NES/CHIP-8).
- Atari ST auto-reset vid disk-laddning.
- NES ljud-toggle.
- EmulatorJS minns senaste core/ROM-namn.

## System
| System | Kärna | Format | Notis |
|---|---|---|---|
| **Atari ST** | EstyJS + EmuTOS 192K | `.st .msa .zip .sts` | Disk A/B, skärmdump, CRT, skalning |
| **NES** | jsnes | `.nes` | Ljud-toggle, FPS |
| **CHIP-8** | Inbyggd | `.ch8 .c8 .rom` | Demo, beep |
| **Fler system** | EmulatorJS (CDN) | Beror på system | Kräver internet |

## Snabbstart
> Kör via lokal HTTP-server (inte `file://`).

```bash
cd atari-st-emulator
python -m http.server 8000
```
Öppna `http://localhost:8000`.

## Kontroller
- **Atari ST:** Pilar + Ctrl, `Alt+P/R/S`, auto-reset toggle
- **NES:** Pilar, Z=A, X=B, Enter=Start, Shift=Select
- **CHIP-8:** 1-4/Q-R/A-F/Z-V

## Inställningar
- Sparas i `localStorage`.
- Export/import/återställ i **Om**-modalen.

## Juridik
Inga kommersiella ROM:ar/spel ingår. Använd endast lagliga filer.

## Licens
- EstyJS: GPL-2.0 (se `LICENSE`)
- jsnes: Apache-2.0
- EmuTOS: fri TOS
- EmulatorJS: extern CDN-integration