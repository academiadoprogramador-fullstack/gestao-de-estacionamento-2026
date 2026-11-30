import { Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vazio',
  styles: `
    :host { display: block; }
  `,
  template: `
    <div class="estado-vazio" role="status">
      <strong>{{ titulo() }}</strong>
      @if (descricao()) {
        <p>{{ descricao() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class EstadoVazio {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>('');
}
