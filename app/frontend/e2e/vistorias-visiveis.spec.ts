import { expect, test, type Page } from '@playwright/test';

const funcionario = {
  id: 'f1',
  nome: 'Marina Alves',
  email: 'marina@example.test',
  perfis: ['Administrador', 'Caixa'],
};
const agora = new Date();
const expira = new Date(agora.getTime() + 28_800_000).toISOString();
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAIAAAAUMWhjAAAAJElEQVR4nGOQM3KjKWIYtWDUglELRi0YtWDUglELRi0YGhYAACD6whAorfVmAAAAAElFTkSuQmCC',
  'base64',
);
const atendimento = {
  id: 'at-1',
  identificador: 'AT-2026-000184',
  placa: 'ABC1D23',
  modelo: 'Honda City prata',
  titular: 'João da Silva',
  estado: 'aguardando',
  vagaCodigo: 'A-02',
  entradaUtc: agora.toISOString(),
  retirada: { pedidoId: 'ped-1', estado: 'aguardando' },
  versaoAtendimento: 'AAAA',
  vistoriaSaidaRegistrada: true,
  fotos: {
    quantidadeEntrada: 1,
    janelaEntrada: 'aberta',
    quantidadeSaida: 1,
    janelaSaida: 'aberta',
    orcamento: null,
  },
};
const fila = {
  id: 'ped-1',
  atendimentoId: 'at-1',
  identificador: 'AT-2026-000184',
  placa: 'ABC1D23',
  modelo: 'Honda City prata',
  vagaCodigo: 'A-02',
  estado: 'aguardando',
  entradaUtc: agora.toISOString(),
  solicitadoEmUtc: agora.toISOString(),
  buscaIniciadaEmUtc: null,
  responsavelBusca: null,
  versaoPedido: 'AAAA',
  vistoriaSaidaRegistrada: true,
  entrega: null,
  conferencia: 'aprovada',
  duracaoTicks: 1,
  diarias: 1,
  tarifaVersao: 1,
  tarifaValorSnapshot: 20,
  totalOriginal: 20,
  descontos: 0,
  pagamentos: 0,
  estornos: 0,
  cobrado: 20,
  pagoLiquido: 0,
  saldo: 0,
  revisaoRazao: 1,
  lancamentos: [],
  autorizacaoDocumental: { tipo: 'documental', id: null, vigencia: 'nao_concedida' },
  autorizacaoFinanceira: { tipo: 'financeira', id: null, vigencia: 'nao_concedida' },
};
const prontidao = {
  pedidoId: 'ped-1',
  atendimentoId: 'at-1',
  pronta: true,
  estado: 'aguardando',
  vagaCodigo: 'A-02',
  saldo: 0,
  conferencia: 'aprovada',
  vistoriaSaidaRegistrada: true,
  ocupacaoAberta: true,
  condicoes: [],
  bloqueios: [],
  versoes: {
    atendimento: 'AAAA',
    pedido: 'BBBB',
    razao: 1,
    autorizacaoDocumental: null,
    autorizacaoFinanceira: null,
  },
  fotos: { quantidadeSaida: 1, janelaSaida: 'aberta', orcamento: null },
};
const listaFotos = {
  itens: [
    {
      fotoId: 'foto-1',
      tipo: 'entrada',
      mime: 'image/png',
      tamanhoBytes: png.length,
      largura: 32,
      altura: 24,
      criadoEmUtc: agora.toISOString(),
    },
  ],
  quantidade: 1,
  janela: 'aberta',
  vencido: false,
  orcamento: {
    percentualBytes: 10,
    percentualOperacoesClasseA: 1,
    percentualOperacoesClasseB: 2,
    aviso: false,
    suspenso: false,
    motivo: null,
    limiteFotosPorVistoria: 5,
  },
};

async function preparar(page: Page): Promise<void> {
  await page.route('https://localhost:4300/**', (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const p = u.pathname;
    const headers = { 'access-control-allow-origin': '*' };
    const json = (b: unknown) =>
      route.fulfill({ status: 200, contentType: 'application/json', headers, body: JSON.stringify(b) });
    const pagina = (items: unknown[]) => ({ items, page: 1, pageSize: 20, total: items.length });

    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (p.endsWith('/session/login'))
      return json({
        tokenAcesso: 'a.b.c',
        refresh: 'r',
        expiraAcessoEmUtc: expira,
        expiraSessaoEmUtc: expira,
        funcionario,
      });
    if (p.endsWith('/area-trabalho'))
      return json({
        nome: funcionario.nome,
        perfis: funcionario.perfis,
        versaoAcesso: 1,
        expiraEmUtc: expira,
      });
    if (p.endsWith('/entry-inspection')) return json({ conteudo: 'Vistoria de entrada visível.' });
    if (p.endsWith('/exit-inspection') && req.method() === 'GET')
      return json({
        conteudo: 'Vistoria de saída visível.',
        ator: 'Rafael Lima',
        registradaEmUtc: agora.toISOString(),
      });
    if (p.endsWith('/attendances/at-1/history')) return json(pagina([]));
    if (p.endsWith('/photos')) return json(listaFotos);
    if (p.endsWith('/photos/foto-1/content'))
      return route.fulfill({ status: 200, contentType: 'image/png', headers, body: png });
    if (p.endsWith('/attendances/at-1')) return json(atendimento);
    if (p.endsWith('/attendances')) return json(pagina([atendimento]));
    if (p.endsWith('/withdrawals/ped-1/delivery-readiness')) return json(prontidao);
    if (p.endsWith('/withdrawals/ped-1')) return json(fila);
    return json(pagina([]));
  });
}

test('detalhe e entrega carregam vistorias e fotos automaticamente', async ({ page }) => {
  await preparar(page);
  await page.goto('/login');
  await page.getByLabel('E-mail').fill('marina@example.test');
  await page.getByLabel('Senha', { exact: true }).fill('SenhaTeste1');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole('link', { name: 'Atendimentos' }).click();
  await page.getByRole('button', { name: /AT-2026-000184/ }).click();

  await expect(page.getByText('Vistoria de entrada visível.')).toBeVisible();
  await expect(page.getByText('Vistoria de saída visível.')).toBeVisible();
  await expect(page.locator('img[alt^="Foto"]').first()).toBeVisible();

  await page.getByRole('link', { name: 'Abrir operação de entrega' }).click();
  await expect(page).toHaveURL(/\/delivery\//);
  await expect(page.getByText('Vistoria de saída visível.')).toBeVisible();
});
