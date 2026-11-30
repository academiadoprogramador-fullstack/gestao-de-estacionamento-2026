import {
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  signal,
  ViewChild,
} from '@angular/core';

let contador = 0;
let ajudaAberta: AjudaContextual | null = null;

/**
 * Ajuda contextual compacta acionada por `?` (explicação) ou `!` (atenção).
 * Abre por hover, foco e clique/toque; fecha por Escape, perda de foco, clique
 * fora ou rolagem. Nunca substitui um bloqueio ou erro exibido no fluxo principal.
 */
@Component({
  selector: 'app-ajuda-contextual',
  template: `
    <div class="ajuda-wrap">
      <button
        type="button"
        class="ajuda-icone"
        [class.atencao]="tipo() === 'atencao'"
        [attr.aria-label]="rotulo()"
        [attr.aria-expanded]="aberta()"
        [attr.aria-controls]="id"
        [attr.aria-describedby]="id"
        (mouseenter)="abrir()"
        (mouseleave)="fechar()"
        (focus)="abrir()"
        (blur)="fechar()"
        (pointerdown)="registrarPonteiro($event)"
        (click)="alternarPorClique()"
      >
        <span class="ajuda-glifo">{{ tipo() === 'atencao' ? '!' : '?' }}</span>
      </button>
      <div #dica class="tooltip" role="tooltip" [id]="id" [hidden]="!aberta()">
        @if (titulo()) {
          <strong class="tooltip-titulo">{{ titulo() }}</strong>
        }
        <ng-content />
      </div>
    </div>
  `,
})
export class AjudaContextual {
  readonly rotulo = input.required<string>();
  readonly tipo = input<'ajuda' | 'atencao'>('ajuda');
  readonly titulo = input<string>('');

  readonly id = `ajuda-${++contador}`;
  readonly aberta = signal(false);

  @ViewChild('dica') private dica?: ElementRef<HTMLElement>;

  private readonly elemento = inject(ElementRef) as ElementRef<HTMLElement>;
  private ponteiro: string | null = null;

  constructor() {
    document.addEventListener('click', this.aoClicarFora);
    window.addEventListener('scroll', this.aoRolar, true);
    window.addEventListener('resize', this.aoRedimensionar);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.aoClicarFora);
    window.removeEventListener('scroll', this.aoRolar, true);
    window.removeEventListener('resize', this.aoRedimensionar);
  }

  abrir(): void {
    if (ajudaAberta && ajudaAberta !== this) {
      ajudaAberta.fechar();
    }
    ajudaAberta = this;
    this.aberta.set(true);
    setTimeout(() => this.posicionar());
  }

  fechar(): void {
    if (ajudaAberta === this) {
      ajudaAberta = null;
    }
    this.aberta.set(false);
  }

  fecharComFoco(): void {
    this.fechar();
    this.botao()?.focus();
  }

  registrarPonteiro(evento: PointerEvent): void {
    this.ponteiro = evento.pointerType;
  }

  alternarPorClique(): void {
    const toque = this.ponteiro === 'touch' || this.ponteiro === 'pen';
    if (toque && this.aberta()) {
      this.fechar();
      return;
    }
    this.abrir();
  }

  @HostListener('document:keydown.escape')
  fecharPorEscape(): void {
    if (!this.aberta()) {
      return;
    }
    this.fecharComFoco();
  }

  private botao(): HTMLElement | null {
    return (this.elemento.nativeElement as HTMLElement).querySelector('.ajuda-icone') as HTMLElement | null;
  }

  private posicionar(): void {
    const botao = this.botao();
    const dica = this.dica?.nativeElement;
    if (!botao || !dica || !this.aberta()) {
      return;
    }

    const area = botao.getBoundingClientRect();
    const largura = Math.min(320, window.innerWidth - 24);
    dica.style.width = `${largura}px`;
    const esquerda = Math.max(12, Math.min(area.left, window.innerWidth - largura - 12));
    const altura = dica.offsetHeight;
    let topo = area.bottom + 7;
    if (topo + altura > window.innerHeight - 12) {
      topo = Math.max(12, area.top - altura - 7);
    }
    dica.style.left = `${esquerda}px`;
    dica.style.top = `${topo}px`;
  }

  private readonly aoClicarFora = (evento: MouseEvent): void => {
    if (!this.elemento.nativeElement.contains(evento.target as Node)) {
      this.fechar();
    }
  };

  private readonly aoRolar = (): void => this.fechar();
  private readonly aoRedimensionar = (): void => this.fechar();
}
