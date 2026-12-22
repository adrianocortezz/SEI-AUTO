"""Build an isolated RO pilot without modifying the offline manifest."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
base = root / "extension"
manifest = json.loads((base / "manifest.json").read_text())
manifest.update(name="SEI-AUTO · Piloto RO", permissions=["activeTab", "scripting"])
manifest["commands"] = {"_execute_action": {"suggested_key": {"default": "Alt+Shift+S"}}}
html = (base / "popup.html").read_text(encoding="utf-8")
html = html.replace("</head>", '<script type="module" src="ro.mjs"></script></head>')
html = html.replace("<h1>SEI-AUTO</h1>", """<h1>SEI-AUTO · Piloto RO</h1>
<p>Diagnóstico local da estrutura da aba ativa. Não importa processos.</p>
<button id="ro-check">Verificar tabelas do SEI/RO</button>
<button id="ro-count">Contar linhas visíveis do SEI/RO</button>
<output id="ro-status" role="status"></output>""")
output = root / "dist" / f"SEI-AUTO-RO-{manifest['version']}.zip"
output.parent.mkdir(exist_ok=True)
with ZipFile(output, "w", ZIP_DEFLATED) as archive:
    archive.writestr("manifest.json", json.dumps(manifest, indent=2))
    archive.writestr("popup.html", html)
    for name in ("popup.css", "popup.mjs", "session.mjs", "core.mjs"):
        archive.write(base / name, name)
    archive.write(root / "pilot/ro.mjs", "ro.mjs")
    archive.write(root / "LICENSE", "LICENSE")
    archive.write(root / "pilot/README.md", "README.md")
