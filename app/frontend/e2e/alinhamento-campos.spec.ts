import { expect, test, type Page } from '@playwright/test';

const funcionario = {
  id: 'f1',
  nome: 'Marina Alves',
  email: 'marina@example.test',
  perfis: ['Administrador', 'Caixa'],
};
const agora = new Date();
const expira = new Date(agora.getTime() + 28_800_000).toISOString();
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
  saldo: 20,
  revisaoRazao: 1,
  lancamentos: [],
  autorizacaoDocumental: { tipo: 'documental', id: null, vigencia: 'nao_concedida' },
  autorizacaoFinanceira: { tipo: 'financeira', id: null, vigencia: 'nao_concedida' },
};

/** Intercepta a API para medir apenas a apresentação, sem banco ou R2. */
async function prepararApi(page: Page): Promise<void> {
  await page.route('https://localhost:4300/**', (rota) => {
    const requisicao = rota.request();
    const caminho = new URL(requisicao.url()).pathname;
    const headers = { 'access-control-allow-origin': '*' };
    const json = (corpo: unknown) =>
      rota.fulfill({
        status: 200,
        contentType: 'application/json',
        headers,
        body: JSON.stringify(corpo),
      });
    const pagina = (itens: readonly unknown[]) => ({
      items: itens,
      page: 1,
      pageSize: 20,
      total: itens.length,
    });

    if (requisicao.method() === 'OPTIONS') return rota.fulfill({ status: 204, headers });
    if (caminho.endsWith('/session/login'))
      return json({
        tokenAcesso: 'a.b.c',
        refresh: 'r',
        expiraAcessoEmUtc: expira,
        expiraSessaoEmUtc: expira,
        funcionario,
      });
    if (caminho.endsWith('/area-trabalho'))
      return json({
        nome: funcionario.nome,
        perfis: funcionario.perfis,
        versaoAcesso: 1,
        expiraEmUtc: expira,
      });
    if (caminho.endsWith('/daily-rates/current'))
      return json({
        temTarifa: false,
        versao: null,
        valor: null,
        publicadoPorId: null,
        publicadoEmUtc: null,
        versaoBase: null,
      });
    if (caminho.endsWith('/withdrawals/ped-1/cashier')) return json(fila);
    if (caminho.endsWith('/withdrawals/ped-1')) return json(fila);
    if (caminho.endsWith('/attendances/at-1/history')) return json(pagina([]));
    if (caminho.endsWith('/attendances/at-1')) return json(atendimento);
    if (caminho.endsWith('/attendances')) return json(pagina([atendimento]));
    if (caminho.endsWith('/withdrawals')) return json(pagina([fila]));
    return json(pagina([]));
  });
}

async function entrar(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill('marina@example.test');
  await page.getByLabel('Senha', { exact: true }).fill('SenhaTeste1');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function navegarSpa(page: Page, caminho: string): Promise<void> {
  await page.evaluate((destino) => {
    history.pushState({}, '', destino);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, caminho);
  await page.waitForURL((url) => `${url.pathname}${url.search}` === caminho);
}

/** Confere que o primeiro botão da ação começa na mesma linha do controle. */
async function esperarAcaoAlinhada(page: Page, campoId: string, nomeBotao: string): Promise<void> {
  await expect(page.locator(`#${campoId}`)).toBeVisible();
  const controle = page.locator(`#${campoId}`);
  const botao = page.getByRole('button', { name: nomeBotao, exact: true });
  await expect(botao).toBeVisible();

  const caixaControle = await controle.boundingBox();
  const caixaBotao = await botao.boundingBox();
  expect(caixaControle).not.toBeNull();
  expect(caixaBotao).not.toBeNull();
  expect(Math.abs(caixaBotao!.y - caixaControle!.y)).toBeLessThanOrEqual(1);
}

test('ações de formulário acompanham o controle, inclusive após validação', async ({ page }) => {
  await prepararApi(page);
  await entrar(page);

  await navegarSpa(page, '/spaces');
  await esperarAcaoAlinhada(page, 'filtro-codigo', 'Aplicar');

  await page.getByRole('button', { name: 'Uma vaga', exact: true }).click();
  await expect(page.locator('#codigo-vaga')).toBeVisible();
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(page.locator('#erro-codigo-vaga')).toBeVisible();
  await esperarAcaoAlinhada(page, 'codigo-vaga', 'Cadastrar');

  await navegarSpa(page, '/daily-rates');
  await page.getByRole('button', { name: 'Publicar', exact: true }).click();
  await expect(page.locator('#erro-valor-diaria')).toBeVisible();
  await esperarAcaoAlinhada(page, 'valor-diaria', 'Publicar');

  await navegarSpa(page, '/attendances');
  await esperarAcaoAlinhada(page, 'termo-busca', 'Buscar');

  await navegarSpa(page, '/withdrawals');
  await esperarAcaoAlinhada(page, 'filtro-estado', 'Atualizar agora');

  await navegarSpa(page, '/withdrawals/new');
  await esperarAcaoAlinhada(page, 'termo-atendimento', 'Buscar');

  await navegarSpa(page, '/cashier/at-1');
  await expect(page.getByRole('button', { name: 'Registrar pagamento' })).toBeVisible();
  const forma = await page.locator('#forma-pagamento').boundingBox();
  const pagar = await page.getByRole('button', { name: 'Registrar pagamento' }).boundingBox();
  expect(forma).not.toBeNull();
  expect(pagar).not.toBeNull();
  expect(pagar!.y).toBeGreaterThanOrEqual(forma!.y + forma!.height - 1);
});

test('em uma coluna o botão fica abaixo do campo, sem sobreposição', async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 900 });
  await prepararApi(page);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  const acao = page.locator('.linha-campos > .campo-acao').first();
  await expect(acao).toBeVisible();
  expect(await acao.evaluate((elemento) => getComputedStyle(elemento).paddingTop)).toBe('0px');

  const campo = await page.locator('#filtro-codigo').boundingBox();
  const botao = await page.getByRole('button', { name: 'Aplicar', exact: true }).boundingBox();
  expect(campo).not.toBeNull();
  expect(botao).not.toBeNull();
  expect(botao!.y).toBeGreaterThanOrEqual(campo!.y + campo!.height);
});
