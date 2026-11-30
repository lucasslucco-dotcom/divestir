// A frase livre da linha "Com a sua frase": a pessoa escreve o que quiser e o estilo
// (o design) monta. Aqui ficam a quebra em linhas, a escolha do tamanho e o desenho
// de cada jeito de montar (bloco, linhas e arco). As medidas da camada são em unidades
// da arte (1000 de largura), como no resto do molde.
import type { CriarTela, Fontes, ImagemDaArte } from './desenhar';
import type { CamadaFrase, FonteDoMolde } from './tipos';

type Fonte = Fontes[FonteDoMolde];

const css = (fonte: Fonte, px: number) =>
  `${fonte.estilo === 'italic' ? 'italic ' : ''}${fonte.peso ?? 400} ${px}px ${fonte.familia}`;

// Medidas de um texto com a letra a 1 unidade de tamanho: a largura da tinta e quanto
// ela começa à esquerda do ponto de partida.
type Medida = { largura: number; esquerda: number };
type Regua = {
  medir: (texto: string) => Medida;
  // Altura da maiúscula e da letra mais alta (b, d, l), em frações do tamanho.
  maiuscula: number;
  alta: number;
};

const BASE = 200;

function criarRegua(ctx: CanvasRenderingContext2D, fonte: Fonte): Regua {
  ctx.save();
  ctx.font = css(fonte, BASE);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const guardadas = new Map<string, Medida>();
  const cru = (texto: string) => ctx.measureText(texto);
  const maiuscula = cru('H').actualBoundingBoxAscent / BASE;
  const alta = Math.max(maiuscula, cru('Hbdfhkl').actualBoundingBoxAscent / BASE);
  ctx.restore();
  return {
    maiuscula,
    alta,
    medir(texto) {
      let m = guardadas.get(texto);
      if (!m) {
        ctx.save();
        ctx.font = css(fonte, BASE);
        const t = ctx.measureText(texto);
        ctx.restore();
        m = {
          largura: Math.max(0.01, (t.actualBoundingBoxLeft + t.actualBoundingBoxRight) / BASE),
          esquerda: t.actualBoundingBoxLeft / BASE,
        };
        guardadas.set(texto, m);
      }
      return m;
    },
  };
}

// As palavras da frase, com a marca de onde a quebra é obrigatória (a quebra de linha
// que a pessoa digitou e o " - ", que some e vira quebra).
type Palavra = { texto: string; quebraAntes: boolean };

export function palavrasDaFrase(frase: string, tracoFica = false): Palavra[] {
  // O Enter da pessoa sempre começa uma linha; o traço solto também, menos no estilo em
  // que ele fica escrito (o Mínimo).
  const pedacos = frase.split(tracoFica ? /\n/ : /\n| +- +/);
  const palavras: Palavra[] = [];
  for (const pedaco of pedacos) {
    const doPedaco = pedaco.split(' ').filter(Boolean);
    doPedaco.forEach((texto, i) => palavras.push({ texto, quebraAntes: i === 0 && palavras.length > 0 }));
  }
  return palavras;
}

// Todas as formas de quebrar as palavras em até "max" linhas, respeitando as quebras
// obrigatórias. Uma frase tem no máximo umas 15 palavras, então dá para ver todas.
// Com "soAsMarcadas", a quebra é só onde a pessoa marcou.
function quebras(palavras: Palavra[], max: number, soAsMarcadas = false): string[][] {
  const n = palavras.length;
  if (!n) return [];
  let obrigatorias = 0;
  for (let i = 1; i < n; i += 1) if (palavras[i].quebraAntes) obrigatorias |= 1 << (i - 1);
  const contar = (m: number) => {
    let c = 0;
    for (let v = m; v; v &= v - 1) c += 1;
    return c;
  };
  // Mais quebras obrigatórias do que linhas: as últimas se juntam.
  while (contar(obrigatorias) > max - 1) obrigatorias &= ~(1 << (31 - Math.clz32(obrigatorias)));
  const livres = Math.min(n - 1, 15);
  const saida: string[][] = [];
  for (let mascara = 0; mascara < 1 << livres; mascara += 1) {
    if ((mascara & obrigatorias) !== obrigatorias || contar(mascara) > max - 1) continue;
    if (soAsMarcadas && mascara !== obrigatorias) continue;
    const linhas: string[] = [];
    let atual = palavras[0].texto;
    for (let i = 1; i < n; i += 1) {
      if (i - 1 < livres && mascara & (1 << (i - 1))) {
        linhas.push(atual);
        atual = palavras[i].texto;
      } else atual += ` ${palavras[i].texto}`;
    }
    linhas.push(atual);
    saida.push(linhas);
  }
  return saida;
}

const TEM_ACENTO_EM_CIMA = /[̀-̌]/;
const acentoEmCima = (texto: string) => TEM_ACENTO_EM_CIMA.test(texto.normalize('NFD'));

// Uma linha pronta para pintar: o texto, o tamanho da letra e onde a base dela fica
// (em unidades da arte; "x" é onde a tinta começa).
type LinhaPronta = { texto: string; tamanho: number; x: number; base: number; largura: number };

// Mais uma linha só vale a pena se a letra crescer pelo menos isso.
const MAIS_LINHAS = 1.35;

// Linhas centralizadas do mesmo tamanho: o maior tamanho que cabe na caixa. Mais
// linhas só entram se a letra ficar bem maior.
function emLinhas(c: CamadaFrase, palavras: Palavra[], r: Regua): LinhaPronta[] {
  const passo = c.entrelinha ?? 1.12;
  const teto = c.tamanho_maximo ?? Infinity;
  let melhor: { linhas: string[]; tamanho: number } | null = null;
  // Quem marcou a quebra (com o traço ou pulando linha) decide as linhas.
  const marcada = palavras.some((p) => p.quebraAntes);
  for (const linhas of quebras(palavras, c.linhas_max, marcada)) {
    const larguras = linhas.map((l) => r.medir(l).largura);
    const maisLarga = Math.max(...larguras);
    const cabe = Math.min(c.largura / maisLarga, c.altura / ((linhas.length - 1) * passo + r.alta + 0.25), teto);
    // Uma linha bem mais curta que as outras (uma palavrinha sozinha) pesa contra.
    const tamanho = cabe * (Math.min(...larguras) < 0.45 * maisLarga ? 0.8 : 1);
    const vale =
      !melhor ||
      (linhas.length === melhor.linhas.length && tamanho > melhor.tamanho) ||
      (linhas.length > melhor.linhas.length && tamanho > melhor.tamanho * MAIS_LINHAS) ||
      (linhas.length < melhor.linhas.length && tamanho * MAIS_LINHAS >= melhor.tamanho);
    if (vale) melhor = { linhas, tamanho };
  }
  if (!melhor) return [];
  const { linhas } = melhor;
  const tamanho = Math.min(
    c.largura / Math.max(...linhas.map((l) => r.medir(l).largura)),
    c.altura / ((linhas.length - 1) * passo + r.alta + 0.25),
    teto,
  );
  return linhas.map((texto, i) => {
    const m = r.medir(texto);
    return {
      texto,
      tamanho,
      largura: m.largura * tamanho,
      x: c.x - (m.largura * tamanho) / 2 + m.esquerda * tamanho,
      base: c.topo + (r.alta + i * passo) * tamanho,
    };
  });
}

// Linhas empilhadas, cada uma esticada até a mesma largura (linha curta fica com a
// letra maior). Ganha a quebra que mais enche a caixa sem deixar uma linha gigante ao
// lado de uma miúda.
function emBloco(c: CamadaFrase, palavras: Palavra[], r: Regua): LinhaPronta[] {
  const respiro = c.entrelinha ?? 0.2;
  const teto = c.tamanho_maximo ?? Infinity;
  // O espaço acima de uma linha: o respiro entre as linhas ou, se ela tem acento em
  // cima (Ã, É), o que o acento pede (ele aproveita o respiro, não soma com ele).
  const folgaDeCima = (texto: string, tamanho: number, deCima: number | null) =>
    Math.max(
      deCima === null ? 0 : respiro * r.maiuscula * Math.min(tamanho, deCima),
      acentoEmCima(texto) ? 0.24 * r.maiuscula * tamanho : 0,
    );
  let melhor: { nota: number; linhas: { texto: string; tamanho: number }[]; altura: number } | null = null;
  for (const textos of quebras(palavras, c.linhas_max)) {
    const linhas = textos.map((texto) => ({ texto, tamanho: c.largura / r.medir(texto).largura }));
    const cortada = linhas.some((l) => l.tamanho > teto);
    for (const l of linhas) l.tamanho = Math.min(l.tamanho, teto);
    let altura = 0;
    linhas.forEach((l, i) => {
      altura += l.tamanho * r.maiuscula + folgaDeCima(l.texto, l.tamanho, i > 0 ? linhas[i - 1].tamanho : null);
    });
    const encolhe = Math.min(1, c.altura / altura);
    const tamanhos = linhas.map((l) => l.tamanho);
    const desnivel = Math.max(...tamanhos) / Math.min(...tamanhos);
    const nota = encolhe * encolhe * altura * (desnivel > 2 ? (2 / desnivel) ** 2 : 1) * (cortada ? 0.6 : 1);
    if (!melhor || nota > melhor.nota) melhor = { nota, linhas, altura };
  }
  if (!melhor) return [];
  const encolhe = Math.min(1, c.altura / melhor.altura);
  let y = c.topo;
  return melhor.linhas.map((l, i, todas) => {
    const tamanho = l.tamanho * encolhe;
    const m = r.medir(l.texto);
    y += tamanho * r.maiuscula + folgaDeCima(l.texto, tamanho, i > 0 ? todas[i - 1].tamanho * encolhe : null);
    return { texto: l.texto, tamanho, largura: m.largura * tamanho, x: c.x - (m.largura * tamanho) / 2 + m.esquerda * tamanho, base: y };
  });
}

// A primeira linha grande (é a que vai em arco) e as outras retas e menores. Com uma
// frase sem quebra marcada, ganha a divisão em que a primeira linha fica maior.
function emArco(c: CamadaFrase, palavras: Palavra[], r: Regua): LinhaPronta[] {
  const segunda = c.segunda ?? 0.5;
  const respiro = c.entrelinha ?? 0.42;
  const teto = c.tamanho_maximo ?? Infinity;
  const borda = c.contorno ? (c.contorno.folga + c.contorno.linha) * r.maiuscula : 0;
  // Frase curta fica numa linha só, toda em arco. Senão, ganha a divisão em que a linha
  // que manda é a menor (as de baixo pesam menos, porque saem menores).
  const curta = palavras.every((p) => !p.quebraAntes) && palavras.map((p) => p.texto).join(' ').length <= 12;
  let melhor: { nota: number; textos: string[] } | null = null;
  for (const textos of quebras(palavras, curta ? 1 : c.linhas_max)) {
    if (!curta && palavras.length > 1 && textos.length === 1) continue;
    const primeira = r.medir(textos[0]).largura + 2 * borda;
    const resto = Math.max(0, ...textos.slice(1).map((t) => r.medir(t).largura));
    const nota = Math.max(primeira, resto * 0.75) * (1 + 0.08 * (textos.length - 1));
    if (!melhor || nota < melhor.nota) melhor = { nota, textos };
  }
  if (!melhor) return [];
  const { textos } = melhor;
  const m1 = r.medir(textos[0]);
  const tamanho1 = Math.min(c.largura / (m1.largura + 2 * borda), teto);
  const linhas: LinhaPronta[] = [
    {
      texto: textos[0],
      tamanho: tamanho1,
      largura: m1.largura * tamanho1,
      x: c.x - (m1.largura * tamanho1) / 2 + m1.esquerda * tamanho1,
      base: c.topo + (r.maiuscula * (acentoEmCima(textos[0]) ? 1.2 : 1) + borda) * tamanho1,
    },
  ];
  // As pontas da primeira linha descem com o arco: as de baixo começam depois delas.
  const meia = (m1.largura * tamanho1) / 2 + borda * tamanho1;
  let y = linhas[0].base + borda * tamanho1 + (c.curva ?? 0) * (meia / (c.largura / 2)) ** 2 * 0.55;
  for (const texto of textos.slice(1)) {
    const m = r.medir(texto);
    const tamanho = Math.min(tamanho1 * segunda, (c.largura * 0.86) / m.largura);
    y += (respiro + (acentoEmCima(texto) ? 1.2 : 1)) * r.maiuscula * tamanho;
    linhas.push({ texto, tamanho, largura: m.largura * tamanho, x: c.x - (m.largura * tamanho) / 2 + m.esquerda * tamanho, base: y });
  }
  return linhas;
}

function pintarLinha(
  ctx: CanvasRenderingContext2D,
  linha: LinhaPronta,
  fonte: Fonte,
  tinta: string,
  escala: number,
  contorno: { folga: number; linha: number } | null,
  maiuscula: number,
) {
  ctx.font = css(fonte, linha.tamanho * escala);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = tinta;
  const x = linha.x * escala;
  const y = linha.base * escala;
  if (contorno) {
    // Uma linha em volta de cada letra, com um respiro: pinta o contorno largo, apaga
    // a faixa do respiro e pinta a letra de novo.
    const alto = maiuscula * linha.tamanho * escala;
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 3;
    ctx.strokeStyle = tinta;
    ctx.lineWidth = 2 * (contorno.folga + contorno.linha) * alto;
    ctx.strokeText(linha.texto, x, y);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 2 * contorno.folga * alto;
    ctx.strokeText(linha.texto, x, y);
    ctx.restore();
  }
  ctx.fillText(linha.texto, x, y);
}

// Desenha a frase na caixa da camada. "traco" é a arte do sublinhado, já na tinta.
export function desenharFrase(
  ctx: CanvasRenderingContext2D,
  c: CamadaFrase,
  frase: string,
  tinta: string,
  escala: number,
  fontes: Fontes,
  criarTela: CriarTela,
  traco: ImagemDaArte | null = null,
) {
  const palavras = palavrasDaFrase(frase, c.traco_fica);
  if (!palavras.length) return;
  const fonte = fontes[c.fonte];
  const r = criarRegua(ctx, fonte);
  const linhas = c.modo === 'bloco' ? emBloco(c, palavras, r) : c.modo === 'arco' ? emArco(c, palavras, r) : emLinhas(c, palavras, r);
  if (!linhas.length) return;

  if (c.modo === 'arco' && (c.curva ?? 0) > 0) {
    // A primeira linha é pintada reta numa tela à parte e entra fatia por fatia, cada
    // uma um pouco mais baixa quanto mais longe do meio: o arco de letra de faculdade.
    const [primeira, ...resto] = linhas;
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const tela = criarTela(W, H);
    const reta = tela.getContext('2d');
    if (reta) {
      pintarLinha(reta, primeira, fonte, tinta, escala, c.contorno ?? null, r.maiuscula);
      const meio = c.x * escala;
      const meia = (c.largura / 2) * escala;
      const curva = (c.curva ?? 0) * escala;
      for (let x = 0; x < W; x += 1) {
        const u = (x + 0.5 - meio) / meia;
        ctx.drawImage(tela, x, 0, 1, H, x, curva * u * u, 1, H);
      }
    }
    tela.width = 0;
    tela.height = 0;
    ctx.save();
    for (const linha of resto) pintarLinha(ctx, linha, fonte, tinta, escala, null, r.maiuscula);
    ctx.restore();
    return;
  }

  ctx.save();
  if (c.giro) {
    // A frase inteira deita em volta do meio dela.
    const topo = Math.min(...linhas.map((l) => l.base - l.tamanho * r.alta));
    const fundo = Math.max(...linhas.map((l) => l.base));
    ctx.translate(c.x * escala, ((topo + fundo) / 2) * escala);
    ctx.rotate((c.giro * Math.PI) / 180);
    ctx.translate(-c.x * escala, -((topo + fundo) / 2) * escala);
  }
  linhas.forEach((linha, i) => pintarLinha(ctx, linha, fonte, tinta, escala, i === 0 ? (c.contorno ?? null) : null, r.maiuscula));
  if (traco && c.traco) {
    const ultima = linhas[linhas.length - 1];
    const m = r.medir(ultima.texto);
    const sobra = (c.traco.sobra ?? 0.03) * ultima.largura;
    const inicio = ultima.x - m.esquerda * ultima.tamanho - sobra;
    const largura = ultima.largura + 2 * sobra;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      traco,
      inicio * escala,
      (ultima.base + (c.traco.desce ?? 0.12) * ultima.tamanho) * escala,
      largura * escala,
      (largura / c.traco.proporcao) * escala,
    );
  }
  ctx.restore();
}
