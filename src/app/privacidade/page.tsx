import type { Metadata, Viewport } from 'next';
import { DIAS_SEM_PAGAR } from '@/lib/loja';
import { Contato, Documento, QuemOpera, Secao } from '../documento';

// Política de privacidade (LGPD). Rascunho do Claude (30/11/2026) para o advogado
// conferir. Tudo o que está aqui descreve o que o site faz de verdade: mudou o que o
// site guarda ou com quem ele fala, muda este texto.
export const metadata: Metadata = {
  title: 'Política de privacidade | Divestir',
  description: 'O que a Divestir guarda, para que usa, com quem compartilha e como você pede para apagar.',
};

export const viewport: Viewport = { themeColor: '#faf5eb' };

const RESUMO = [
  {
    comeco: 'A sua foto serve para fazer a sua peça.',
    resto: 'A Divestir só mostra a foto ou a peça em divulgação se você autorizar.',
  },
  { comeco: 'Foto de quem não compra', resto: 'é apagada sozinha em 30 dias.' },
  { comeco: 'A Divestir não vê o seu cartão:', resto: 'os dados dele vão direto para a empresa de pagamento.' },
  { comeco: 'Seus dados não são vendidos,', resto: 'e o site não usa rastreio de publicidade.' },
  { comeco: 'Você manda nos seus dados:', resto: 'pode pedir para ver, corrigir ou apagar quando quiser.' },
];

export default function Privacidade() {
  return (
    <Documento
      href="/privacidade"
      titulo="Política de privacidade"
      frase="A sua foto serve para fazer a sua peça. E só."
      resumo={RESUMO}
    >
      <Secao titulo="Quem cuida dos seus dados">
        <p>
          A Divestir é a responsável pelos dados que você deixa no site, e segue a Lei Geral de Proteção de Dados (a
          LGPD).
        </p>
        <QuemOpera />
        <Contato assunto="Para qualquer assunto de privacidade" />
      </Secao>

      <Secao titulo="O que a gente guarda">
        <h3>Quando você monta uma peça</h3>
        <ul>
          <li>A foto que você manda e o recorte dela, sem o fundo.</li>
          <li>O nome ou a frase da estampa, e a peça, a cor e o tamanho escolhidos.</li>
        </ul>
        <h3>Quando você fecha um pedido</h3>
        <ul>
          <li>Nome, e-mail, WhatsApp e CPF.</li>
          <li>O endereço de entrega.</li>
          <li>Quando a peça é presente, o nome de quem recebe e a mensagem do cartão.</li>
          <li>As suas respostas sobre a autorização da foto e sobre a divulgação.</li>
          <li>
            A forma de pagamento e se ele foi aprovado. Os dados do cartão vão direto do seu aparelho para a empresa de
            pagamento: a Divestir não recebe nem guarda o número.
          </li>
        </ul>
        <h3>Quando você usa o site</h3>
        <ul>
          <li>
            Um código gerado a partir do seu endereço de internet, embaralhado de um jeito que não dá para voltar ao
            endereço original. Ele serve só para contar acessos e barrar abuso, e é apagado em poucos dias.
          </li>
          <li>Os registros técnicos de acesso que todo servidor de site mantém.</li>
        </ul>
      </Secao>

      <Secao titulo="O que fica no seu aparelho">
        <p>
          Para você voltar de onde parou, o site guarda no seu próprio navegador a montagem em andamento, o recorte da
          foto, o carrinho e os pedidos feitos nos últimos 30 dias. Isso fica no seu aparelho: limpar os dados do
          navegador apaga tudo.
        </p>
        <p>O site não usa cookies de publicidade nem ferramentas que acompanham você por outros sites.</p>
      </Secao>

      <Secao titulo="Para que a gente usa">
        <ul>
          <li>
            <strong>Fazer, cobrar e entregar a sua peça,</strong> e avisar você de cada etapa do pedido por e-mail. É o
            que o contrato de compra pede.
          </li>
          <li>
            <strong>Cumprir a lei,</strong> como emitir nota fiscal e guardar os registros que ela exige.
          </li>
          <li>
            <strong>Proteger o site e os clientes</strong> contra fraude e abuso.
          </li>
          <li>
            <strong>Mostrar a sua peça ou a sua foto em conteúdos da marca,</strong> só se você tiver marcado essa
            autorização no pedido. Ela é opcional, e você pode retirar quando quiser.
          </li>
        </ul>
        <p>A Divestir não manda propaganda para o seu e-mail ou WhatsApp sem você pedir.</p>
      </Secao>

      <Secao titulo="Com quem a gente compartilha">
        <p>Só com quem precisa participar para a sua peça existir, e só com o necessário:</p>
        <ul>
          <li>
            <strong>Photoroom:</strong> recebe a foto para tirar o fundo.
          </li>
          <li>
            <strong>Supabase:</strong> guarda o banco de dados e as fotos, em servidores em São Paulo.
          </li>
          <li>
            <strong>Vercel:</strong> mantém o site no ar.
          </li>
          <li>
            <strong>Stone (Pagar.me):</strong> processa o pagamento. Recebe nome, e-mail, CPF, celular, endereço e,
            direto do seu aparelho, os dados do cartão.
          </li>
          <li>
            <strong>A confecção parceira:</strong> recebe a arte, a peça e os dados de entrega, porque é ela que produz
            e posta o pedido.
          </li>
          <li>
            <strong>Melhor Envio e a transportadora:</strong> recebem o CEP para calcular o frete, e o nome e o endereço
            para entregar.
          </li>
          <li>
            <strong>Resend:</strong> envia os e-mails do pedido.
          </li>
          <li>
            <strong>ViaCEP:</strong> recebe o CEP que você digita, para preencher o endereço.
          </li>
          <li>
            <strong>Autoridades,</strong> quando a lei ou uma ordem da Justiça exigir.
          </li>
        </ul>
        <p>
          Algumas dessas empresas ficam fora do Brasil ou usam servidores em outros países. Nesses casos os dados viajam
          com a proteção que a LGPD pede.
        </p>
        <p>A Divestir não vende os seus dados para ninguém.</p>
      </Secao>

      <Secao titulo="Por quanto tempo">
        <ul>
          <li>
            <strong>Foto de quem montou e não comprou:</strong> apagada sozinha em 30 dias.
          </li>
          <li>
            <strong>Foto de um pedido feito:</strong> fica guardada enquanto for preciso para produzir, entregar e
            resolver qualquer troca ou defeito. Você pode pedir para apagar antes disso.
          </li>
          <li>
            <strong>Pedido que não foi pago:</strong> é cancelado depois de {DIAS_SEM_PAGAR} dias.
          </li>
          <li>
            <strong>Dados do pedido pago:</strong> ficam pelo tempo que a lei exige para registros fiscais e de consumo.
          </li>
        </ul>
      </Secao>

      <Secao titulo="Fotos de outras pessoas e de crianças">
        <p>
          Quase toda Divestir leva a foto de outra pessoa, e é por isso que o pedido pede a sua confirmação de que quem
          aparece autorizou. Quando a foto é de criança ou adolescente, quem autoriza é a mãe, o pai ou o responsável.
        </p>
        <p>Se você aparece numa foto enviada por outra pessoa e quer que ela seja apagada, é só pedir.</p>
      </Secao>

      <Secao titulo="Os seus direitos">
        <p>A LGPD garante que você pode, a qualquer momento:</p>
        <ul>
          <li>saber se a Divestir tem dados seus e receber uma cópia deles;</li>
          <li>corrigir o que estiver errado ou desatualizado;</li>
          <li>pedir para apagar a foto e os dados que não precisam mais ficar guardados;</li>
          <li>saber com quem os seus dados foram compartilhados;</li>
          <li>retirar uma autorização que deu, como a de divulgação;</li>
          <li>reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</li>
        </ul>
        <p>
          Para pedir, fala com a gente pelo contato do começo desta página, de preferência com o número do pedido. A
          resposta completa chega em até 15 dias.
        </p>
      </Secao>

      <Secao titulo="Segurança">
        <p>
          As fotos ficam num espaço fechado, que só a equipe da Divestir consegue abrir. Os dados viajam protegidos
          entre o seu aparelho e o site, e só a equipe que cuida dos pedidos tem acesso a eles.
        </p>
        <p>
          Nenhum sistema é perfeito. Se acontecer algum problema de segurança que possa afetar você, a gente avisa você
          e a ANPD.
        </p>
      </Secao>

      <Secao titulo="Mudanças nesta política">
        <p>Esta política pode mudar quando o site mudar. A data lá em cima mostra qual é a versão de agora.</p>
      </Secao>
    </Documento>
  );
}
