import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


class MemoryStore:
    def __init__(self, path: Path):
        self.path = path
        self.data: Dict[str, Any] = {"facts": [], "sessions": [], "created_at": _now()}
        self.load()

    def load(self) -> None:
        if self.path.exists():
            try:
                raw = json.loads(self.path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    self.data.update(raw)
            except Exception:
                # Keep default in-memory structure if file is corrupt.
                pass

    def save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self.data, ensure_ascii=False, indent=2), encoding="utf-8")

    def add_fact(self, fact: str) -> Dict[str, Any]:
        item = {"fact": fact.strip(), "ts": _now()}
        self.data.setdefault("facts", []).append(item)
        self.save()
        return item

    def list_facts(self, limit: int = 20) -> List[Dict[str, Any]]:
        facts = self.data.get("facts", [])
        if not isinstance(facts, list):
            return []
        return facts[-limit:]

    def add_session_summary(self, summary: str) -> None:
        sessions = self.data.setdefault("sessions", [])
        sessions.append({"summary": summary.strip(), "ts": _now()})
        self.data["sessions"] = sessions[-20:]
        self.save()

    def prompt_block(self) -> str:
        facts = self.list_facts(limit=10)
        sessions = self.data.get("sessions", [])[-3:]
        lines = []
        if facts:
            lines.append("Known facts:")
            for f in facts:
                if isinstance(f, dict) and f.get("fact"):
                    lines.append(f"- {f['fact']}")
        if sessions:
            lines.append("Recent session summaries:")
            for s in sessions:
                if isinstance(s, dict) and s.get("summary"):
                    lines.append(f"- {s['summary']}")
        return "\n".join(lines).strip()
