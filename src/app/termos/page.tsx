import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { DIAS_SEM_PAGAR, MINUTOS_DO_PIX, PRAZO_EM_TEXTO } from '@/lib/loja';
import { Contato, Documento, QuemOpera, Secao, elo } from '../documento';

// Termos de uso e de compra. Rascunho do Claude (30/11/2026) para o advogado conferir:
// os pontos que dependem de decisão estão no CLAUDE.md ("Termos, privacidade e trocas").
export const metadata: Metadata = {
  title: 'Termos de uso e de compra | Divestir',
  description: 'As regras para montar e comprar a sua Divestir: a foto, a frase, o pagamento, o prazo e a entrega.',
};

export const viewport: Viewport = { themeColor: '#faf5eb' };

const RESUMO = [
  {
    comeco: 'Cada peça é feita só para você,',
    resto: 'com a sua foto ou a sua frase, depois que o pagamento é aprovado.',
  },
  {
    comeco: 'A prévia é ilustrativa:',
    resto: 'mostra como a estampa fica, mas a cor e a posição podem variar um pouco na peça de verdade.',
  },
  { comeco: 'A foto precisa de autorização', resto: 'de quem aparece nela. Quem garante isso é você.' },
  {
    comeco: 'A equipe confere cada pedido',
    resto: 'antes de produzir. Se não der para fazer, você manda outra foto ou recebe o dinheiro de volta.',
  },
  {
    comeco: `A peça fica pronta em ${PRAZO_EM_TEXTO},`,
    resto: 'e depois vem o prazo da entrega, que aparece no fechamento do pedido.',
  },
];

export default function Termos() {
  return (
    <Documento
      href="/termos"
      titulo="Termos de uso e de compra"
      frase="As regras do jogo, sem letra miúda."
      resumo={RESUMO}
    >
      <Secao titulo="Quem é a Divestir">
        <p>
          A Divestir é uma loja online de roupas personalizadas feitas sob demanda: você monta a peça no site, com a sua
          foto ou a sua frase, e a gente produz e entrega.
        </p>
        <QuemOpera />
        <Contato assunto="Para falar com a gente" />
      </Secao>

      <Secao titulo="O combinado">
        <p>
          Ao montar uma peça ou fechar um pedido, você concorda com estes termos, com a{' '}
          <Link href="/privacidade" className={elo}>
            política de privacidade
          </Link>{' '}
          e com a política de{' '}
          <Link href="/trocas" className={elo}>
            trocas e devoluções
          </Link>
          . Vale a versão que estava no site no dia do seu pedido.
        </p>
        <p>
          Para comprar, você precisa ter 18 anos ou mais. Quem é mais novo compra junto com a mãe, o pai ou o
          responsável.
        </p>
      </Secao>

      <Secao titulo="Como funciona">
        <ul>
          <li>
            Você escolhe a peça, o design ou o estilo, a cor e o tamanho, e manda a sua foto ou escreve a sua frase.
          </li>
          <li>O site mostra a prévia da peça. Quando você põe a peça no carrinho, está aprovando o que viu.</li>
          <li>Depois do pagamento aprovado, a equipe confere a arte e a peça entra em produção.</li>
          <li>A peça pronta é enviada para o endereço do pedido, e você acompanha tudo por e-mail.</li>
        </ul>
        <h3>A prévia é ilustrativa</h3>
        <p>
          A prévia existe para você ver como a estampa fica antes de comprar. Ela é uma montagem, não uma foto da sua
          peça pronta: as cores mudam de uma tela para outra e cada estampa é aplicada numa peça de verdade, então
          pequenas diferenças de tom, de tamanho e de posição são normais.
        </p>
        <h3>Tamanhos</h3>
        <p>
          Cada peça mostra os tamanhos disponíveis e, quando existe, a tabela de medidas. Confere as medidas com uma
          peça que você já tem: como a sua Divestir é feita só para você, não temos outra igual no estoque.
        </p>
      </Secao>

      <Secao titulo="A sua foto">
        <ul>
          <li>
            Você garante que a foto é sua, ou que tem permissão para usá-la, e que tem autorização de quem aparece nela.
            Se aparece criança ou adolescente, quem autoriza é a mãe, o pai ou o responsável.
          </li>
          <li>
            A foto continua sendo sua. Você só autoriza a Divestir a usá-la para fazer a sua peça: tirar o fundo, montar
            a estampa e imprimir.
          </li>
          <li>
            A Divestir só mostra a sua peça ou a sua foto em conteúdos da marca se você marcar essa autorização, que é
            opcional, no fechamento do pedido. Você pode voltar atrás quando quiser: é só avisar.
          </li>
          <li>
            O site confere a qualidade da foto e não aceita foto que deixaria a estampa ruim. A equipe também pode pedir
            outra foto depois da compra.
          </li>
        </ul>
      </Secao>

      <Secao titulo="A sua frase">
        <ul>
          <li>
            A frase vai para a estampa do jeito que você escreveu. Confere letra por letra na prévia: erro de digitação
            que você aprovou não é defeito de produção.
          </li>
          <li>Emoji e alguns símbolos não saem na estampa. O site avisa e deixa esses sinais de fora.</li>
          <li>O que está escrito na frase é escolha sua, e a responsabilidade por ela também.</li>
        </ul>
      </Secao>

      <Secao titulo="O que não entra numa Divestir">
        <p>A gente não produz foto ou frase com:</p>
        <ul>
          <li>nudez ou conteúdo sexual;</li>
          <li>violência, ameaça ou incentivo a crime;</li>
          <li>
            ofensa, humilhação ou discriminação contra qualquer pessoa ou grupo, por raça, cor, origem, religião,
            gênero, orientação sexual, idade, deficiência ou qualquer outro motivo;
          </li>
          <li>a imagem de alguém que não autorizou, o que inclui pessoas famosas;</li>
          <li>
            logo, símbolo, personagem ou obra de outra pessoa ou empresa. Citar o nome de uma marca dentro da sua frase,
            em letra comum, pode; o que não pode é a peça parecer um produto oficial dela;
          </li>
          <li>qualquer outra coisa que a lei proíba.</li>
        </ul>
        <p>
          A equipe olha cada pedido antes de produzir. Se a foto ou a frase não puder ser feita, a gente avisa e você
          escolhe: manda outra ou recebe de volta tudo o que pagou.
        </p>
        <p>
          Quem responde pelo conteúdo enviado é quem enviou. Se a Divestir tiver prejuízo porque uma foto ou uma frase
          feriu o direito de alguém, pode cobrar esse prejuízo de quem mandou.
        </p>
      </Secao>

      <Secao titulo="Preço e pagamento">
        <ul>
          <li>
            Os preços estão em reais e aparecem em cada peça. O frete é calculado pelo CEP e aparece antes do pagamento,
            separado do preço das peças.
          </li>
          <li>
            Você paga por Pix ou cartão de crédito. As parcelas disponíveis aparecem na hora de pagar. O pagamento é
            processado pela Stone (Pagar.me): a Divestir não vê nem guarda o número do seu cartão.
          </li>
          <li>
            O código Pix vale {MINUTOS_DO_PIX} minutos; se ele vencer, é só gerar outro. Pedido que fica{' '}
            {DIAS_SEM_PAGAR} dias sem pagamento é cancelado sozinho.
          </li>
          <li>O pedido só é confirmado, e a produção só começa, depois do pagamento aprovado.</li>
        </ul>
      </Secao>

      <Secao titulo="Prazo e entrega">
        <ul>
          <li>
            A sua peça fica pronta em {PRAZO_EM_TEXTO}, contados do pagamento aprovado. Depois vem o prazo da
            transportadora. No fechamento do pedido, cada opção de frete já mostra os dois prazos somados.
          </li>
          <li>Se a equipe precisar de outra foto, o prazo volta a contar quando a foto nova chegar.</li>
          <li>Entregamos em todo o Brasil. Quando a peça sai, você recebe o código de rastreio por e-mail.</li>
          <li>Confere o endereço antes de pagar: é para ele que a peça vai.</li>
          <li>
            O link do pedido, que aparece depois da compra e vai no e-mail, mostra em que etapa a peça está. Guarde esse
            link e não compartilhe com quem não deve ver o pedido.
          </li>
        </ul>
      </Secao>

      <Secao titulo="Trocas, devoluções e cancelamento">
        <p>
          Defeito, peça diferente do pedido, desistência e cancelamento têm uma página só para eles:{' '}
          <Link href="/trocas" className={elo}>
            trocas e devoluções
          </Link>
          .
        </p>
      </Secao>

      <Secao titulo="O que é da Divestir">
        <p>
          Os designs, os estilos de letra, a marca Divestir, as imagens e os textos do site são da Divestir. Comprar uma
          peça não dá o direito de copiar, reproduzir ou vender os designs. A sua foto e a sua frase continuam sendo
          suas.
        </p>
      </Secao>

      <Secao titulo="Mudanças, lei e foro">
        <p>
          Estes termos podem mudar, e a versão nova passa a valer para os pedidos feitos depois dela. A data lá em cima
          mostra qual é a versão de agora.
        </p>
        <p>
          Vale a lei brasileira, com o Código de Defesa do Consumidor. Se for preciso levar alguma questão à Justiça, o
          foro é o da cidade de quem comprou.
        </p>
      </Secao>
    </Documento>
  );
}
