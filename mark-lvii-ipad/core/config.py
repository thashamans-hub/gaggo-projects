import json
from pathlib import Path
from typing import Any, Dict


DEFAULT_SETTINGS: Dict[str, Any] = {
    "assistant_name": "Mark-LVII iPad",
    "user_name": "User",
    "language": "sv",
    "llm": {
        "base_url": "https://api.openai.com/v1",
        "api_key": "",
        "model": "gpt-4.1-mini",
        "temperature": 0.3,
        "timeout_seconds": 60,
    },
    "memory_file": "memory/memory.json",
    "features": {"voice": False, "web_ui": False, "background_tasks": False},
}


def deep_merge(base: Dict[str, Any], override: Dict[str, Any]) -> Dict[str, Any]:
    out = dict(base)
    for k, v in override.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = v
    return out


def load_settings(root: Path) -> Dict[str, Any]:
    config_path = root / "config" / "settings.json"
    example_path = root / "config" / "settings.example.json"

    settings = dict(DEFAULT_SETTINGS)
    source = example_path if example_path.exists() else None
    if config_path.exists():
        source = config_path

    if source:
        try:
            data = json.loads(source.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                settings = deep_merge(settings, data)
        except Exception as e:
            raise RuntimeError(f"Kunde inte läsa {source}: {e}") from e

    settings["_root"] = str(root)
    settings["_config_path"] = str(config_path)
    return settings


def ensure_config_file(root: Path) -> Path:
    config_path = root / "config" / "settings.json"
    example_path = root / "config" / "settings.example.json"
    if not config_path.exists() and example_path.exists():
        config_path.write_text(example_path.read_text(encoding="utf-8"), encoding="utf-8")
    return config_path
