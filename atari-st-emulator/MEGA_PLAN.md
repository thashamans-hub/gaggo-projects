# MEGA PLAN — Retro Emulator Hub Pro

## V2.1 HUB — Expansion (denna iteration)

### Analys
**Utgångspunkt:** v2.0 hade Atari ST, NES, CHIP-8. Användaren ville ha fler emulatorer och mer färdig produktkänsla.  
**Gap:** Begränsat systemutbud, ingen snabb demo för CHIP-8, ingen väg till fler plattformar.

### Plan & status
- [x] **Fler system-panel:** EmulatorJS-integration (CDN) med systemval, ROM-uppladdning, start/stop.
- [x] **CHIP-8 demo:** Inbyggd test/demo-ROM för snabb verifiering.
- [x] **UX:** Version badge/modal uppdaterad, tydlig status för extern laddning.
- [x] **Docs/Release:** README, REQUIREMENTS, CHANGELOG uppdaterade; zip + GitHub uppdaterade.

## V2.0 HUB — Multi-emulator
- [x] Hub-flikar: Atari ST / NES / CHIP-8
- [x] NES (jsnes), CHIP-8 inbyggd, Atari ST behållen
- [x] Input-isolering, PWA/manifest/SW, docs

## V1.x
- [x] Atari ST Pro UI, CRT/skalning, skärmdump, snapshot-load, FPS, persistens, touch/gamepad
- [x] 192KB EmuTOS, ROM-mask, init/jQuery-fixar

## Backlog
- Save-state export (Atari ST engine-stöd)
- Keymap/gamepad-mapping UI
- Lokala EmulatorJS-kärnor för offline-läge
- Fler inbyggda kärnor (GB/GBC) utan extern CDN