# Mark-LVII iPad Companion

En **iPad-anpassad, förenklad** version inspirerad av [FatihMakes/Mark-LVII](https://github.com/FatihMakes/Mark-LVII).  
Detta är **inte** en 1:1-port av desktop-Mark. Desktop-funktioner som PyQt-HUD, datorstyrning, globala genvägar och full bakgrundskörning är inte möjliga på samma sätt på iPadOS.

## Vad som finns i denna scaffold

- Textchatt via OpenAI-kompatibel LLM-endpoint
- Enkel minneslagring (`memory/memory.json`)
- Enkel action-router för säkra verktyg
- Grund för plugins/actions
- Tydlig plan och begränsningar

## Snabbstart (runtime med Python)

1. Kopiera config:
   - `cp config/settings.example.json config/settings.json` (eller skapa filen manuellt)
2. Fyll i `api_key` och `base_url`/`model` i `config/settings.json`.
3. Installera beroenden om din runtime behöver det:
   - `pip install -r requirements-ipad.txt`
4. Kör:
   - `python main.py`

## Mål-runtimes

- **a-Shell**: mest sannolikt för CLI/Python.
- **Pyto**: bättre iOS-integration, kan kräva adapter för UI/röst.
- **iSH**: möjligt men mer experimentellt.

## Viktiga begränsningar

Se [LIMITATIONS.md](LIMITATIONS.md) och [PLAN.md](PLAN.md).

## Säkerhet

- Lägg aldrig API-nycklar i repo.
- `config/settings.json` ska vara lokal/privat.
- Kör bara plugins du litar på.