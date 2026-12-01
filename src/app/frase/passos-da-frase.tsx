'use client';

import { useId, useState } from 'react';
import type { Cor, Peca } from '@/lib/catalogo';
import { limparFrase, temSimboloForaDaFrase, tirarSimbolosDaFrase, type Design, type Lado } from '@/lib/molde/tipos';
import { IconeAlerta } from '../montar/icones';
import { ImagemDeExemplo } from '../montar/doca';
import { OndeVaiAEstampa, molduraDaMiniatura } from '../montar/passo-design';
import { TelaDaPrevia } from '../montar/tela-da-previa';

// Os dois passos que só a linha de frases tem: a frase (um campo só, em que a pessoa
// escreve o que quiser) e o estilo (a mesma frase em cada letra da Divestir, para ela
// escolher a que mais combina). Correção do Lucas, 30/11/2026.

// Até quantas linhas a pessoa pode marcar com Enter.
const QUEBRAS_NO_MAXIMO = 3;

// O que a pessoa digita, já sem o que não sai na estampa. Os espaços ficam como estão
// (ela ainda está escrevendo); linha em branco e Enter demais não entram.
function arrumar(bruto: string, max: number) {
  let quebras = 0;
  return tirarSimbolosDaFrase(bruto)
    .replace(/^\s+/, '')
    .replace(/\n\s*\n+/g, '\n')
    .replace(/\n/g, () => (++quebras > QUEBRAS_NO_MAXIMO ? ' ' : '\n'))
    .slice(0, max);
}

// O estilo que a pessoa tinha escolhido aceita menos letras do que a frase tem agora.
export type EstiloQueSaiu = { nome: string; max: number; agora: string };

// Passo 1: a frase.
export function PassoFrase({
  valor,
  max,
  saiu,
  aoMudar,
}: {
  valor: string;
  // O maior limite entre os estilos: é até onde a caixa deixa escrever.
  max: number;
  saiu: EstiloQueSaiu | null;
  aoMudar: (valor: string) => void;
}) {
  const id = useId();
  const [tirou, setTirou] = useState(false);
  const letras = limparFrase(valor).length;

  // Emoji e símbolos que a letra da estampa não tem nem entram na caixa, e um aviso
  // explica. Enquanto o teclado ainda monta uma letra (o acento antes da vogal), nada
  // é mexido.
  function mudar(bruto: string, montando: boolean) {
    if (montando) return aoMudar(bruto.slice(0, max));
    // O aviso fica até a pessoa voltar à caixa: sumir na letra seguinte seria rápido demais.
    if (temSimboloForaDaFrase(bruto)) setTirou(true);
    aoMudar(arrumar(bruto, max));
  }

  return (
    <>
      <label htmlFor={`${id}-frase`} className="block text-base leading-snug font-semibold">
        Escreva aqui a sua frase
      </label>
      <textarea
        id={`${id}-frase`}
        value={valor}
        rows={3}
        onChange={(evento) => mudar(evento.target.value, (evento.nativeEvent as InputEvent).isComposing === true)}
        onCompositionEnd={(evento) => mudar(evento.currentTarget.value, false)}
        onFocus={() => setTirou(false)}
        onBlur={(evento) => {
          const arrumada = arrumar(evento.currentTarget.value, max);
          if (arrumada !== evento.currentTarget.value) aoMudar(arrumada);
        }}
        maxLength={Math.max(max, valor.length)}
        autoComplete="off"
        autoCapitalize="sentences"
        enterKeyHint="enter"
        aria-describedby={`${id}-ajuda`}
        className="mt-2 block w-full max-w-[26rem] resize-none rounded-md border border-verde bg-creme px-4 py-3 text-lg leading-snug font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-verde"
      />
      <div
        id={`${id}-ajuda`}
        className="mt-2 flex max-w-[26rem] items-start justify-between gap-4 text-[0.9375rem] leading-snug"
      >
        <p>O que você quiser, em até {max} letras. Enter começa outra linha.</p>
        <p className="shrink-0 tabular-nums" aria-label={`${letras} de ${max} letras`}>
          {letras}/{max}
        </p>
      </div>
      <div aria-live="polite">
        {saiu ? (
          <p className="mt-2 flex max-w-[38ch] items-start gap-2 text-[0.9375rem] leading-snug font-semibold">
            <IconeAlerta className="mt-[3px] shrink-0" />
            No estilo {saiu.nome} cabem até {saiu.max} letras, então a sua frase passou para o {saiu.agora}. Encurtando,
            ela volta para o {saiu.nome}.
          </p>
        ) : null}
        {tirou ? (
          <p className="mt-2 flex max-w-[38ch] items-start gap-2 text-[0.9375rem] leading-snug font-semibold">
            <IconeAlerta className="mt-[3px] shrink-0" />
            Emoji e alguns símbolos não saem na estampa: a frase vai com letras, números e pontuação.
          </p>
        ) : null}
      </div>
    </>
  );
}

function juntar(itens: string[]) {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

// Passo 2: o estilo e onde vai a estampa. Cada miniatura é a frase da pessoa naquela
// letra, na peça e na cor escolhidas.
export function PassoEstilo({
  estilos,
  curtos,
  estilo,
  marcado,
  valores,
  comExemplo,
  peca,
  cor,
  lado,
  lados,
  ladoDoEstilo,
  marcaNoPeito,
  rotuloDoEstilo,
  aoEscolher,
  aoEscolherLado,
}: {
  // Os estilos em que a frase cabe e os que só aceitam frases mais curtas do que ela.
  estilos: Design[];
  curtos: { nome: string; max: number }[];
  estilo: Design;
  // Antes de a pessoa escrever ou escolher, nenhuma miniatura fica marcada.
  marcado: boolean;
  valores: Record<string, string>;
  // As miniaturas estão com a frase de exemplo (a pessoa ainda não escreveu a dela).
  comExemplo: boolean;
  peca: Peca;
  cor: Cor;
  lado: Lado;
  lados: Lado[];
  // Onde cada miniatura mostra a estampa: no lado que a pessoa escolheu ou, antes disso,
  // no lado de cada estilo (o Mínimo nasce no peito; os outros, nas costas).
  ladoDoEstilo: (estilo: Design) => Lado;
  marcaNoPeito: boolean;
  rotuloDoEstilo: (estilo: Design) => string;
  aoEscolher: (slug: string) => void;
  aoEscolherLado: (lado: Lado) => void;
}) {
  const limite = Math.max(...curtos.map((c) => c.max));

  return (
    <>
      <div
        role="radiogroup"
        aria-label="Estilo"
        className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-2"
      >
        {estilos.map((opcao) => {
          const ladoDaOpcao = ladoDoEstilo(opcao);
          const base = peca.fotos[cor.slug]?.[ladoDaOpcao];
          const area = peca.areas[ladoDaOpcao]?.previa ?? null;
          return (
            <label key={opcao.slug} className="relative cursor-pointer">
              <input
                type="radio"
                name="estilo"
                value={opcao.slug}
                checked={marcado && opcao.slug === estilo.slug}
                onChange={() => aoEscolher(opcao.slug)}
                className="peer sr-only"
              />
              <span className={molduraDaMiniatura}>
                {comExemplo && opcao.mockup ? (
                  // Antes de a pessoa escrever, o exemplo é o mockup do estilo.
                  <ImagemDeExemplo
                    src={opcao.mockup}
                    rotulo={`Exemplo do estilo ${opcao.nome}`}
                    sizes="(min-width: 1024px) 12rem, (min-width: 640px) 30vw, 44vw"
                    className="rounded-lg"
                  />
                ) : base && area ? (
                  <TelaDaPrevia
                    base={base}
                    area={area}
                    corDaPeca={cor.slug}
                    arte={{ tipo: 'design', design: opcao, valores, foto: null }}
                    perto
                    rotulo={rotuloDoEstilo(opcao)}
                    adiar
                    className="rounded-lg"
                  />
                ) : (
                  <span className="block aspect-[4/5] rounded-lg bg-estudio" />
                )}
              </span>
              <span className="mt-1.5 block text-sm leading-5 font-semibold">{opcao.nome}</span>
            </label>
          );
        })}
      </div>
      <p className="mt-3 max-w-[42ch] text-xs leading-relaxed">
        {comExemplo
          ? 'Imagens de exemplo. A sua frase entra no lugar assim que você escrever.'
          : 'Prévias ilustrativas, com a sua frase.'}
      </p>
      {curtos.length ? (
        <p className="mt-2 max-w-[42ch] text-[0.9375rem] leading-snug">
          {juntar(curtos.map((c) => c.nome))} {curtos.length > 1 ? 'aceitam' : 'aceita'} frases de até {limite} letras:
          com uma frase mais curta, {curtos.length > 1 ? 'eles aparecem' : 'ele aparece'} aqui.
        </p>
      ) : null}

      <OndeVaiAEstampa lado={lado} lados={lados} marcaNoPeito={marcaNoPeito} aoEscolher={aoEscolherLado} />
    </>
  );
}
