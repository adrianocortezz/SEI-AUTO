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
    page.click("#board summary")
    page.fill("#board details input", "Verificar")
    page.click("#board details button")
    page.check("#board details label input")
    page.uncheck("#board details label input")
    page.check("#pending")
    assert page.locator("article").count() == 1
    page.click("#documents summary")
    for name, text in [("Ação", "Um"), ("B", "Dois")]:
        page.fill("#name", name)
        page.fill("#text", text)
        page.click("#save")
    page.fill("#search", "um acao")
    assert page.locator("#index .entry").count() == 1
    page.click("#index button:text-is('Original')")
    page.fill("#search", "dois")
    page.click("#index button:text-is('Revisão')")
    page.click("#compare")
    assert "− Um  + Dois" in page.inner_text("#diff")
    page.set_input_files("#file", "examples/v4.json")
    page.click("#load")
    page.get_by_text("Importação recusada", exact=False).wait_for()
    assert page.locator("#index .entry").count() == 1
    assert page.locator("#board summary").inner_text().endswith("1")
    page.set_input_files("#file", "examples/v5.json")
    page.click("#load")
    page.get_by_text("X · Minuta sintética").wait_for()
    assert page.locator("#index .entry").count() == 0
    assert not page.input_value("#left") and not page.inner_text("#diff")
    assert page.locator("#board summary").inner_text().endswith("0")
    page.fill("#reference", "2024-02-28")
    page.fill(".due input", "2024-02-29")
    assert page.inner_text(".due output") == "Aguardando confirmação"
    page.get_by_role("button", name="Salvar prazo X", exact=True).click()
    assert page.inner_text(".due output") == "Próximo"
    page.fill("#warning", "0")
    assert page.inner_text(".due output") == "Em dia"
    page.fill("#reference", "2024-03-01")
    page.select_option("#urgency", "atrasado")
    assert page.inner_text(".due output") == "Atrasado"
    page.fill("#warning", "366")
    assert page.inner_text(".due output") == "Sem classificação"
    assert page.input_value("#urgency") == ""
    page.fill("#warning", "7")
    page.set_input_files("#file", "examples/v4.json")
    page.click("#load")
    page.get_by_text("Importação recusada", exact=False).wait_for()
    assert page.input_value(".due input") == "2024-02-29"
    page.fill(".due input", "")
    page.get_by_role("button", name="Salvar prazo X", exact=True).click()
    assert page.locator(".due input:invalid").count() == 1
    page.fill("#reference", "2024-03-02")
    assert page.input_value(".due input") == "2024-02-29"
    page.get_by_role("button", name="Remover prazo X", exact=True).click()
    assert page.inner_text(".due output") == "Sem vencimento"
    import json
    data = {"rows": [dict(id=str(i),title="Exemplo",state="active") for i in range(1000)]}
    page.set_input_files("#file", dict(name="max.json", mimeType="application/json",
                                      buffer=json.dumps(data).encode()))
    page.click("#load")
    page.get_by_text("1000 registros importados").wait_for()
    assert page.input_value("#reference") == ""
    assert page.locator("article").count() == 50
    page.locator("article input").first.fill("Projeto Saúde")
    page.click("#next")
    assert page.locator("article span").first.inner_text() == "50 · Exemplo"
    page.fill("#query", "saude exemplo")
    assert page.locator("article").count() == 1
    assert page.input_value("article input") == "Projeto Saúde"
    page.fill("#query", "")
    page.fill("#reference", "2024-12-31")
    page.locator(".due input").first.fill("2025-01-01")
    page.locator(".due button").first.click()
    page.select_option("#urgency", "proximo")
    assert page.locator("article").count() == 1
    assert not page.is_enabled("#next")
    page.select_option("#urgency", "")
    page.get_by_label("Vencimento 1", exact=True).fill("2025-01-02")
    page.get_by_role("button", name="Salvar prazo 1", exact=True).click()
    page.select_option("#urgency", "proximo")
    assert page.locator("article").count() == 2
    page.get_by_role("button", name="Remover prazo 0", exact=True).click()
    assert page.locator("article").count() == 1
    assert page.input_value(".due input") == "2025-01-02"
    assert page.input_value("#reference") == "2024-12-31"
    page.select_option("#profile", "prazos-v1")
    page.set_input_files("#file", "examples/quadro.json")
    page.click("#load")
    page.get_by_text("4 registros importados").wait_for()
    assert page.input_value("#reference") == "2026-12-01"
    assert page.locator(".due output").all_inner_texts() == ["Atrasado", "Vence hoje", "Próximo", "Em dia"]
    page.select_option("#urgency", "atrasado")
    page.fill("article input", "Projeto Alfa")
    page.set_input_files("#file", "examples/v5.json")
    page.click("#load")
    page.get_by_text("Importação recusada", exact=False).wait_for()
    assert page.input_value("article input") == "Projeto Alfa"
    assert page.input_value("#urgency") == "atrasado"
    assert page.input_value(".due input") == "2026-11-30"
    context.close()
    server.shutdown()
    server.server_close()
