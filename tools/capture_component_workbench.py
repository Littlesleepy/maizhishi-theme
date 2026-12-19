"""Capture a fixed set of real component states from a locally running workbench."""

import argparse
from pathlib import Path
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright


STATES = {
    "button": ("default", "interaction"),
    "input": ("validation",),
    "switch": ("states",),
    "select": ("open",),
    "dialog": ("drawer", "center"),
    "plugin-market-card": ("",),
    "orchis-observation-hero": ("running", "stopped"),
    "model-batch": ("ready", "loading", "empty", "error"),
    "agent-permission": ("request", "outside", "busy"),
    "agent-plan": ("ok", "failed"),
    "speech-templates": ("tts", "asr"),
    "virtual-actions": ("selected",),
    "action-status": ("idle", "loading", "success", "error"),
    "prompt-directory": ("selected",),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--port", type=int, default=18116)
    parser.add_argument("--style", choices=("orchis", "modern", "future-retro", "millennium"), default="orchis")
    parser.add_argument("--width", nargs="+", type=int, default=(390, 1440))
    parser.add_argument("--item", nargs="+", choices=STATES, default=list(STATES))
    options = parser.parse_args()
    options.output.mkdir(parents=True, exist_ok=True)
    origin = f"http://127.0.0.1:{options.port}"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        for width in options.width:
            with browser.new_context(viewport={"width": width, "height": 800}, reduced_motion="reduce") as context:
                context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
                page = context.new_page()
                for item in options.item:
                    for state in STATES[item]:
                        for mode in ("light", "dark"):
                            params = urlencode(dict(item=item, state=state, style=options.style, mode=mode))
                            page.goto(f"{origin}/component-preview.html?{params}", wait_until="networkidle")
                            page.locator(f'html.{mode} [data-workbench-preview="{item}"]').wait_for(state="visible")
                            page.evaluate("document.fonts.ready")
                            path = options.output / f"{options.style}-{mode}-{width}-{item}-{state or 'default'}.png"
                            page.screenshot(path=path, animations="disabled", full_page=True)
                            print(path)


if __name__ == "__main__":
    main()
