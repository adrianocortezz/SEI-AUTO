"""Optional Chromium test, run from repository root."""
import shutil
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

path = str(Path("extension").resolve())
with tempfile.TemporaryDirectory() as profile, sync_playwright() as pw:
    context = pw.chromium.launch_persistent_context(
        profile, executable_path=shutil.which("chromium"), headless=True,
        )
    # Test the same module graph on loopback where extension loading is disabled.
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
    from functools import partial
    from threading import Thread
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=path))
    Thread(target=server.serve_forever, daemon=True).start()
    page = context.new_page()
    page.set_default_timeout(4000)
    page.goto(f"http://127.0.0.1:{server.server_port}/popup.html")
    page.locator("article").first.wait_for()
    page.locator("summary").first.click()
    for n in (4, 5):
        page.select_option("#profile", f"fixture-v{n}")
        page.set_input_files("#file", f"examples/v{n}.json")
        page.click("#load")
        page.wait_for_function("document.querySelector('#notice').textContent.startsWith('1 ') && !document.querySelector('#load').disabled")
    page.fill("article input", "ABC")
    page.click("article button")
    page.check("#only")
    page.fill("#query", "abc")
    assert page.locator("article").count() == 1
    page.set_input_files("#file", dict(name="x.json", mimeType="application/json",
        buffer=b'{"rows":[{"id":"Z","title":"<img>","state":"active"}]}'))
    page.click("#load")
    page.get_by_text("Z · <img>").wait_for()
    assert not page.locator("img").count()
    context.close()
    server.shutdown()
    server.server_close()
