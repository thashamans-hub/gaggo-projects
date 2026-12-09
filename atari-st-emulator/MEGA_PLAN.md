# MEGA PLAN — Retro Emulator Hub Pro

## V2.6 — Performance pass (utförd)
- [x] Snabbare NES ROM-laddning (chunked konvertering)
- [x] CHIP-8: återanvända renderbuffrar + stoppad loop vid paus
- [x] Atari-mus: cachad canvas-rect (mindre reflow)
- [x] FPS/gamepad: ingen bearbetning när dold/inaktiv
- [x] Bort med dyr `backdrop-filter`
- [x] `defer` på skript + snabbare init
- [x] Docs/SW/zip/GitHub uppdaterade

## V2.5 — UX & control pass

### Analys
Hubben är stabil med 4 systemytor. Nästa steg: mer kontroll, tydligare status, bättre spelbarhet på NES/CHIP-8 och proffsigare UX.

### Plan
1. [x] Status/metadata: visa filnamn + storlek vid laddning för alla system.
2. [x] Atari ST: tydligare bootflöde och status vid auto-reset.
3. [x] Om-modal: uppdaterad keymap/shortcuts (Alt+1-4, tips).
4. [x] NES: on-screen snabbknappar (A/B/Start/Select) + behåll volym/ljud.
5. [x] CHIP-8: hastighetskontroll (cycles/frame).
6. [x] Session/UX: toast vid laddning/fel, bättre feedback.
7. [x] EmulatorJS: visa senaste ROM-namn och tydligare status.
8. [x] UI polish: små layoutförbättringar för kontroller.
9. [x] Release: SW/docs/version bump.
10. [x] Zip + GitHub uppdaterade.

## Tidigare
- V2.4: toasts, Alt+1-4
- V2.3: skärmdumpar/volym/dblclick/auto-paus
- V2.2: settings export/import, recent, beep, NES-ljud, auto-reset
- V2.1: EmulatorJS-panel, CHIP-8 demo
- V2.0: Atari ST + NES + CHIP-8 hub
- V1.x: Atari ST Pro-grund