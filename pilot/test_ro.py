"""Offline Chromium harness. Intercept every request, simulate the MV3 API."""
from pathlib import Path
import json
import os
import shutil
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

origin = "https://sei.sistemas.ro.gov.br"
valid = origin + "/sei/controlador.php?acao=procedimento_controlar"
root = Path(__file__).resolve().parents[1]
version = json.loads((root / "extension/manifest.json").read_text())["version"]
with ZipFile(root / f"dist/SEI-AUTO-RO-{version}.zip") as z:
    files = {name: z.read(name) for name in z.namelist()}
manifest = json.loads(files["manifest.json"])
assert manifest["permissions"] == ["activeTab", "scripting"]
assert not {"host_permissions", "content_scripts", "background"} & manifest.keys()


def intercept(route):
    name = route.request.url.split("/")[-1]
    if route.request.url == "https://popup.invalid/" + name and name in files:
        mime = {"mjs": "text/javascript", "html": "text/html", "css": "text/css"}
        route.fulfill(body=files[name], content_type=mime[name.split(".")[-1]] + "; charset=utf-8")
    else:
        route.fulfill(body="<html></html>", content_type="text/html")


with sync_playwright() as pw:
    executable = pw.chromium.executable_path if os.getenv("CI") else shutil.which("chromium")
    browser = pw.chromium.launch(executable_path=executable)
    context = browser.new_context(service_workers="block")
    context.route("**/*", intercept)
    popup = context.new_page()
    popup.goto("https://popup.invalid/popup.html")
    for url in [origin + "/sip/login.php", valid + "&acao=x", valid.replace("https:", "http:"),
                valid.replace("gov.br", "gov.br.invalid"), valid.replace("controlador", "outro")]:
        popup.evaluate("""url => {
          window.calls = 0;
          chrome.tabs = {query:async()=>[{url,id:1}]};
          chrome.scripting = {executeScript:async()=>{window.calls++; return []}};
        }""", url)
        popup.click("#ro-check")
        popup.click("#ro-count")
        assert popup.evaluate("window.calls") == 0
        assert "Controle de Processos" in popup.inner_text("#ro-status")
    page = context.new_page()
    page.goto(valid)
    function = popup.evaluate("async () => (await import('./ro.mjs')).inspectStructure.toString()")
    for i in range(4):
        html = ('<table id="tblProcessosRecebidos"><tr><td>PRIVATE</td></tr></table>' if i & 1 else "")
        html += '<table id="tblProcessosGerados"></table>' if i & 2 else ""
        page.set_content(html)
        result = page.evaluate("(" + function + ")()")
        assert result == dict(received=bool(i & 1), generated=bool(i & 2))
    page.set_content('<input type="password">')
    assert page.evaluate("(" + function + ")()") is None
    popup.evaluate("""([url,result]) => {
      chrome.tabs = {query:async()=>[{url,id:1}]};
      chrome.scripting = {executeScript:async opts => {
        if (opts.target.tabId !== 1 || opts.target.frameIds[0] !== 0 || opts.world !== 'ISOLATED')
          throw Error();
        return [{frameId:0,result}];
      }};
    }""", [valid, result])
    popup.click("#ro-check")
    assert popup.inner_text("#ro-status").count("presente") == 2
    count = "(" + function + ")(null,true)"
    assert page.evaluate(count) is None
    link = '<a href="#">0000.000001/2026-01</a>'
    received = '<table id="tblProcessosRecebidos"><tr><th>Processos</th></tr>'
    generated = '<table id="tblProcessosGerados"><thead><tr><th>Processos</th></tr></thead>'
    page.set_content(received + f'<tr><td>{link}{link}</td></tr><tr hidden><td>PRIVATE</td></tr></table>'
                     + generated + '<tr><td><a><span>00000.000002/2026-02</span></a></td></tr></table>')
    totals = page.evaluate(count)
    assert totals == dict(received=1, generated=1, uniqueReceived=1, uniqueGenerated=1, shared=0)
    second = link.replace("000001","000002")
    row = f"<tr><td>{link}</td></tr>"
    page.set_content(received + row * 2 + "</table>" + generated + row +
                     f"<tr><td>{second}</td></tr></table>")
    totals = page.evaluate(count)
    assert totals == dict(received=2, generated=2, uniqueReceived=1, uniqueGenerated=2, shared=1)
    page.set_content((received + row + "</table>") * 2)
    assert page.evaluate(count)["received"] == "unknown"
    popup.evaluate("""result => {
      chrome.scripting.executeScript = async opts => {
        if (opts.args[0] !== null || opts.args[1] !== true) throw Error();
        return [{frameId:0,result}];
      };
    }""", totals)
    popup.click("#ro-count")
    status = popup.inner_text("#ro-status")
    assert "Recebidos · linhas 2 · distintos 1 · repetições 1" in status
    assert "Nas duas tabelas · 1" in status and "Total sem duplicidade · 2" in status
    for invalid in [dict(shared=2),dict(uniqueReceived=0),dict(received="PRIVATE")]:
        popup.evaluate("result => {chrome.scripting.executeScript = async () => [{frameId:0,result}]}", totals | invalid)
        popup.click("#ro-count")
        assert "Verificação indisponível" in popup.inner_text("#ro-status")
    for body, expected in [("", 0), (link + second, "unknown"), ("PRIVATE", "unknown"), (link * 21, "limit"),
                           (f"<span hidden>{link}</span>", "unknown")]:
        row = f"<tr><td>{body}</td></tr>" if body else ""
        page.set_content(received + row + "</table>")
        partial = page.evaluate(count)
        assert partial == dict(received=expected, generated=None, uniqueReceived=0 if expected == 0 else None,
                               uniqueGenerated=None, shared=None)
        popup.evaluate("result => {chrome.scripting.executeScript = async () => [{frameId:0,result}]}", partial)
        popup.click("#ro-count")
        assert "Total indisponível" in popup.inner_text("#ro-status")
    page.set_content(received + "<tr><td>x</td></tr>" * 500 + "</table>")
    assert page.evaluate(count)["received"] == "limit"
    browser.close()
    print("RO pilot passed with intercepted pages and simulated MV3 APIs")
