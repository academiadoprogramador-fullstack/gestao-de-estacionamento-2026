import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideCalendarClock,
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

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideCalendarClock,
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
  private readonly router = inject(Router);
  private readonly midiaMovel =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 900px)')
      : null;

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
  readonly rotuloMenuLateral = computed(() => {
    if (this.movel()) {
      return 'Fechar menu lateral';
    }
    return this.menuRecolhido() ? 'Expandir menu lateral' : 'Recolher menu lateral';
  });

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
