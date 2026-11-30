import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { carregarCatalogo } from '@/lib/catalogo';
import { carregarDesigns } from '@/lib/designs';
import { ehDeFrase } from '@/lib/molde/tipos';
import { Cabecalho } from '../cabecalho';
import { MontadorDaFrase } from './montador-da-frase';

export const metadata: Metadata = {
  title: 'Com a sua frase | Divestir',
  description: 'Escreve o que quiser, escolhe o estilo e vê a sua frase virar roupa.',
};

// Tela de trabalho: papel creme no topo.
export const viewport: Viewport = { themeColor: '#faf5eb' };

// A linha de frases: os estilos são os designs marcados como "frase" no banco. Sem
// nenhum estilo ativo, a linha ainda não abriu.
async function FraseComDados() {
  await connection();
  const [catalogo, designs] = await Promise.all([carregarCatalogo(), carregarDesigns()]);
  const estilos = designs.filter((design) => ehDeFrase(design.config));
  if (!estilos.length) {
    return (
      <div className="mx-auto mt-10 max-w-[34ch] text-center">
        <h1 className="font-titulo text-[clamp(2.25rem,9vw,4rem)] leading-none uppercase">Veste a sua frase</h1>
        <p className="mt-5 font-destaque text-[1.6rem] leading-tight italic">Essa linha está quase pronta.</p>
        <p className="mt-3 leading-relaxed">
          Em breve você escreve o que quiser e escolhe o estilo. Enquanto isso, dá para criar a sua Divestir com uma
          foto.
        </p>
        <Link href="/montar" className="ingresso mt-8">
          Criar com foto
        </Link>
      </div>
    );
  }
  return <MontadorDaFrase catalogo={catalogo} estilos={estilos} />;
}

// Enquanto os dados chegam: o título e o lugar da prévia, já no lugar.
function FraseCarregando() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando"
      className="sm:mx-auto sm:max-w-xl lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:gap-x-12 xl:gap-x-16"
    >
      <div className="lg:col-start-2 lg:row-start-1">
        <p className="font-titulo text-[clamp(2.25rem,9vw,4rem)] leading-none uppercase">Veste a sua frase</p>
      </div>
      <div className="mt-4 flex justify-center pt-3 [--altura-da-vista:clamp(12.5rem,35svh,19rem)] sm:[--altura-da-vista:clamp(16rem,42svh,28rem)] lg:col-start-1 lg:row-start-1 lg:mt-0 lg:pt-0 lg:[--altura-da-vista:min(calc(100dvh-10rem),46rem)]">
        <div className="aspect-[4/5] w-[calc(var(--altura-da-vista)*0.8)] rounded-2xl bg-estudio" />
      </div>
    </div>
  );
}

export default function Frase() {
  return (
    <>
      <Cabecalho />
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 lg:pt-8">
        <Suspense fallback={<FraseCarregando />}>
          <FraseComDados />
        </Suspense>
      </main>
    </>
  );
}
