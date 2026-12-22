"""CI only. Exercise real activeTab in a disposable Xvfb display. MIT, AI-assisted."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

CONTROL = "https://sei.sistemas.ro.gov.br/sei/controlador.php?acao=procedimento_controlar"
OTHER = "https://other.invalid/"
TABLES = '<table id="tblProcessosRecebidos"><tr><td>PRIVATE</td></tr></table><table id="tblProcessosGerados"></table>'


def wait_for(probe, label):
    end = time.monotonic() + 8
    while time.monotonic() < end:
        value = probe()
        if value:
            return value
        time.sleep(0.1)
    raise AssertionError(label)


def check_popup(observer, selector="#ro-check"):
    subprocess.run(["xdotool", "key", "alt+shift+s"], check=True, timeout=5)
    popup = "chrome.extension.getViews({type:'popup'})[0]"
    wait_for(lambda: observer.evaluate(
        f"Boolean({popup}?.document.querySelector('{selector}')?.onclick)"
    ), "No ready action popup")
    observer.evaluate(f"{popup}.document.querySelector('{selector}').click()")
    result = wait_for(lambda: observer.evaluate(
        f"!{popup}?.document.querySelector('{selector}')?.disabled && "
        f"{popup}?.document.querySelector('#ro-status')?.value"
    ), "No diagnostic result")
    observer.evaluate(f"{popup}.close()")
    wait_for(lambda: observer.evaluate(f"!{popup}"), "Popup did not close")
    return result


def run(folder, profile):
    version = json.loads(Path("extension/manifest.json").read_text())["version"]
    with ZipFile(f"dist/SEI-AUTO-RO-{version}.zip") as archive:
        archive.extractall(folder)
    digest = hashlib.sha256(folder.encode()).hexdigest()[:32]
    identifier = "".join(chr(97 + int(c,16)) for c in digest)
    with sync_playwright() as pw:
        ctx = pw.chromium.launch_persistent_context(
            profile, channel="chromium", headless=False,
            args=[f"--disable-extensions-except={folder}", f"--load-extension={folder}"])
        try:
            observer = ctx.new_page()
            observer.goto(f"chrome-extension://{identifier}/popup.html")
            assert observer.evaluate("chrome.runtime.id") == identifier
            tab = ctx.new_page()
            def intercept(route):
                if route.request.url == CONTROL:
                    route.fulfill(content_type="text/html", body=TABLES)
                elif route.request.url == OTHER:
                    route.fulfill(content_type="text/html", body="<p>Other origin</p>")
                else:
                    route.abort()
            ctx.route("**/*", intercept)
            tab.goto(CONTROL)
            tab.bring_to_front()
            def visible():
                return observer.evaluate("""async () => {
                    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
                    return !!tab?.url;
                }""")
            assert not visible(), "Unexpected access before activation"
            assert check_popup(observer) == "Tabela de recebidos presente. Tabela de gerados presente."
            assert visible(), "Missing temporary access"
            tab.set_content(TABLES.replace("PRIVATE", "<a>0000.000001/2026-01</a>"))
            assert "Recebidos · linhas 1 · distintos 1" in check_popup(observer, "#ro-count")
            tab.set_content('<input type="password">' + TABLES)
            assert check_popup(observer).startswith("Abra Controle de Processos")
            tab.goto(OTHER)
            assert not visible(), "Access persisted after cross-origin navigation"
            print("Chromium action, activeTab, isolated table check, password rejection and revocation passed")
        finally:
            ctx.close()


if __name__ == "__main__":
    if os.environ.get("GITHUB_ACTIONS") != "true" or not os.environ.get("DISPLAY"):
        raise SystemExit("Requires a disposable GitHub Actions Xvfb display")
    with tempfile.TemporaryDirectory() as folder, tempfile.TemporaryDirectory() as profile:
        run(folder, profile)
