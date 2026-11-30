import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideShieldAlert } from '@lucide/angular';
import { SessaoService } from '../../../core/sessao/sessao.service';
import { Alerta } from '../../../shared/alerta/alerta';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink, Alerta, LucideArrowLeft, LucideShieldAlert],
  template: `
    <main class="pagina flex max-w-xl flex-col items-center text-center">
      <svg lucideShieldAlert class="mt-8 h-14 w-14 text-[var(--alerta)]" aria-hidden="true"></svg>
      <h1 class="titulo-pagina mt-4">Acesso negado</h1>
      <app-alerta tipo="atencao" class="mt-4 text-left">
        Seu perfil não permite abrir esta área. A autorização é aplicada pelo servidor; esta
        mensagem não substitui a verificação da API.
      </app-alerta>
      <p class="mt-3 text-sm text-[var(--texto-suave)]">
        Perfis atuais: {{ sessao.perfis().join(', ') || 'nenhum' }}
      </p>
      <a routerLink="/dashboard" class="botao botao-secundario mt-6">
        <svg lucideArrowLeft class="h-4 w-4" aria-hidden="true"></svg>
        Voltar à área de trabalho
      </a>
    </main>
  `,
})
export class Forbidden {
  readonly sessao = inject(SessaoService);
}
