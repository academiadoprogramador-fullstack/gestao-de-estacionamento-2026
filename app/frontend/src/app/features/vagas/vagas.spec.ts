import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { SessaoService } from '../../core/sessao/sessao.service';
import { PollingVagasService } from './polling-vagas.service';
import { Vagas } from './vagas';
import { aguardarAtualizacao } from '../../testing/aguardar';

function configurar(administrador: boolean) {
  const polling = {
    iniciar: vi.fn(),
    parar: vi.fn(),
    atualizarAgora: vi.fn().mockResolvedValue(undefined),
    notificarComando: vi.fn().mockResolvedValue(undefined),
  };

  TestBed.configureTestingModule({
    imports: [Vagas],
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      {
        provide: SessaoService,
        useValue: {
          possuiPerfil: (perfis: readonly string[]) =>
            administrador && perfis.includes('Administrador'),
        },
      },
      { provide: PollingVagasService, useValue: polling },
    ],
  });

  return { polling, http: TestBed.inject(HttpTestingController) };
}

const paginaVazia = { items: [], page: 1, pageSize: 20, total: 0 };

describe('Vagas', () => {
  let http: HttpTestingController;

  beforeEach(() => localStorage.clear());

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('exibe estado vazio e inicia o polling configurado', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    fixture.detectChanges();
    http.expectOne((requisicao) => requisicao.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('Nenhuma vaga corresponde aos filtros');
    expect(configuracao.polling.iniciar).toHaveBeenCalledTimes(1);
    expect(configuracao.polling.iniciar.mock.calls[0][1]).toBe(30_000);
  });

  it('não chama a API quando o código é inválido e foca o resumo', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((requisicao) => requisicao.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.definirModoCadastro('unica');
    fixture.detectChanges();
    await componente.cadastrar(new Event('submit', { cancelable: true }));
    await fixture.whenStable();

    http.expectNone((requisicao) => requisicao.method === 'POST');
    expect(componente.resumoVisivel()).toBe(true);

    const elemento = fixture.nativeElement as HTMLElement;
    const campo = elemento.querySelector<HTMLInputElement>('#codigo-vaga')!;
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect(campo.getAttribute('aria-describedby')).toBe('erro-codigo-vaga');
  });

  it('limpa a validação após cadastrar uma vaga com sucesso', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((requisicao) => requisicao.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.formulario.codigo().value.set('A-01');
    const cadastro = componente.cadastrar(new Event('submit', { cancelable: true }));
    const requisicao = http.expectOne((pedido) => pedido.method === 'POST');
    requisicao.flush({
      id: '11111111-1111-1111-1111-111111111111',
      codigo: 'A-01',
      situacao: 'livre',
      tokenConcorrencia: 'AAAA',
    });
    await cadastro;
    await aguardarAtualizacao(fixture);

    expect(componente.sucesso()).toContain('Vaga A-01 cadastrada');
    expect(componente.resumoVisivel()).toBe(false);
    expect(componente.formulario.codigo().touched()).toBe(false);
    expect(componente.formulario.codigo().value()).toBe('');
  });

  it('preserva filtros e página quando uma atualização falha', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((requisicao) => requisicao.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.codigoFiltro.set('A');
    componente.situacaoFiltro.set('livre');
    componente.pagina.set(2);

    const atualizacao = componente.carregar();
    const requisicao = http.expectOne(
      (pedido) =>
        pedido.url.includes('code=A') &&
        pedido.url.includes('status=livre') &&
        pedido.url.includes('page=2'),
    );
    requisicao.flush({ code: 'erro' }, { status: 503, statusText: 'Indisponível' });
    await atualizacao;
    await aguardarAtualizacao(fixture);

    expect(componente.codigoFiltro()).toBe('A');
    expect(componente.situacaoFiltro()).toBe('livre');
    expect(componente.pagina()).toBe(2);
    expect(componente.erro()).not.toBeNull();
  });

  it('exibe estado negado para perfis não administrativos', async () => {
    const configuracao = configurar(false);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    fixture.detectChanges();
    http.expectOne((requisicao) => requisicao.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('exclusivo do Administrador');
    expect(elemento.querySelector('#codigo-vaga')).toBeNull();
    http.expectNone((requisicao) => requisicao.method === 'POST');
  });

  it('solicita página de 100 vagas e agrupa por prefixo com ordenação natural', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    const requisicao = http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces'));
    expect(requisicao.request.urlWithParams).toContain('pageSize=100');
    requisicao.flush({
      items: [
        vaga('a-10', 'A-10', 'livre'),
        vaga('a-02', 'A-02', 'ocupada', {
          atendimentoIdentificador: 'AT-2026-000002',
          placa: 'ABC1D23',
          modelo: 'Honda City',
          entradaUtc: '2026-11-30T12:00:00Z',
        }),
        vaga('a-01', 'A-01', 'livre'),
        vaga('o-101', '101', 'livre'),
      ],
      page: 1,
      pageSize: 100,
      total: 4,
    });
    await aguardarAtualizacao(fixture);

    const grupos = componente.grupos();
    expect(grupos.map((grupo) => grupo.nome)).toEqual(['A', 'Outras']);
    expect(grupos[0].itens.map((item) => item.codigo)).toEqual(['A-01', 'A-02', 'A-10']);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Setor A');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Outras');
  });

  it('mostra detalhe no foco e abre o painel ao clicar, sem dados sensíveis no DOM', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http
      .expectOne((pedido) => pedido.url.includes('/api/v1/spaces'))
      .flush({
        items: [
          vaga('a-02', 'A-02', 'ocupada', {
            atendimentoId: 'at-cyl',
            atendimentoIdentificador: 'AT-2026-000002',
            placa: 'ABC1D23',
            modelo: 'Honda City',
            entradaUtc: '2026-11-30T12:00:00Z',
          }),
        ],
        page: 1,
        pageSize: 100,
        total: 1,
      });
    await aguardarAtualizacao(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    const tile = elemento.querySelector<HTMLButtonElement>('.vaga-tile')!;
    expect(tile.getAttribute('aria-label')).toContain('placa ABC1D23');
    tile.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(elemento.querySelector('.detalhe-flutuante')?.textContent).toContain('ABC1D23');
    expect(elemento.textContent).not.toContain('documento');
    expect(elemento.textContent).not.toContain('vistoria');

    tile.click();
    fixture.detectChanges();
    expect(componente.vagaSelecionada()?.id).toBe('a-02');
    expect(elemento.querySelector('[role="dialog"]')).not.toBeNull();

    componente.fecharPainel();
    fixture.detectChanges();
    expect(componente.vagaSelecionada()).toBeNull();
  });

  it('persiste a preferência de lista e tamanho no armazenamento local', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    const componente = fixture.componentInstance;
    componente.definirVisualizacao('lista');
    componente.definirTamanho('grande');
    componente.definirAgrupamento(false);
    fixture.detectChanges();

    const salvo = JSON.parse(localStorage.getItem('estacionamento.vagas.layout')!);
    expect(salvo).toEqual({
      versao: 1,
      visualizacao: 'lista',
      agruparPorSetor: false,
      tamanho: 'grande',
    });
    expect(Object.keys(localStorage)).toEqual(['estacionamento.vagas.layout']);
  });

  it('mantém o painel aberto quando a vaga sai do filtro', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http
      .expectOne((pedido) => pedido.url.includes('/api/v1/spaces'))
      .flush({
        items: [
          vaga('a-02', 'A-02', 'ocupada', {
            atendimentoIdentificador: 'AT-2026-000002',
            placa: 'ABC1D23',
            modelo: 'Honda City',
            entradaUtc: '2026-11-30T12:00:00Z',
          }),
        ],
        page: 1,
        pageSize: 100,
        total: 1,
      });
    await aguardarAtualizacao(fixture);

    componente.vagaSelecionada.set(componente.itens()[0]);
    const atualizacao = componente.carregar();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await atualizacao;
    await aguardarAtualizacao(fixture);

    expect(componente.vagaSelecionada()?.id).toBe('a-02');
    expect(componente.vagaSaiuDoFiltro()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('saiu do filtro');
  });

  it('gera a prévia local e envia o lote com o corpo tipado', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.formularioLote.prefixo().value.set('B');
    componente.formularioLote.numeroInicial().value.set(1);
    componente.formularioLote.numeroFinal().value.set(5);
    componente.formularioLote.digitos().value.set('2');
    componente.formularioLote.passo().value.set('1');
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;
    const chips = [...elemento.querySelectorAll('.chip-codigo')].map((chip) =>
      chip.textContent?.trim(),
    );
    expect(chips).toEqual(['B-01', 'B-02', 'B-03', 'B-04', 'B-05']);
    expect(elemento.textContent).toContain('B-01 até B-05');

    const cadastro = componente.cadastrarLote(new Event('submit', { cancelable: true }));
    const requisicao = http.expectOne(
      (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
    );
    expect(requisicao.request.body).toEqual({
      prefixo: 'B',
      separador: '-',
      numeroInicial: 1,
      numeroFinal: 5,
      digitos: 2,
      passo: 1,
      ignorarExistentes: false,
    });
    requisicao.flush({
      criadas: [
        vaga('b-01', 'B-01', 'livre'),
        vaga('b-02', 'B-02', 'livre'),
        vaga('b-03', 'B-03', 'livre'),
        vaga('b-04', 'B-04', 'livre'),
        vaga('b-05', 'B-05', 'livre'),
      ],
      ignoradas: [],
      totalSolicitado: 5,
    });
    await cadastro;
    await aguardarAtualizacao(fixture);

    expect(componente.sucesso()).toBe('5 vagas geradas.');
    expect(componente.previaLimpa()).toBe(true);
    expect(componente.loteValido()).toBe(false);
    expect(configuracao.polling.notificarComando).toHaveBeenCalledTimes(1);
    expect(elemento.querySelector('.previa-vazia')?.textContent).toContain('Prévia limpa');
  });

  it('não envia lote com faixa inválida e mantém a ação desabilitada', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.formularioLote.numeroInicial().value.set(10);
    componente.formularioLote.numeroFinal().value.set(1);
    fixture.detectChanges();

    expect(componente.previaLote().erro).toBe('faixa_vaga_invalida');
    expect(componente.loteValido()).toBe(false);

    await componente.cadastrarLote(new Event('submit', { cancelable: true }));
    http.expectNone(
      (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
    );

    expect(componente.resumoLoteVisivel()).toBe(true);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('#erro-lote-faixa')?.textContent,
    ).toContain('menor ou igual');
  });

  it('marca os códigos existentes no conflito e permite ignorá-los', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.formularioLote.numeroFinal().value.set(10);
    fixture.detectChanges();

    const primeiroEnvio = componente.cadastrarLote(new Event('submit', { cancelable: true }));
    http
      .expectOne(
        (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
      )
      .flush(
        {
          code: 'space_code_conflict',
          errors: { codigos: ['A-03', 'A-07'] },
        },
        { status: 409, statusText: 'Conflict' },
      );
    await primeiroEnvio;
    await aguardarAtualizacao(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    expect(componente.conflitosLote()).toEqual(['A-03', 'A-07']);
    expect(elemento.querySelectorAll('[data-conflito="true"]').length).toBe(2);
    expect(elemento.querySelector('#alertaConflito')?.textContent).toContain('A-03');
    expect(componente.previaLote().codigos.length).toBe(10);

    componente.formularioLote.ignorarExistentes().value.set(true);
    const segundoEnvio = componente.cadastrarLote(new Event('submit', { cancelable: true }));
    const requisicao = http.expectOne(
      (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
    );
    expect(requisicao.request.body.ignorarExistentes).toBe(true);
    requisicao.flush({
      criadas: [vaga('a-01', 'A-01', 'livre'), vaga('a-02', 'A-02', 'livre')],
      ignoradas: ['A-03', 'A-07'],
      totalSolicitado: 10,
    });
    await segundoEnvio;
    await aguardarAtualizacao(fixture);

    expect(componente.sucesso()).toContain('2 códigos já existiam e foram ignorados');
    expect(componente.conflitosLote()).toEqual([]);
  });

  it('informa quando todas as vagas do lote já existiam', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    const cadastro = componente.cadastrarLote(new Event('submit', { cancelable: true }));
    http
      .expectOne(
        (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
      )
      .flush({
        criadas: [],
        ignoradas: ['A-01', 'A-02', 'A-03'],
        totalSolicitado: 3,
      });
    await cadastro;
    await aguardarAtualizacao(fixture);

    expect(componente.sucesso()).toBeNull();
    expect(componente.avisoLote()).toContain('Nenhuma vaga criada');
    expect(componente.avisoLote()).toContain('3 códigos já existiam');
    expect(componente.previaLimpa()).toBe(true);
  });

  it('preserva a prévia quando a geração falha antes de uma resposta conclusiva', async () => {
    const configuracao = configurar(true);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    componente.formularioLote.numeroFinal().value.set(5);
    fixture.detectChanges();
    const quantidadeAntes = componente.previaLote().codigos.length;

    const cadastro = componente.cadastrarLote(new Event('submit', { cancelable: true }));
    http
      .expectOne(
        (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
      )
      .flush(null, { status: 0, statusText: 'Unknown Error' });
    await cadastro;

    expect(componente.erro()).toContain('Não foi possível alcançar a API');
    expect(componente.previaLote().codigos.length).toBe(quantidadeAntes);
    expect(componente.previaLimpa()).toBe(false);
  });

  it('nega a geração direta para perfil sem Administrador', async () => {
    const configuracao = configurar(false);
    http = configuracao.http;

    const fixture = TestBed.createComponent(Vagas);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((pedido) => pedido.url.includes('/api/v1/spaces')).flush(paginaVazia);
    await aguardarAtualizacao(fixture);

    await componente.cadastrarLote(new Event('submit', { cancelable: true }));
    http.expectNone(
      (pedido) => pedido.method === 'POST' && pedido.url.includes('/api/v1/spaces/batch'),
    );
    expect(componente.erro()).toContain('Seu perfil não permite gerar vagas em lote');
  });
});

function vaga(
  id: string,
  codigo: string,
  situacao: 'livre' | 'ocupada',
  ocupacao: Partial<{
    atendimentoId: string;
    atendimentoIdentificador: string;
    placa: string;
    modelo: string;
    entradaUtc: string;
  }> = {},
) {
  return { id, codigo, situacao, tokenConcorrencia: 'AAAA', ...ocupacao };
}
