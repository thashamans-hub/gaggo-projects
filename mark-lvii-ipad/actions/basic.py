import json
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List


class ActionRegistry:
    def __init__(self, root: Path):
        self.root = root

    def list_actions(self) -> List[str]:
        return [
            "open_url <url> - visar/öppnar URL (runtime-beroende)",
            "fetch_url <url> - hämtar textinnehåll (enkel)",
            "write_note <filnamn> <text> - skriver anteckning i notes/",
        ]

    def run_command(self, command: str) -> str:
        if not command:
            return "Använd: /action <namn> <args>"
        parts = command.split(" ", 1)
        name = parts[0].strip().lower()
        arg = parts[1].strip() if len(parts) > 1 else ""

        if name == "open_url":
            if not arg:
                return "Använd: /action open_url <url>"
            return f"Öppna denna URL i Safari: {arg}"
        if name == "fetch_url":
            if not arg:
                return "Använd: /action fetch_url <url>"
            try:
                req = urllib.request.Request(arg, headers={"User-Agent": "Mark-LVII-iPad/0.1"})
                with urllib.request.urlopen(req, timeout=20) as resp:
                    text = resp.read().decode("utf-8", errors="replace")
                return text[:2000]
            except Exception as e:
                return f"Kunde inte hämta URL: {e}"
        if name == "write_note":
            if not arg or " " not in arg:
                return "Använd: /action write_note <filnamn> <text>"
            filename, text = arg.split(" ", 1)
            safe = Path(filename).name
            notes_dir = self.root / "notes"
            notes_dir.mkdir(parents=True, exist_ok=True)
            path = notes_dir / safe
            path.write_text(text, encoding="utf-8")
            return f"Sparade anteckning: {path}"
        return f"Okänd action: {name}. Skriv /actions för lista."
