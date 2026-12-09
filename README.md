<div align="center">

# 🌿 GaGGos Projects

**Din gröna drop för allt.** Ladda upp filer, få länkar på sekunder och odla en samling som faktiskt stannar kvar.

[![Live på Netlify](docs/badges/live-netlify.svg)](https://gaggo-projects.netlify.app)
[![Demo på GitHub Pages](docs/badges/github-pages.svg)](https://thashamans-hub.github.io/gaggo-projects/)
[![Pris 0 kr](docs/badges/free.svg)](https://github.com/thashamans-hub/gaggo-projects)

<img src="docs/screenshot.png" alt="GaGGos Projects – mörk grön terrarie med klocka, lizard och fästa filer" width="860">

**🔗 [Öppna sajten på Netlify](https://gaggo-projects.netlify.app) · [Öppna GitHub Pages-versionen](https://thashamans-hub.github.io/gaggo-projects/) · [Ladda ner ZIP](https://github.com/thashamans-hub/gaggo-projects/archive/refs/heads/main.zip)**

</div>

---

## ✨ Vad det är

En **statisk, episk filhostnings-sida** byggd i ren HTML/CSS/JS – ingen build, inga npm-beroenden för drift. Mörk terrarie-estetik med glödande sporer, glasspaneler och en lizard som hänger på väggen. 🦎

| Egenskap | Beskrivning |
|---|---|
| 📤 Uppladdning | Dra & släpp filer eller hela mappar, klistra in från urklippet, eller ladda upp från URL |
| 🔗 Riktiga länkar | TmpFiles (gratis, inget konto) med **automatisk förnyelse** var 50:e minut |
| ♾️ Permanent | Catbox, Supabase eller Cloudinary – välj i inställningarna |
| 🗂️ Filhanterare | Grid/lista, förhandsvisning, taggar, anteckningar, stjärnor, fästa filer, papperskorg |
| 🔍 Sök | `tag:`, `folder:`, `type:`, `ext:`, `content:`, `starred` + fuzzy-match |
| ⌘ Kommandopalett | `Ctrl/Cmd+K` – 20+ kommandon, senaste använda överst |
| 📦 Export | ZIP-backup, CSV, markdown-länkar och fristående delningssida |
| 📊 Insikter | Lagringsdonut, 7-dagarsdiagram, värmekarta, systemstatus, XP och 17 badges |
| 🎧 Chill | Ambient-ljud, roterande bakgrunder, zen-läge och egna accentfärger |
| 📱 PWA | Installerbar, offline-shell, service worker |
| 🐙 GitHub | Live-profil och repo-statistik via GitHub API, direktlänkar till repo och ZIP |
| 🔗 Dela samling | Komprimerad länk i URL:en + QR-kod; mottagaren kan spara galleriet i sitt eget terrarium |
| 📶 Offline-kö | Filer läggs i IndexedDB och laddas upp automatiskt när anslutningen återvänder |
| ♿ Tillgänglighet | Skip-länk, fokusfälla i dialoger och paginering för stora samlingar |
| 🗂️ Egna album | Skapa album med färg/ikon, tilldela filer via bulk eller drag-&-drop |
| 🧠 Smart auto-organize | Filtyper sorteras automatiskt till mappar (Bilder/Video/Ljud/Kod/…) + läggs till typtaggar |
| 🧠 Smart collections | Spara och återanvänd sökningar som namngivna smarta samlingar |
| ☁️ Molnsynk | Supabase-auth + multi-device: samma konto, samma terrarium, alla enheter |
| 🤝 Delbara album | Delbara samlingslänkar med roll (viewer/editor); albumstrukturen bevaras vid sparamling |
| 🧭 Onboarding | Interaktiv 4-stegs tour på första besök – uppladdning, sök, delning, skydd |
| ⌨️ Keyboard | Full command center: palette, `/`, `?`, `U`, `Ctrl+A`, `J/K`, `Ctrl+V` |
| 📦 Skalbarhet | Filvyn återställer visningsgräns vid filter/sök; effektiv stor-databas |
| 📝 Notes | Anteckningar per fil bevaras även i delade samlingar vid sparamling |
| 🏁 Release | Final release v40.0 – polish, QA, deploy, ZIP |
| 📱 PWA | Installbanner & manifest förbättringar (v41.0) |
| 💾 Backup | Gist-backup + full JSON-export (filer + inställningar + achievements + aktivitet) |
| 👥 Realtime | Supabase realtime-subscription på `vault_files` för collaboration |
| 🔍 Sök | Smart sök 2.0 – multi-token AND-ranking |
| 🎞️ Slideshow | v2 – blandat (shuffle) + interval justerbart |
| 🔐 Backup | WebCrypto AES-GCM-kryptering av full backup (PBKDF2 + AES-GCM) |
| 🧹 Cache | Offline cache-hantering – IDB-clear + pending-uppladdningsrensning |
| 🧠 Command palette | Deep NLP-fuzzy AND-ranking + action-kommandon (släpp slideshow, rensa temporära) |
| 🌐 Social | Offentlig profil-/embed-gallery-sida (`embed.html`) med bildgalleri, `?img=<id>`, `?q=<search>` |
| 🏆 Gamification | Streak, utmaningar och milstolpar (v2) – streaks, daily challenges, 100-fil-milstolpe |
| 🩺 Dataintegritet | Diagnostik, metadata-validering och papperskorgs-retention |
| 🏷️ Tagghantering | Byt namn på/slå ihop taggar över hela samlingen |
| 📥 Import & rotation | Import-strategier (merge/replace/keep-newest) + aktivitetsrotation |

## 🚀 Kom igång

```powershell
# Öppna bara filen – eller starta den inbyggda servern
cd site
node serve.js 8080     # http://localhost:8080

# Testa
npm test               # 20 tester, 0 beroenden
```

Eller ladda ner färdig ZIP från skrivbordet/`INSTALL.md` och dra in den på [Netlify Drop](https://app.netlify.com/drop).

## 🌐 Publicering

- **Netlify:** [gaggo-projects.netlify.app](https://gaggo-projects.netlify.app) – aktiv med `_redirects`-proxy.
- **GitHub Pages:** [thashamans-hub.github.io/gaggo-projects](https://thashamans-hub.github.io/gaggo-projects/) – byggs automatiskt vid push till `main`.
- **Egen domän:** lägg till ett `CNAME` eller ställ in custom domain i Netlify.

## 💾 Lagring

| Läge | Konto | Giltighet | Delas |
|---|---|---|---|
| TmpFiles (standard) | Nej | Förnyas automatiskt | Nej |
| Catbox | Nej | Permanent | Nej |
| Supabase | Ja, gratis | Permanent | **Ja** |
| Cloudinary | Ja, gratis | Permanent | Nej |

För en **riktigt delad** webbplats där alla besökare ser samma filer: följ [`ANSLUT.md`](ANSLUT.md) och kör [`supabase-setup.sql`](supabase-setup.sql) i Supabase SQL Editor – klistra sen in URL + anon-nyckel i sajtens inställningar.

## 📚 Dokumentation

- [`SETUP.md`](SETUP.md) – installation, moln, felsökning
- [`REQUIREMENTS.md`](REQUIREMENTS.md) – krav och begränsningar
- [`ANSLUT.md`](ANSLUT.md) –Supabase på 3 minuter
- [`supabase-setup.sql`](supabase-setup.sql) – färdig SQL

---

<div align="center">

Gjort med 🌿, kaffe och alldeles för många tabs.

**GaGGo** · [GitHub](https://github.com/thashamans-hub/gaggo-projects) · [Live](https://gaggo-projects.netlify.app)

</div>
