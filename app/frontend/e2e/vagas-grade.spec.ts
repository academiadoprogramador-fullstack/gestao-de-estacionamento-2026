import { expect, test, type Page } from '@playwright/test';

const funcionario = {
  id: 'f1',
  nome: 'Marina Alves',
  email: 'marina@example.test',
  perfis: ['Administrador', 'Caixa'],
};
const agora = new Date();
const expira = new Date(agora.getTime() + 28_800_000).toISOString();

const vagas = [
  {
    id: 'vaga-a-01',
    codigo: 'A-01',
    situacao: 'livre',
    tokenConcorrencia: 'AAAA',
    atendimentoId: null,
    atendimentoIdentificador: null,
    placa: null,
    modelo: null,
    entradaUtc: null,
  },
  {
    id: 'vaga-a-02',
    codigo: 'A-02',
    situacao: 'ocupada',
    tokenConcorrencia: 'BBBB',
    atendimentoId: 'at-1',
    atendimentoIdentificador: 'AT-2026-000184',
    placa: 'ABC1D23',
    modelo: 'Honda City prata',
    entradaUtc: agora.toISOString(),
  },
  {
    id: 'vaga-b-01',
    codigo: 'B-01',
    situacao: 'livre',
    tokenConcorrencia: 'CCCC',
    atendimentoId: null,
    atendimentoIdentificador: null,
    placa: null,
    modelo: null,
    entradaUtc: null,
  },
  {
    id: 'vaga-101',
    codigo: '101',
    situacao: 'livre',
    tokenConcorrencia: 'DDDD',
    atendimentoId: null,
    atendimentoIdentificador: null,
    placa: null,
    modelo: null,
    entradaUtc: null,
  },
];

async function prepararApi(page: Page): Promise<void> {
  await page.route('https://localhost:4300/**', (rota) => {
    const requisicao = rota.request();
    const caminho = new URL(requisicao.url()).pathname;
    const parametros = new URL(requisicao.url()).searchParams;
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
      pageSize: 100,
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
        temTarifa: true,
        versao: 1,
        valor: 20,
        publicadoPorId: funcionario.id,
        publicadoEmUtc: agora.toISOString(),
        versaoBase: 1,
      });
    if (caminho.endsWith('/spaces')) {
      const livres = parametros.get('status') === 'livre';
      return json(pagina(livres ? vagas.filter((vaga) => vaga.situacao === 'livre') : vagas));
    }
    if (caminho.endsWith('/attendances')) {
      if (parametros.get('identifier') === 'AT-2026-000184')
        return json(
          pagina([
            {
              id: 'at-1',
              identificador: 'AT-2026-000184',
              placa: 'ABC1D23',
              modelo: 'Honda City prata',
              titular: 'João da Silva',
              estado: 'ativo',
              vagaCodigo: 'A-02',
              entradaUtc: agora.toISOString(),
            },
          ]),
        );
      return json(pagina([]));
    }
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

test('grade compacta mostra detalhe por hover/foco e painel por clique', async ({ page }) => {
  await prepararApi(page);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  const tiles = page.locator('.vaga-tile');
  await expect(tiles).toHaveCount(4);
  const ocupada = page.locator('.vaga-tile[data-vaga="A-02"]');
  await expect(ocupada).toHaveText('A-02');
  await expect(page.locator('.legenda-vagas')).toContainText('Ocupada');
  await expect(page.locator('.legenda-vagas')).toContainText('Livre');

  await ocupada.hover();
  const flutuante = page.locator('.detalhe-flutuante');
  await expect(flutuante).toBeVisible();
  await expect(flutuante).toContainText('ABC1D23');
  await expect(flutuante).toContainText('AT-2026-000184');

  await ocupada.click();
  const painel = page.getByRole('dialog');
  await expect(painel).toBeVisible();
  await expect(painel).toContainText('ABC1D23');
  await expect(flutuante).toBeHidden();

  await page.keyboard.press('Escape');
  await expect(painel).toBeHidden();
  await expect(ocupada).toBeFocused();

  await page.getByRole('button', { name: 'Lista' }).click();
  await expect(page.locator('table')).toBeVisible();
  await expect(page.locator('table tbody tr')).toHaveCount(4);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);

  const layout = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('estacionamento.vagas.layout') ?? 'null'),
  );
  expect(layout).toMatchObject({ versao: 1, visualizacao: 'lista' });
  expect(Object.keys(layout)).not.toContain('token');
});

test('check-in seleciona retângulo compacto e associa erro ao grupo', async ({ page }) => {
  await prepararApi(page);
  await entrar(page);
  await navegarSpa(page, '/check-in');

  const opcoes = page.locator('.opcao-vaga');
  await expect(opcoes).toHaveCount(3);
  await expect(opcoes.first()).toHaveText('A-01');

  await page.getByRole('button', { name: 'Registrar entrada' }).click();
  await expect(page.getByRole('alert')).toContainText('Corrija os campos destacados');
  await expect(page.locator('#grupo-vagas')).toHaveAttribute('aria-invalid', 'true');

  await opcoes.first().click();
  await expect(page.locator('#vaga-escolhida')).toContainText('A-01');
  await expect(page.locator('#grupo-vagas')).toHaveAttribute('aria-invalid', 'false');
});

test('em 320 px não há rolagem horizontal e o detalhe fica na viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await prepararApi(page);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  const semRolagem = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(semRolagem).toBe(true);

  const ocupada = page.locator('.vaga-tile[data-vaga="A-02"]');
  await ocupada.focus();
  const flutuante = page.locator('.detalhe-flutuante');
  await expect(flutuante).toBeVisible();
  const caixa = await flutuante.boundingBox();
  expect(caixa).not.toBeNull();
  expect(caixa!.x).toBeGreaterThanOrEqual(0);
  expect(caixa!.y).toBeGreaterThanOrEqual(0);
  expect(caixa!.x + caixa!.width).toBeLessThanOrEqual(320);
  expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(800);
});
