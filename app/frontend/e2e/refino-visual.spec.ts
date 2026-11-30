import { expect, test, type Page } from '@playwright/test';

const funcionario = {
  id: '00000000-0000-0000-0000-000000000001',
  nome: 'Marina Alves',
  email: 'marina@example.test',
  perfis: ['Administrador', 'Caixa'],
};

const agora = new Date();
const expiraSessao = new Date(agora.getTime() + 28_800_000).toISOString();

/** Intercepta a API para exercitar apenas a apresentação, sem banco ou R2. */
async function prepararApi(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.clear());

  await page.route('https://localhost:4300/**', async (rota) => {
    const requisicao = rota.request();
    const url = new URL(requisicao.url());
    const caminho = url.pathname;
    const json = (corpo: unknown) =>
      rota.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': '*',
          'access-control-allow-methods': '*',
        },
        body: JSON.stringify(corpo),
      });

    if (requisicao.method() === 'OPTIONS') {
      return rota.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': '*',
          'access-control-allow-methods': '*',
        },
      });
    }

    if (caminho.endsWith('/session/login')) {
      return json({
        tokenAcesso: 'a.b.c',
        refresh: 'refresh',
        expiraAcessoEmUtc: expiraSessao,
        expiraSessaoEmUtc: expiraSessao,
        funcionario,
      });
    }

    if (caminho.endsWith('/area-trabalho')) {
      return json({
        nome: funcionario.nome,
        perfis: funcionario.perfis,
        versaoAcesso: 1,
        expiraEmUtc: expiraSessao,
      });
    }

    return json({ items: [], page: 1, pageSize: 20, total: 0 });
  });
}

test('tema, tooltip e viewport estreito preservam acessibilidade', async ({ page }) => {
  await prepararApi(page);
  await page.goto('/login');
  await page.getByLabel('E-mail').fill('marina@example.test');
  await page.getByLabel('Senha', { exact: true }).fill('SenhaTeste1');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await expect(page.locator('#menu-lateral')).toBeVisible();
  await page.getByRole('button', { name: 'Recolher menu lateral' }).click();
  await expect(page.locator('.layout-app')).toHaveClass(/menu-recolhido/);
  await page.getByRole('button', { name: 'Expandir menu lateral' }).click();

  const temaInicial = await page.locator('html').getAttribute('data-tema');
  await page.getByRole('button', { name: 'Abrir ações da conta' }).click();
  await expect(page.getByRole('menu')).toContainText('Aparência');
  await expect(page.getByRole('menu')).toContainText('Sessão');
  await page.getByRole('menuitem', { name: /Tema/ }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveAttribute('data-tema', temaInicial!);

  const armazenamento = await page.evaluate(() => ({ ...localStorage }));
  expect(Object.keys(armazenamento)).toEqual(['estacionamento.tema']);

  await page.getByRole('link', { name: 'Check-in' }).click();
  const ajuda = page.getByRole('button', { name: 'Como funciona a entrada' });
  await ajuda.focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();

  await page.setViewportSize({ width: 320, height: 900 });
  const menu = page.locator('#menu-lateral');

  await expect.poll(async () => (await menu.boundingBox())!.x).toBeLessThan(0);
  await page.getByRole('button', { name: 'Abrir menu de navegação' }).click();
  await expect.poll(async () => (await menu.boundingBox())!.x).toBe(0);
  await page.getByRole('button', { name: 'Fechar menu lateral' }).click();
  await expect.poll(async () => (await menu.boundingBox())!.x).toBeLessThan(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    ),
  ).toBe(true);
});

test('login e help contextual funcionam somente por teclado', async ({ page }) => {
  await prepararApi(page);
  await page.goto('/login');

  await page.getByLabel('E-mail').focus();
  await page.keyboard.type('marina@example.test');
  await page.keyboard.press('Tab');
  await page.keyboard.type('SenhaTeste1');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole('link', { name: 'Check-in' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/check-in$/);

  const ajuda = page.getByRole('button', { name: 'Como funciona a entrada' });
  await ajuda.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await expect(ajuda).toBeFocused();
});
