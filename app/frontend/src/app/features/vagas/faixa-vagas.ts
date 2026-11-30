/**
 * Geração determinística de códigos de vaga para a prévia local do cadastro em
 * lote. As regras espelham `GeradorFaixasVagas` no backend; a fixture
 * `faixas-vagas.casos.json` é exercitada nas duas suítes para evitar
 * divergência. O servidor continua sendo a autoridade sobre unicidade e
 * criação.
 */

export const LIMITE_LOTE_VAGAS = 100;
export const TAMANHO_MAXIMO_PREFIXO = 12;
export const DIGITOS_MINIMOS = 1;
export const DIGITOS_MAXIMOS = 6;
export const NUMERO_MINIMO = 1;
export const NUMERO_MAXIMO = 9999;
export const PASSO_MINIMO = 1;
export const PASSO_MAXIMO = 9;

export const SEPARADORES_VAGA = ['', '-', '_', '.', '/', ' '] as const;

export type ErroFaixaVagas =
  | 'prefixo_vaga_invalido'
  | 'separador_vaga_invalido'
  | 'faixa_vaga_invalida'
  | 'digitos_vaga_invalidos'
  | 'lote_vaga_invalido'
  | 'codigo_vaga_invalido';

export interface EntradaFaixaVagas {
  readonly prefixo: string | null;
  readonly separador: string | null;
  readonly numeroInicial: number | null;
  readonly numeroFinal: number | null;
  readonly digitos: number | null;
  readonly passo: number | null;
}

export interface ResultadoFaixaVagas {
  readonly codigos: readonly string[];
  readonly erro: ErroFaixaVagas | null;
}

const PREFIXO_VALIDO = /^[A-Z0-9]{0,12}$/;

/** Normaliza e valida a faixa, devolvendo os códigos na ordem gerada. */
export function gerarFaixaVagas(entrada: EntradaFaixaVagas): ResultadoFaixaVagas {
  const prefixo = (entrada.prefixo ?? '').trim().toUpperCase();
  if (!PREFIXO_VALIDO.test(prefixo)) {
    return { codigos: [], erro: 'prefixo_vaga_invalido' };
  }

  let separador = entrada.separador ?? '';
  if (!(SEPARADORES_VAGA as readonly string[]).includes(separador)) {
    return { codigos: [], erro: 'separador_vaga_invalido' };
  }

  if (!prefixo) {
    // Sem prefixo o código é apenas o número; o separador não tem efeito.
    separador = '';
  }

  if (
    !Number.isInteger(entrada.digitos) ||
    entrada.digitos === null ||
    entrada.digitos < DIGITOS_MINIMOS ||
    entrada.digitos > DIGITOS_MAXIMOS
  ) {
    return { codigos: [], erro: 'digitos_vaga_invalidos' };
  }

  const inicio = entrada.numeroInicial;
  const fim = entrada.numeroFinal;
  const passo = entrada.passo;

  if (
    !Number.isInteger(inicio) ||
    inicio === null ||
    inicio < NUMERO_MINIMO ||
    inicio > NUMERO_MAXIMO ||
    !Number.isInteger(fim) ||
    fim === null ||
    fim < NUMERO_MINIMO ||
    fim > NUMERO_MAXIMO ||
    inicio > fim ||
    !Number.isInteger(passo) ||
    passo === null ||
    passo < PASSO_MINIMO ||
    passo > PASSO_MAXIMO
  ) {
    return { codigos: [], erro: 'faixa_vaga_invalida' };
  }

  const quantidade = Math.floor((fim - inicio) / passo) + 1;
  if (quantidade > LIMITE_LOTE_VAGAS) {
    return { codigos: [], erro: 'lote_vaga_invalido' };
  }

  const digitos = entrada.digitos;
  const codigos: string[] = [];
  for (let numero = inicio; numero <= fim; numero += passo) {
    const numeroFormatado = String(numero).padStart(digitos, '0');
    const codigo = prefixo ? `${prefixo}${separador}${numeroFormatado}` : numeroFormatado;
    if (codigo.length < 1 || codigo.length > 32) {
      return { codigos: [], erro: 'codigo_vaga_invalido' };
    }

    codigos.push(codigo);
  }

  return { codigos, erro: null };
}

/** Mensagem de operação para o erro de faixa, sem detalhes internos. */
export function mensagemFaixaVagas(erro: ErroFaixaVagas): string {
  switch (erro) {
    case 'prefixo_vaga_invalido':
      return `Use até ${TAMANHO_MAXIMO_PREFIXO} letras ou números, sem espaços ou símbolos.`;
    case 'separador_vaga_invalido':
      return 'Escolha um separador válido ou nenhum.';
    case 'digitos_vaga_invalidos':
      return `O preenchimento deve ficar entre ${DIGITOS_MINIMOS} e ${DIGITOS_MAXIMOS} dígitos.`;
    case 'faixa_vaga_invalida':
      return 'Informe números entre 1 e 9999, com inicial menor ou igual ao final e passo de 1 a 9.';
    case 'lote_vaga_invalido':
      return `Gere no máximo ${LIMITE_LOTE_VAGAS} vagas por lote.`;
    default:
      return 'O código gerado não é válido.';
  }
}
