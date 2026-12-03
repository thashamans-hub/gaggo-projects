# MEGA PLAN — Retro Emulator Hub Pro

## V2.2 — 10-stegs plan (pågående)

### Analys
**Nuläge:** Hubben har Atari ST, NES, CHIP-8 och EmulatorJS-panel, plus PWA-shell, docs och releaseflöde.  
**Gap:** saknar enhetliga inställningar, per-system historik, bättre ljud/UX, mobilpolish, och tydligare release-kvalitet.

### 10 steg
1. [x] **Settings Center:** Export/import/reset av inställningar (JSON) i UI.
2. [x] **CHIP-8 ljud:** WebAudio-beep kopplad till sound timer.
3. [x] **Per-system recent files:** Senaste filer för NES/CHIP-8/EmulatorJS (metadata i localStorage).
4. [x] **Hjälp/Keymap:** Förbättrad Om/hjälp-modal med tydliga keymaps och tips per system.
5. [x] **Atari ST UX:** Auto-reset vid disk-laddning (toggle) + tydligare drive/boot-status.
6. [x] **NES ljud:** Aktivera jsnes-ljud med användargest, mute-toggle och säker hantering.
7. [x] **Mobil/touch polish:** Bättre layout för små skärmar, större touchytor, panel-scroll.
8. [x] **EmulatorJS UX:** Spara senaste core/ROM-namn, bättre felstatus och laddindikering.
9. [x] **PWA/release-kvalitet:** Bump SW-cache, sanity-check, uppdatera zip + GitHub.
10. [x] **Docs:** Uppdatera README, REQUIREMENTS, CHANGELOG, MEGA_PLAN.

## V2.1 HUB — Expansion
- [x] Fler system (EmulatorJS), CHIP-8 demo, docs/release

## V2.0 HUB — Multi-emulator
- [x] Hub-flikar: Atari ST / NES / CHIP-8
- [x] NES (jsnes), CHIP-8 inbyggd, Atari ST behållen
- [x] Input-isolering, PWA/manifest/SW

## V1.x
- [x] Atari ST Pro UI, CRT/skalning, skärmdump, snapshot-load, FPS, persistens, touch/gamepad
- [x] 192KB EmuTOS, ROM-mask, init/jQuery-fixar