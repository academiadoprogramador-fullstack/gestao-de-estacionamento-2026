import casos from './faixas-vagas.casos.json';
import { gerarFaixaVagas, mensagemFaixaVagas } from './faixa-vagas';

interface CasoValido {
  readonly nome: string;
  readonly prefixo: string;
  readonly separador: string;
  readonly inicio: number;
  readonly fim: number;
  readonly digitos: number;
  readonly passo: number;
  readonly codigos: readonly string[];
}

interface CasoInvalido {
  readonly nome: string;
  readonly prefixo: string;
  readonly separador: string;
  readonly inicio: number;
  readonly fim: number;
  readonly digitos: number;
  readonly passo: number;
  readonly erro: string;
}

const fixture = casos as {
  readonly validos: readonly CasoValido[];
  readonly invalidos: readonly CasoInvalido[];
};

describe('faixa-vagas', () => {
  it.each(fixture.validos)('gera a faixa da fixture: $nome', (caso) => {
    const resultado = gerarFaixaVagas({
      prefixo: caso.prefixo,
      separador: caso.separador,
      numeroInicial: caso.inicio,
      numeroFinal: caso.fim,
      digitos: caso.digitos,
      passo: caso.passo,
    });

    expect(resultado.erro).toBeNull();
    expect(resultado.codigos).toEqual(caso.codigos);
  });

  it.each(fixture.invalidos)('recusa a faixa da fixture: $nome', (caso) => {
    const resultado = gerarFaixaVagas({
      prefixo: caso.prefixo,
      separador: caso.separador,
      numeroInicial: caso.inicio,
      numeroFinal: caso.fim,
      digitos: caso.digitos,
      passo: caso.passo,
    });

    expect(resultado.erro).toBe(caso.erro);
    expect(resultado.codigos).toEqual([]);
  });

  it('ignora separador e espaços quando não há prefixo', () => {
    const resultado = gerarFaixaVagas({
      prefixo: '   ',
      separador: '/',
      numeroInicial: 1,
      numeroFinal: 2,
      digitos: 2,
      passo: 1,
    });

    expect(resultado.codigos).toEqual(['01', '02']);
  });

  it('normaliza o prefixo para maiúsculas antes de gerar', () => {
    const resultado = gerarFaixaVagas({
      prefixo: '  a1 ',
      separador: '_',
      numeroInicial: 8,
      numeroFinal: 9,
      digitos: 4,
      passo: 1,
    });

    expect(resultado.codigos).toEqual(['A1_0008', 'A1_0009']);
  });

  it('produz mensagens de operação para cada erro', () => {
    expect(mensagemFaixaVagas('prefixo_vaga_invalido')).toContain('12');
    expect(mensagemFaixaVagas('separador_vaga_invalido')).toContain('separador');
    expect(mensagemFaixaVagas('digitos_vaga_invalidos')).toContain('1 e 6');
    expect(mensagemFaixaVagas('faixa_vaga_invalida')).toContain('9999');
    expect(mensagemFaixaVagas('lote_vaga_invalido')).toContain('100');
  });
});
