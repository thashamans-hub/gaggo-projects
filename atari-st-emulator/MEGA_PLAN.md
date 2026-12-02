# MEGA PLAN — Retro Emulator Hub Pro

## V2.0 HUB — Multi-emulator (denna iteration)

### Analys
**Utgångspunkt:** Atari ST Emulator Pro v1.2 var stabil med bra UX, men var en single-system app.  
**Mål:** Gör klart produkten som en multi-emulator hub med flera fungerande emulatorer, gemensam pro-UX och tydlig dokumentation.

### Plan & status
- [x] **Hub-arkitektur:** Systemflikar (Atari ST / NES / CHIP-8), panelväxling, gemensam branding.
- [x] **Atari ST:** Behållen full funktionalitet (disk A/B, snapshots, CRT, skalning, touch/gamepad, persistens).
- [x] **NES:** jsnes-integration, ROM-laddning (.nes), drag/drop, reset/paus/fullscreen, FPS, tangentbordsmapping.
- [x] **CHIP-8:** Inbyggd CHIP-8-emulator, .ch8-laddning, drag/drop, reset/paus/fullscreen, hex-keypad mapping.
- [x] **Input-isolering:** Atari ST-tangentbord fångar inte input när annan panel är aktiv.
- [x] **PWA/manifest/SW:** Uppdaterad hub-branding och cachelista.
- [x] **Docs/Release:** README, REQUIREMENTS, CHANGELOG uppdaterade; zip på skrivbordet uppdaterad.

### V1.x (tidigare)
- [x] Atari ST Pro UI, drag/drop, A/B, skärmdump, snapshot-load, CRT/skalning
- [x] FPS, inställningspersistens, touch/gamepad, PWA-light
- [x] 192KB EmuTOS, ROM-mask, init/jQuery-fixar

### Backlog
- Spara-state export för Atari ST (kräver EstyJS-engine stöd)
- Fler system (GB/GBC, SNES) via stabila kärnor
- Konfigurerbar keymap per system
- Gamepad-mapping UI
- WebGL CRT-shader