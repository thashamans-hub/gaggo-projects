# Atari ST Emulator Pro

En proffsig, webbaserad Atari ST-emulator byggd på [EstyJS](https://github.com/dmcoles/EstyJs) med **EmuTOS 192K**.  
Kör dina egna **lagliga** Atari ST-diskimages direkt i webbläsaren — med modern UI, touch/gamepad och PWA-shell.

![Atari ST Emulator Pro](https://img.shields.io/badge/Atari%20ST-Emulator%20Pro-7c8cff?style=for-the-badge) ![Version](https://img.shields.io/badge/Version-1.2-41e2ba?style=for-the-badge) ![License](https://img.shields.io/badge/Core-GPL--2.0-9aa0b5?style=for-the-badge)

## Funktioner

### Emulator & Media
- **EstyJS-kärna** + **EmuTOS 192K** (fri TOS).
- **Drive A/B**, drag & drop överallt, stöd för `.st`, `.msa`, `.zip`.
- **Snapshot-laddning** (`.sts`).

### Pro-kontroller
- Reset, Paus/Fortsätt, Ljud på/av, Helskärm, Skärmdump (PNG).
- CRT-scanlines, skalning (Anpassa / 1:1 / Bred).
- Joystick, Frameskip, 1MB/512KB RAM.
- Genvägar: `Alt+P` pausa, `Alt+R` reset, `Alt+S` skärmdump.

### V2 Workstation
- **FPS-räknare** i realtid.
- **Inställningspersistens** (localStorage).
- **Touch-kontroller** (D-pad + FIRE/SPACE) på mobil/surfplatta.
- **Gamepad API** (grundläggande D-pad/axlar + A/B).
- **PWA-light**: manifest, ikon, service worker för app-shell caching.
- **Om-modal** med versionsinfo.

## Snabbstart

> **Viktigt:** Kör via lokal HTTP-server (inte `file://`), eftersom ROM laddas via XHR.

```bash
cd atari-st-emulator
python -m http.server 8000
```

Öppna sedan: `http://localhost:8000`

Alternativ (Node):
```bash
npx serve .
```

## Användning

1. Starta lokal server och öppna appen.
2. Dra in en laglig `.st/.msa/.zip` i skärmen eller välj Drive A.
3. Klicka i emulatorn för tangentbordsfokus.
4. Använd **Reset** om spelet inte bootar direkt.

### Kontroller

- **Tangentbord:** Pilar = rörelse, `Ctrl` = fire, `Enter/Space` = vanlig start/bekräfta
- **Touch:** D-pad + FIRE/SPACE visas på touch-enheter
- **Gamepad:** Vänster spak/D-pad + A/B (grundläggande)
- **Appgenvägar:** `Alt+P`, `Alt+R`, `Alt+S`

## Projektstruktur

```text
atari-st-emulator/
├── index.html          # Pro UI
├── style.css           # Styling
├── app.js              # UI-logik, inställningar, touch/gamepad
├── sw.js               # Service worker (app-shell)
├── manifest.webmanifest
├── icon.svg
├── estyJS.js           # EstyJS core
├── processor.js        # 68000 CPU
├── memory.js           # Minne + ROM-mappning
├── display.js          # Grafik
├── sound.js            # Ljud
├── keyboard.js         # Input
├── fdc.js, mfp.js, io.js, snapshot.js, files.js, bug.js
├── js-unzip.js, rawinflate.js
├── emutos.img          # EmuTOS 192K
├── MEGA_PLAN.md
├── REQUIREMENTS.md
├── CHANGELOG.md
├── README.md
└── LICENSE
```

## Felsökning

- **Svart skärm:** vänta på ROM-laddning, kontrollera HTTP-server, testa Reset.
- **Grafikfel/streck:** prova annan diskimage-version; kompatibilitet varierar i EstyJs.
- **Inget ljud:** klicka “Ljud på” (webbläsare kräver användargest).
- **Tangentbord svarar inte:** klicka i canvas för fokus.
- **`.stx` fungerar dåligt:** bäst stöd för `.st/.msa`.
- **Touch visas inte:** visas på touch-enheter/smala skärmar; på desktop kan du minska fönstret.

## Juridik

- *Gods* och andra kommersiella spel **ingår inte**.
- Lägg bara in diskimages du äger/rättighet att använda.

## Licens & attribution

- **EstyJS** av Darren Coles: GPL-2.0 (se `LICENSE`).
- **EmuTOS**: fri TOS-ersättning.
- Pro-UI/wrapper: byggd för detta projekt.