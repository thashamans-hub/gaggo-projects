# Begränsningar (ärligt)

Den här versionen kan inte vara "full Mark-LVII" på iPadOS. Här är varför:

## Går inte 1:1 på iPadOS

- **Datorstyrning**: `pyautogui`, app/fönsterkontroll, tangentbord/mus-styrning av desktop fungerar inte på iPadOS.
- **PyQt desktop-HUD**: Mark-LVII:s HUD är desktop-UI; på iPad behöver den ersättas med webb-UI eller native iOS-UI.
- **Alltid-på bakgrundsagenter**: iOS pausar appar aggressivt; långvariga bakgrundsuppgifter kan inte garanteras som på desktop.
- **OS-djup integration**: volym/ljusstyrka/systeminställningar/Task Scheduler/LaunchAgent/systemd har inga direkta motsvarigheter.
- **Browser automation på desktopnivå**: begränsat av iOS-sandbox.

## Delvis möjligt

- **Röst**: möjlig via API eller runtime-specifika API:er, men inte samma pipeline som desktop.
- **Påminnelser**: fungerar bäst medan appen är aktiv; systempåminnelser kräver iOS-integration.
- **Filer**: bara inom runtime/app-sandbox.
- **Plugins**: möjliga om de använder säkra, iPad-kompatibla actions.

## Vad som är rimligt mål

En Mark-inspirerad assistent med: chatt, LLM, minne, webbsök/URL, anteckningar, enkel task-hantering, och ev. webb-HUD/röst beroende på runtime.