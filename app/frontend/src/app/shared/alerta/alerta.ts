import { Component, input } from '@angular/core';
import { LucideCheck, LucideCircleAlert, LucideInfo } from '@lucide/angular';

export type TipoAlerta = 'info' | 'sucesso' | 'atencao' | 'perigo';

@Component({
  selector: 'app-alerta',
  imports: [LucideCheck, LucideCircleAlert, LucideInfo],
  styles: `
    :host { display: block; }
  `,
  template: `
    <div
      class="alerta"
      [class.alerta-info]="tipo() === 'info'"
      [class.alerta-sucesso]="tipo() === 'sucesso'"
      [class.alerta-atencao]="tipo() === 'atencao'"
      [class.alerta-perigo]="tipo() === 'perigo'"
      [attr.role]="tipo() === 'perigo' ? 'alert' : 'status'"
    >
      @if (tipo() === 'sucesso') {
        <svg lucideCheck class="icone-sucesso mt-0.5 h-4 w-4 shrink-0" aria-hidden="true"></svg>
      } @else if (tipo() === 'info') {
        <svg lucideInfo class="icone-info mt-0.5 h-4 w-4 shrink-0" aria-hidden="true"></svg>
      } @else {
        <svg
          lucideCircleAlert
          class="mt-0.5 h-4 w-4 shrink-0"
          [class.icone-perigo]="tipo() === 'perigo'"
          [class.icone-atencao]="tipo() === 'atencao'"
          aria-hidden="true"
        ></svg>
      }
      <div><ng-content /></div>
    </div>
  `,
})
export class Alerta {
  readonly tipo = input<TipoAlerta>('info');
}
