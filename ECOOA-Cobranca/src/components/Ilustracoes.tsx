/**
 * Ilustrações do ECOOA: o passarinho da marca em várias situações.
 * Arquivos em public/ilustracoes/passaro*.png, gerados a partir do desenho original
 * (Logo ECOOA/passarinho-original.webp); originais e folha de todos em Logo ECOOA/passarinhos/.
 * Os desenhos antigos (Open Doodles, CC0) continuam em public/ilustracoes/*.svg e
 * podem ser usados pelo nome com extensão: <Desenho nome="dancing.svg" />.
 */

type P = { className?: string; titulo?: string };

/** Suba este número quando trocar os desenhos: força o navegador a buscar os arquivos novos */
const VERSAO = 4;

function Ilustracao({ arquivo, className = "", titulo }: P & { arquivo: string }) {
  const src = `/ilustracoes/${arquivo.includes(".") ? arquivo : `${arquivo}.png`}?v=${VERSAO}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={titulo ?? ""}
      aria-hidden={titulo ? undefined : true}
      className={`object-contain select-none ${className}`}
      draggable={false}
      loading="lazy"
    />
  );
}

/** Qualquer desenho de public/ilustracoes pelo nome (sem extensão = .png do passarinho) */
export const Desenho = ({ nome, ...p }: P & { nome: string }) => <Ilustracao arquivo={nome} {...p} />;

/** Destaque da landing: o passarinho da marca */
export const PessoaDisparo = (p: P) => <Ilustracao arquivo="passaro" {...p} />;
/** Versão branca (para o painel azul da tela de entrar): passarinho com a carta no bico */
export const PassaroBranco = (p: P) => <Ilustracao arquivo="passaro-branco" {...p} />;
/** Depoimento e coluna do painel */
export const Mascote = (p: P) => <Ilustracao arquivo="passaro-carta" {...p} />;
/** Passo 1: traga a planilha */
export const Planilha = (p: P) => <Ilustracao arquivo="passaro-planilha" {...p} />;
/** Passo 2: conecte o WhatsApp */
export const CelularQR = (p: P) => <Ilustracao arquivo="passaro-celular" {...p} />;
/** Passo 3: o sistema trabalha sozinho */
export const Calendario = (p: P) => <Ilustracao arquivo="passaro-calendario" {...p} />;
/** Um envio por vez, com pausa */
export const Escudo = (p: P) => <Ilustracao arquivo="passaro-escudo" {...p} />;
/** Resultado na tela */
export const Resultado = (p: P) => <Ilustracao arquivo="passaro-grafico" {...p} />;
/** Mensagem com o nome de cada um */
export const Conversa = (p: P) => <Ilustracao arquivo="passaro-coracao" {...p} />;
/** Telas sem dados */
export const CaixaVazia = (p: P) => <Ilustracao arquivo="passaro-dormindo" {...p} />;
/** Importar planilha (painel vazio) */
export const Caixa = (p: P) => <Ilustracao arquivo="passaro-caixa" {...p} />;
