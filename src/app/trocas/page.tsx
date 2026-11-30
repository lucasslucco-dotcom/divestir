import type { Metadata, Viewport } from 'next';
import { Contato, Documento, Secao } from '../documento';

// Trocas, devoluções e cancelamento. Rascunho do Claude (30/11/2026) para o advogado
// conferir. Escrito pelo caminho mais seguro, que é o que o Código de Defesa do
// Consumidor já garante hoje (desistência em 7 dias, 90 dias para reclamar de defeito,
// 30 dias para resolver). O que depende de decisão do Lucas e do advogado está no
// CLAUDE.md ("Termos, privacidade e trocas").
export const metadata: Metadata = {
  title: 'Trocas e devoluções | Divestir',
  description: 'O que fazer se a sua Divestir chegou com defeito, diferente do pedido, ou se você desistiu da compra.',
};

export const viewport: Viewport = { themeColor: '#faf5eb' };

const RESUMO = [
  { comeco: 'Chegou com defeito ou diferente do pedido?', resto: 'A gente refaz a peça, sem custo nenhum para você.' },
  {
    comeco: 'Desistiu da compra?',
    resto: 'Você tem 7 dias, contados do dia em que recebeu, para devolver e ter o dinheiro de volta.',
  },
  { comeco: 'A peça ainda não entrou em produção?', resto: 'Dá para cancelar e receber tudo de volta.' },
  { comeco: 'Em qualquer caso,', resto: 'é só falar com a gente com o número do pedido.' },
];

export default function Trocas() {
  return (
    <Documento
      href="/trocas"
      titulo="Trocas e devoluções"
      frase="Se algo não saiu como devia, a gente resolve."
      resumo={RESUMO}
    >
      <Secao titulo="Antes de comprar, confere">
        <p>
          Cada Divestir é feita só para você, então não existe outra igual esperando no estoque. Vale um minuto de
          atenção antes de pagar:
        </p>
        <ul>
          <li>a prévia: a foto, o enquadramento, o nome ou a frase, letra por letra;</li>
          <li>o tamanho, comparando a tabela de medidas com uma peça que você já tem;</li>
          <li>a peça, a cor e o lado da estampa;</li>
          <li>o endereço de entrega.</li>
        </ul>
      </Secao>

      <Secao titulo="Cancelar antes da produção">
        <p>
          Enquanto a sua peça não entrou em produção, você pode cancelar o pedido e receber de volta tudo o que pagou.
          Fala com a gente o quanto antes: a produção começa logo depois que a equipe confere a arte.
        </p>
      </Secao>

      <Secao titulo="Desistir da compra">
        <p>
          Quem compra pela internet pode desistir em até 7 dias corridos, contados do dia em que recebeu a peça, sem
          precisar explicar o motivo. É o que diz o Código de Defesa do Consumidor.
        </p>
        <ul>
          <li>Avisa a gente dentro dos 7 dias, com o número do pedido.</li>
          <li>A gente manda as instruções para devolver a peça. O frete da devolução é por nossa conta.</li>
          <li>A peça volta sem uso e sem lavar.</li>
          <li>Você recebe de volta tudo o que pagou, inclusive o frete da ida.</li>
        </ul>
      </Secao>

      <Secao titulo="Chegou com defeito ou diferente do pedido">
        <p>
          Estampa falhada ou soltando, costura aberta, furo, mancha, ou uma peça, cor, tamanho, foto ou frase diferente
          do que você pediu: isso é com a gente.
        </p>
        <ul>
          <li>Você tem 90 dias, contados do recebimento, para avisar.</li>
          <li>Manda o número do pedido e fotos que mostrem o problema.</li>
          <li>A gente refaz a sua peça e envia de novo, sem custo nenhum para você.</li>
          <li>
            Se o problema não for resolvido em 30 dias, você escolhe: outra peça, o dinheiro de volta ou um desconto no
            valor pago.
          </li>
        </ul>
      </Secao>

      <Secao titulo="O que não é defeito">
        <ul>
          <li>
            Pequenas diferenças de tom, de tamanho e de posição da estampa em relação à prévia. A prévia é uma montagem,
            as cores mudam de tela para tela e cada peça é estampada de verdade.
          </li>
          <li>Erro de digitação no nome ou na frase que estava na prévia aprovada.</li>
          <li>Um tamanho que não serviu, quando a peça veio no tamanho pedido e dentro da tabela de medidas.</li>
          <li>Desgaste de uso, ou estrago por lavar ou passar de um jeito diferente do recomendado.</li>
        </ul>
        <h3>Para a estampa durar</h3>
        <p>Lave a peça como uma roupa comum e nunca passe o ferro em cima da estampa.</p>
      </Secao>

      <Secao titulo="O tamanho não serviu">
        <p>
          Dentro dos 7 dias da desistência, você devolve a peça, recebe o dinheiro e, se quiser, faz um pedido novo no
          tamanho certo. Depois desse prazo, como a peça foi feita só para você, a gente não consegue trocar por outro
          tamanho.
        </p>
      </Secao>

      <Secao titulo="Se a entrega der errado">
        <ul>
          <li>
            <strong>Atrasou ou o rastreio parou:</strong> fala com a gente, que a gente vai atrás da transportadora.
          </li>
          <li>
            <strong>Não chegou ou se perdeu no caminho:</strong> você escolhe entre uma peça nova ou o dinheiro de
            volta.
          </li>
          <li>
            <strong>Voltou porque o endereço estava errado ou não tinha ninguém para receber:</strong> a gente envia de
            novo, e o novo frete fica por sua conta.
          </li>
        </ul>
      </Secao>

      <Secao titulo="Como o dinheiro volta">
        <ul>
          <li>
            <strong>Pagou por Pix:</strong> a devolução é feita por Pix, para a mesma conta.
          </li>
          <li>
            <strong>Pagou no cartão:</strong> a compra é estornada no próprio cartão. O valor aparece na fatura seguinte
            ou na outra, conforme o banco.
          </li>
        </ul>
      </Secao>

      <Secao titulo="Como pedir">
        <Contato assunto="Para cancelar, devolver ou avisar de um problema" />
        <p>Diz o número do pedido, que está no e-mail de confirmação e na página do pedido, e conta o que aconteceu.</p>
      </Secao>
    </Documento>
  );
}
