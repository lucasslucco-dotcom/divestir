// Guarda a montagem e o carrinho no próprio navegador, para a pessoa voltar de onde
// parou mesmo fechando a aba. As escolhas vão para o localStorage; o recorte da foto
// (uma imagem) vai para o IndexedDB, que aceita arquivos. Nada disso sai do aparelho:
// a foto original e o recorte do servidor ficam no espaço privado do Supabase.
// Tudo aqui pode falhar (aba anônima, armazenamento cheio ou bloqueado): o montador
// continua funcionando, só não lembra.
import {
  MONTAGEM_VAZIA,
  lerCarrinho,
  lerMontagem,
  lerPedidos,
  type Carrinho,
  type FotoDaMontagem,
  type ItemDoCarrinho,
  type Montagem,
  type PedidoGuardado,
} from './tipos';

const CHAVE_DA_MONTAGEM = 'divestir:montagem';
// A linha de frases tem o montador dela (/frase), com a montagem guardada à parte: quem
// está no meio de uma peça com foto não perde nada ao escrever uma frase, e o contrário.
const CHAVE_DA_FRASE = 'divestir:montagem-frase';
export type LinhaDaMontagem = 'foto' | 'frase';
const chaveDaMontagem = (linha: LinhaDaMontagem) => (linha === 'frase' ? CHAVE_DA_FRASE : CHAVE_DA_MONTAGEM);
export const ENDERECO_DO_MONTADOR: Record<LinhaDaMontagem, string> = { foto: '/montar', frase: '/frase' };
const CHAVE_DO_CARRINHO = 'divestir:carrinho';
const CHAVE_DOS_PEDIDOS = 'divestir:pedidos';
// Avisa a própria aba que o carrinho mudou (outras abas recebem o evento "storage").
export const EVENTO_DO_CARRINHO = 'divestir:carrinho';

function ler(chave: string): unknown {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem espaço ou sem permissão: segue sem guardar.
  }
}

// O envio da foto original para o espaço privado continua enquanto a pessoa segue
// montando, vai ao carrinho ou preenche o checkout. Quem acompanha é esta lista, que
// vale para a aba inteira: quando o envio termina, o resultado é gravado direto no
// que está guardado (a montagem e as peças do carrinho com aquela foto), mesmo que a
// página que começou o envio já esteja escondida.
const envios = new Map<string, Promise<boolean>>();

function anotarEnvio<T>(valor: T, chave: string, original: FotoDaMontagem['original']): T {
  const foto = (valor as { foto?: { chave?: unknown; original?: unknown } } | null)?.foto;
  if (foto && foto.chave === chave) foto.original = original;
  return valor;
}

export function acompanharEnvio(chave: string, envio: Promise<boolean>) {
  const acompanhado = envio
    .catch(() => false)
    .then((chegou) => {
      if (envios.get(chave) === acompanhado) envios.delete(chave);
      const original = chegou ? 'enviada' : 'falhou';
      const montagem = ler(CHAVE_DA_MONTAGEM);
      if (montagem) gravar(CHAVE_DA_MONTAGEM, anotarEnvio(montagem, chave, original));
      const carrinho = ler(CHAVE_DO_CARRINHO) as { itens?: unknown[] } | null;
      if (carrinho && Array.isArray(carrinho.itens)) {
        for (const item of carrinho.itens) anotarEnvio(item, chave, original);
        gravar(CHAVE_DO_CARRINHO, carrinho);
        window.dispatchEvent(new Event(EVENTO_DO_CARRINHO));
      }
      return chegou;
    });
  envios.set(chave, acompanhado);
  return acompanhado;
}

// Espera os envios dessas fotos que ainda estão acontecendo (o checkout, antes de
// fechar o pedido).
export const esperarEnvios = (chaves: string[]) => Promise.all(chaves.map((chave) => envios.get(chave) ?? true));

// Um envio que ficou pela metade (a aba fechou no meio) não dá para confirmar: a
// foto conta como não enviada, e o carrinho pede de novo.
function conferirEnvio<T extends { foto: FotoDaMontagem | null }>(dono: T): T {
  const { foto } = dono;
  if (!foto || foto.original !== 'enviando' || envios.has(foto.chave)) return dono;
  return { ...dono, foto: { ...foto, original: 'falhou' } };
}

export function lerMontagemGuardada(linha: LinhaDaMontagem = 'foto'): Montagem | null {
  const montagem = lerMontagem(ler(chaveDaMontagem(linha)));
  return montagem ? conferirEnvio(montagem) : null;
}
export const guardarMontagem = (montagem: Montagem, linha: LinhaDaMontagem = 'foto') =>
  gravar(chaveDaMontagem(linha), montagem);

// Antes de abrir o montador: "Editar" (do carrinho) deixa guardada a peça escolhida,
// e "Criar outra Divestir" deixa guardada uma montagem vazia. O montador lê o que
// está guardado sempre que aparece (o site mantém a página escondida entre uma
// visita e outra), então não precisa de nada no endereço. A peça sem foto é da linha de
// frases e abre no montador dela: quem chama usa o endereço que volta daqui.
export function prepararEdicao(item: ItemDoCarrinho): string {
  const linha: LinhaDaMontagem = item.foto ? 'foto' : 'frase';
  guardarMontagem(
    {
      versao: 1,
      modelagem: item.modelagem ?? null,
      peca: item.peca,
      cor: item.cor,
      design: item.design,
      tema: null,
      lado: item.lado,
      campos: item.campos,
      tamanho: item.tamanho,
      foto: item.foto ? { ...item.foto, aprovada: true } : null,
      editando: item.id,
      noCarrinho: null,
    },
    linha,
  );
  return ENDERECO_DO_MONTADOR[linha];
}
export const prepararNovaMontagem = (linha: LinhaDaMontagem = 'foto') => guardarMontagem(MONTAGEM_VAZIA, linha);
export function lerCarrinhoGuardado(): Carrinho {
  const carrinho = lerCarrinho(ler(CHAVE_DO_CARRINHO));
  return { versao: 1, itens: carrinho.itens.map(conferirEnvio) };
}
export function guardarCarrinho(carrinho: Carrinho) {
  gravar(CHAVE_DO_CARRINHO, carrinho);
  window.dispatchEvent(new Event(EVENTO_DO_CARRINHO));
}

// Quantas peças tem no carrinho, para o link do topo. Lê o texto guardado e só
// refaz a conta quando ele muda.
let ultimoTexto: string | null = null;
let ultimaConta = 0;
export function contarCarrinho(): number {
  let bruto: string | null = null;
  try {
    bruto = localStorage.getItem(CHAVE_DO_CARRINHO);
  } catch {
    return 0;
  }
  if (bruto !== ultimoTexto) {
    ultimoTexto = bruto;
    try {
      ultimaConta = lerCarrinho(bruto ? JSON.parse(bruto) : null).itens.length;
    } catch {
      ultimaConta = 0;
    }
  }
  return ultimaConta;
}

export function acompanharCarrinho(aoMudar: () => void) {
  const naOutraAba = (evento: StorageEvent) => {
    if (evento.key === null || evento.key === CHAVE_DO_CARRINHO) aoMudar();
  };
  window.addEventListener(EVENTO_DO_CARRINHO, aoMudar);
  window.addEventListener('storage', naOutraAba);
  return () => {
    window.removeEventListener(EVENTO_DO_CARRINHO, aoMudar);
    window.removeEventListener('storage', naOutraAba);
  };
}

// Tira do carrinho as peças de um pedido pago (lendo de novo: outra aba pode ter
// mexido). Se a montagem aberta era uma dessas peças, o montador volta ao começo.
export function tirarDoCarrinho(ids: string[]) {
  const atual = lerCarrinhoGuardado();
  const restantes = atual.itens.filter((item) => !ids.includes(item.id));
  if (restantes.length !== atual.itens.length) guardarCarrinho({ versao: 1, itens: restantes });
  for (const linha of ['foto', 'frase'] as const) {
    const montagem = lerMontagemGuardada(linha);
    if (montagem?.noCarrinho && ids.includes(montagem.noCarrinho)) guardarMontagem(MONTAGEM_VAZIA, linha);
  }
}

// Os pedidos feitos neste navegador (até 20, dos últimos 30 dias).
export const lerPedidosGuardados = (): PedidoGuardado[] => lerPedidos(ler(CHAVE_DOS_PEDIDOS));
export const lerPedidoGuardado = (token: string) => lerPedidosGuardados().find((p) => p.token === token) ?? null;
export function guardarPedido(pedido: PedidoGuardado) {
  const outros = lerPedidosGuardados().filter((p) => p.token !== pedido.token);
  gravar(CHAVE_DOS_PEDIDOS, { versao: 1, pedidos: [pedido, ...outros].slice(0, 20) });
}

// A foto com o fundo original fica guardada ao lado do recorte, com esta chave.
export const chaveDaInteira = (chave: string) => `${chave}:inteira`;

// As chaves do que cada foto tem guardado: o recorte e, se houver, a foto com fundo.
// (Peça da linha de frases não tem foto.)
export const chavesDasFotos = (fotos: ({ chave: string; inteira: boolean } | null)[]) =>
  fotos.flatMap((foto) => (!foto ? [] : foto.inteira ? [foto.chave, chaveDaInteira(foto.chave)] : [foto.chave]));

// Os recortes que ainda servem: o da montagem, os do carrinho e os dos pedidos (e a
// foto com fundo de cada um).
export function recortesEmUso(montagem: Montagem | null, carrinho: Carrinho): Set<string> {
  const fotos = carrinho.itens.map((item) => item.foto);
  if (montagem?.foto) fotos.push(montagem.foto);
  for (const pedido of lerPedidosGuardados()) for (const item of pedido.itens) fotos.push(item.foto);
  return new Set(fotos.flatMap((foto) => (foto ? [foto.chave, chaveDaInteira(foto.chave)] : [])));
}

// Os recortes, no IndexedDB do navegador.
const BANCO = 'divestir';
const RECORTES = 'recortes';
let conexao: Promise<IDBDatabase> | null = null;

function abrirBanco(): Promise<IDBDatabase> {
  if (!conexao) {
    conexao = new Promise<IDBDatabase>((resolver, recusar) => {
      const pedido = indexedDB.open(BANCO, 1);
      pedido.onupgradeneeded = () => {
        if (!pedido.result.objectStoreNames.contains(RECORTES)) pedido.result.createObjectStore(RECORTES);
      };
      pedido.onsuccess = () => resolver(pedido.result);
      pedido.onerror = () => recusar(pedido.error);
      pedido.onblocked = () => recusar(new Error('O armazenamento do navegador está ocupado.'));
    });
    conexao.catch(() => {
      conexao = null;
    });
  }
  return conexao;
}

async function naLoja<T>(modo: IDBTransactionMode, fazer: (loja: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const banco = await abrirBanco();
  return new Promise<T>((resolver, recusar) => {
    const transacao = banco.transaction(RECORTES, modo);
    const pedido = fazer(transacao.objectStore(RECORTES));
    transacao.oncomplete = () => resolver(pedido.result);
    transacao.onerror = () => recusar(transacao.error);
    transacao.onabort = () => recusar(transacao.error);
  });
}

export async function guardarRecorte(chave: string, recorte: Blob): Promise<boolean> {
  try {
    await naLoja('readwrite', (loja) => loja.put(recorte, chave));
    return true;
  } catch {
    return false;
  }
}

export async function lerRecorte(chave: string): Promise<Blob | null> {
  try {
    const recorte = await naLoja<unknown>('readonly', (loja) => loja.get(chave));
    return recorte instanceof Blob ? recorte : null;
  } catch {
    return null;
  }
}

// Apaga os recortes que nenhuma montagem, peça do carrinho ou pedido usa mais.
export async function apagarRecortesFora(emUso: Set<string>) {
  try {
    const chaves = await naLoja<IDBValidKey[]>('readonly', (loja) => loja.getAllKeys());
    const sobrando = chaves.filter((chave) => typeof chave === 'string' && !emUso.has(chave));
    if (sobrando.length) {
      await naLoja('readwrite', (loja) => {
        let ultimo: IDBRequest<undefined> = loja.delete(sobrando[0]);
        for (const chave of sobrando.slice(1)) ultimo = loja.delete(chave);
        return ultimo;
      });
    }
  } catch {
    // Fica para a próxima.
  }
}
