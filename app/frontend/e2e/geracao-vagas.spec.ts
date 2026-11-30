import { expect, test, type Page } from '@playwright/test';

interface VagaSintetica {
  readonly id: string;
  readonly codigo: string;
  readonly situacao: 'livre' | 'ocupada';
  readonly tokenConcorrencia: string;
  readonly atendimentoId: null;
  readonly atendimentoIdentificador: null;
  readonly placa: null;
  readonly modelo: null;
  readonly entradaUtc: null;
}

interface CorpoLote {
  readonly prefixo: string;
  readonly separador: string;
  readonly numeroInicial: number;
  readonly numeroFinal: number;
  readonly digitos: number;
  readonly passo: number;
  readonly ignorarExistentes: boolean;
}

const agora = new Date();
const expira = new Date(agora.getTime() + 28_800_000).toISOString();

function vaga(codigo: string): VagaSintetica {
  return {
    id: `vaga-${codigo}`,
    codigo,
    situacao: 'livre',
    tokenConcorrencia: 'AAAA',
    atendimentoId: null,
    atendimentoIdentificador: null,
    placa: null,
    modelo: null,
    entradaUtc: null,
  };
}

function gerarCodigos(corpo: CorpoLote): string[] {
  const prefixo = corpo.prefixo.trim().toUpperCase();
  const separador = prefixo ? corpo.separador : '';
  const codigos: string[] = [];
  for (let numero = corpo.numeroInicial; numero <= corpo.numeroFinal; numero += corpo.passo) {
    const formatado = String(numero).padStart(corpo.digitos, '0');
    codigos.push(prefixo ? `${prefixo}${separador}${formatado}` : formatado);
  }
  return codigos;
}

async function prepararApi(
  page: Page,
  codigosIniciais: readonly string[] = [],
  perfis: readonly string[] = ['Administrador', 'Caixa'],
): Promise<{ readonly ultimoCorpo: () => CorpoLote | null }> {
  let vagas = codigosIniciais.map(vaga);
  let ultimoCorpo: CorpoLote | null = null;

  await page.addInitScript(() => localStorage.clear());
  await page.route('https://localhost:4300/**', async (rota) => {
    const requisicao = rota.request();
    const url = new URL(requisicao.url());
    const caminho = url.pathname;
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': '*',
    };
    const json = (corpo: unknown, status = 200) =>
      rota.fulfill({
        status,
        contentType: 'application/json',
        headers,
        body: JSON.stringify(corpo),
      });
    const problema = (corpo: unknown) =>
      rota.fulfill({
        status: 409,
        contentType: 'application/problem+json',
        headers,
        body: JSON.stringify(corpo),
      });

    if (requisicao.method() === 'OPTIONS') {
      return rota.fulfill({ status: 204, headers });
    }

    if (caminho.endsWith('/session/login')) {
      return json({
        tokenAcesso: 'a.b.c',
        refresh: 'r',
        expiraAcessoEmUtc: expira,
        expiraSessaoEmUtc: expira,
        funcionario: {
          id: 'f1',
          nome: 'Marina Alves',
          email: 'marina@example.test',
          perfis,
        },
      });
    }

    if (caminho.endsWith('/area-trabalho')) {
      return json({
        nome: 'Marina Alves',
        perfis,
        versaoAcesso: 1,
        expiraEmUtc: expira,
      });
    }

    if (caminho.endsWith('/daily-rates/current')) {
      return json({
        temTarifa: true,
        versao: 1,
        valor: 20,
        publicadoPorId: 'f1',
        publicadoEmUtc: agora.toISOString(),
        versaoBase: 1,
      });
    }

    if (caminho.endsWith('/spaces/batch') && requisicao.method() === 'POST') {
      const corpo = requisicao.postDataJSON() as CorpoLote;
      ultimoCorpo = corpo;
      const codigos = gerarCodigos(corpo);
      const existentes = new Set(vagas.map((item) => item.codigo));
      const conflitos = codigos.filter((codigo) => existentes.has(codigo));

      if (conflitos.length > 0 && !corpo.ignorarExistentes) {
        return problema({
          code: 'space_code_conflict',
          title: 'Já existem vagas com os códigos informados.',
          errors: { codigos: conflitos },
        });
      }

      const novas = codigos.filter((codigo) => !existentes.has(codigo));
      novas.forEach((codigo) => vagas.push(vaga(codigo)));
      return json(
        {
          criadas: novas.map(vaga),
          ignoradas: conflitos,
          totalSolicitado: codigos.length,
        },
        novas.length > 0 ? 201 : 200,
      );
    }

    if (caminho.endsWith('/spaces')) {
      const status = url.searchParams.get('status');
      const filtradas = status ? vagas.filter((item) => item.situacao === status) : vagas;
      return json({
        items: filtradas,
        page: 1,
        pageSize: 100,
        total: filtradas.length,
      });
    }

    return json({ items: [], page: 1, pageSize: 100, total: 0 });
  });

  return { ultimoCorpo: () => ultimoCorpo };
}

async function capturar(page: Page, caminho: string): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.addStyleTag({
    content:
      '.cabecalho-app { position: static !important; } ' +
      '.menu-lateral { position: static !important; height: auto !important; }',
  });
  await page.screenshot({ path: caminho, fullPage: true });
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

test('administrador pré-visualiza e gera uma faixa de vagas', async ({ page }) => {
  const api = await prepararApi(page);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  await expect(page.getByRole('heading', { name: 'Cadastrar vagas' })).toBeVisible();
  await page.getByLabel('Prefixo / setor').fill('B');
  await page.getByLabel('Número inicial').fill('1');
  await page.getByLabel('Número final').fill('5');
  await page.getByLabel('Dígitos').selectOption('2');
  await page.getByLabel('Passo').selectOption('1');

  await expect(page.locator('.chip-codigo')).toHaveCount(5);
  await expect(page.locator('.chip-codigo').first()).toHaveText('B-01');
  await expect(page.getByRole('button', { name: 'Gerar 5 vagas' })).toBeEnabled();
  await capturar(page, '../../docs/fases/evidencias/geracao-vagas/previa-lote-1280.png');

  await page.getByRole('button', { name: 'Gerar 5 vagas' }).click();
  await expect(page.getByText(/5 vagas geradas\./)).toBeVisible();
  await expect(page.locator('.vaga-tile[data-vaga="B-01"]')).toBeVisible();
  await expect(page.locator('.vaga-tile[data-vaga="B-05"]')).toBeVisible();
  await expect(page.locator('.previa-vazia')).toContainText('Prévia limpa');
  await capturar(page, '../../docs/fases/evidencias/geracao-vagas/sucesso-lote-1280.png');
  await expect(page.getByRole('button', { name: 'Gerar vagas' })).toBeDisabled();

  expect(api.ultimoCorpo()).toMatchObject({
    prefixo: 'B',
    separador: '-',
    numeroInicial: 1,
    numeroFinal: 5,
    digitos: 2,
    passo: 1,
    ignorarExistentes: false,
  });
});

test('conflito bloqueia o lote e ignorar existentes cria apenas as ausentes', async ({ page }) => {
  await prepararApi(page, ['A-03', 'A-07']);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  await page.getByLabel('Número final').fill('10');
  await page.getByRole('button', { name: 'Gerar 10 vagas' }).click();

  await expect(page.locator('#alertaConflito')).toContainText('A-03');
  await expect(page.locator('#alertaConflito')).toContainText('A-07');
  await expect(page.locator('.chip-codigo[data-conflito="true"]')).toHaveCount(2);
  await capturar(page, '../../docs/fases/evidencias/geracao-vagas/conflito-lote-1280.png');
  await expect(page.locator('.vaga-tile[data-vaga="A-01"]')).toHaveCount(0);

  await page.getByLabel('Ignorar códigos já cadastrados').check();
  await page.getByRole('button', { name: 'Gerar 10 vagas' }).click();

  await expect(page.getByText(/8 vagas geradas\./)).toBeVisible();
  await expect(page.getByText(/2 códigos já existiam e foram ignorados\./)).toBeVisible();
  await expect(page.locator('.vaga-tile[data-vaga="A-01"]')).toBeVisible();
  await expect(page.locator('.vaga-tile[data-vaga="A-10"]')).toBeVisible();
  await expect(page.locator('#alertaConflito')).toHaveCount(0);
});

test('Caixa não acessa o cadastro em lote', async ({ page }) => {
  await prepararApi(page, [], ['Caixa']);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  await expect(page.getByText('O cadastro de vagas é exclusivo do Administrador.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cadastrar vagas' })).toHaveCount(0);
});

test('lote opera por teclado, em 320 px e nos dois temas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await prepararApi(page);
  await entrar(page);
  await navegarSpa(page, '/spaces');

  const semRolagem = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(semRolagem).toBe(true);

  const temaInicial = await page.locator('html').getAttribute('data-tema');
  await page.getByRole('button', { name: 'Abrir ações da conta' }).click();
  await page.getByRole('menuitem', { name: /Tema/ }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveAttribute('data-tema', temaInicial!);

  await page.getByLabel('Prefixo / setor').focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('C');
  await page.getByLabel('Número final').focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('3');

  await expect(page.getByRole('button', { name: 'Gerar 3 vagas' })).toBeEnabled();
  await page.getByRole('button', { name: 'Gerar 3 vagas' }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByText(/3 vagas geradas\./)).toBeVisible();
  await expect(page.locator('.vaga-tile[data-vaga="C-03"]')).toBeVisible();
  await capturar(page, '../../docs/fases/evidencias/geracao-vagas/lote-320.png');

  const semRolagemDepois = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(semRolagemDepois).toBe(true);
});
