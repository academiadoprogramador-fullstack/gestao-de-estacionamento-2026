import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { SessaoService } from './core/sessao/sessao.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('cria o shell da aplicação', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('exibe o título do produto e não exibe navegação autenticada sem sessão', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.textContent).toContain('Gestão de Estacionamento');
    expect(elemento.querySelector('nav[aria-label="Navegação principal"]')).toBeNull();
    expect(elemento.querySelector('button[aria-label*="tema"]')).not.toBeNull();
  });

  it('exibe o nome do funcionário após autenticação em memória', async () => {
    const sessao = TestBed.inject(SessaoService);
    // Simula estado derivado sem persistir tokens no navegador.
    (sessao as unknown as { estadoInterno: { set: (valor: unknown) => void } }).estadoInterno.set({
      funcionario: {
        id: '00000000-0000-0000-0000-000000000001',
        nome: 'Funcionário Sintético',
        email: 'funcionario@example.test',
        perfis: ['Caixa'],
      },
      expiraSessaoEmUtc: new Date(Date.now() + 3_600_000).toISOString(),
    });

    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Funcionário Sintético');
  });

  it('agrupa a navegação e oferece alternância de tema ao administrador', async () => {
    const sessao = TestBed.inject(SessaoService);
    (sessao as unknown as { estadoInterno: { set: (valor: unknown) => void } }).estadoInterno.set({
      funcionario: {
        id: '00000000-0000-0000-0000-000000000001',
        nome: 'Administradora Sintética',
        email: 'admin@example.test',
        perfis: ['Administrador'],
      },
      expiraSessaoEmUtc: new Date(Date.now() + 3_600_000).toISOString(),
    });

    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    const texto = elemento.textContent ?? '';

    expect(texto).toContain('Operação');
    expect(texto).toContain('Administração');
    expect(elemento.querySelector('#menu-lateral')).not.toBeNull();

    const conta = elemento.querySelector<HTMLButtonElement>(
      'button[aria-label="Abrir ações da conta"]',
    );
    conta?.click();
    await fixture.whenStable();
    const menuConta = elemento.querySelector('#menu-conta');
    expect(menuConta).not.toBeNull();
    expect(menuConta?.textContent).toContain('Aparência');
    expect(menuConta?.textContent).toContain('Sessão');
    expect(menuConta?.textContent).toContain('Tema');
    expect(menuConta?.textContent).toContain('Sair');
    const rotulos = Array.from(
      elemento.querySelectorAll<HTMLElement>('#menu-lateral .nav-texto'),
    ).map((item) => item.textContent?.trim());
    expect(rotulos.indexOf('Check-in')).toBeLessThan(rotulos.indexOf('Fila de retiradas'));

    const alternar = elemento.querySelector<HTMLButtonElement>(
      'button[aria-label="Recolher menu lateral"]',
    );
    alternar?.click();
    await fixture.whenStable();
    expect(elemento.querySelector('.layout-app')?.classList.contains('menu-recolhido')).toBe(true);
  });
});
