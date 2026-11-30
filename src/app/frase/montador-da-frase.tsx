'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Catalogo, Cor } from '@/lib/catalogo';
import { codigoNovo } from '@/lib/foto/guardar';
import { guardarCarrinho, guardarMontagem, lerCarrinhoGuardado, lerMontagemGuardada } from '@/lib/montagem/guardar';
import { CARRINHO_VAZIO, MONTAGEM_VAZIA, type Carrinho, type ItemDoCarrinho } from '@/lib/montagem/tipos';
import { textoDoCampo } from '@/lib/molde/desenhar';
import { limparFrase, valorDoCampo, type Design, type Lado } from '@/lib/molde/tipos';
import { Doca, type DescricaoDaVista, type Vista } from '../montar/doca';
import {
  coresDaPeca,
  ID_DOS_PASSOS,
  nomeDaPeca,
  pecasDaModelagem,
  reduzir,
  resolver,
  type Falta,
} from '../montar/estado';
import { PassoResumo } from '../montar/passo-resumo';
import { Passo, PassoCor, PassoPeca, PassoTamanho } from '../montar/passos';
import { suave, usePreviaCompacta } from '../montar/previa-compacta';
import type { ArteDaPrevia } from '../montar/tela-da-previa';
import { PassoEstilo, PassoFrase, type EstiloQueSaiu } from './passos-da-frase';

// O montador da linha de frases (briefing, "Linhas de produto"; correção do Lucas,
// 30/11/2026): um campo só, em que a pessoa escreve o que quiser; a Divestir oferece os
// estilos (o design e a letra), ela escolhe o que mais combina com a frase, diz se a
// estampa vai na frente ou nas costas e escolhe a peça. Não tem foto. A página é irmã do
// montador da foto: a mesma prévia fixa, os mesmos passos de peça, cor e tamanho e o
// mesmo carrinho. A montagem fica guardada à parte (guardar.ts, linha "frase").

const minusculo = (texto: string) => texto.toLocaleLowerCase('pt-BR');
const noLado = (lado: Lado) => (lado === 'costas' ? 'nas costas' : 'na frente');
// Quantas letras cabem num estilo.
const limiteDo = (estilo: Design) => estilo.config.campos.find((campo) => campo.chave === 'nome')?.max ?? 0;
// A frase numa linha só, para os resumos.
const emUmaLinha = (frase: string) => frase.replace(/\s*\n\s*/g, ' / ');

export function MontadorDaFrase({ catalogo, estilos }: { catalogo: Catalogo; estilos: Design[] }) {
  const [montagem, despachar] = useReducer(reduzir, MONTAGEM_VAZIA);
  const [carrinho, setCarrinho] = useState<Carrinho>(CARRINHO_VAZIO);
  const [restaurada, setRestaurada] = useState(false);
  const [vista, setVista] = useState<Vista | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const doca = useRef<HTMLDivElement>(null);
  const { compacta, aoFocar, aoDesfocar, aoTocar } = usePreviaCompacta(doca);
  const router = useRouter();

  // A frase como a pessoa está escrevendo e como ela vai para a estampa (sem espaço sobrando).
  const escrita = montagem.campos.nome ?? '';
  const frase = limparFrase(escrita);
  // Só os estilos em que a frase cabe: estilo de letra grande aceita frase mais curta.
  const cabem = useMemo(() => estilos.filter((e) => limiteDo(e) >= frase.length), [estilos, frase.length]);
  const limite = Math.max(...estilos.map(limiteDo));
  // As escolhas juntas com o que existe no catálogo e nos estilos.
  const r = useMemo(() => resolver(catalogo, cabem, montagem), [catalogo, cabem, montagem]);

  // Volta de onde a pessoa parou. O site mantém a página escondida entre uma visita e
  // outra, e este efeito roda de novo cada vez que ela aparece: assim a página sempre
  // mostra o que está guardado, inclusive a peça que o carrinho mandou editar.
  useEffect(() => {
    despachar({ tipo: 'restaurar', montagem: lerMontagemGuardada('frase') ?? MONTAGEM_VAZIA });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o navegador só é lido depois de a página abrir
    setCarrinho(lerCarrinhoGuardado());
    setRestaurada(true);
  }, []);

  // Guarda só quando a montagem muda (quando a página volta a aparecer, os efeitos rodam
  // de novo com a montagem de antes: gravar ali apagaria o que o carrinho deixou guardado).
  const guardada = useRef<typeof montagem | null>(null);
  useEffect(() => {
    if (!restaurada || montagem === guardada.current) return;
    guardada.current = montagem;
    guardarMontagem(montagem, 'frase');
  }, [montagem, restaurada]);

  // A altura da prévia fixa, para os passos pararem logo abaixo dela ao rolar.
  useEffect(() => {
    const elemento = doca.current;
    const alvo = raiz.current;
    if (!elemento || !alvo) return;
    const medir = () => alvo.style.setProperty('--altura-da-doca', `${elemento.offsetHeight}px`);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  function irPara(passo: keyof typeof ID_DOS_PASSOS) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.getElementById(ID_DOS_PASSOS[passo])?.scrollIntoView({ behavior: suave(), block: 'start' }),
      ),
    );
  }

  if (!r || !r.design) {
    return (
      <p className="mx-auto mt-16 max-w-[34ch] text-center leading-relaxed">
        Os estilos ainda estão chegando por aqui. Volta daqui a pouco que eles já estarão no lugar.
      </p>
    );
  }

  const estilo = r.design;
  const campo = estilo.config.campos.find((c) => c.chave === 'nome');
  const valores = montagem.campos;
  const pecaNome = nomeDaPeca(r.peca, catalogo.pecas);
  // Antes da modelagem, a peça da prévia é só um exemplo: ninguém escolheu ainda.
  const pecaEscolhida = !!r.modelagem || !!montagem.peca;
  // Antes de a pessoa escrever, a prévia mostra a frase de exemplo do estilo.
  const comExemplo = !frase;
  // O estilo que a pessoa escolheu e que não aceita mais a frase, de tão comprida.
  const preferido = estilos.find((e) => e.slug === montagem.design);
  const saiu: EstiloQueSaiu | null =
    preferido && !cabem.includes(preferido)
      ? { nome: preferido.nome, max: limiteDo(preferido), agora: estilo.nome }
      : null;
  const curtos = estilos.filter((e) => !cabem.includes(e)).map((e) => ({ nome: e.nome, max: limiteDo(e) }));

  // O lado de cada estilo nas miniaturas: o que a pessoa escolheu ou, antes disso, o do
  // próprio estilo (como o "resolver" faz com o estilo escolhido).
  const ladoDo = (design: Design): Lado =>
    montagem.lado && r.lados.includes(montagem.lado)
      ? montagem.lado
      : r.lados.includes(design.config.posicao)
        ? design.config.posicao
        : r.lado;
  const fraseNaArte = (design: Design) => emUmaLinha(textoDoCampo(design.config, 'nome', valores));
  const descrever = (design: Design, cor: Cor, modo = '', lado = r.lado) =>
    `Prévia ilustrativa: a frase ${fraseNaArte(design)} no estilo ${design.nome}, ${minusculo(pecaNome)} ${minusculo(cor.nome)}, estampa ${noLado(lado)}${modo}${comExemplo ? ', com uma frase de exemplo' : ''}`;

  // As vistas da prévia: a estampa de perto, o lado da estampa inteiro e o outro lado.
  const fotosDaCor = r.peca.fotos[r.cor.slug] ?? {};
  const arte: ArteDaPrevia = { tipo: 'design', design: estilo, valores, foto: null };
  const area = r.peca.areas[r.lado]?.previa ?? null;
  const baseDaEstampa = fotosDaCor[r.lado];
  const baseDoOutro = fotosDaCor[r.outroLado];
  const vistas: DescricaoDaVista[] = [];
  if (baseDaEstampa) {
    vistas.push({
      vista: 'perto',
      legenda: 'De perto',
      acao: 'Ver a estampa de perto',
      base: baseDaEstampa,
      area,
      arte,
      perto: true,
      rotulo: descrever(estilo, r.cor, ', de perto'),
    });
    vistas.push({
      vista: 'inteira',
      legenda: r.lado === 'costas' ? 'Costas' : 'Frente',
      acao: r.lado === 'costas' ? 'Ver as costas da peça inteira' : 'Ver a frente da peça inteira',
      base: baseDaEstampa,
      area,
      arte,
      perto: false,
      rotulo: descrever(estilo, r.cor, ', peça inteira'),
    });
  }
  if (baseDoOutro) {
    vistas.push({
      vista: 'outro',
      legenda: r.outroLado === 'costas' ? 'Costas' : 'Frente',
      acao: r.outroLado === 'costas' ? 'Ver as costas' : 'Ver a frente',
      base: baseDoOutro,
      area: r.marcaNoPeito ? (r.peca.areas.peito?.previa ?? null) : null,
      arte: r.marcaNoPeito ? { tipo: 'marca', design: estilo } : null,
      perto: false,
      rotulo: `Prévia ilustrativa: ${minusculo(pecaNome)} ${minusculo(r.cor.nome)}, ${
        r.outroLado === 'costas' ? 'de costas' : 'de frente'
      }${r.marcaNoPeito ? ', com DIVESTIR no peito' : ''}`,
    });
  }
  const vistaGrande: Vista = vista && vistas.some((v) => v.vista === vista) ? vista : (vistas[0]?.vista ?? 'frente');
  const principal = vistas.find((v) => v.vista === vistaGrande);

  // O que ainda falta para a peça ir ao carrinho, na ordem dos passos.
  const falta: Falta[] = [];
  if (!frase) falta.push({ texto: 'escrever a frase', passo: 'nome' });
  if (!r.modelagem && !montagem.peca) falta.push({ texto: 'escolher a peça', passo: 'peca' });
  if (!r.tamanho) falta.push({ texto: 'escolher o tamanho', passo: 'tamanho' });

  // A peça do carrinho que saiu desta montagem (ou a que o carrinho mandou editar): se a
  // pessoa mudar alguma coisa depois de adicionar, a mudança vai para a mesma peça.
  const editada = montagem.editando ? carrinho.itens.find((item) => item.id === montagem.editando) : undefined;
  const jaNoCarrinho = montagem.noCarrinho ? carrinho.itens.find((item) => item.id === montagem.noCarrinho) : undefined;

  // A peça como ela vai para o carrinho, se já estiver completa.
  type PecaPronta = Omit<ItemDoCarrinho, 'id' | 'criadoEm' | 'presente'>;
  const pronta: PecaPronta | null =
    !falta.length && r.tamanho && campo
      ? {
          ...(r.modelagem ? { modelagem: r.modelagem } : {}),
          peca: r.peca.slug,
          cor: r.cor.slug,
          design: estilo.slug,
          lado: r.lado,
          campos: { nome: valorDoCampo(campo, valores) },
          tamanho: r.tamanho,
          foto: null,
        }
      : null;
  const assinar = (p: PecaPronta) => JSON.stringify([p.peca, p.cor, p.design, p.lado, p.campos, p.tamanho]);
  const igualAoCarrinho = !!pronta && !!jaNoCarrinho && assinar(pronta) === assinar(jaNoCarrinho);

  // "outra": adiciona como uma peça a mais, mesmo vindo de uma que já está no carrinho.
  function adicionar(outra = false) {
    if (!pronta) return;
    // Lê de novo antes de mexer: outra aba pode ter mudado o carrinho.
    const atual = lerCarrinhoGuardado();
    const alvo = outra ? null : (montagem.editando ?? montagem.noCarrinho);
    const anterior = alvo ? atual.itens.find((i) => i.id === alvo) : undefined;
    const item: ItemDoCarrinho = {
      ...pronta,
      id: anterior?.id ?? codigoNovo(),
      criadoEm: anterior?.criadoEm ?? new Date().toISOString(),
      presente: anterior?.presente ?? null,
    };
    const novo: Carrinho = {
      versao: 1,
      itens: anterior ? atual.itens.map((i) => (i.id === anterior.id ? item : i)) : [...atual.itens, item],
    };
    guardarCarrinho(novo);
    setCarrinho(novo);
    if (anterior && montagem.editando) {
      // Editou do carrinho: a peça volta para lá já com as mudanças, e a página fica
      // livre para a próxima frase.
      despachar({ tipo: 'nova' });
      router.push('/carrinho');
      return;
    }
    despachar({ tipo: 'no-carrinho', id: item.id });
  }

  function criarOutra() {
    despachar({ tipo: 'nova' });
    setVista(null);
    window.scrollTo({ top: 0, behavior: suave() });
  }

  return (
    <div
      ref={raiz}
      // Tablet: a mesma coluna do celular, centralizada, para a prévia não engolir a tela.
      className="sm:mx-auto sm:max-w-xl lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:gap-x-12 xl:gap-x-16"
    >
      <div className="lg:col-start-2 lg:row-start-1">
        <h1 className="font-titulo text-[clamp(2.25rem,9vw,4rem)] leading-none uppercase">Veste a sua frase</h1>
        <p className="mt-3 hidden max-w-[28ch] font-destaque text-[1.6rem] leading-tight italic lg:block">
          Escreve o que quiser, escolhe o estilo e vê a sua frase virar roupa.
        </p>
      </div>

      <div
        ref={doca}
        className={`@container sticky top-0 z-20 -mx-4 mt-4 border-b border-verde bg-creme px-4 pt-3 pb-1 lg:top-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:mt-0 lg:border-0 lg:px-0 lg:pt-0 lg:pb-0 ${
          compacta
            ? '[--altura-da-vista:9.5rem]'
            : '[--altura-da-vista:min(clamp(12.5rem,35svh,19rem),calc((100cqw-8.25rem)*1.25))] sm:[--altura-da-vista:min(clamp(16rem,42svh,28rem),calc((100cqw-8.25rem)*1.25))] lg:[--altura-da-vista:min(calc(100dvh-10rem),46rem,calc((100cqw-8.25rem)*1.25))]'
        }`}
      >
        <Doca
          vistas={vistas}
          grande={vistaGrande}
          aoVer={setVista}
          cores={coresDaPeca(catalogo, r.peca)}
          cor={r.cor}
          aoEscolherCor={(slug) => despachar({ tipo: 'cor', slug })}
          exemplo={false}
          compacta={compacta}
        />
        {/* Quem usa leitor de tela ouve a prévia sempre que ela muda. */}
        <p className="sr-only" aria-live="polite">
          {principal?.rotulo}
        </p>
      </div>

      <ol
        onFocus={aoFocar}
        onBlur={aoDesfocar}
        onPointerDownCapture={aoTocar}
        className="mt-1 lg:col-start-2 lg:row-start-2 lg:mt-8"
      >
        <Passo id={ID_DOS_PASSOS.nome} numero={1} titulo="A frase" resumo={frase ? emUmaLinha(frase) : null}>
          <PassoFrase
            valor={escrita}
            max={limite}
            saiu={saiu}
            aoMudar={(valor) => despachar({ tipo: 'campo', chave: 'nome', valor })}
          />
        </Passo>

        <Passo
          id={ID_DOS_PASSOS.design}
          numero={2}
          titulo="O estilo"
          resumo={frase || r.designEscolhido ? `${estilo.nome}, ${noLado(r.lado)}` : null}
        >
          <PassoEstilo
            estilos={cabem}
            curtos={curtos}
            estilo={estilo}
            marcado={!!frase || r.designEscolhido}
            valores={valores}
            comExemplo={comExemplo}
            peca={r.peca}
            cor={r.cor}
            lado={r.lado}
            lados={r.lados}
            ladoDoEstilo={ladoDo}
            marcaNoPeito={r.marcaNoPeito}
            rotuloDoEstilo={(design) => descrever(design, r.cor, ', de perto', ladoDo(design))}
            aoEscolher={(slug) => {
              despachar({ tipo: 'design', slug, de: estilo.slug });
              setVista('perto');
            }}
            aoEscolherLado={(lado) => despachar({ tipo: 'lado', lado })}
          />
        </Passo>

        <Passo id={ID_DOS_PASSOS.peca} numero={3} titulo="A peça" resumo={pecaEscolhida ? pecaNome : null}>
          <PassoPeca
            pecas={r.pecas}
            modelagem={r.modelagem}
            peca={r.peca}
            cor={r.cor}
            aoEscolherModelagem={(modelagem) =>
              // A peça escolhida fica, se existir na modelagem nova; senão entra a primeira dela.
              despachar({
                tipo: 'modelagem',
                modelagem,
                peca: pecasDaModelagem(catalogo, modelagem).some((p) => p.slug === montagem.peca)
                  ? montagem.peca
                  : null,
              })
            }
            aoEscolher={(slug) => despachar({ tipo: 'peca', slug })}
          />
        </Passo>

        <Passo id={ID_DOS_PASSOS.cor} numero={4} titulo="A cor" resumo={r.cor.nome}>
          <PassoCor
            cores={coresDaPeca(catalogo, r.peca)}
            cor={r.cor}
            peca={r.peca}
            lado={r.lado}
            arte={arte}
            aoEscolher={(slug) => despachar({ tipo: 'cor', slug })}
            rotuloDaCor={(cor) => descrever(estilo, cor, ', de perto')}
          />
        </Passo>

        <Passo id={ID_DOS_PASSOS.tamanho} numero={5} titulo="O tamanho" resumo={r.tamanho}>
          <PassoTamanho
            peca={r.peca}
            tamanho={r.tamanho}
            aoEscolher={(tamanho) => despachar({ tipo: 'tamanho', tamanho })}
          />
        </Passo>

        <Passo id={ID_DOS_PASSOS.carrinho} numero={6} titulo="Sua Divestir">
          <PassoResumo
            frase
            r={r}
            nomeDaPeca={pecaEscolhida ? pecaNome : '—'}
            nome={campo && frase ? emUmaLinha(valorDoCampo(campo, valores)) : ''}
            valores={valores}
            foto={null}
            falta={falta}
            pecasNoCarrinho={carrinho.itens.length}
            situacao={editada ? 'editando' : igualAoCarrinho ? 'no-carrinho' : jaNoCarrinho ? 'mudou' : 'nova'}
            rotulo={descrever(estilo, r.cor, ', de perto')}
            aoAdicionar={() => adicionar()}
            aoAdicionarOutra={() => adicionar(true)}
            aoCriarOutra={criarOutra}
            aoIrPara={irPara}
            aoTrocarFoto={() => {}}
            fotoSemQualidade={false}
          />
        </Passo>
      </ol>
    </div>
  );
}
