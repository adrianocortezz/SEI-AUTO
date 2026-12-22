"""Build and smoke-test the committed offline distribution. MIT, AI-assisted."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import venv
from zipfile import ZipFile, ZIP_DEFLATED


def run(*args, cwd=None, data=None):
    result = subprocess.run(args, cwd=cwd, input=data, text=True, check=True,
                            stdout=subprocess.PIPE, timeout=120)
    return result.stdout.strip()


def check(condition):
    if not condition:
        raise RuntimeError("Distribution check failed")


def verify_install(folder, wheel, version):
    env = folder / "environment"
    venv.EnvBuilder(with_pip=True).create(env)
    scripts = env / ("Scripts" if os.name == "nt" else "bin")
    python = scripts / ("python.exe" if os.name == "nt" else "python")
    run(python, "-m", "pip", "install", "--no-index", "--no-deps", wheel, cwd=folder)
    rows = json.loads(run(scripts / "sei-auto", "examples/prazos.csv", "--hoje", "2026-12-01", cwd=folder))
    check(len(rows) == 4 and rows[0]["status"] == "atrasado")
    exported = run(scripts / "sei-auto", "examples/prazos.csv", "--hoje", "2026-12-01", "--quadro", cwd=folder)
    check(json.loads(exported) == json.loads((folder / "examples/quadro.json").read_text(encoding="utf8")))
    report = (folder / "examples/indicators.json").read_text(encoding="utf8")
    check(json.loads(run(scripts / "sei-auto-report", cwd=folder, data=report))["overdue_or_due"] == 2)
    pair = json.dumps([json.loads(report)] * 2)
    compared = run(scripts / "sei-auto-report", "--comparar", "--percentuais", cwd=folder, data=pair)
    check(json.loads(compared)["records_delta"] == 0 and json.loads(compared)["favorites_pct"] == 20)
    metadata = json.loads(run(scripts / "sei-auto-export", "n8n", cwd=folder))[0]["json"]
    check(metadata["sei_access"] is False and metadata["external_publishing"] is False)
    prompt = json.loads(run(scripts / "sei-auto-export", "gemini", cwd=folder))
    check(json.dumps(metadata) in prompt["contents"][0]["parts"][0]["text"])
    messages = [
        dict(id=1, method="initialize", params=dict(clientInfo=dict(name="test", version="1"),
                                                   protocolVersion="2025-06-18", capabilities={})),
        dict(method="notifications/initialized"),
        dict(id=2, method="tools/call", params=dict(name="sei_capabilities")),
    ]
    wire = "".join(json.dumps(dict(jsonrpc="2.0", **m)) + "\n" for m in messages)
    init, call = map(json.loads, run(scripts / "sei-auto-mcp", cwd=folder, data=wire).splitlines())
    check(init["result"]["serverInfo"]["version"] == version)
    check(json.loads(call["result"]["content"][0]["text"]) == metadata)


def build(folder):
    head = run("git", "rev-parse", "HEAD")
    check(not run("git", "status", "--porcelain"))
    source = folder / "source.zip"
    run("git", "archive", "--format=zip", "-o", source, head)
    tree = folder / "source"
    with ZipFile(source) as archive:
        archive.extractall(tree)
    run(sys.executable, "-m", "unittest", "discover", "-s", "tests", cwd=tree)
    tests = run("node", "tests/core.test.mjs", cwd=tree)
    version = json.loads((tree / "extension/manifest.json").read_text())["version"]
    check(set(json.loads((tree / "extension/manifest.json").read_text())) == {"manifest_version", "name", "version", "action"})
    run(sys.executable, "-m", "pip", "wheel", "--no-build-isolation", "--no-deps",
        "--no-index", "-w", folder, ".", cwd=tree)
    wheel = folder / f"sei_auto-{version}-py3-none-any.whl"
    extension = folder / "extension.zip"
    with ZipFile(extension, "w", ZIP_DEFLATED) as archive:
        for path in sorted((tree / "extension").iterdir()):
            check(path.name in {"manifest.json", "core.mjs", "popup.mjs", "session.mjs", "popup.html", "popup.css"})
            archive.write(path, path.name)
        archive.write(tree / "LICENSE", "LICENSE")
    bundle = folder / "history.bundle"
    run("git", "bundle", "create", bundle, "HEAD")
    run("git", "bundle", "verify", bundle)
    check(run("git", "bundle", "list-heads", bundle).split()[0] == head)
    archive_path = folder / f"SEI-AUTO-{version}.zip"
    files = [source, wheel, extension, bundle]
    with ZipFile(archive_path, "w", ZIP_DEFLATED) as archive:
        for file in files:
            archive.write(file, file.name)
        for name in ["README.md", "LICENSE", "docs/V1.md", "docs/progressiva.md", "specs/progressiva.md", "examples/prazos.csv", "examples/quadro.json",
                     "examples/v4.json", "examples/v5.json", "examples/board-v4.json", "examples/board-v5.json", "examples/indicators.json"]:
            archive.write(tree / name, name)
        archive.writestr("VALIDATION.txt", f"{head}\nPython {sys.version}\n{tests}\n")
        archive.writestr("SHA256SUMS", "".join(
            f"{hashlib.sha256(archive.read(n)).hexdigest()}  {n}\n" for n in archive.namelist()))
    extracted = folder / "verified"
    with ZipFile(archive_path) as archive:
        check(archive.testzip() is None)
        archive.extractall(extracted)
    for line in (extracted / "SHA256SUMS").read_text().splitlines():
        digest, name = line.split("  ")
        check(hashlib.sha256((extracted / name).read_bytes()).hexdigest() == digest)
    verify_install(extracted, extracted / wheel.name, version)
    output = Path("dist") / version
    output.mkdir(parents=True, exist_ok=True)
    for file in files + [archive_path]:
        (output / file.name).write_bytes(file.read_bytes())
    print(head, output / archive_path.name, hashlib.sha256(archive_path.read_bytes()).hexdigest())


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        build(Path(directory).resolve())
