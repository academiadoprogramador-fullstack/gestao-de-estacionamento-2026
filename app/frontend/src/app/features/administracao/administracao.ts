import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucideLoaderCircle,
  LucideShieldCheck,
} from '@lucide/angular';
import { urlApi } from '../../../environments/environment';
import { mensagemDeFalha } from '../../core/http/erro-api';
import { Alerta } from '../../shared/alerta/alerta';
import { CabecalhoPagina } from '../../shared/cabecalho-pagina/cabecalho-pagina';

interface VerificacaoAdministrativa {
  readonly escopo: string;
  readonly descricao: string;
}

@Component({
  selector: 'app-administracao',
  imports: [
    RouterLink,
    Alerta,
    CabecalhoPagina,
    LucideArrowLeft,
    LucideLoaderCircle,
    LucideShieldCheck,
  ],
  template: `
    <main class="pagina max-w-2xl">
      <app-cabecalho-pagina
        titulo="Verificação administrativa"
        olho="Administração"
        contexto="Esta rota e o endpoint correspondente exigem o perfil Administrador."
      >
        <a routerLink="/dashboard" class="botao botao-secundario">
          <svg lucideArrowLeft class="h-4 w-4" aria-hidden="true"></svg>
          Voltar à área de trabalho
        </a>
      </app-cabecalho-pagina>

      @if (carregando()) {
        <p class="carregando" role="status">
          <svg lucideLoaderCircle class="girando h-5 w-5" aria-hidden="true"></svg>
          Consultando o servidor…
        </p>
      } @else if (erro(); as mensagem) {
        <app-alerta tipo="perigo">{{ mensagem }}</app-alerta>
      } @else if (dados(); as verificacao) {
        <article class="cartao">
          <div class="cartao-cabecalho">
            <div>
              <h2 class="flex items-center gap-2">
                <svg lucideShieldCheck class="icone-sucesso h-5 w-5" aria-hidden="true"></svg>
                Acesso confirmado
              </h2>
              <p>{{ verificacao.descricao }}</p>
            </div>
            <span class="badge badge-sucesso">Administrador</span>
          </div>
          <div class="cartao-corpo">
            <p class="m-0 font-mono text-xs text-[var(--texto-suave)]">Escopo: {{ verificacao.escopo }}</p>
          </div>
        </article>
      }
    </main>
  `,
})
export class Administracao implements OnInit {
  private readonly http = inject(HttpClient);

  readonly dados = signal<VerificacaoAdministrativa | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  ngOnInit(): void {
    void this.carregar();
  }

  private async carregar(): Promise<void> {
    try {
      const resposta = await firstValueFrom(
        this.http.get<VerificacaoAdministrativa>(urlApi('/api/v1/administracao/verificacao')),
      );
      this.dados.set(resposta);
    } catch (erro) {
      this.erro.set(mensagemDeFalha(erro));
    } finally {
      this.carregando.set(false);
    }
  }
}
