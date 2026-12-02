# Mark-LVII iPad – Mega-plan (realistisk port)

## Sanning först

En **100% identisk** Mark-LVII på iPadOS är inte möjlig. Mark-LVII är byggd för dator med desktop-funktioner som iPadOS inte tillåter på samma sätt.

| Område | Mark-LVII desktop | iPad-status | Plan |
|---|---|---|---|
| Chat/LLM | Gemini/Providers | Möjligt | Portas med API-baserad LLM-kärna |
| Röst in (STT) | Whisper/mikrofon | Delvis | API-STT eller runtime-specifik STT; push-to-talk där möjligt |
| Röst ut (TTS) | Piper/system/ElevenLabs | Delvis | System-TTS/API-TTS beroende på runtime |
| HUD/PyQt | Desktop HUD | Ej möjligt som PyQt | Ersätts med webb-UI/dashboard i Safari |
| Datorstyrning | Appar, volym, fönster, tangenter | Ej möjligt | Ersätts med iPad-säkra åtgärder (öppna URL, filer, anteckningar) |
| Bakgrundsuppgifter | Långvariga agenter, checkpoints | Begränsat | I-session tasks; ingen garanterad alltid-på bakgrund på iOS |
| Plugins | Python-filer i `plugins/` | Delvis | Enkel plugin-loader för säkra iPad-åtgärder |
| Minne | Lokal persistent memory | Möjligt | JSON/SQLite-baserat minne i appens filområde |
| Påminnelser | OS scheduler | Delvis | I-app påminnelser när appen kör; export/kalenderlänk som alternativ |
| Webbsökning | DDG/Gemini grounded | Möjligt | HTTP-baserad sökning/API |
| Filer | Lokal filprocessor | Delvis | Begränsat till tillåtna mappar/runtime-sandbox |
| Remote Dashboard | QR/dashboard | Möjligt | Lokal webb-UI kan användas från samma enhet/annat nät |

## Målbild

Bygga **Mark-LVII iPad Companion**: en maximal, ärlig iPad-anpassad version med samma kärnidé – assistent med minne, verktyg, röst (där möjligt), plugin-liknande actions och webb-HUD – utan att låtsas att desktop-styrning fungerar på iPadOS.

## Fas 0 – Välj runtime (måste bestämmas)

Målruntime påverkar vad som går att köra:

- **a-Shell**: Bra för Python/CLI, paketbegränsningar, ingen PyQt, begränsad bakgrund.
- **Pyto**: Bättre iOS-integration/Python-UI-möjligheter, men inte identisk med desktop.
- **iSH**: Alpine/Linux-liknande miljö, mer kompatibilitet men mer hackigt/prestandabegränsat.

**Standardantagande tills användaren väljer:** körbar kärna i ren Python + lokal webb-UI som kan öppnas i Safari.

## Fas 1 – Portabel kärna (startar nu)

- [ ] Projektstruktur: `core/`, `actions/`, `memory/`, `plugins/`, `ui/`, `config/`.
- [ ] Konfig: API-nycklar, modell, språk, röstläge, feature-flaggor.
- [ ] LLM-kärna: enkel provider-abstraktion (OpenAI-kompatibel endpoint först).
- [ ] Samtalsloop: användartext -> LLM -> tool/action -> svar.
- [ ] Minneslager: spara/läsa användarfakta och sessionssammanfattning.
- [ ] Loggning och tydliga felmeddelanden.

**Acceptans:** Man kan chatta, få svar, spara minne och köra enkla actions.

## Fas 2 – iPad-säkra actions

- [ ] `web_search` / `web_fetch` via HTTP.
- [ ] `notes`/`files` inom tillåten arbetsmapp.
- [ ] `reminder` som i-app påminnelser + lista.
- [ ] `weather` via API.
- [ ] `open_url` för Safari.
- [ ] Tydlig capability-rapport: vad som är tillgängligt i aktuell runtime.

**Ej desktop:** ingen appstyrning, inga tangenter/mus, inga fönster, ingen systemvolym/ljusstyrka som desktop.

## Fas 3 – Röst

- [ ] Abstraktion: `STTProvider`, `TTSProvider`.
- [ ] Textläge fungerar alltid.
- [ ] API-TTS/STT som portabel bas.
- [ ] Runtime-specifika adapters (Pyto/a-Shell) där möjligt.
- [ ] Push-to-talk i UI där webbläsare/runtime tillåter.

**Acceptans:** Röst är valbar, men textläge är fallback.

## Fas 4 – Webb-HUD

- [ ] Liten lokal server (FastAPI/stdlib HTTP beroende på runtime).
- [ ] HUD i browser: chatt, status, minnespanel, tasks/rutiner, logg.
- [ ] Mobil/iPad-layout.
- [ ] QR/kopplingsinfo för annan enhet på samma nät.

**Acceptans:** Mark-liknande kontrollpanel i Safari, inte PyQt.

## Fas 5 – Plugins och tasks

- [ ] Enkel plugin-loader: en `.py`-fil per skill med `TOOL` + `handle`.
- [ ] Task-modell: skapa/lista/avbryt/status för i-session tasks.
- [ ] Checkpoints till fil för återupptagning när appen körs igen.
- [ ] Tydlig varning: iOS kan pausa appen; ingen löftesatt 24/7 bakgrund.

## Fas 6 – Paketera och dokumentera

- [ ] `README.md` med installation för vald runtime.
- [ ] `requirements-ipad.txt` med minsta beroenden.
- [ ] `LIMITATIONS.md` med ärlig funktionsmatris.
- [ ] Import/adapter-guide för att ta med delar från Mark-LVII där licens/teknik tillåter.

## Vad jag kan utföra nu i denna miljö

Jag kan skapa projektets scaffold, portabel kärna, config, minne, LLM-wrapper, actions-gränssnitt, enkel webb-UI och dokumentation. Jag kan **inte** verifiera att den körs perfekt på din iPad härifrån, och jag kan inte ge iPadOS full desktop-kontroll.

## Nästa konkreta steg

1. Användaren väljer runtime: **a-Shell**, **Pyto** eller **iSH**.
2. Jag bygger Fas 1 som körbar bas.
3. Vi lägger till röst/UI/actions efter runtime-förmåga.
