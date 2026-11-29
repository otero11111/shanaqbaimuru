# Atualiza a cópia do script embutida no index.html.
# Uso: python build.py   (rode dentro desta pasta, depois de editar game/script.rpy)
from pathlib import Path

here = Path(__file__).resolve().parent
script = (here / "game" / "script.rpy").read_text(encoding="utf-8-sig")
script = script.replace("</script", "<\\/script")  # segurança dentro do HTML
html = (here / "template.html").read_text(encoding="utf-8").replace("%%SCRIPT%%", script.replace("\r\n", "\n"))
(here / "index.html").write_text(html, encoding="utf-8")
print("index.html atualizado.")
