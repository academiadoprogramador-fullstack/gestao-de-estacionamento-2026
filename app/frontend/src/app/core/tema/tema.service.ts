import { computed, Injectable, signal } from '@angular/core';

export type Tema = 'claro' | 'escuro';

const CHAVE_PREFERENCIA = 'estacionamento.tema';

/**
 * Controla o tema claro/escuro da SPA. Apenas a preferência visual é persistida;
 * tokens, refresh e dados de sessão continuam exclusivamente em memória.
 */
@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly midia =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  readonly tema = signal<Tema>(this.temaInicial());
  readonly escuro = computed(() => this.tema() === 'escuro');
  readonly rotuloAlternancia = computed(() =>
    this.escuro() ? 'Mudar para tema claro' : 'Mudar para tema escuro',
  );

  constructor() {
    this.aplicar(this.tema());
    this.midia?.addEventListener?.('change', this.aoMudarSistema);
  }

  alternar(): void {
    this.definir(this.escuro() ? 'claro' : 'escuro');
  }

  definir(tema: Tema): void {
    this.tema.set(tema);
    this.aplicar(tema);
    try {
      localStorage.setItem(CHAVE_PREFERENCIA, tema);
    } catch {
      // Preferência visual indisponível: a interface continua no tema escolhido.
    }
  }

  private temaInicial(): Tema {
    try {
      const salvo = localStorage.getItem(CHAVE_PREFERENCIA);
      if (salvo === 'claro' || salvo === 'escuro') {
        return salvo;
      }
    } catch {
      // Storage indisponível: segue a preferência do sistema ou o padrão claro.
    }

    const atributo = document.documentElement.dataset['tema'];
    if (atributo === 'claro' || atributo === 'escuro') {
      return atributo;
    }

    return this.midia?.matches ? 'escuro' : 'claro';
  }

  private aplicar(tema: Tema): void {
    document.documentElement.dataset['tema'] = tema;
  }

  private readonly aoMudarSistema = (evento: MediaQueryListEvent): void => {
    if (this.preferenciaSalva()) {
      return;
    }

    const tema: Tema = evento.matches ? 'escuro' : 'claro';
    this.tema.set(tema);
    this.aplicar(tema);
  };

  private preferenciaSalva(): boolean {
    try {
      const salvo = localStorage.getItem(CHAVE_PREFERENCIA);
      return salvo === 'claro' || salvo === 'escuro';
    } catch {
      return false;
    }
  }
}
