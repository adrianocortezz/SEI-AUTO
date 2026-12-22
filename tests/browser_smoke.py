"""Run from repository root. Default is a local HTTP test, --mv3 requires test Chromium."""
import argparse
from functools import partial
import hashlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


def exercise(page):
    page.locator("article").first.wait_for()
    page.click("#documents > summary")
    page.click("#makeRef")
    page.select_option("#sourceRow", "B2")
    page.click("#goRef")
    expect(page.locator("#sourceRow")).to_have_value("A1")
    page.fill("#recordRef", "https://example.invalid")
    page.click("#goRef")
    expect(page.locator("#refStatus")).to_contain_text("não encontrada")
    expect(page.locator("#sourceRow")).to_have_value("A1")
    page.click("#documents > summary")
    page.click("#assignments summary")
    for path, message in [
        ("examples/atribuicoes1.json", "Referência criada"),
        ("examples/v5.json", "Lista inválida"),
        ("examples/atribuicoes2.json", "Novas atribuições · 1"),
        ("examples/atribuicoes2.json", "Novas atribuições · 0"),
    ]:
        page.set_input_files("#assignmentFile", path)
        page.click("#compareAssignments")
        expect(page.locator("#assignmentStatus")).to_contain_text(message)
    page.click("#clearAssignments")
    expect(page.locator("#assignmentStatus")).to_have_text("Referência descartada.")
    page.click("#assignments summary")
    page.get_by_label("Marcador A1", exact=True).select_option("Urgente")
    page.select_option("#group", "marker")
    expect(page.locator("#board h2").first).to_have_text("Urgente · 1")
    page.select_option("#marker", "none")
    expect(page.locator("article")).to_have_count(1)
    page.select_option("#marker", "Urgente")
    page.get_by_label("Marcador A1", exact=True).select_option("")
    expect(page.locator("article")).to_have_count(0)
    page.select_option("#marker", "")
    page.select_option("#group", "kanban")
    page.locator(".lanes").evaluate("grid => grid.scrollIntoView({block: 'center'})")
    page.locator('[data-state="active"] article').drag_to(page.locator('[data-state="closed"]'))
    expect(page.locator('[data-state="closed"] article')).to_have_count(1)
    page.select_option('[data-state="closed"] select', "active")
    expect(page.locator('[data-state="active"] article')).to_have_count(1)
    page.select_option("#group", "state")
    page.click("#files > summary")
    for n in (4, 5):
        page.select_option("#profile", f"fixture-v{n}")
        page.set_input_files("#file", f"examples/v{n}.json")
        page.click("#load")
        expect(page.locator("#load")).to_be_enabled()
        expect(page.locator("#notice")).to_have_text("1 registros importados")
    page.fill("article input", "ABC")
    page.click("article button[aria-pressed]")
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
    page.click("#overview summary")
    with page.expect_download() as report:
        page.click("#report")
    report_data = json.loads(report.value.path().read_bytes())
    assert report_data["counts"]["all"] == 1 and report_data["counts"]["atrasado"] is None
    page.click("#automation summary")
    with page.expect_download() as queue:
        page.click("#saveActions")
    assert json.loads(queue.value.path().read_bytes()) == [{"json": {"category": "sem_data", "count": 1}}]
    expect(page.locator("#metric-pending")).to_contain_text("· 1")
    page.check("#board details label input")
    expect(page.locator("#progress")).to_contain_text("1 de 1 (100%)")
    expect(page.locator("#metric-pending")).to_contain_text("· 0")
    page.click("button:text-is('Renomear')")
    page.fill("#change", "Descartar")
    page.click("#cancel")
    expect(page.locator("#board details label")).to_have_text("Verificar")
    page.click("button:text-is('Renomear')")
    page.fill("#change", "Conferir")
    page.click("#apply")
    expect(page.locator("#board details label")).to_have_text("Conferir")
    assert page.is_checked("#board details label input")
    page.uncheck("#board details label input")
    page.check("#pending")
    assert page.locator("article").count() == 1
    page.click("#batch")
    expect(page.locator("#preview")).to_contain_text('"Z"')
    page.fill("#change", "Teste")
    page.click("#cancel")
    assert page.input_value("article input") == ""
    page.click("#batch")
    page.fill("#change", "Teste")
    page.click("#apply")
    page.select_option("#group", "project")
    expect(page.locator("#board h2")).to_contain_text("Projeto Teste")
    page.click("article button:text-is('Editar título')")
    page.fill("#change", "<img> atualizado")
    page.click("#apply")
    expect(page.locator("article span")).to_have_text("Z · <img> atualizado")
    assert not page.locator("img").count()
    page.select_option("#theme", "dark")
    expect(page.locator("html")).to_have_css("color-scheme", "dark")
    page.select_option("#theme", "auto")
    page.fill("#query", "projeto:teste")
    page.check("#compact")
    page.click("#remember")
    page.fill("#change", "Fila")
    page.click("#apply")
    page.fill("#query", "id:outro")
    expect(page.locator("article")).to_have_count(0)
    page.uncheck("#compact")
    page.select_option("#views", "Fila")
    assert page.is_checked("#compact")
    expect(page.locator("article")).to_have_count(1)
    page.click("#documents summary")
    page.click("#dynamic summary")
    page.fill("#pattern", "{{id}} {{titulo}}")
    page.click("#previewPattern")
    expect(page.locator("#right")).to_have_value("Z <img> atualizado")
    expect(page.locator("#text")).to_have_value("")
    page.click("#insertPattern")
    expect(page.locator("#text")).to_have_value("Z <img> atualizado")
    page.fill("#pattern", "{{unknown}}")
    page.click("#insertPattern")
    expect(page.locator("#text")).to_have_value("Z <img> atualizado")
    page.fill("#right", "")
    page.click("#dynamic summary")
    page.fill("#text", "Prefixo ")
    page.click("#insert")
    assert page.input_value("#text").startswith("Prefixo Z — <img> atualizado")
    page.emulate_media(media="print")
    assert not page.locator("main").is_visible()
    page.emulate_media(media="screen")
    for name, text in [("Ação", "Um"), ("B", "Dois")]:
        page.fill("#name", name)
        page.fill("#text", text)
        page.click("#save")
    page.locator("#index button:text-is('Mover')").first.click()
    page.fill("#change", "Atas/Anual")
    page.click("#apply")
    expect(page.locator("#printPacket")).to_be_disabled()
    page.locator("#index button:text-is('Vincular ao registro')").first.click()
    expect(page.locator("#processTree summary")).to_have_text(["Atas","Anual"])
    page.click("#packet summary")
    expect(page.locator("#packetList")).to_have_text("1. Ação")
    page.click("#library summary")
    with page.expect_download() as library:
        page.click("#exportLibrary")
    payload = library.value.path().read_bytes()
    assert all("owner" not in item for item in json.loads(payload)["documents"])
    page.set_input_files("#libraryFile", dict(name="library.json", mimeType="application/json", buffer=payload))
    page.click("#mergeLibrary")
    expect(page.locator("#libraryStatus")).to_have_text("Novos documentos · 0")
    page.click("#library summary")
    page.click("#index button:text-is('Vincular ao registro')")
    page.emulate_media(media="print")
    packet = page.evaluate("""() => {
      const original = window.print;
      let result;
      try {
        window.print = () => {
          const pages = document.querySelectorAll('#paper span');
          result = [pages.length,pages[0].textContent,pages[1].textContent,getComputedStyle(pages[1]).breakBefore];
        };
        document.querySelector('#printPacket').click();
        return result;
      } finally { window.print = original; }
    }""")
    assert packet == [2,"Z · 1/2 · Ação\n\nUm","Z · 2/2 · B\n\nDois","page"]
    expect(page.locator("#paper")).to_be_empty()
    page.emulate_media(media="screen")
    page.locator("#index button:text-is('Desvincular')").last.click()
    page.click("#packet summary")
    page.click("#processTree button")
    assert page.input_value("#left") == "Um"
    page.select_option("#folders", "Atas")
    expect(page.locator("#index .entry")).to_have_count(1)
    page.select_option("#folders", "")
    page.fill("#search", "um acao")
    assert page.locator("#index .entry").count() == 1
    page.click("#index button:text-is('Original')")
    page.click("#index button:text-is('Editar')")
    page.fill("#revision", "  Novo\ntexto  ")
    page.click("#apply")
    assert not page.locator("#index .entry").count()
    page.fill("#search", "novo atas")
    page.click("#index button:text-is('Revisão')")
    assert page.input_value("#right") == "  Novo\ntexto  "
    page.fill("#search", "dois")
    page.click("#index button:text-is('Revisão')")
    page.click("#compare")
    assert "− Um  + Dois" in page.inner_text("#diff")
    with page.expect_download() as full:
        page.click("#backupFull")
    backup_v2 = full.value.path().read_bytes()
    assert json.loads(backup_v2)["views"][0]["name"] == "Fila"
    with page.expect_download() as download:
        page.click("#backup")
    backup = download.value.path().read_bytes()
    workspace = json.loads(backup)
    assert workspace["schema"] == "sei-auto.workspace.v1"
    assert workspace["documents"][0]["path"] == "Atas/Anual"
    assert workspace["rows"][0]["tasks"] == [{"title": "Conferir", "done": False}]
    page.set_input_files("#file", "examples/v4.json")
    page.click("#load")
    page.get_by_text("Importação recusada", exact=False).wait_for()
    assert page.locator("#index .entry").count() == 1
    assert page.locator("#board summary").inner_text().endswith("1")
    page.set_input_files("#file", "examples/v5.json")
    page.click("#load")
    page.get_by_text("X · Minuta sintética").wait_for()
    assert page.locator("#views option").count() == 1
    assert page.locator("#index .entry").count() == 0
    assert not page.input_value("#left") and not page.inner_text("#diff")
    assert page.locator("#board summary").inner_text().endswith("0")
    page.select_option("#profile", "workspace-v2")
    page.set_input_files("#file", dict(name="v2.json", mimeType="application/json", buffer=backup_v2))
    page.click("#load")
    expect(page.locator("#views option")).to_have_count(2)
    assert page.is_checked("#compact")
    page.select_option("#views", "Fila")
    assert page.input_value("#query") == "projeto:teste"
    page.select_option("#profile", "workspace-v1")
    page.set_input_files("#file", dict(name="copy.json", mimeType="application/json", buffer=backup))
    page.click("#load")
    expect(page.locator("article span")).to_have_text("Z · <img> atualizado")
    assert page.input_value("article input") == "Teste"
    assert page.locator("#index .entry").count() == 2
    assert not page.locator("img").count()
    workspace["documents"][-1]["path"] = "bad//path"
    page.set_input_files("#file", dict(name="broken.json", mimeType="application/json",
                                     buffer=json.dumps(workspace).encode()))
    page.click("#load")
    expect(page.locator("#notice")).to_contain_text("Importação recusada")
    assert page.locator("#index .entry").count() == 2
    assert page.locator("#board summary").inner_text().endswith("1")
    page.select_option("#profile", "fixture-v5")
    page.set_input_files("#file", "examples/v5.json")
    page.click("#load")
    page.get_by_text("X · Minuta sintética").wait_for()
    page.fill("#reference", "2024-02-28")
    page.fill(".due input", "2024-02-29")
    assert page.inner_text(".due output") == "Aguardando confirmação"
    page.get_by_role("button", name="Salvar prazo X", exact=True).click()
    assert page.inner_text(".due output") == "Próximo"
    page.fill("#query", "prazo:<1d")
    assert not page.locator("article").count()
    page.fill("#query", "prazo:<2d")
    assert page.locator("article").count() == 1
    page.fill("#query", "")
    page.fill("#warning", "0")
    assert page.inner_text(".due output") == "Em dia"
    page.fill("#reference", "2024-03-01")
    page.select_option("#urgency", "atrasado")
    assert page.inner_text(".due output") == "Atrasado"
    page.fill("#query", "inexistente")
    page.click("#metric-atrasado")
    assert page.input_value("#query") == ""
    expect(page.locator("article")).to_have_count(1)
    page.fill("#warning", "366")
    assert page.is_disabled("#metric-atrasado")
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
    data = {"rows": [dict(id=str(i),title="Exemplo",state="active") for i in range(1000)]}
    page.set_input_files("#file", dict(name="max.json", mimeType="application/json",
                                      buffer=json.dumps(data).encode()))
    page.click("#load")
    page.get_by_text("1000 registros importados").wait_for()
    assert page.input_value("#reference") == ""
    assert page.locator("article").count() == 50
    assert not page.is_checked("#compact")
    page.click("#markMany")
    expect(page.locator("#markPreview")).to_contain_text("1000 registros")
    page.click("#cancelMarks")
    assert page.is_disabled("#undoMarkers")
    page.click("#markMany")
    page.select_option("#targetMarker", "Urgente")
    page.click("#confirmMarks")
    page.select_option("#marker", "Urgente")
    expect(page.locator("#total")).to_contain_text("1000 resultados")
    page.click("#undoMarkers")
    expect(page.locator("#total")).to_contain_text("0 resultados")
    page.select_option("#marker", "")
    page.click("#moveMany")
    expect(page.locator("#affected")).to_contain_text("1000 registros")
    page.click("#cancelStates")
    assert page.is_disabled("#undoStates")
    page.click("#moveMany")
    page.select_option("#targetState", "closed")
    page.click("#commitStates")
    page.select_option("#filter", "active")
    expect(page.locator("article")).to_have_count(0)
    page.click("#undoStates")
    expect(page.locator("#total")).to_contain_text("1000 resultados")
    page.select_option("#filter", "")
    page.select_option("#sort", "-id")
    expect(page.locator("article span").first).to_have_text("999 · Exemplo")
    page.select_option("#sort", "due")
    page.locator("article input").first.fill("Projeto Saúde")
    page.click("#next")
    assert page.locator("article span").first.inner_text() == "50 · Exemplo"
    page.fill("#query", "saude exemplo")
    assert page.locator("article").count() == 1
    assert page.input_value("article input") == "Projeto Saúde"
    expect(page.locator("#metric-all")).to_have_text("Todos · 1000")
    expect(page.locator("#progress")).to_have_text("Nenhuma demanda cadastrada")
    page.fill("article input", "Outro")
    page.click("#batch")
    assert not page.locator("#editor").is_visible()
    assert not page.locator("article").count()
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
    page.click("#agenda summary")
    expect(page.locator("#month")).to_have_value("2026-12")
    page.click("#earlier")
    expect(page.locator("#calendarInfo")).to_contain_text("1 vencimento")
    page.click("#later")
    expect(page.locator("#calendarInfo")).to_contain_text("3 vencimentos")
    dates = page.locator("#days button:enabled")
    dates.first.press("ArrowRight")
    expect(dates.nth(1)).to_be_focused()
    dates.nth(1).press("End")
    expect(dates.last).to_be_focused()
    page.click("#nextDue")
    expect(page.locator("#query")).to_have_value("data:2026-12-01")
    with page.expect_download() as exported:
        page.click("#exportSchedule")
    assert len(json.loads(exported.value.path().read_bytes())["days"]) == 4
    page.locator("#days button:enabled").first.click()
    expect(page.locator("article")).to_have_count(1)
    page.click("#week")
    expect(page.locator("article")).to_have_count(2)
    page.click("#showAll")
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


def check_extension(pw, folder, pilot):
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["manifest_version"] == 3
    assert manifest.get("permissions", []) == (["activeTab", "scripting"] if pilot else [])
    assert "host_permissions" not in manifest
    # Chromium assigns unpacked extensions without a manifest key a path-based ID on Linux.
    digest = hashlib.sha256(str(folder).encode()).hexdigest()[:32]
    identifier = "".join(chr(97 + int(c, 16)) for c in digest)
    with tempfile.TemporaryDirectory() as profile:
        context = pw.chromium.launch_persistent_context(
            profile, channel="chromium", headless=True,
            args=[f"--disable-extensions-except={folder}", f"--load-extension={folder}"])
        try:
            page = context.new_page()
            page.set_default_timeout(10000)
            page.goto(f"chrome-extension://{identifier}/popup.html")
            assert page.evaluate("chrome.runtime.id") == identifier
            actual = page.evaluate("chrome.runtime.getManifest()")
            for field in ("name", "version", "manifest_version", "action"):
                assert actual[field] == manifest[field]
            assert sorted(actual.get("permissions", [])) == sorted(manifest.get("permissions", []))
            assert page.locator("#ro-check").count() == int(pilot)
            exercise(page)
            with context.expect_page() as opened:
                page.click("#desktop")
            desk = opened.value
            desk.set_default_timeout(7000)
            expect(desk.locator("#desktop")).to_be_hidden()
            expect(desk.locator("#metric-all")).to_have_text("Todos · 2")
            assert desk.evaluate("window.opener === null")
            desk.click("#files summary")
            desk.select_option("#profile", "prazos-v1")
            desk.set_input_files("#file", "examples/quadro.json")
            desk.click("#load")
            expect(desk.locator("#month")).to_have_value("2026-12")
            desk.click("#earlier")
            expect(desk.locator("#month")).to_have_value("2026-11")
            desk.click("#days button:enabled")
            expect(desk.locator("#query")).to_have_value("data:2026-11-30")
            expect(desk.locator("article")).to_have_count(1)
            desk.click("#showAll")
            expect(desk.locator("article")).to_have_count(4)
            desk.click("#later")
            expect(desk.locator("#month")).to_have_value("2026-12")
            assert desk.evaluate("document.documentElement.scrollWidth <= innerWidth")
            desk.close()
            print("MV3 popup passed", actual["name"], actual["version"])
        finally:
            context.close()


def check_loopback(pw):
    handler = partial(SimpleHTTPRequestHandler, directory=str(Path("extension").resolve()))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
            page = browser.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/popup.html")
            exercise(page)
            browser.close()
            print("Local HTTP popup passed")
        finally:
            server.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mv3", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        if args.mv3:
            check_extension(pw, Path("extension").resolve(), False)
            with tempfile.TemporaryDirectory() as folder:
                version = json.loads(Path("extension/manifest.json").read_text())["version"]
                pilot_zip = Path("dist") / f"SEI-AUTO-RO-{version}.zip"
                with ZipFile(pilot_zip) as archive:
                    archive.extractall(folder)
                check_extension(pw, Path(folder).resolve(), True)
        else:
            check_loopback(pw)
