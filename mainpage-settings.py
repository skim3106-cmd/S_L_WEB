import json
import os
import sys
from pathlib import Path


DEFAULTS = {
    "theme": "cyan",
    "preview_port": 8000,
    "default_action": "publish",
    "show_optional_actions": True,
}
THEMES = {
    "1": ("cyan", "Cyan"),
    "2": ("green", "Green"),
    "3": ("amber", "Amber"),
}
ACTIONS = [
    ("rollback", "Roll back latest publish"),
    ("publish", "Publish next version"),
    ("edit", "Edit website source"),
    ("preview", "Live preview"),
    ("settings", "Launchpad settings"),
    ("screensaver", "Terminal screensaver"),
    ("ai", "AI app builder"),
    ("usage", "Copilot usage"),
    ("exit", "Exit"),
]
OPTIONAL_ACTIONS = {"screensaver", "ai", "usage"}


def settings_path():
    config_home = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config")
    return config_home / "s-l-web" / "mainpage.json"


def load_settings():
    path = settings_path()
    if not path.exists():
        return dict(DEFAULTS)
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise RuntimeError(f"Could not read {path}: {error}") from error
    if not isinstance(value, dict):
        raise RuntimeError(f"Settings in {path} must be a JSON object.")

    settings = dict(DEFAULTS)
    if isinstance(value.get("theme"), str) and value["theme"] in {"cyan", "green", "amber"}:
        settings["theme"] = value["theme"]
    port = value.get("preview_port")
    if isinstance(port, int) and not isinstance(port, bool) and 1024 <= port <= 65535:
        settings["preview_port"] = port
    if (
        isinstance(value.get("default_action"), str)
        and value["default_action"] in {action for action, _ in ACTIONS}
    ):
        settings["default_action"] = value["default_action"]
    if isinstance(value.get("show_optional_actions"), bool):
        settings["show_optional_actions"] = value["show_optional_actions"]
    return settings


def save_settings(settings):
    path = settings_path()
    temporary = path.with_suffix(".tmp")
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        temporary.write_text(json.dumps(settings, indent=2) + "\n", encoding="utf-8")
        os.replace(temporary, path)
    except OSError as error:
        raise RuntimeError(f"Could not save {path}: {error}") from error


def read_settings():
    settings = load_settings()
    print(
        "\t".join(
            (
                settings["theme"],
                str(settings["preview_port"]),
                settings["default_action"],
                "1" if settings["show_optional_actions"] else "0",
            )
        )
    )


def configure_settings():
    settings = load_settings()
    while True:
        print("\nMAINPAGE SETTINGS")
        print(f"  1) Terminal theme: {settings['theme']}")
        print(f"  2) Live-preview port: {settings['preview_port']}")
        print(f"  3) Default menu selection: {dict(ACTIONS)[settings['default_action']]}")
        visibility = "shown" if settings["show_optional_actions"] else "hidden"
        print(f"  4) Screensaver/Copilot actions: {visibility}")
        print("  5) Back")
        try:
            choice = input("Choose [1-5]: ").strip()
            if choice == "1":
                for key, (_, label) in THEMES.items():
                    print(f"  {key}) {label}")
                theme = input("Theme [1-3]: ").strip()
                if theme not in THEMES:
                    print("Choose a theme from 1 to 3.")
                    continue
                settings["theme"] = THEMES[theme][0]
            elif choice == "2":
                raw_port = input("Preview port [1024-65535]: ").strip()
                if not raw_port.isdecimal() or not 1024 <= int(raw_port) <= 65535:
                    print("Enter a port from 1024 to 65535.")
                    continue
                settings["preview_port"] = int(raw_port)
            elif choice == "3":
                choices = [
                    action
                    for action in ACTIONS
                    if settings["show_optional_actions"] or action[0] not in OPTIONAL_ACTIONS
                ]
                for index, (_, label) in enumerate(choices, start=1):
                    print(f"  {index}) {label}")
                raw_action = input(f"Default selection [1-{len(choices)}]: ").strip()
                if not raw_action.isdecimal() or not 1 <= int(raw_action) <= len(choices):
                    print(f"Choose a number from 1 to {len(choices)}.")
                    continue
                settings["default_action"] = choices[int(raw_action) - 1][0]
            elif choice == "4":
                settings["show_optional_actions"] = not settings["show_optional_actions"]
                if (
                    not settings["show_optional_actions"]
                    and settings["default_action"] in OPTIONAL_ACTIONS
                ):
                    settings["default_action"] = "publish"
            elif choice == "5":
                return 0
            else:
                print("Choose a number from 1 to 5.")
                continue
            save_settings(settings)
            print("Setting saved.")
        except (EOFError, KeyboardInterrupt):
            print("\nSettings unchanged beyond the last saved choice.")
            return 0
        except RuntimeError as error:
            print(f"mainpage-settings: {error}", file=sys.stderr)
            return 1


def main():
    if len(sys.argv) == 2 and sys.argv[1] == "--read":
        try:
            read_settings()
        except RuntimeError as error:
            print(f"mainpage-settings: {error}", file=sys.stderr)
            return 1
        return 0
    if len(sys.argv) != 1:
        print("Usage: mainpage-settings.py [--read]", file=sys.stderr)
        return 2
    return configure_settings()


if __name__ == "__main__":
    raise SystemExit(main())
