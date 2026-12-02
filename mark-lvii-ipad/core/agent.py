from typing import Any, Dict, List

from .llm import LLMError, chat_completion


SYSTEM_TEMPLATE = """You are {assistant_name}, an iPad-adapted companion inspired by Mark-LVII.
You are helpful, clear, and honest about limitations.

Important limitations on iPadOS:
- No desktop computer control (no pyautogui, no app/window control, no system hotkeys).
- No PyQt desktop HUD; UI must be web/terminal/native-iPad.
- Background execution is limited by iOS.
- File access is limited to allowed runtime folders.

Capabilities in this companion:
- Chat and reasoning via configured LLM.
- Remember facts when the user asks.
- Suggest iPad-safe actions.

If the user asks for impossible desktop control, explain the limitation and offer the closest iPad-safe alternative.
Respond in {language} unless the user asks otherwise.
"""


class Agent:
    def __init__(self, settings: Dict[str, Any], memory: Any, actions: Any):
        self.settings = settings
        self.memory = memory
        self.actions = actions
        self.history: List[Dict[str, str]] = []

    def system_prompt(self) -> str:
        base = SYSTEM_TEMPLATE.format(
            assistant_name=self.settings.get("assistant_name", "Mark-LVII iPad"),
            language=self.settings.get("language", "sv"),
        )
        mem = self.memory.prompt_block()
        if mem:
            base += "\n\n" + mem
        return base

    def handle_command(self, text: str) -> str | None:
        cmd = text.strip()
        low = cmd.lower()

        if low in {"/help", "help", "?"}:
            return (
                "Kommandon:\n"
                "/help - visa hjälp\n"
                "/memory - visa sparade fakta\n"
                "/remember <fakta> - spara ett fakta\n"
                "/actions - lista actions\n"
                "/quit - avsluta"
            )
        if low in {"/quit", "/exit", "quit", "exit"}:
            return "__EXIT__"
        if low == "/memory":
            facts = self.memory.list_facts(limit=20)
            if not facts:
                return "Inga sparade fakta ännu."
            return "Sparade fakta:\n" + "\n".join(f"- {f.get('fact','')}" for f in facts)
        if low.startswith("/remember "):
            fact = cmd[len("/remember "):].strip()
            if not fact:
                return "Använd: /remember <fakta>"
            self.memory.add_fact(fact)
            return f"Sparat: {fact}"
        if low == "/actions":
            return "Tillgängliga actions:\n" + "\n".join(f"- {a}" for a in self.actions.list_actions())
        if low.startswith("/action "):
            return self.actions.run_command(cmd[len("/action "):].strip())
        return None

    def respond(self, user_text: str) -> str:
        cmd_result = self.handle_command(user_text)
        if cmd_result is not None:
            return cmd_result

        self.history.append({"role": "user", "content": user_text})
        messages = [{"role": "system", "content": self.system_prompt()}]
        messages.extend(self.history[-20:])

        try:
            answer = chat_completion(self.settings, messages).strip()
        except LLMError as e:
            return f"LLM-fel: {e}"

        if not answer:
            answer = "Jag fick ett tomt svar från modellen."
        self.history.append({"role": "assistant", "content": answer})
        self.history = self.history[-40:]
        return answer
