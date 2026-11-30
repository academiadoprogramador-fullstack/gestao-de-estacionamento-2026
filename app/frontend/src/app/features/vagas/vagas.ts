import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { form, FormField, max, maxLength, min, pattern, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideCircleAlert,
  LucideLoaderCircle,
  LucidePlus,
  LucideRefreshCw,
} from '@lucide/angular';
import { urlApi, ambiente } from '../../../environments/environment';
import { mensagemDoErro, Pagina } from '../../core/http/erro-api';
import { SessaoService } from '../../core/sessao/sessao.service';
import { formatarDataHora } from '../../shared/formato';
import { AjudaContextual } from '../../shared/ajuda-contextual/ajuda-contextual';
import { Alerta } from '../../shared/alerta/alerta';
import { CabecalhoPagina } from '../../shared/cabecalho-pagina/cabecalho-pagina';
import { EstadoVazio } from '../../shared/estado-vazio/estado-vazio';
import {
  LayoutVagasService,
  type PreferenciaLayoutVagas,
  type TamanhoVaga,
  type VisualizacaoVagas,
} from './layout-vagas.service';
import { PollingVagasService } from './polling-vagas.service';
import { gerarFaixaVagas, mensagemFaixaVagas, type ResultadoFaixaVagas } from './faixa-vagas';

interface VagaItem {
  readonly id: string;
  readonly codigo: string;
  readonly situacao: 'livre' | 'ocupada';
  readonly tokenConcorrencia: string;
  readonly atendimentoId?: string | null;
  readonly atendimentoIdentificador?: string | null;
  readonly placa?: string | null;
  readonly modelo?: string | null;
  readonly entradaUtc?: string | null;
}

interface GrupoVagas {
  readonly nome: string;
  readonly id: string;
  readonly rotulo: string;
  readonly itens: readonly VagaItem[];
}

interface ModeloCadastro {
  codigo: string;
}

interface ModeloLoteVagas {
  prefixo: string;
  separador: string;
  numeroInicial: number | null;
  numeroFinal: number | null;
  digitos: string;
  passo: string;
  ignorarExistentes: boolean;
}

type ModoCadastro = 'unica' | 'lote';

interface ResultadoGeracaoLote {
  readonly criadas: readonly VagaItem[];
  readonly ignoradas: readonly string[];
  readonly totalSolicitado: number;
}

const MODELO_LOTE_INICIAL: ModeloLoteVagas = {
  prefixo: 'A',
  separador: '-',
  numeroInicial: 1,
  numeroFinal: 20,
  digitos: '2',
  passo: '1',
  ignorarExistentes: false,
};

interface PosicaoFlutuante {
  readonly esquerda: number;
  readonly topo: number;
}

const LARGURA_FLUTUANTE = 260;
const ALTURA_FLUTUANTE = 190;

@Component({
  selector: 'app-vagas',
  imports: [
    FormField,
    AjudaContextual,
    Alerta,
    CabecalhoPagina,
    EstadoVazio,
    LucideCircleAlert,
    LucideLoaderCircle,
    LucidePlus,
    LucideRefreshCw,
  ],
  templateUrl: './vagas.html',
})
export class Vagas implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(SessaoService);
  private readonly polling = inject(PollingVagasService);
  private readonly detector = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly layout = inject(LayoutVagasService);
  private readonly preferenciaInicial = this.layout.carregar();

  readonly formatarDataHora = formatarDataHora;
  readonly ehAdministrador = computed(() => this.sessao.possuiPerfil(['Administrador']));
  readonly intervaloSegundos = ambiente.intervaloPollingSegundos;
  readonly codigoFiltro = signal('');
  readonly situacaoFiltro = signal('');
  readonly pagina = signal(1);
  readonly tamanhoPagina = 100;

  readonly itens = signal<readonly VagaItem[]>([]);
  readonly total = signal(0);
  readonly carregandoInicial = signal(true);
  readonly atualizando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly sucesso = signal<string | null>(null);

  readonly visualizacao = signal<VisualizacaoVagas>(this.preferenciaInicial.visualizacao);
  readonly agruparPorSetor = signal(this.preferenciaInicial.agruparPorSetor);
  readonly tamanho = signal<TamanhoVaga>(this.preferenciaInicial.tamanho);

  readonly vagaFlutuante = signal<VagaItem | null>(null);
  readonly posicaoFlutuante = signal<PosicaoFlutuante>({ esquerda: 0, topo: 0 });
  readonly vagaSelecionada = signal<VagaItem | null>(null);
  readonly vagaSaiuDoFiltro = signal(false);
  readonly fecharPainelRef = viewChild<ElementRef<HTMLButtonElement>>('botaoFecharPainel');

  readonly modelo = signal<ModeloCadastro>({ codigo: '' });
  readonly formulario = form(this.modelo, (campo) => {
    required(campo.codigo, { message: 'Informe o código da vaga.' });
    maxLength(campo.codigo, 32, { message: 'O código deve ter até 32 caracteres.' });
  });
  readonly resumoErro = viewChild<ElementRef<HTMLDivElement>>('resumoErro');
  readonly resumoVisivel = signal(false);
  readonly salvando = signal(false);

  readonly modoCadastro = signal<ModoCadastro>('lote');
  readonly modeloLote = signal<ModeloLoteVagas>({ ...MODELO_LOTE_INICIAL });
  readonly formularioLote = form(this.modeloLote, (campo) => {
    maxLength(campo.prefixo, 12, {
      message: 'O prefixo deve ter até 12 caracteres.',
    });
    pattern(campo.prefixo, /^[A-Za-z0-9]*$/, {
      message: 'Use apenas letras e números no prefixo.',
    });
    required(campo.numeroInicial, { message: 'Informe o número inicial.' });
    min(campo.numeroInicial, 1, { message: 'O número inicial deve ser pelo menos 1.' });
    max(campo.numeroInicial, 9999, { message: 'O número inicial deve ser no máximo 9999.' });
    required(campo.numeroFinal, { message: 'Informe o número final.' });
    min(campo.numeroFinal, 1, { message: 'O número final deve ser pelo menos 1.' });
    max(campo.numeroFinal, 9999, { message: 'O número final deve ser no máximo 9999.' });
    required(campo.digitos, { message: 'Informe o preenchimento.' });
    pattern(campo.digitos, /^[1-6]$/, {
      message: 'O preenchimento deve ficar entre 1 e 6 dígitos.',
    });
    required(campo.passo, { message: 'Informe o passo.' });
    pattern(campo.passo, /^[1-9]$/, {
      message: 'O passo deve ficar entre 1 e 9.',
    });
  });

  readonly previaLote = computed<ResultadoFaixaVagas>(() => {
    const modelo = this.formularioLote().value();
    return gerarFaixaVagas({
      prefixo: modelo.prefixo,
      separador: modelo.separador,
      numeroInicial: modelo.numeroInicial,
      numeroFinal: modelo.numeroFinal,
      digitos: modelo.digitos === '' ? null : Number(modelo.digitos),
      passo: modelo.passo === '' ? null : Number(modelo.passo),
    });
  });
  readonly previaLimpa = signal(false);
  readonly conflitosLote = signal<readonly string[]>([]);
  readonly gerandoLote = signal(false);
  readonly resumoLoteVisivel = signal(false);
  readonly avisoLote = signal<string | null>(null);
  readonly resumoLote = viewChild<ElementRef<HTMLDivElement>>('resumoLote');
  readonly alertaConflito = viewChild<ElementRef<HTMLDivElement>>('alertaConflito');

  readonly mensagemPrevia = computed(() => {
    const erro = this.previaLote().erro;
    return erro ? mensagemFaixaVagas(erro) : null;
  });

  readonly loteValido = computed(
    () =>
      !this.previaLimpa() &&
      this.formularioLote().valid() &&
      this.previaLote().erro === null &&
      this.previaLote().codigos.length > 0,
  );

  readonly previaContagem = computed(() => {
    if (this.previaLimpa()) {
      return '0 vagas';
    }

    const resultado = this.previaLote();
    if (resultado.erro) {
      return 'Prévia inválida';
    }

    return `${resultado.codigos.length} vaga${resultado.codigos.length === 1 ? '' : 's'}`;
  });

  readonly previaResumo = computed(() => {
    if (this.previaLimpa()) {
      return 'Ajuste a faixa para uma nova prévia';
    }

    const resultado = this.previaLote();
    if (resultado.erro) {
      return 'Ajuste os campos para continuar';
    }

    if (resultado.codigos.length === 0) {
      return 'Preencha uma faixa válida';
    }

    const primeiro = resultado.codigos[0];
    const ultimo = resultado.codigos[resultado.codigos.length - 1];
    return primeiro === ultimo ? primeiro : `${primeiro} até ${ultimo}`;
  });

  readonly rotuloGerar = computed(() => {
    if (this.gerandoLote()) {
      return 'Gerando…';
    }

    if (this.previaLimpa()) {
      return 'Gerar vagas';
    }

    const quantidade = this.previaLote().codigos.length;
    return quantidade > 0
      ? `Gerar ${quantidade} vaga${quantidade === 1 ? '' : 's'}`
      : 'Gerar vagas';
  });

  private consultaEmAndamento = false;
  private recargaPendente = false;
  private origemFoco: HTMLElement | null = null;

  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.tamanhoPagina)));
  readonly livres = computed(() => this.itens().filter((vaga) => vaga.situacao === 'livre').length);
  readonly ocupadas = computed(
    () => this.itens().filter((vaga) => vaga.situacao === 'ocupada').length,
  );

  readonly grupos = computed<readonly GrupoVagas[]>(() => {
    const colacao = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
    const ordenadas = [...this.itens()].sort((a, b) => colacao.compare(a.codigo, b.codigo));

    if (!this.agruparPorSetor()) {
      return [
        {
          nome: 'Todas as vagas',
          id: 'todas',
          rotulo: 'Todas as vagas',
          itens: ordenadas,
        },
      ];
    }

    const mapa = new Map<string, VagaItem[]>();
    for (const vaga of ordenadas) {
      const prefixo = this.prefixoDaVaga(vaga.codigo);
      const itens = mapa.get(prefixo) ?? [];
      itens.push(vaga);
      mapa.set(prefixo, itens);
    }

    return [...mapa.entries()]
      .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
      .map(([nome, itens]) => ({
        nome,
        id: nome.toLowerCase(),
        rotulo: nome === 'Outras' ? 'Outras' : `Setor ${nome}`,
        itens,
      }));
  });

  ngOnInit(): void {
    void this.carregar({ inicial: true });
    this.polling.iniciar(
      () => this.carregar({ silencioso: true }),
      ambiente.intervaloPollingSegundos * 1000,
    );
  }

  ngOnDestroy(): void {
    this.polling.parar();
    this.esconderFlutuante();
  }

  @HostListener('window:wheel')
  @HostListener('window:touchmove')
  @HostListener('window:resize')
  esconderFlutuante(): void {
    this.vagaFlutuante.set(null);
  }

  async carregar(opcoes: { inicial?: boolean; silencioso?: boolean } = {}): Promise<void> {
    if (this.consultaEmAndamento) {
      // Mantém uma única recarga pendente, sem empilhar consultas. Isso cobre
      // o comando confirmado durante uma carga inicial ou um ciclo de polling.
      this.recargaPendente = true;
      return;
    }

    this.consultaEmAndamento = true;
    if (opcoes.inicial) {
      this.carregandoInicial.set(true);
    } else if (!opcoes.silencioso) {
      this.atualizando.set(true);
    }

    try {
      const parametros = new URLSearchParams({
        page: String(this.pagina()),
        pageSize: String(this.tamanhoPagina),
      });

      if (this.codigoFiltro().trim()) {
        parametros.set('code', this.codigoFiltro().trim());
      }

      if (this.situacaoFiltro()) {
        parametros.set('status', this.situacaoFiltro());
      }

      const resposta = await firstValueFrom(
        this.http.get<Pagina<VagaItem>>(urlApi(`/api/v1/spaces?${parametros.toString()}`)),
      );

      this.itens.set(resposta.items);
      this.total.set(resposta.total);
      this.erro.set(null);
      this.reconciliarSelecao(resposta.items);
    } catch (erro) {
      // A falha preserva filtros, página e itens já exibidos.
      this.erro.set(mensagemDoErro(erro, 'Não foi possível atualizar a lista de vagas.'));
    } finally {
      this.consultaEmAndamento = false;
      this.carregandoInicial.set(false);
      this.atualizando.set(false);

      if (this.recargaPendente) {
        this.recargaPendente = false;
        void this.carregar({ silencioso: true });
      }
    }
  }

  aplicarFiltros(evento: Event): void {
    evento.preventDefault();
    this.pagina.set(1);
    void this.carregar();
  }

  limparFiltros(): void {
    this.codigoFiltro.set('');
    this.situacaoFiltro.set('');
    this.pagina.set(1);
    void this.carregar();
  }

  atualizarAgora(): void {
    void this.polling.atualizarAgora();
  }

  irParaPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas()) {
      return;
    }

    this.pagina.set(pagina);
    void this.carregar();
  }

  definirVisualizacao(visualizacao: VisualizacaoVagas): void {
    this.visualizacao.set(visualizacao);
    this.esconderFlutuante();
    this.salvarPreferencia();
  }

  definirAgrupamento(agrupar: boolean): void {
    this.agruparPorSetor.set(agrupar);
    this.salvarPreferencia();
  }

  definirTamanho(tamanho: TamanhoVaga): void {
    this.tamanho.set(tamanho);
    this.esconderFlutuante();
    this.salvarPreferencia();
  }

  mostrarFlutuante(vaga: VagaItem, evento: Event): void {
    if (this.vagaSelecionada()) {
      return;
    }

    const elemento = evento.currentTarget as HTMLElement | null;
    if (!elemento) {
      return;
    }

    this.vagaFlutuante.set(vaga);
    const caixa = elemento.getBoundingClientRect();
    const esquerda = Math.min(
      Math.max(8, caixa.left + caixa.width / 2 - LARGURA_FLUTUANTE / 2),
      Math.max(8, window.innerWidth - LARGURA_FLUTUANTE - 8),
    );
    let topo = caixa.bottom + 8;
    if (topo + ALTURA_FLUTUANTE > window.innerHeight - 8) {
      topo = Math.max(8, caixa.top - ALTURA_FLUTUANTE - 8);
    }

    this.posicaoFlutuante.set({ esquerda, topo });
  }

  abrirPainel(vaga: VagaItem, evento: Event): void {
    this.esconderFlutuante();
    this.origemFoco = evento.currentTarget as HTMLElement | null;
    this.vagaSaiuDoFiltro.set(false);
    this.vagaSelecionada.set(vaga);
    setTimeout(() => this.fecharPainelRef()?.nativeElement.focus(), 0);
  }

  fecharPainel(): void {
    const origem = this.origemFoco;
    this.origemFoco = null;
    this.vagaSelecionada.set(null);
    this.vagaSaiuDoFiltro.set(false);
    setTimeout(() => {
      if (origem?.isConnected) {
        origem.focus();
      }
    }, 0);
  }

  tratarTeclaPainel(evento: KeyboardEvent): void {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      this.fecharPainel();
      return;
    }

    if (evento.key !== 'Tab') {
      return;
    }

    const painel = evento.currentTarget as HTMLElement;
    const focaveis = Array.from(
      painel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((elemento) => !elemento.hasAttribute('disabled'));

    if (focaveis.length === 0) {
      return;
    }

    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  abrirAtendimento(vaga: VagaItem): void {
    if (!vaga.atendimentoIdentificador) {
      return;
    }

    const identificador = vaga.atendimentoIdentificador;
    this.fecharPainel();
    void this.router.navigate(['/attendances'], {
      queryParams: { tipo: 'identificador', termo: identificador },
    });
  }

  rotuloVaga(vaga: VagaItem): string {
    if (vaga.situacao === 'livre') {
      return `Vaga ${vaga.codigo}, livre`;
    }

    const partes = [`Vaga ${vaga.codigo}`, 'ocupada'];
    if (vaga.placa) {
      partes.push(`placa ${vaga.placa}`);
    }
    if (vaga.modelo) {
      partes.push(vaga.modelo);
    }
    if (vaga.entradaUtc) {
      partes.push(`entrada ${this.formatarDataHora(vaga.entradaUtc)}`);
    }
    if (vaga.atendimentoIdentificador) {
      partes.push(`atendimento ${vaga.atendimentoIdentificador}`);
    }
    return partes.join(', ');
  }

  idGrupo(nome: string): string {
    return `grupo-${nome.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  }

  ocupadasNoGrupo(grupo: GrupoVagas): number {
    return grupo.itens.filter((vaga) => vaga.situacao === 'ocupada').length;
  }

  async cadastrar(evento: Event): Promise<void> {
    evento.preventDefault();
    this.formulario.codigo().markAsTouched();
    this.erro.set(null);
    this.sucesso.set(null);

    if (this.formulario().invalid()) {
      this.resumoVisivel.set(true);
      this.detector.detectChanges();
      queueMicrotask(() => this.resumoErro()?.nativeElement.focus());
      return;
    }

    if (!this.ehAdministrador()) {
      this.erro.set('Seu perfil não permite cadastrar vagas.');
      return;
    }

    this.salvando.set(true);

    try {
      const criada = await firstValueFrom(
        this.http.post<VagaItem>(urlApi('/api/v1/spaces'), {
          codigo: this.formulario.codigo().value(),
        }),
      );

      this.sucesso.set(`Vaga ${criada.codigo} cadastrada.`);
      this.modelo.set({ codigo: '' });
      this.resumoVisivel.set(false);
      this.formulario.codigo().reset();
      this.pagina.set(1);
      await this.polling.notificarComando();
    } catch (erro) {
      this.erro.set(mensagemDoErro(erro, 'Não foi possível cadastrar a vaga.'));
      if (erro instanceof HttpErrorResponse && erro.status === 409) {
        await this.carregar({ silencioso: true });
      }
    } finally {
      this.salvando.set(false);
    }
  }

  definirModoCadastro(modo: ModoCadastro): void {
    this.modoCadastro.set(modo);
    this.erro.set(null);
    this.sucesso.set(null);
    this.avisoLote.set(null);
    this.conflitosLote.set([]);
  }

  marcarPreviaSuja(): void {
    this.previaLimpa.set(false);
    if (this.conflitosLote().length > 0) {
      this.conflitosLote.set([]);
      this.erro.set(null);
    }
  }

  limparLote(): void {
    const inicial = { ...MODELO_LOTE_INICIAL };
    this.modeloLote.set(inicial);
    this.formularioLote().reset(inicial);
    this.previaLimpa.set(false);
    this.conflitosLote.set([]);
    this.resumoLoteVisivel.set(false);
    this.gerandoLote.set(false);
    this.erro.set(null);
    this.sucesso.set(null);
    this.avisoLote.set(null);
  }

  async cadastrarLote(evento: Event): Promise<void> {
    evento.preventDefault();
    this.formularioLote().markAsTouched();
    this.erro.set(null);
    this.sucesso.set(null);
    this.avisoLote.set(null);
    this.conflitosLote.set([]);

    if (this.previaLimpa() || this.formularioLote().invalid() || this.previaLote().erro) {
      this.resumoLoteVisivel.set(true);
      this.detector.detectChanges();
      queueMicrotask(() => this.resumoLote()?.nativeElement.focus());
      return;
    }

    if (!this.ehAdministrador()) {
      this.erro.set('Seu perfil não permite gerar vagas em lote.');
      return;
    }

    const modelo = this.formularioLote().value();
    this.gerandoLote.set(true);

    try {
      const resposta = await firstValueFrom(
        this.http.post<ResultadoGeracaoLote>(urlApi('/api/v1/spaces/batch'), {
          prefixo: modelo.prefixo,
          separador: modelo.separador,
          numeroInicial: modelo.numeroInicial,
          numeroFinal: modelo.numeroFinal,
          digitos: Number(modelo.digitos),
          passo: Number(modelo.passo),
          ignorarExistentes: modelo.ignorarExistentes,
        }),
      );

      const criadas = resposta.criadas.length;
      const ignoradas = resposta.ignoradas.length;

      if (criadas > 0) {
        this.sucesso.set(
          `${criadas} vaga${criadas === 1 ? '' : 's'} gerada${criadas === 1 ? '' : 's'}.` +
            (ignoradas > 0 ? ` ${this.mensagemIgnoradas(ignoradas)}` : ''),
        );
      } else {
        this.avisoLote.set(`Nenhuma vaga criada. ${this.mensagemIgnoradas(ignoradas)}`);
      }

      this.conflitosLote.set([]);
      this.resumoLoteVisivel.set(false);
      // A prévia é limpa após o comando; a ação só volta a ficar disponível
      // quando o Administrador ajusta a faixa para uma nova prévia.
      this.previaLimpa.set(true);
      await this.polling.notificarComando();
    } catch (erro) {
      if (erro instanceof HttpErrorResponse && erro.status === 409) {
        const codigos = this.extrairCodigosConflitantes(erro);
        if (codigos.length > 0) {
          this.conflitosLote.set(codigos);
          this.previaLimpa.set(false);
          this.resumoLoteVisivel.set(false);
          this.detector.detectChanges();
          queueMicrotask(() => this.alertaConflito()?.nativeElement.focus());
        } else {
          this.erro.set(
            mensagemDoErro(
              erro,
              'O lote não pôde ser confirmado por uma operação concorrente. Recarregue e tente novamente.',
            ),
          );
        }
      } else {
        this.erro.set(mensagemDoErro(erro, 'Não foi possível gerar as vagas.'));
      }
    } finally {
      this.gerandoLote.set(false);
    }
  }

  private extrairCodigosConflitantes(erro: HttpErrorResponse): readonly string[] {
    if (typeof erro.error !== 'object' || erro.error === null) {
      return [];
    }

    const problema = erro.error as {
      readonly errors?: { readonly codigos?: unknown };
    };
    const codigos = problema.errors?.codigos;
    return Array.isArray(codigos)
      ? codigos.filter((codigo): codigo is string => typeof codigo === 'string')
      : [];
  }

  private mensagemIgnoradas(quantidade: number): string {
    return quantidade === 1
      ? '1 código já existia e foi ignorado.'
      : `${quantidade} códigos já existiam e foram ignorados.`;
  }

  private prefixoDaVaga(codigo: string): string {
    const prefixo = /^[A-Z]+/.exec(codigo)?.[0];
    return prefixo ?? 'Outras';
  }

  private salvarPreferencia(): void {
    const preferencia: PreferenciaLayoutVagas = {
      versao: 1,
      visualizacao: this.visualizacao(),
      agruparPorSetor: this.agruparPorSetor(),
      tamanho: this.tamanho(),
    };
    this.layout.salvar(preferencia);
  }

  private reconciliarSelecao(itens: readonly VagaItem[]): void {
    const selecionada = this.vagaSelecionada();
    if (!selecionada) {
      return;
    }

    const atual = itens.find((vaga) => vaga.id === selecionada.id);
    if (atual) {
      this.vagaSelecionada.set(atual);
      this.vagaSaiuDoFiltro.set(false);
    } else {
      this.vagaSaiuDoFiltro.set(true);
    }
  }
}
