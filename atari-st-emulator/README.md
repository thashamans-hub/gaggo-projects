# Atari ST Emulator Pro

En proffsig, webbaserad Atari ST-emulator byggd på [EstyJS](https://github.com/dmcoles/EstyJs) med **EmuTOS 192K**.  
Kör dina egna **lagliga** Atari ST-diskimages direkt i webbläsaren.

![Atari ST Emulator Pro](https://img.shields.io/badge/Atari%20ST-Emulator%20Pro-7c8cff?style=for-the-badge) ![License](https://img.shields.io/badge/Core-GPL--2.0-41e2ba?style=for-the-badge) ![ROM](https://img.shields.io/badge/TOS-EmuTOS%20192K-9aa0b5?style=for-the-badge)

## Funktioner

- **Emulator:** EstyJS-kärna med EmuTOS 192K (fri TOS).
- **Diskhantering:** Drive A/B, drag & drop överallt, `.st`, `.msa`, `.zip`.
- **Snapshots:** Ladda `.sts` snapshots.
- **Kontroller:** Reset, Paus/Fortsätt, Ljud på/av, Helskärm, Skärmdump (PNG).
- **Display:** CRT-scanlines toggle, skalningslägen (Anpassa / 1:1 / Bred).
- **QoL:** ROM-statusindikator, drive-status, senaste filer (lokal metadata), rensa drive-UI.
- **Genvägar:** `Alt+P` pausa, `Alt+R` reset, `Alt+S` skärmdump.
- **Säkerhet/juridik:** Inga kommersiella ROM:ar eller spel medföljer.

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

### Tangentbord / Joystick

- **Pilar:** rörelse
- **Ctrl:** fire/knapp (när joystick är aktiverad)
- **Enter/Space:** ofta start/bekräfta i spel
- **Alt+P / Alt+R / Alt+S:** appgenvägar

## Projektstruktur

```text
atari-st-emulator/
├── index.html          # Pro UI
├── style.css           # Styling
├── app.js              # UI-logik & emulatorintegration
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

- **Svart skärm:** vänta på ROM-laddning, kontrollera att du kör via HTTP-server, testa Reset.
- **Grafikfel/streck:** prova annan diskimage-version; vissa cracks är mer kompatibla än andra i EstyJS.
- **Inget ljud:** klicka “Ljud på” (webbläsare kräver användargest).
- **Tangentbord svarar inte:** klicka i canvas för fokus.
- **`.stx` fungerar dåligt:** EstyJs har bäst stöd för `.st/.msa`.

## Juridik

- *Gods* och andra kommersiella spel **ingår inte**.
- Lägg bara in diskimages du äger/rättighet att använda.

## Licens & attribution

- **EstyJS** av Darren Coles: GPL-2.0 (se `LICENSE`).
- **EmuTOS**: fri TOS-ersättning.
- Pro-UI/wrapper: byggd för detta projekt.