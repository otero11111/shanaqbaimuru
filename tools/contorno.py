# Adiciona um contorno branco em volta do contorno preto dos sprites.
#
# Uso (dentro da pasta do projeto):
#   python tools/contorno.py game/images/sprites/originais/shamhat_*.png --saida game/images/sprites
#   python tools/contorno.py imagem.png --largura 4 --cor 255,255,255
#
# Sem --saida, a imagem é sobrescrita. Requer Pillow e numpy (pip install pillow numpy).
import argparse
import math
from pathlib import Path

import numpy as np
from PIL import Image


def adicionar_contorno(img, largura=4, cor=(255, 255, 255)):
    """Devolve uma cópia da imagem com um contorno de `largura` px na cor `cor`
    em volta de tudo que não é transparente. As bordas ficam suavizadas."""
    img = img.convert("RGBA")
    m = math.ceil(largura) + 1
    # margem extra para o contorno não ser cortado na borda da imagem
    base = Image.new("RGBA", (img.width + 2 * m, img.height + 2 * m), (0, 0, 0, 0))
    base.paste(img, (m, m))
    alfa = np.asarray(base, dtype=np.float32)[..., 3] / 255.0
    alfa[alfa < 0.25] = 0  # ignora sujeirinhas quase transparentes
    h, w = alfa.shape
    contorno = np.zeros_like(alfa)
    for dy in range(-m, m + 1):
        for dx in range(-m, m + 1):
            peso = min(1.0, max(0.0, largura + 0.5 - math.hypot(dx, dy)))
            if peso <= 0:
                continue
            desl = np.zeros_like(alfa)
            desl[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = \
                alfa[max(-dy, 0):h - max(dy, 0), max(-dx, 0):w - max(dx, 0)]
            np.maximum(contorno, desl * peso, out=contorno)
    camada = np.zeros((h, w, 4), dtype=np.uint8)
    camada[..., :3] = cor
    camada[..., 3] = np.round(contorno * 255).astype(np.uint8)
    fundo = Image.fromarray(camada, "RGBA")
    fundo.alpha_composite(base)
    return fundo.crop((m, m, m + img.width, m + img.height))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("imagens", nargs="+")
    p.add_argument("--largura", type=float, default=4)
    p.add_argument("--cor", default="255,255,255", help="R,G,B")
    p.add_argument("--saida", help="pasta de saída (padrão: sobrescreve)")
    a = p.parse_args()
    cor = tuple(int(c) for c in a.cor.split(","))
    for caminho in map(Path, a.imagens):
        destino = Path(a.saida) / caminho.name if a.saida else caminho
        adicionar_contorno(Image.open(caminho), a.largura, cor).save(destino, optimize=True)
        print(caminho, "->", destino)


if __name__ == "__main__":
    main()
