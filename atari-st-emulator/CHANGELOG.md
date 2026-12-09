# Changelog

## v2.6.0 — Performance pass

### Optimized
- NES ROM-laddning: chunked `String.fromCharCode` istället för per-byte strängkonkatenering.
- CHIP-8-rendering: återanvänder offscreen-canvas + ImageData istället för att allokera varje frame.
- CHIP-8-loop: startar först när ett program laddas; paus stoppar rAF-loopen helt.
- Atari-mus: canvas-rect cachas 500 ms istället för `getBoundingClientRect` på varje mousemove (färre reflows).
- FPS-räknare och gamepad-polling gör inget arbete när fliken är dold / Atari-panelen inte är aktiv.
- `backdrop-filter` borttaget från paneler (dyr compositing, marginell visuell effekt).
- Skript laddas med `defer`, och init körs direkt vid load istället för efter 200 ms.

## v2.5.0 — UX & control pass

### Added
- Filnamn + storlek i status vid ROM-laddning (alla system).
- NES on-screen snabbknappar (A/B/Start/Select).
- CHIP-8 hastighetskontroll (cykler/frame).
- Bättre EmulatorJS-status (senaste ROM-namn, tydligare laddning).

### Changed
- Toasts vid laddning/start.
- Version/docs/SW bump v2.5.

## v2.4.0 — Polish & UX
- Toast-notiser, Alt+1-4 systemväxling.

## v2.3.0 — Continuous polish
- Skärmdumpar NES/CHIP-8, volym, dubbelklick-fullskärm, auto-paus vid tabbyte.

## v2.2.0 — 10-stegs polish
- Inställningsexport/import/återställ, CHIP-8 beep, recent per system, Atari auto-reset, NES-ljud, EmulatorJS-minne.

## v2.1.0 — Hub Expansion
- EmulatorJS fler-system-panel, CHIP-8 demo.

## v2.0.0 — Multi-Emulator Hub
- Atari ST, NES, CHIP-8 hub.

## v1.x
- Pro UI, FPS, persistens, touch/gamepad, PWA, stabilitetsfixar.