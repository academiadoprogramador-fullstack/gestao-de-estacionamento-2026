import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideCalendarClock,
  LucideChevronDown,
  LucideClipboardList,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideMenu,
  LucidePanelLeftClose,
  LucidePanelLeftOpen,
  LucideParkingSquare,
  LucideReceipt,
  LucideSquareParking,
  LucideUsers,
} from '@lucide/angular';
import { ComandoPendenteService } from './core/comando/comando-pendente.service';
import { AlternadorTema } from './shared/alternador-tema/alternador-tema';
import { SessaoService } from './core/sessao/sessao.service';
import { TemaService } from './core/tema/tema.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideCalendarClock,
    LucideChevronDown,
    LucideClipboardList,
    LucideLayoutDashboard,
    LucideLogOut,
    LucideMenu,
    LucidePanelLeftClose,
    LucidePanelLeftOpen,
    LucideParkingSquare,
    LucideReceipt,
    LucideSquareParking,
    LucideUsers,
    AlternadorTema,
  ],
  templateUrl: './app.html',
})
export class App implements OnDestroy {
  readonly sessao = inject(SessaoService);
  readonly comando = inject(ComandoPendenteService);
  readonly tema = inject(TemaService);
  private readonly router = inject(Router);
  private readonly midiaMovel =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 900px)')
      : null;

  readonly menuContaAberto = signal(false);
  readonly menuRecolhido = signal(false);
  readonly menuMovelAberto = signal(false);
  readonly movel = signal(this.midiaMovel?.matches ?? false);
  readonly menuExpandido = computed(() =>
    this.movel() ? this.menuMovelAberto() : !this.menuRecolhido(),
  );
  readonly rotuloMenu = computed(() =>
    this.movel()
      ? this.menuMovelAberto()
        ? 'Fechar menu de navegação'
        : 'Abrir menu de navegação'
      : 'Alternar menu de navegação',
  );
  readonly inicialUsuario = computed(() =>
    (this.sessao.estado()?.funcionario?.nome ?? '?').charAt(0).toUpperCase(),
  );
  readonly perfisUsuario = computed(
    () => this.sessao.estado()?.funcionario?.perfis?.join(' · ') ?? '',
  );
  readonly rotuloMenuLateral = computed(() => {
    if (this.movel()) {
      return 'Fechar menu lateral';
    }
    return this.menuRecolhido() ? 'Expandir menu lateral' : 'Recolher menu lateral';
  });

  @ViewChild('botaoConta') private botaoConta?: ElementRef<HTMLButtonElement>;
  @ViewChild('menuConta') private menuConta?: ElementRef<HTMLElement>;
  @ViewChild('primeiroItemMenu') private primeiroItemMenu?: ElementRef<HTMLButtonElement>;

  constructor() {
    this.midiaMovel?.addEventListener?.('change', this.aoMudarMidia);
  }

  ngOnDestroy(): void {
    this.midiaMovel?.removeEventListener?.('change', this.aoMudarMidia);
  }

  alternarMenu(): void {
    if (this.movel()) {
      this.menuMovelAberto.update((aberto) => !aberto);
      return;
    }
    this.menuRecolhido.update((recolhido) => !recolhido);
  }

  fecharMenuMovel(): void {
    if (this.movel()) {
      this.menuMovelAberto.set(false);
    }
  }

  alternarMenuConta(): void {
    const abrir = !this.menuContaAberto();
    this.menuContaAberto.set(abrir);
    if (abrir) {
      setTimeout(() => this.primeiroItemMenu?.nativeElement.focus());
    }
  }

  fecharMenuConta(): void {
    this.menuContaAberto.set(false);
  }

  fecharMenuContaComFoco(): void {
    this.fecharMenuConta();
    this.botaoConta?.nativeElement.focus();
  }

  escolherTema(): void {
    this.tema.alternar();
  }

  sairConta(): void {
    this.fecharMenuConta();
    void this.sair();
  }

  navegarMenuConta(evento: KeyboardEvent): void {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(evento.key)) {
      return;
    }

    const itens = Array.from(
      this.menuConta?.nativeElement.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled])',
      ) ?? [],
    );
    if (itens.length === 0) {
      return;
    }

    evento.preventDefault();
    const atual = itens.indexOf(document.activeElement as HTMLButtonElement);
    let proximo = 0;
    if (evento.key === 'ArrowDown') proximo = atual < 0 ? 0 : (atual + 1) % itens.length;
    if (evento.key === 'ArrowUp') proximo = atual <= 0 ? itens.length - 1 : atual - 1;
    if (evento.key === 'End') proximo = itens.length - 1;
    itens[proximo].focus();
  }

  @HostListener('document:click', ['$event'])
  aoClicarForaMenu(evento: MouseEvent): void {
    const alvo = evento.target as Element | null;
    if (this.menuContaAberto() && !alvo?.closest('.menu-conta-area')) {
      this.fecharMenuConta();
    }
  }

  @HostListener('document:keydown.escape')
  fecharMenuPorEscape(): void {
    if (this.menuContaAberto()) {
      this.fecharMenuContaComFoco();
    }
  }

  private readonly aoMudarMidia = (evento: MediaQueryListEvent): void => {
    this.movel.set(evento.matches);
    if (!evento.matches) {
      this.menuMovelAberto.set(false);
    }
  };

  async sair(): Promise<void> {
    if (this.comando.bloqueado()) {
      return;
    }

    const confirmada = await this.sessao.logout();
    await this.router.navigate(['/login'], {
      queryParams: confirmada ? {} : { logout: 'sem-confirmacao' },
    });
  }
}
