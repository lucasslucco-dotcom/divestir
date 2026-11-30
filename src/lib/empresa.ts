import { INSTAGRAM } from './loja';

// Quem é a loja, para os termos, a política de privacidade, as trocas e o rodapé (a lei
// do comércio pela internet pede o nome da empresa, o CNPJ, o endereço e um contato à
// vista no site). Os dados ficam nas variáveis de ambiente da Vercel, não no código: o
// que estiver vazio simplesmente não aparece. Lido só no servidor.
const valor = (nome: string) => process.env[nome]?.trim() || null;

export type Empresa = {
  // Razão social, CNPJ e endereço da empresa que opera o site.
  nome: string | null;
  cnpj: string | null;
  endereco: string | null;
  // A caixa de e-mail em que a equipe atende o cliente (dúvida, troca, dados pessoais).
  email: string | null;
  instagram: { perfil: string; endereco: string };
};

export function empresa(): Empresa {
  return {
    nome: valor('EMPRESA_NOME'),
    cnpj: valor('EMPRESA_CNPJ'),
    endereco: valor('EMPRESA_ENDERECO'),
    email: valor('CONTATO_EMAIL'),
    instagram: { perfil: INSTAGRAM, endereco: `https://www.instagram.com/${INSTAGRAM.replace(/^@/, '')}` },
  };
}
