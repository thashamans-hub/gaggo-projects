# Changelog

## v1.2.0 — Pro Workstation

### Added
- Realtids FPS-räknare i statusfältet.
- Inställningspersistens (`localStorage`) för joystick, frameskip, RAM, CRT och skalning.
- Touch-kontroller (D-pad + FIRE/SPACE) för mobil/surfplatta.
- Grundläggande Gamepad API-stöd (vänster spak/D-pad + A/B för fire).
- Om-modal med versionsinfo och genvägar.
- PWA-light: `manifest.webmanifest`, `icon.svg`, `sw.js` för app-shell caching.
- Ny MEGA_PLAN v2-analys och backlog.

### Changed
- UI-polish: versionsbadge, touch-layout, modal-styling.
- README/REQUIREMENTS uppdaterade för v1.2.

## v1.1.0 — Pro Upgrade

### Added
- Ny Pro UI: mörkt tema, statuspills, förbättrad layout och responsivitet.
- Skärmdump-knapp (PNG-nedladdning).
- Snapshot-laddning (`.sts`) via UI.
- Senaste filer-lista (metadata i `localStorage`).
- CRT-scanlines overlay (toggle).
- Skalningslägen: Anpassa / 1:1 / Bred.
- Drag/drop över hela skärmområdet.
- Drive-status och rensa-knappar (UI).
- ROM-statusindikator.
- Genvägar: `Alt+P`, `Alt+R`, `Alt+S`.
- MEGA_PLAN.md, REQUIREMENTS.md, CHANGELOG.md.

### Fixed
- Init-krasch när `setMemory` körde reset innan ROM laddats.
- `setFrameskip`/`setFrameSkip` mismatch i EstyJS-wrapper.
- jQuery-beroende i `keyboard.js` ersatt med vanilla JS.
- Svart skärm p.g.a. inkompatibel 512KB EmuTOS-mappning: bytte till 192KB EmuTOS och dynamisk ROM-mask.

## v1.0.0 — Initial
- Första webbaserade EstyJS-wrappern med Drive A/B, drag/drop, reset/paus/ljud/fullscreen.