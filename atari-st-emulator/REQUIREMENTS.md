# Requirements — Retro Emulator Hub Pro

## Runtime
- Modern webbläsare (Chrome/Edge/Firefox).
- Lokal HTTP-server krävs (`file://` fungerar inte).
- JavaScript aktiverat.
- Internet valfritt för “Fler system (EmulatorJS)”.

## System
- Windows/macOS/Linux, 4 GB+ RAM rekommenderat.
- Valfritt: gamepad, touch-skärm.

## Kör lokalt
```bash
cd atari-st-emulator
python -m http.server 8000
```

## Format
- Atari ST: `.st .msa .zip .sts`
- NES: `.nes`
- CHIP-8: `.ch8 .c8 .rom`
- EmulatorJS: beror på valt system

## Data
- Inställningar/senaste filer i `localStorage`.
- Export/import/återställ via Om-modal.

## Juridik
Inga kommersiella ROM:ar/spel distribueras. Använd endast lagliga filer.