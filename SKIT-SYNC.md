# 🌿 Automatisk "Mina projekt" från `skit`

Alla **mappar** som hamnar i eller uppdateras i din källmapp
(standard `C:\Users\Genc\Desktop\skit`) blir automatiskt **projektkort**
i `#projects`-sektionen på **GaGGos Projects** (`https://gaggo-projects.netlify.app/#projects`).

Inget behöver läggas in för hand. En ny mapp = ett nytt kort; ta bort mappen = kortet försvinner;
ändra innehåll/README = kortet uppdateras.

## Så fungerar det

```
C:\Users\Genc\Desktop\skit\            ← du lägger mappar här
        │   (bevakas löpande)
        ▼
site/scripts/sync-skit.mjs            ← skannar mappar, läser README/package.json,
        │                               upptäcker taggar, hittar git-origin
        ▼
site/js/skit-projects.js              ← auto-genererad lista: window.SKIT_PROJECTS
        │
        ▼
js/app.js renderProjects()            ← ritar korten i #projects
        │                               (settings.projects + window.SKIT_PROJECTS)
        ▼
publiceras på Netlify (gaggo-projects)
```

## Kör

```powershell
cd site
node scripts/sync-skit.mjs                 # synka en gång + publicera
node scripts/sync-skit.mjs --watch         # bevaka löpande
node scripts/sync-skit.mjs --no-deploy     # bara uppdatera js/skit-projects.js
node scripts/sync-skit.mjs --source "D:\annan\mapp"
npm run sync-skit            # en gång
npm run sync-skit:watch      # bevaka
```

Eller `node scripts/sync-skit.mjs` från `site/`. `serve.js` + `npm start` kör bara lokal server.

## Starta automatiskt vid inloggning (Windows)

```powershell
cd site
npm run sync-skit:autostart
# eller: powershell -NoProfile -ExecutionPolicy Bypass -File scripts\install-autostart.ps1
```

Detta:
1. skapar `GaGGo-Skit-Sync.cmd` i din Windows **Startup-mapp** (körs vid varje inloggning, **ingen admin krävs**) som startar `node scripts/sync-skit.mjs --watch`, och
2. startar watchern direkt nu i bakgrunden.

Stoppa/ta bort:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\uninstall-autostart.ps1
```

## Publicering till Netlify ("automatiskt kommer till mina projekt")

`#projects` på den publicerade sajten uppdateras när `site/` publiceras på Netlify-projektet **gaggo-projects**.
Watchern håller `site/js/skit-projects.js` uppdaterad och försöker sedan **deploya**, i prioritetsordning:

1. **Netlify CLI** om miljövariablerna `NETLIFY_AUTH_TOKEN` **och** `NETLIFY_SITE_ID` är satta
   → `npx netlify-cli@latest deploy --prod --dir site --site <id>`.
   - `NETLIFY_AUTH_TOKEN`: Netlify → *User settings → Applications → Personal access tokens*
   - `NETLIFY_SITE_ID`: samma värde som UI:ns **App ID** / **Project ID** (tidigare "Site ID") – API:ns `site_id`.
   - **Enklast:** `powershell -File scripts/set-netlify-env.ps1` – sparar värdena i `site/.env.local`
     som läses automatiskt av både watchern och `deploy.ps1` (filen är gitignorerad).
   - Alternativt: sätt dem som användar-/systemmiljövariabler.
   - Sajtkällan ska vara denna `site/`-mapp (som är det som ligger på `gaggo-projects` idag).
2. **git push** om `site/` är ett git-repo med `origin` (då räcker det om Netlify är kopplat till repot).
3. Annars bygger watchern en **deploy-ZIP** (`%TEMP%\gaggo-projects-deploy.zip`, ändra med `SKIT_DEPLOY_ZIP`)
   att dra in på Netlify → **Publish new version** / Netlify Drop. (Samma sak som `npm run deploy:zip`.)

Stäng av automatisk deploy med `--no-deploy` eller `SKIT_DEPLOY=0`.

> Utan Netlify-token eller git-länk kan **inte** något publicera till Netlify helt utan tillsyn.
> Koppla antingen Netlify → GitHub (auto-deploy vid push), eller sätt `NETLIFY_AUTH_TOKEN` + `NETLIFY_SITE_ID`,
> eller låt watchern producera ZIP:en och publicera den (manuellt eller via inloggad webbläsare).

## Vilka mappar räknas?

- Bara **mappar direkt under** källmappen (ej filer, ej rekursivt sökande efter "projekt").
- **Hoppar över:** dolda mappar (`.…`), `.git`, `node_modules`, `__pycache__`, `.cache`, `zip_tmp`,
  `$RECYCLE.BIN`, `System Volume Information`, `bin`, `obj`, `dist`, `build`, `.next`, `.vs`, `.idea`, `.vscode`, `skit-trash`.
- Eget filter: lägg en `.skitignore` i källmappen med en mappnamn per rad (`#` = kommentar).

## Vad syns på kortet?

| Fält | Källa |
|---|---|
| **Namn** | mappens namn |
| **Beskrivning** | `package.json` → `description`, annars `README.md` (rubrik + första stycket, markdown rensat), annars `BESKRIVNING.md`/`ABOUT.md`, annars `Mapp i skit.` (max ~200 tecken) |
| **Taggar** | upptäckt ur innehåll: `Node.js`, `React`, `Vue`, `Svelte`, `TypeScript`, `Electron`, `Python`, `Rust`, `Go`, `.NET`, `PHP`, `Ruby`, `Android`, `Flutter`, `Web`, `git` |
| **Ikon** | 📁 |
| **Länk** | ingen publik länk (kortet visas utan trasiga länkar). Om mappen är ett git-repo med publik `origin` visas **GitHub ↗** |
| **Extra** | `source: "skit"`, `folder`, `fileCount`, `updatedAt` (senaste ändring i mappen) |

Korten som du själv definierat i `js/config.js` (`projects`) står kvar och kommer **före** de automatiska.

## Tekniskt

- `js/skit-projects.js` är **auto-genererad** (`window.SKIT_PROJECTS = [...]`) — ändra inte för hand.
- Laddas i `index.html` **före** `app.js`; `renderProjects()` slår ihop `settings.projects` + `window.SKIT_PROJECTS`.
- Kort utan `href`/`githubHref` renderas utan klickbar länk; `project-gh`-knappen visas bara när `githubHref` finns.
- Service worker (`sw.js`) cachar `js/skit-projects.js` och är nätet-först för JS; `CACHE` bumpas vid ändring.
- Källmapp kan sättas med `SKIT_DIR`, `--source`, eller (i `install-autostart.ps1`) `-Source`.
- Bevakning: `fs.watch(..., recursive)` + 800 ms debounce + 60 s säkerhetsomskanning; synkar aldrig parallellt.
- Noll externa beroenden (Node 18+). Netlify CLI hämtas med `npx --yes` vid behov.
