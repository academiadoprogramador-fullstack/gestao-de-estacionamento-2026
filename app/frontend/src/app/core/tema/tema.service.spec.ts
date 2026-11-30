import { TestBed } from '@angular/core/testing';
import { TemaService } from './tema.service';

function configurarMidia(escuro: boolean) {
  const ouvintes: Array<(evento: MediaQueryListEvent) => void> = [];
  const midia = {
    matches: escuro,
    addEventListener: (_evento: string, ouvinte: (evento: MediaQueryListEvent) => void) => {
      ouvintes.push(ouvinte);
    },
    removeEventListener: () => undefined,
  };

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn().mockReturnValue(midia),
  });

  return {
    emitir: (novoEscuro: boolean) => {
      ouvintes.forEach((ouvinte) =>
        ouvinte({ matches: novoEscuro } as MediaQueryListEvent),
      );
    },
  };
}

describe('TemaService', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['tema'];
    configurarMidia(false);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('inicia pelo tema do sistema e aplica no elemento raiz', () => {
    configurarMidia(true);
    const servico = TestBed.inject(TemaService);

    expect(servico.tema()).toBe('escuro');
    expect(document.documentElement.dataset['tema']).toBe('escuro');
  });

  it('alterna o tema e persiste apenas a preferência visual', () => {
    const servico = TestBed.inject(TemaService);

    servico.alternar();

    expect(servico.tema()).toBe('escuro');
    expect(servico.rotuloAlternancia()).toBe('Mudar para tema claro');
    expect(document.documentElement.dataset['tema']).toBe('escuro');
    expect(Object.keys(localStorage)).toEqual(['estacionamento.tema']);
    expect(localStorage.getItem('estacionamento.tema')).toBe('escuro');
  });

  it('respeita a preferência salva mesmo quando o sistema prefere o oposto', () => {
    configurarMidia(true);
    localStorage.setItem('estacionamento.tema', 'claro');

    const servico = TestBed.inject(TemaService);

    expect(servico.tema()).toBe('claro');
    expect(document.documentElement.dataset['tema']).toBe('claro');
  });

  it('acompanha a mudança do sistema sem persistir preferência quando não houve escolha manual', () => {
    const midia = configurarMidia(false);
    const servico = TestBed.inject(TemaService);

    midia.emitir(true);

    expect(servico.tema()).toBe('escuro');
    expect(localStorage.length).toBe(0);
  });

  it('não grava dados de sessão ou credenciais no armazenamento', () => {
    const servico = TestBed.inject(TemaService);
    servico.alternar();

    const valores = Object.values(localStorage);
    expect(valores).toEqual(['escuro']);
    expect(JSON.stringify(valores)).not.toMatch(/jwt|refresh|senha|token/i);
  });
});
