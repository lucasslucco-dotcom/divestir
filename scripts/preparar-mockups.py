#!/usr/bin/env python3
"""Prepara o mockup de um design para o montador.

Enquanto a pessoa não manda a foto (ou não escreve a frase), as miniaturas dos designs
e a prévia mostram o mockup de cada design: a imagem conceito aprovada, com uma foto
ilustrativa (pedido do Lucas, 24 e 30/11/2026). Este script recorta a imagem em 4:5
pelo meio, reduz para 800 x 1000 e grava em public/designs/mockups/<slug>.jpg, que é
o endereço guardado em `miniatura_url` do design.

Uso: python3 scripts/preparar-mockups.py <imagem> <slug> [<imagem> <slug> ...]
"""
import sys
from pathlib import Path

from PIL import Image

DESTINO = Path(__file__).resolve().parent.parent / "public" / "designs" / "mockups"
LARGURA, ALTURA = 800, 1000


def preparar(origem: str, slug: str) -> None:
    imagem = Image.open(origem).convert("RGB")
    largura, altura = imagem.size
    # Corta a sobra de cima e de baixo (ou dos lados) para chegar em 4:5.
    if largura * ALTURA > altura * LARGURA:
        nova = round(altura * LARGURA / ALTURA)
        esquerda = (largura - nova) // 2
        imagem = imagem.crop((esquerda, 0, esquerda + nova, altura))
    else:
        nova = round(largura * ALTURA / LARGURA)
        topo = (altura - nova) // 2
        imagem = imagem.crop((0, topo, largura, topo + nova))
    imagem = imagem.resize((LARGURA, ALTURA), Image.LANCZOS)
    DESTINO.mkdir(parents=True, exist_ok=True)
    arquivo = DESTINO / f"{slug}.jpg"
    imagem.save(arquivo, quality=84, optimize=True, progressive=True)
    print(f"{slug}: {largura} x {altura} -> {arquivo.name} ({arquivo.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    pares = sys.argv[1:]
    if not pares or len(pares) % 2:
        sys.exit(__doc__)
    for origem, slug in zip(pares[::2], pares[1::2]):
        preparar(origem, slug)
