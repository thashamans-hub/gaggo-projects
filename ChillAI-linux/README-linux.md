# Chill AI (Linux)

Kopia av `I:\ChillAI` anpassad för Linux (källkoden är redan plattformsoberoende för webbgränssnittet).

## Starta webbgränssnittet

```bash
chmod +x start_web.sh
./start_web.sh            # startar på http://127.0.0.1:4646
./start_web.sh 5000      # annan port
```

Webbläsaren öppnas på `http://127.0.0.1:<port>` (standard 4646).

## Obs

- Verktygen i `lib/tools.mjs` som kräver PowerShell/.NET (send_keys, click, screenshot,
  windows, focus, clipboard) är Windows-only. På Linux går det mjukare verktyg
  (run, git, list_dir, read_file m.fl.) direkt.
- Node 18+ krävs.
