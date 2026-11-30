import { Component, inject } from '@angular/core';
import { LucideMoon, LucideSun } from '@lucide/angular';
import { TemaService } from '../../core/tema/tema.service';

@Component({
  selector: 'app-alternador-tema',
  imports: [LucideMoon, LucideSun],
  styles: `
    :host { display: inline-flex; }
  `,
  template: `
    <button
      type="button"
      class="botao-tema"
      [attr.aria-label]="tema.rotuloAlternancia()"
      [attr.aria-pressed]="tema.escuro()"
      (click)="tema.alternar()"
    >
      <svg
        lucideSun
        class="tema-claro-icone h-4 w-4"
        aria-hidden="true"
      ></svg>
      <svg
        lucideMoon
        class="tema-escuro-icone h-4 w-4"
        aria-hidden="true"
      ></svg>
      <span>Tema</span>
    </button>
  `,
})
export class AlternadorTema {
  readonly tema = inject(TemaService);
}
