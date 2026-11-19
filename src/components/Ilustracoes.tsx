/**
 * Ilustrações do ECOOA.
 * Desenhos: Open Doodles, de Pablo Stanley (https://www.opendoodles.com), licença CC0.
 * Os arquivos em public/ilustracoes/ foram recoloridos para a paleta:
 * tinta #000000 e destaque #FF5678 viraram #007AFF; destaque escuro #CF536D virou #0062CC.
 */

type P = { className?: string; titulo?: string };

function Ilustracao({ arquivo, className = "", titulo }: P & { arquivo: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/ilustracoes/${arquivo}.svg`}
      alt={titulo ?? ""}
      aria-hidden={titulo ? undefined : true}
      className={`object-contain select-none ${className}`}
      draggable={false}
      loading="lazy"
    />
  );
}

/** Qualquer desenho de public/ilustracoes pelo nome do arquivo (sem .svg) */
export const Desenho = ({ nome, ...p }: P & { nome: string }) => <Ilustracao arquivo={nome} {...p} />;

/** Destaque da landing: pessoa dançando com o celular */
export const PessoaDisparo = (p: P) => <Ilustracao arquivo="dancing" {...p} />;
/** Depoimento e tela de entrada */
export const Mascote = (p: P) => <Ilustracao arquivo="roller-skating" {...p} />;
/** Passo 1: traga a planilha */
export const Planilha = (p: P) => <Ilustracao arquivo="reading-side" {...p} />;
/** Passo 2: conecte o WhatsApp */
export const CelularQR = (p: P) => <Ilustracao arquivo="selfie" {...p} />;
/** Passo 3: o sistema trabalha sozinho */
export const Calendario = (p: P) => <Ilustracao arquivo="chilling" {...p} />;
/** Um envio por vez, com pausa */
export const Escudo = (p: P) => <Ilustracao arquivo="meditating" {...p} />;
/** Resultado na tela */
export const Resultado = (p: P) => <Ilustracao arquivo="jumping" {...p} />;
/** Mensagem com o nome de cada um */
export const Conversa = (p: P) => <Ilustracao arquivo="loving" {...p} />;
/** Telas sem dados */
export const CaixaVazia = (p: P) => <Ilustracao arquivo="plant" {...p} />;
/** Importar planilha (painel vazio) */
export const Caixa = (p: P) => <Ilustracao arquivo="unboxing" {...p} />;
