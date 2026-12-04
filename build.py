# Atualiza a cópia do script embutida no index.html.
# Uso: python build.py   (rode dentro desta pasta, depois de editar game/script.rpy)
from pathlib import Path
import hashlib

here = Path(__file__).resolve().parent
script = (here / "game" / "script.rpy").read_text(encoding="utf-8-sig")
script = script.replace("</script", "<\\/script")  # segurança dentro do HTML
html = (here / "template.html").read_text(encoding="utf-8").replace("%%SCRIPT%%", script.replace("\r\n", "\n"))
# versão no nome do engine.js para o celular não usar uma cópia velha guardada em cache
ver = hashlib.sha1((here / "engine.js").read_bytes()).hexdigest()[:8]
html = html.replace('src="engine.js"', 'src="engine.js?v=' + ver + '"')
gver = hashlib.sha1((here / "grito.js").read_bytes()).hexdigest()[:8]
html = html.replace('src="grito.js"', 'src="grito.js?v=' + gver + '"')
(here / "index.html").write_text(html, encoding="utf-8")
print("index.html atualizado.")
