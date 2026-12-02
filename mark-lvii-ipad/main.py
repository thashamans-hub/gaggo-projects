from pathlib import Path

from actions.basic import ActionRegistry
from core.agent import Agent
from core.config import ensure_config_file, load_settings
from core.memory import MemoryStore


BANNER = """
Mark-LVII iPad Companion (scaffold)
==================================
Detta är en förenklad, iPad-anpassad companion - inte full desktop-Mark.
Skriv /help för kommandon.
"""


def main() -> None:
    root = Path(__file__).resolve().parent
    ensure_config_file(root)
    settings = load_settings(root)

    memory_path = root / str(settings.get("memory_file", "memory/memory.json"))
    memory = MemoryStore(memory_path)
    actions = ActionRegistry(root)
    agent = Agent(settings=settings, memory=memory, actions=actions)

    print(BANNER)
    print(f"Assistant: {settings.get('assistant_name')}")
    print(f"Config: {settings.get('_config_path')}")
    print("Tips: fyll i config/settings.json med din API-nyckel innan chatt mot LLM.\n")

    while True:
        try:
            user_text = input("Du> ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nAvslutar.")
            break

        if not user_text:
            continue

        answer = agent.respond(user_text)
        if answer == "__EXIT__":
            print("Avslutar.")
            break
        print(f"\nMark> {answer}\n")


if __name__ == "__main__":
    main()
