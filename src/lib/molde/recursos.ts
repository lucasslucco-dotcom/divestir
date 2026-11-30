// O que o motor do molde precisa no navegador: as fontes da página, as artes em
// SVG pintadas na tinta certa e as fotos. Tudo fica guardado depois da primeira vez.
import { abrir } from '@/lib/foto/checar';
import type { Fontes, ImagemDaArte } from './desenhar';

const imagens = new Map<string, Promise<HTMLImageElement>>();
const textos = new Map<string, Promise<string>>();
const artes = new Map<string, Promise<ImagemDaArte>>();
let fontes: Promise<Fontes> | null = null;

export function carregarImagem(url: string) {
  let imagem = imagens.get(url);
  if (!imagem) {
    imagem = abrir(url);
    imagens.set(url, imagem);
    imagem.catch(() => imagens.delete(url));
  }
  return imagem;
}

// Quando a foto sai da tela (a pessoa trocou de foto), a cópia guardada sai junto.
export function esquecerImagem(url: string) {
  imagens.delete(url);
}

// A arte vem em SVG com uma tinta só (currentColor); aqui ela ganha a cor da tinta.
// Textura de desgaste vem em PNG (só a transparência conta) e entra como está.
export function carregarArte(arquivo: string, tinta: string): Promise<ImagemDaArte> {
  if (!/\.svg$/i.test(arquivo)) return carregarImagem(arquivo);
  const chave = `${arquivo}|${tinta}`;
  let arte = artes.get(chave);
  if (!arte) {
    let texto = textos.get(arquivo);
    if (!texto) {
      texto = fetch(arquivo).then((resposta) => {
        if (!resposta.ok) throw new Error(`A arte ${arquivo} não carregou.`);
        return resposta.text();
      });
      textos.set(arquivo, texto);
      texto.catch(() => textos.delete(arquivo));
    }
    arte = texto.then((svg) => {
      const pintado = svg.replaceAll('currentColor', tinta);
      const url = URL.createObjectURL(new Blob([pintado], { type: 'image/svg+xml' }));
      return abrir(url);
    });
    artes.set(chave, arte);
    arte.catch(() => artes.delete(chave));
  }
  return arte;
}

// As fontes da marca já carregadas pela página (next/font), pelo nome que o CSS usa.
export function fontesDaPagina(): Promise<Fontes> {
  fontes ??= (async () => {
    const estilo = getComputedStyle(document.body);
    const titulo = estilo.getPropertyValue('--font-anton').trim() || 'Anton, sans-serif';
    const texto = estilo.getPropertyValue('--font-inter').trim() || 'Inter, sans-serif';
    const destaque = estilo.getPropertyValue('--font-instrument-serif').trim() || 'Georgia, serif';
    const cinema = estilo.getPropertyValue('--font-bodoni-moda').trim() || 'Georgia, serif';
    const vintage = estilo.getPropertyValue('--font-shrikhand').trim() || 'Georgia, serif';
    const show = estilo.getPropertyValue('--font-passion-one').trim() || 'Impact, sans-serif';
    const bloco = estilo.getPropertyValue('--font-alfa-slab-one').trim() || 'Georgia, serif';
    const colegial = estilo.getPropertyValue('--font-graduate').trim() || 'Georgia, serif';
    const realeza = estilo.getPropertyValue('--font-cinzel').trim() || 'Georgia, serif';
    const astral = estilo.getPropertyValue('--font-cinzel-decorative').trim() || 'Georgia, serif';
    const gotica = estilo.getPropertyValue('--font-grenze-gotisch').trim() || 'Georgia, serif';
    const geometrica = estilo.getPropertyValue('--font-poppins').trim() || 'Arial Black, sans-serif';
    const redonda = estilo.getPropertyValue('--font-lilita-one').trim() || 'Arial Black, sans-serif';
    const pixel = estilo.getPropertyValue('--font-handjet').trim() || 'monospace';
    const doce = estilo.getPropertyValue('--font-bagel-fat-one').trim() || 'Arial Black, sans-serif';
    const script = estilo.getPropertyValue('--font-oleo-script').trim() || 'Georgia, serif';
    const pincel = estilo.getPropertyValue('--font-knewave').trim() || 'Georgia, serif';
    const bitmap = estilo.getPropertyValue('--font-press-start').trim() || 'monospace';
    const maquina = estilo.getPropertyValue('--font-courier-prime').trim() || 'monospace';
    // Cada fonte é carregada pelo nome dela, sem a reserva que o next/font cria junto
    // ("graduate Fallback", uma fonte do aparelho): onde essa reserva não existe (Android,
    // Linux), pedir as duas juntas falha na hora, e a estampa era desenhada antes de a
    // letra de verdade chegar. E uma fonte que falha não apressa as outras (allSettled).
    const carregar = (pedido: string, familias: string) =>
      document.fonts.load(`${pedido} ${familias.split(',')[0].trim()}`);
    await Promise.allSettled([
      carregar('400 100px', titulo),
      carregar('700 100px', texto),
      carregar('400 100px', destaque),
      carregar('italic 400 100px', destaque),
      carregar('500 100px', cinema),
      carregar('700 100px', cinema),
      carregar('900 100px', cinema),
      carregar('400 100px', vintage),
      carregar('900 100px', show),
      carregar('400 100px', bloco),
      carregar('400 100px', colegial),
      carregar('900 100px', realeza),
      carregar('900 100px', astral),
      carregar('900 100px', gotica),
      carregar('900 100px', geometrica),
      carregar('400 100px', redonda),
      carregar('900 100px', pixel),
      carregar('400 100px', doce),
      carregar('700 100px', script),
      carregar('400 100px', pincel),
      carregar('400 100px', bitmap),
      carregar('700 100px', maquina),
    ]);
    return {
      titulo: { familia: titulo, estilo: 'normal' },
      texto: { familia: texto, estilo: 'normal', peso: 700 },
      destaque: { familia: destaque, estilo: 'normal' },
      'destaque-italico': { familia: destaque, estilo: 'italic' },
      cinema: { familia: cinema, estilo: 'normal', peso: 500 },
      'cinema-forte': { familia: cinema, estilo: 'normal', peso: 700 },
      'cinema-preta': { familia: cinema, estilo: 'normal', peso: 900 },
      vintage: { familia: vintage, estilo: 'normal' },
      show: { familia: show, estilo: 'normal', peso: 900 },
      bloco: { familia: bloco, estilo: 'normal' },
      colegial: { familia: colegial, estilo: 'normal' },
      realeza: { familia: realeza, estilo: 'normal', peso: 900 },
      astral: { familia: astral, estilo: 'normal', peso: 900 },
      gotica: { familia: gotica, estilo: 'normal', peso: 900 },
      geometrica: { familia: geometrica, estilo: 'normal', peso: 900 },
      redonda: { familia: redonda, estilo: 'normal' },
      pixel: { familia: pixel, estilo: 'normal', peso: 900 },
      doce: { familia: doce, estilo: 'normal' },
      script: { familia: script, estilo: 'normal', peso: 700 },
      pincel: { familia: pincel, estilo: 'normal' },
      bitmap: { familia: bitmap, estilo: 'normal' },
      maquina: { familia: maquina, estilo: 'normal', peso: 700 },
    } satisfies Fontes;
  })();
  return fontes;
}
