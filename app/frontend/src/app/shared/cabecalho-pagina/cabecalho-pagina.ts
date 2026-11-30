import { Component, input } from '@angular/core';

@Component({
  selector: 'app-cabecalho-pagina',
  styles: `
    :host { display: block; }
  `,
  template: `
    <header class="cabecalho-pagina">
      <div>
        @if (olho()) {
          <p class="olho">{{ olho() }}</p>
        }
        <div class="flex items-center gap-2">
          <h1 class="titulo-pagina">{{ titulo() }}</h1>
          <ng-content select="[ajuda]" />
        </div>
        @if (contexto()) {
          <p class="contexto">{{ contexto() }}</p>
        }
      </div>
      <div class="acoes-pagina">
        <ng-content />
      </div>
    </header>
  `,
})
export class CabecalhoPagina {
  readonly titulo = input.required<string>();
  readonly olho = input<string>('');
  readonly contexto = input<string>('');
}
