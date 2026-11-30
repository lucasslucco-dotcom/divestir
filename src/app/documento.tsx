import Link from 'next/link';
import type { ReactNode } from 'react';
import { empresa } from '@/lib/empresa';
import { Cabecalho } from './cabecalho';
import { DOCUMENTOS, Rodape } from './rodape';

// A página de documento da loja (termos, privacidade e trocas): papel creme para ler,
// uma coluna só, o título em Anton, a frase do coração, o resumo em poucas linhas e as
// seções. Os três documentos são rascunhos escritos pelo Claude em 30/11/2026, para o
// advogado conferir antes do lançamento (pedido do Lucas).

// A data que aparece no topo de cada documento. Mudou o texto, muda a data.
export const VERSAO = '30 de novembro de 2026';

// Link no meio do texto.
export const elo = 'underline decoration-1 underline-offset-[0.25em] hover:decoration-2';

// O texto corrido de uma seção: parágrafos, listas e subtítulos com o mesmo respiro.
const corrido =
  'leading-relaxed [&_h3]:mt-7 [&_h3]:text-lg [&_h3]:leading-snug [&_h3]:font-semibold [&_li]:mt-2 [&_p]:mt-4 [&_strong]:font-semibold [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5';

export function Documento({
  href,
  titulo,
  frase,
  resumo,
  children,
}: {
  // O endereço deste documento, para o fim da página oferecer os outros dois.
  href: string;
  titulo: string;
  frase: string;
  // O documento em poucas linhas: o começo em negrito e o resto da frase.
  resumo: { comeco: string; resto: string }[];
  children: ReactNode;
}) {
  const outros = DOCUMENTOS.filter((documento) => documento.href !== href);
  return (
    <>
      <Cabecalho largura="max-w-2xl" />
      <main className="mx-auto max-w-2xl px-4 pt-10 pb-20 sm:pt-16 sm:pb-28">
        <h1 className="font-titulo text-[clamp(2.6rem,9vw,4.75rem)] leading-none text-balance uppercase">{titulo}</h1>
        <p className="mt-6 max-w-[24ch] font-destaque text-[clamp(1.5rem,5.6vw,2.4rem)] leading-tight text-balance italic">
          {frase}
        </p>
        <p className="mt-6 text-[0.9375rem] leading-snug">Versão de {VERSAO}.</p>

        <section aria-labelledby="em-resumo" className="mt-10 border-y border-verde py-6">
          <h2 id="em-resumo" className="text-lg leading-snug font-semibold">
            Em resumo
          </h2>
          <ul className="mt-2 divide-y divide-verde">
            {resumo.map((linha) => (
              <li key={linha.comeco} className="py-3 leading-relaxed">
                <strong className="font-semibold">{linha.comeco}</strong> {linha.resto}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-14 space-y-14">{children}</div>

        <nav aria-label="Outros documentos" className="mt-16 border-t border-verde pt-6">
          <p className="leading-relaxed">Vale ler também:</p>
          <ul className="flex flex-col sm:flex-row sm:gap-x-7">
            {outros.map((documento) => (
              <li key={documento.href}>
                <Link
                  href={documento.href}
                  className="inline-block py-3 underline decoration-1 underline-offset-[0.3em] hover:decoration-2"
                >
                  {documento.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <Rodape />
    </>
  );
}

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-titulo text-[1.75rem] leading-[1.1] text-balance uppercase sm:text-[2rem]">{titulo}</h2>
      <div className={corrido}>{children}</div>
    </section>
  );
}

// Onde a pessoa fala com a loja: o e-mail de atendimento, quando cadastrado, e o Instagram.
export function Contato({ assunto }: { assunto: string }) {
  const { email, instagram } = empresa();
  const perfil = (
    <a href={instagram.endereco} target="_blank" rel="noopener noreferrer" className={elo}>
      {instagram.perfil}
    </a>
  );
  return email ? (
    <p>
      {assunto}, escreve para{' '}
      <a href={`mailto:${email}`} className={elo}>
        {email}
      </a>{' '}
      ou chama a gente no Instagram, em {perfil}. A gente responde em até 5 dias.
    </p>
  ) : (
    <p>
      {assunto}, chama a gente no Instagram, em {perfil}. A gente responde em até 5 dias.
    </p>
  );
}

// Quem opera o site, quando os dados da empresa estão cadastrados.
export function QuemOpera() {
  const { nome, cnpj, endereco } = empresa();
  if (!nome) return null;
  return (
    <p>
      O site é operado por {nome}
      {cnpj ? `, CNPJ ${cnpj}` : ''}
      {endereco ? `, com endereço em ${endereco}` : ''}.
    </p>
  );
}
