# Os 8 estilos da linha de frases, num lugar só: gera o rascunho (frases.json, para o
# render.cjs) e o trecho do seed (frases.sql).
import json, sys
TINTAS = {"preto": "creme-quente", "branco": "verde-escuro", "creme": "verde-escuro"}
PECAS = ["camiseta-regular","camiseta-oversized","camiseta-dry-fit","camiseta-basica-feminina","camiseta-baby-look","moletom","moletom-capuz","jaqueta-bomber"]
def estilo(slug, nome, camada, max_, caixa, proporcao=0.78, posicao='costas', grande=True, exemplo='Sua frase aqui'):
    c = {"versao": 1, "linha": "frase", "proporcao": proporcao, "posicao": posicao}
    if grande: c["tamanho"] = "grande"
    c["camadas"] = [dict({"tipo": "frase", "campo": "nome"}, **camada)]
    c["campos"] = [{"chave": "nome", "rotulo": "Sua frase", "max": max_, "caixa": caixa, "frase": True, "exemplo": exemplo}]
    c["tintas"] = TINTAS
    c["pecas_permitidas"] = PECAS
    c["logo_peito"] = posicao == 'costas'
    return slug, {"nome": nome, "config": c}
# Nas costas, a frase começa 220 abaixo do alto da estampa (uns 8 cm na peça): colada no
# alto, ela ficava perto demais da nuca (pedido do Lucas, 30/11/2026; os 8 cm, 01/12/2026).
ESTILOS = [
  estilo('frase-impacto', 'Impacto', {"fonte": "titulo", "modo": "bloco", "x": 500, "topo": 220, "largura": 1000, "altura": 1062, "linhas_max": 6, "tamanho_maximo": 760, "entrelinha": 0.17}, 60, 'alta'),
  estilo('frase-classico', 'Clássico', {"fonte": "destaque-italico", "modo": "linhas", "x": 500, "topo": 260, "largura": 1000, "altura": 760, "linhas_max": 4, "tamanho_maximo": 270, "entrelinha": 1.0}, 60, 'livre'),
  estilo('frase-college', 'College', {"fonte": "colegial", "modo": "arco", "x": 500, "topo": 250, "largura": 1000, "altura": 760, "linhas_max": 2, "tamanho_maximo": 330, "curva": 95, "segunda": 0.62, "contorno": {"folga": 0.075, "linha": 0.055}}, 40, 'alta'),
  estilo('frase-gotico', 'Gótico', {"fonte": "gotica", "modo": "linhas", "x": 500, "topo": 240, "largura": 1000, "altura": 820, "linhas_max": 4, "tamanho_maximo": 330, "entrelinha": 0.98}, 60, 'livre'),
  estilo('frase-retro', 'Retrô', {"fonte": "script", "modo": "linhas", "x": 500, "topo": 310, "largura": 900, "altura": 620, "linhas_max": 3, "tamanho_maximo": 330, "entrelinha": 0.92, "giro": -6, "traco": {"arquivo": "/designs/frases/traco-retro.svg", "proporcao": 10.117, "sobra": 0.02, "desce": 0.1}}, 40, 'livre'),
  estilo('frase-pixel', 'Pixel', {"fonte": "bitmap", "modo": "linhas", "x": 500, "topo": 250, "largura": 1000, "altura": 760, "linhas_max": 4, "tamanho_maximo": 150, "entrelinha": 1.3}, 40, 'alta'),
  estilo('frase-manuscrito', 'Manuscrito', {"fonte": "pincel", "modo": "linhas", "x": 500, "topo": 300, "largura": 940, "altura": 800, "linhas_max": 4, "tamanho_maximo": 300, "entrelinha": 1.05, "giro": -4}, 60, 'livre'),
  estilo('frase-minimo', 'Mínimo', {"fonte": "maquina", "modo": "linhas", "x": 500, "topo": 150, "largura": 1000, "altura": 240, "linhas_max": 3, "tamanho_maximo": 64, "entrelinha": 1.5, "traco_fica": True}, 60, 'baixa', proporcao=2.5, posicao='frente', grande=False),
]
json.dump(dict(ESTILOS), open(sys.argv[1] if len(sys.argv) > 1 else 'frases.json', 'w'), ensure_ascii=False, indent=1)
print(len(ESTILOS), 'estilos')
