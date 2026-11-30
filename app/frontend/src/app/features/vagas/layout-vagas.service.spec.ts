import { TestBed } from '@angular/core/testing';
import {
  CHAVE_LAYOUT_VAGAS,
  LayoutVagasService,
  PREFERENCIA_LAYOUT_PADRAO,
} from './layout-vagas.service';

describe('LayoutVagasService', () => {
  let servico: LayoutVagasService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servico = TestBed.inject(LayoutVagasService);
  });

  afterEach(() => localStorage.clear());

  it('usa o padrão quando não há preferência salva', () => {
    expect(servico.carregar()).toEqual(PREFERENCIA_LAYOUT_PADRAO);
  });

  it('restaura uma preferência válida', () => {
    localStorage.setItem(
      CHAVE_LAYOUT_VAGAS,
      JSON.stringify({
        versao: 1,
        visualizacao: 'lista',
        agruparPorSetor: false,
        tamanho: 'grande',
      }),
    );

    expect(servico.carregar()).toEqual({
      versao: 1,
      visualizacao: 'lista',
      agruparPorSetor: false,
      tamanho: 'grande',
    });
  });

  it('faz fallback por campo sem descartar os valores válidos', () => {
    localStorage.setItem(
      CHAVE_LAYOUT_VAGAS,
      JSON.stringify({
        versao: 1,
        visualizacao: 'invalida',
        agruparPorSetor: 'sim',
        tamanho: 'medio',
      }),
    );

    expect(servico.carregar()).toEqual({
      versao: 1,
      visualizacao: 'grade',
      agruparPorSetor: true,
      tamanho: 'medio',
    });
  });

  it('ignora JSON corrompido e versão desconhecida', () => {
    localStorage.setItem(CHAVE_LAYOUT_VAGAS, '{quebrado');
    expect(servico.carregar()).toEqual(PREFERENCIA_LAYOUT_PADRAO);

    localStorage.setItem(CHAVE_LAYOUT_VAGAS, JSON.stringify({ versao: 2, visualizacao: 'lista' }));
    expect(servico.carregar()).toEqual(PREFERENCIA_LAYOUT_PADRAO);
  });

  it('grava somente a chave de layout', () => {
    servico.salvar({
      versao: 1,
      visualizacao: 'lista',
      agruparPorSetor: false,
      tamanho: 'medio',
    });

    expect(localStorage.getItem(CHAVE_LAYOUT_VAGAS)).toContain('"tamanho":"medio"');
    expect(Object.keys(localStorage)).toEqual([CHAVE_LAYOUT_VAGAS]);
    expect(localStorage.getItem(CHAVE_LAYOUT_VAGAS)).not.toContain('token');
    expect(localStorage.getItem(CHAVE_LAYOUT_VAGAS)).not.toContain('refresh');
  });
});
