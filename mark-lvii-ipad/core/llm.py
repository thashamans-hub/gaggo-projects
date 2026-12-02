import json
import urllib.error
import urllib.request
from typing import Any, Dict, List


class LLMError(RuntimeError):
    pass


def chat_completion(settings: Dict[str, Any], messages: List[Dict[str, str]]) -> str:
    llm = settings.get("llm", {})
    base_url = str(llm.get("base_url", "")).rstrip("/")
    api_key = str(llm.get("api_key", "")).strip()
    model = str(llm.get("model", "gpt-4.1-mini")).strip()
    temperature = float(llm.get("temperature", 0.3))
    timeout = float(llm.get("timeout_seconds", 60))

    if not base_url:
        raise LLMError("Saknar llm.base_url i config/settings.json")
    if not api_key or api_key == "PUT_YOUR_API_KEY_HERE":
        raise LLMError("Saknar llm.api_key i config/settings.json")

    url = base_url + "/chat/completions"
    payload = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", errors="replace")
        raise LLMError(f"HTTP {e.code} från LLM: {detail[:500]}") from e
    except Exception as e:
        raise LLMError(f"Kunde inte nå LLM: {e}") from e

    try:
        parsed = json.loads(body)
        return parsed["choices"][0]["message"]["content"] or ""
    except Exception as e:
        raise LLMError(f"Oväntat LLM-svar: {body[:500]}") from e
