# Changelog

## v2.0.0 — Multi-Emulator Hub

### Added
- Hub-arkitektur med systemflikar: **Atari ST**, **NES**, **CHIP-8**.
- **NES-emulator** via jsnes: ROM-laddning (.nes), drag/drop, reset/paus/fullscreen, FPS, tangentbordskontroller.
- **CHIP-8-emulator** inbyggd: .ch8/.c8-laddning, drag/drop, reset/paus/fullscreen, hex-keypad mapping.
- Input-isolering så Atari ST inte fångar tangenter när annan emulator är aktiv.
- Uppdaterad manifest/service worker för hubben.

### Changed
- Ommärkt från "Atari ST Emulator Pro" till "Retro Emulator Hub Pro".
- README/REQUIREMENTS/MEGA_PLAN uppdaterade för multi-emulator.

## v1.2.0 — Pro Workstation
- FPS-räknare, inställningspersistens, touch-kontroller, Gamepad API, Om-modal, PWA-light.

## v1.1.0 — Pro Upgrade
- Pro UI, skärmdump, snapshot-load, senaste filer, CRT/skalning, ROM-status, Alt-genvägar.
- Fixar: init före ROM, frameskip mismatch, keyboard jQuery, 192KB EmuTOS/ROM-mask.

## v1.0.0 — Initial
- Första EstyJS-wrappern med Drive A/B, drag/drop, reset/paus/ljud/fullscreen.