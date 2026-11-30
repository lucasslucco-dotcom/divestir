'use client';

import { useRef, useState, type FocusEvent, type PointerEvent, type RefObject } from 'react';

// A prévia fixa encolhe enquanto a pessoa digita no celular, para o campo e o teclado
// caberem na tela. Vale para os dois montadores (o da foto e o da frase).

export const suave = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

// Campo em que a pessoa escreve: a caixa de uma linha (o nome) ou a de várias (a frase).
const ehCampoDeTexto = (elemento: unknown): elemento is HTMLInputElement | HTMLTextAreaElement =>
  (elemento instanceof HTMLInputElement && elemento.type === 'text') || elemento instanceof HTMLTextAreaElement;

export function usePreviaCompacta(doca: RefObject<HTMLElement | null>) {
  const [compacta, setCompacta] = useState(false);
  // O que a pessoa tocou por último nos passos e a espera para a prévia voltar ao tamanho
  // cheio depois de um campo de texto perder o foco.
  const ultimoToque = useRef<Element | null>(null);
  const volta = useRef<number | undefined>(undefined);

  // No celular, enquanto a pessoa digita, a prévia encolhe e o campo para logo abaixo dela.
  function aoFocar(evento: FocusEvent<HTMLElement>) {
    const campo = evento.target;
    if (!ehCampoDeTexto(campo)) return;
    if (!window.matchMedia('(max-width: 1023px) and (pointer: coarse)').matches) return;
    window.clearTimeout(volta.current);
    setCompacta(true);
    setTimeout(() => {
      const livre = (doca.current?.getBoundingClientRect().bottom ?? 0) + 16;
      const caixa = campo.labels?.[0] ?? campo;
      window.scrollBy({ top: caixa.getBoundingClientRect().top - livre, behavior: suave() });
    }, 320);
  }

  // A prévia só volta ao tamanho cheio um instante depois de o campo perder o foco. Se
  // voltasse na hora, ela cresceria no meio do toque que tirou o foco (num tamanho, numa
  // opção logo abaixo do campo), o que a pessoa tocou sairia de baixo do dedo e o toque
  // se perderia. Depois de crescer, o que foi tocado sai de trás dela.
  function aoDesfocar(evento: FocusEvent<HTMLElement>) {
    if (!ehCampoDeTexto(evento.target)) return;
    window.clearTimeout(volta.current);
    volta.current = window.setTimeout(() => {
      // Foi de um campo de texto para outro: a prévia continua pequena.
      if (ehCampoDeTexto(document.activeElement)) return;
      setCompacta(false);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const tocado = ultimoToque.current;
          if (!tocado?.isConnected) return;
          const livre = (doca.current?.getBoundingClientRect().bottom ?? 0) + 12;
          const topo = tocado.getBoundingClientRect().top;
          if (topo < livre) window.scrollBy({ top: topo - livre, behavior: suave() });
        }),
      );
    }, 250);
  }

  function aoTocar(evento: PointerEvent<HTMLElement>) {
    ultimoToque.current = evento.target instanceof Element ? evento.target : null;
  }

  return { compacta, aoFocar, aoDesfocar, aoTocar };
}
