# Krav – GaGGos Projects 11.0

## Kod
- **Inga npm-beroenden** för själva webbplatsen (ren HTML/CSS/JS).
- **Node.js 18+** behövs bara för `serve.js` och `npm test`.
- Filerna ligger i `site/`; `index.html` kan öppnas direkt i webbläsaren.

## Webbläsare
- Chrome/Edge/Firefox/Safari, senaste 2 versionerna.
- **IndexedDB** (lokal demo, papperskorg, bakgrundsbild, offline-kö).
- **Service Worker** kräver `http://localhost` eller HTTPS (PWA/offline-shell).
- **WebAudio** för ambient-ljud (valfritt).
- **Clipboard API** för kopiering; fallback via `execCommand` finns.

## Lagring
| Läge | Konto | Giltighet | Delas mellan enheter |
|---|---|---|---|
| Catbox (standard) | Nej | **Permanent** | Nej (filistan lokal) |
| TmpFiles (fallback) | Nej | ca 1 timme | Nej (filistan lokal) |
| Supabase Storage | Ja, gratis | Permanent | **Ja** |
| Cloudinary | Ja, gratis | Permanent | Nej (filistan lokal) |
| Lokal demo | Nej | Tills rensad | Nej |

**För en riktigt uppkopplad, delad webbplats:** Supabase (gratis). Se `ANSLUT.md` och `supabase-setup.sql`.

## Hostingtjänst
- Netlify (använt här), Vercel, Cloudflare Pages eller GitHub Pages – alla gratis för statiska sajter.
- Netlify Drop stöder **inte** Netlify Functions; sajten är därför helt statisk.
- GitHub Pages: deployas från `main`/root; `_redirects` ignoreras där, men TmpFiles fungerar via direkt-URL med automatisk retry.
- `_redirects` måste finnas med vid deploy – den proxy:ar `/api/filehost` till Catbox och gör permanenta länkar möjliga utan konto.
- `serve.js` har motsvarande proxy för lokal utveckling (Node 18+ med `fetch`).

## Externa tjänster
- Google Fonts (Bricolage Grotesque, JetBrains Mono) – valfritt, fallback till systemfonter.
- Supabase JS via jsDelivr CDN – behövs bara för Supabase-läget.
- qrserver.com för QR-koder – valfritt, länken fungerar även utan QR.

## Fixar i 15.3
- GitHub Pages: proxyn används bara på Netlify; TmpFiles-upload retry:ar automatiskt (inga 405-fel i konsolen).

## Nya i 55.0

- **Dataintegritet** – `Store.diagnostics()` (hälsokontroll) och `Store.validateMetadata()` (städar trasiga poster, dubbletter och taggar).
- **Papperskorgs-retention** – `Store.purgeTrashOlderThan(days)` + `Store.saveTrash()`.
- **Tagghantering** – `Store.renameTag(from, to)` med merge över alla filer.
- **Smart import-merge** – `importMetadataWithStrategy(json, 'merge'|'replace'|'keep-newest')`.
- **Aktivitetsrotation** – `pruneActivity(keep)`, `clearActivity()`, `exportActivity()`.

## Nya i 41.0

- **PWA-installbanner & manifest förbättringar** – nya ikoner i manifestet, förbättrad install-barrahantering.

## Nya i 40.0

- **Final launch** – polish, QA, deploy och slutgiltig release (v40.0).

## Nya i 39.0

- **Gamification v2** – streak (7 dagar = 🏆 Månadens öga), utmaning (5 uppladdningar/dag = 📅 Dagens utmaning), milstolpe (100 filer = 🌍 Jordens bevarare).

## Nya i 38.0

- **Social – offentlig profil-/embed-gallery-sida** – `embed.html` med bildgalleri + `?img=<id>` och `?q=<search>`.

## Nya i 37.0

- **Command palette deep** – NLP-fuzzy AND-ranking för kommandon (multi-token) + nya action-kommandon (släpp slideshow, nästa bild, rensa temporära uppladdningar).

## Nya i 36.0

- **Offline cache-hantering** – IDB-clear (IndexedDB) + pending-uppladdningsrensning via kommandopalett.

## Nya i 35.0

- **WebCrypto AES-GCM** – kryptering av full backup med lösenord (PBKDF2 + AES-GCM).

# Nya i 34.0

- **Slideshow v2** – blandat (shuffle) + interval justerbart.

# Nya i 33.0

- **Smart sök 2.0** – multi-token AND-ranking (score-summering) för bättre relevans.

# Nya i 32.0

- **Realtime collaboration** – Supabase realtime-subscription på `vault_files` för synkad filbank.

# Nya i 31.0

- **Gist-backup & full JSON-export** – full backup (filer + inställningar + achievements + aktivitet) via kommandopalett.

# Nya i 30.0

- **Final release** – polish, QA och dokumentation efter stegen 21.0–29.0 (auto-organize, collections, sync, share-roller, onboarding, keyboard, skalbarhet, notes).

# Nya i 28.0

- **Notes & annotations** – anteckningar bevaras nu även i delade samlingar vid sparamling.

# Nya i 27.0

- **Skalbarhet** – filvyn återställer visningsgräns (60) vid filter, sök och samling; effektivare hantering av stora samlingar.

# Nya i 26.0

- **Full keyboard command center** – nya kortkommandon: `U` (uppladdning), `Ctrl+A` (markera alla), `J/K` (navigering).

# Nya i 25.0

- **Onboarding-tour** – interaktiv förslag (4 steg) för nya användare: uppladdning, sök, delning och skydd/offline.

# Nya i 24.0

- **Delbara album & share-roller** – delbara samlingslänkar kan skickas som `viewer` eller `editor`; delade filer bevarar album/mappstruktur vid sparamling.

# Nya i 23.0

- **Supabase Cloud Sync + multi-device** – Supabase-auth (inloggning/konto) med session-hantering; vid inloggning laddas filbanken från molnet (metadata + blob-återställning), vid utloggning återställs den lokala.

# Nya i 22.0

- **Smart collections (saved searches)** – spara den aktuella sökningen (query + filter) som en namngiven samling; återanvänd via klick i samlingspanelen eller knappen 🧠 “Spara sökning”.

# Nya i 21.0

- **Smart auto-organize & auto-tagging** – filer sorteras automatiskt till typbaserade mappar (Bilder, Video, Ljud, Kod, Dokument, Arkiv) och får typtaggar; åtkomst via bulkaktion, kommandopalett eller automatisk körning.

# Nya i 20.0
- **Egna album** sparas i localStorage: namn, färg och ikon redigeras i en egen dialog; filer tilldelas via bulk eller drag till album-samlingen.

## Nya i 19.0
- Offline-kön sparas i IndexedDB + localStorage och återupptas automatiskt vid uppstart/anslutning.
- Stora samlingar pagineras 60 filer i taget (“Visa fler”).
- Tillgänglighet: skip-länk till filvyn och fokusfälla i öppna dialoger.

## Nya i 18.0
- Delad samling kan **sparas** i den egna vaulten med “Spara i mitt terrarium”.
- Samlingslänken visas även som **QR-kod** i delningsdialogen.
- Footern har direktlänk till **GitHub Issues** för buggrapporter.

## Nya i 17.0
- **Delbara samlingar**: filmetadata packas med gzip + base64url in i URL-hashen (`#c=`). Mottagaren får en read-only vy med samma filer och länkar.
- Kräver `CompressionStream`/`DecompressionStream` för komprimering; fallback till okomprimerad base64 finns.

## Nya i 16.0
- GitHub-integrationssektion med profil och repo-statistik via `api.github.com` (CORS tillåts). Fallback med länkar om nätverket saknas.
- Projektkort använder lokala sökvägar vid lokal körning och GitHub-länkar i deployad miljö.

## Fixar i 15.2
- Inga externa typsnitt – systemfonter används, vilket eliminerar CORS-varningar från Google Fonts.
- TmpFiles-uppladdning går via same-origin proxy `/api/tmpfiles` med direkt-URL som fallback.

## Fixar i 15.1
- Alla adaptrar tillåter mjuk radering (papperskorgen fungerar även med TmpFiles/Catbox/Cloudinary som standard).
- Text-, markdown- och `content:`-sökning läser den lokalt cachade bloben först → inga CORS-fel och fungerar offline.
- ZIP-export och backup använder samma blob-först-princip.

## Nya i 15.0
- Filer < 20 MB cachas i IndexedDB vid uppladdning, så länkar kan förnyas utan att filen finns kvar lokalt på disk.
- TmpFiles-länkar förnyas automatiskt efter 50 minuter (kan stängas av i inställningar), eller manuellt via **Förnya länkar**.
- Filkort visar nedräkning till utgång (⏳).

## Nya i 14.0
- `content:<ord>` söker i textinnehållet hos kod-/dokumentfiler (filer < 5 MB), asynkront med träffräknare.
- Filer kan dras direkt till en mapp- eller taggsamling i sidopanelen för att flyttas/taggas.

## Nya i 13.0
- **Systemstatus** i Insikter visar leverantör, länkhållbarhet, om filistan är delad, anslutning, köade uppladdningar och senaste backup.
- **Bulk: Markdown** kopierar markerade filer som `- [namn](länk)`.
- **Ctrl/Cmd+A** markerar alla filer i vyn, **Ctrl/Cmd+Shift+A** rensar.
- **PDF-förhandsvisning** via iframe när filen är en PDF.

## Test
```powershell
cd site
npm test
```
Förväntat: 15+ godkända tester, 0 fel.

## Begränsningar
- TmpFiles rensar filer automatiskt (ca 1 timme) – använd Supabase för permanens.
- Upload från URL kan blockeras av CORS hos källan.
- `browse`/browser-verktyg krävs bara för agentens deploy, inte för sajtens drift.
