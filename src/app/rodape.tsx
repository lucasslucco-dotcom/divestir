import Link from 'next/link';
import { empresa } from '@/lib/empresa';

// O rodapé verde: os documentos da loja (termos, privacidade e trocas), o Instagram e,
// quando cadastrados, o nome da empresa, o CNPJ e o endereço.
const link =
  'inline-block py-3 underline decoration-1 underline-offset-[0.3em] outline-offset-2 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-creme';

export const DOCUMENTOS = [
  { href: '/termos', nome: 'Termos de uso e de compra' },
  { href: '/privacidade', nome: 'Privacidade' },
  { href: '/trocas', nome: 'Trocas e devoluções' },
];

export function Rodape() {
  const { nome, cnpj, endereco, email, instagram } = empresa();
  const identificacao = [nome, cnpj ? `CNPJ ${cnpj}` : null, endereco].filter(Boolean);
  return (
    <footer className="bg-verde px-4 pt-8 pb-10 text-center text-sm leading-relaxed text-creme">
      <nav aria-label="Documentos e contato">
        <ul className="flex flex-col items-center sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-7">
          {DOCUMENTOS.map((documento) => (
            <li key={documento.href}>
              <Link href={documento.href} className={link}>
                {documento.nome}
              </Link>
            </li>
          ))}
          <li>
            <a href={instagram.endereco} target="_blank" rel="noopener noreferrer" className={link}>
              Instagram {instagram.perfil}
            </a>
          </li>
          {email ? (
            <li>
              <a href={`mailto:${email}`} className={link}>
                {email}
              </a>
            </li>
          ) : null}
        </ul>
      </nav>
      <p className="mx-auto mt-5 max-w-[60ch]">
        © 2026 Divestir{identificacao.length ? ` · ${identificacao.join(' · ')}` : ''}
      </p>
    </footer>
  );
}
