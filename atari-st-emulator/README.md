# Atari ST Emulator (Web)

En enkel webbaserad Atari ST-emulator-app byggd på [EstyJS](https://github.com/dmcoles/EstyJs).

## Vad den gör

- Kör Atari ST-diskimages i webbläsaren via EstyJS
- Stöd för `.st`, `.msa`, `.zip` och `.sts`
- Drag-and-drop för Drive A
- Enkel kontrollpanel (Reset, Paus, Ljud, Helskärm, Joystick, Frameskip, RAM)

## Viktigt om ROM/spel

- **Inga kommersiella spel-ROM:ar ingår.**
- Appen använder **EmuTOS** (`emutos.img`), som är ett fritt TOS-alternativ.
- För att köra *Gods* eller andra spel måste du själv använda en **laglig diskimage** som du äger.

## Kör lokalt

Eftersom emulatorn laddar ROM-filer via HTTP måste du köra en lokal webbserver (inte öppna `index.html` direkt via `file://`).

### Alternativ 1: Python

```bash
cd atari-st-emulator
python -m http.server 8000
```

Öppna sedan: `http://localhost:8000`

### Alternativ 2: Node

```bash
npx serve .
```

## Struktur

- `index.html` – UI
- `style.css` – stil
- `app.js` – UI-logik och koppling till emulatorn
- `estyJS.js` + övriga `.js` – EstyJS-emulatorkärna
- `emutos.img` – EmuTOS ROM

## Licens / attribution

Emulatorkärnan kommer från EstyJS av Darren Coles och är licensierad under **GPL-2.0**. Se `LICENSE`.  
Denna wrapper/UI är skapad som ett enkelt gränssnitt ovanpå EstyJS.