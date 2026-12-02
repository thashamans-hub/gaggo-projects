# MEGA PLAN — Atari ST Emulator Pro

## V2 — Next Level (denna iteration)

### Analys
**Nuläge efter v1.1:** Pro-UI, diskhantering, skärmdump, snapshot-load, CRT/skalning, ROM-status, docs/release på plats.  
**Gap som kvarstår:** ingen verklig FPS/telemetri, inga touch/gamepad-kontroller, inga persistenta inställningar, ingen PWA-känsla, ingen snabb “om”-panel, ingen ljudvolym/UX-polish, ingen onboarding-hjälp utöver tips.

### Mål
Göra appen mer “pro workstation”: mer information, bättre kontroll på alla enheter, persistens, och polerad produktkänsla.

### Plan & status
- [x] **Telemetri:** Real-tids FPS-mätare + frame-time sampling i UI.
- [x] **Persistens:** Spara inställningar (CRT, skalning, frameskip, joystick, RAM, volym/mute) i `localStorage`.
- [x] **Ljud-UX:** Volymkontroll + mute-status tydligare; påminnelse om användargest.
- [x] **Touch/Gamepad:** On-screen touchkontroller (D-pad + Fire) för mobil/surfplatta; Gamepad API polling (grundläggande).
- [x] **Produktpolish:** Om-panel/modal, snabbknappar, förbättrad statusbar, tomtillstånd, version badge.
- [x] **PWA-light:** `manifest.webmanifest` + ikon (SVG) + theme-color; offline service worker för app-shell (ej ROM/cache av användarfiler).
- [x] **Docs/Release:** README, REQUIREMENTS, CHANGELOG uppdaterade; ny zip på skrivbordet.

### V1 (tidigare)
- [x] Pro UI, drag/drop, Drive A/B, Reset/Paus/Ljud/Helskärm
- [x] Skärmdump, snapshot-load, senaste filer
- [x] CRT/skalning, ROM-status, Alt-genvägar
- [x] 192KB EmuTOS, ROM-mask, init/jQuery-fixar
- [x] Docs + zip + GitHub

### Backlog (nästa)
- Riktig save-state export (kräver EstyJS-engine stöd)
- Konfigurerbar keymap och full gamepad-mapping UI
- WebGL CRT-shader
- Inbyggd diskhanterare med metadata (utan att distribuera spel)