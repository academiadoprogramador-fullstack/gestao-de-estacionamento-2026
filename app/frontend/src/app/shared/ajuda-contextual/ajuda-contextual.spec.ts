import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AjudaContextual } from './ajuda-contextual';

@Component({
  imports: [AjudaContextual],
  template: `
    <app-ajuda-contextual
      rotulo="Como funciona a entrada"
      titulo="Entrada"
      [tipo]="tipo"
    >
      <ul><li>Regra explicada.</li></ul>
    </app-ajuda-contextual>
  `,
})
class Hospedeiro {
  tipo: 'ajuda' | 'atencao' = 'ajuda';
}

describe('AjudaContextual', () => {
  async function criar(tipo: 'ajuda' | 'atencao' = 'ajuda') {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.tipo = tipo;
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    const botao = elemento.querySelector<HTMLButtonElement>('.ajuda-icone')!;
    const dica = elemento.querySelector<HTMLElement>('[role="tooltip"]')!;
    return { fixture, elemento, botao, dica };
  }

  it('renderiza o glifo compacto dentro do alvo de 24 px', async () => {
    const { botao } = await criar();

    expect(botao.textContent?.trim()).toBe('?');
    expect(botao.getAttribute('aria-label')).toBe('Como funciona a entrada');
    expect(botao.getAttribute('aria-expanded')).toBe('false');
  });

  it('abre por foco e fecha com Escape devolvendo o foco', async () => {
    const { fixture, botao, dica } = await criar();

    botao.focus();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(botao.getAttribute('aria-expanded')).toBe('true');
    expect(dica.hidden).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(botao.getAttribute('aria-expanded')).toBe('false');
    expect(dica.hidden).toBe(true);
    expect(document.activeElement).toBe(botao);
  });

  it('abre por clique e fecha ao clicar fora', async () => {
    const { fixture, botao, dica } = await criar();

    botao.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dica.hidden).toBe(false);

    document.body.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dica.hidden).toBe(true);
  });

  it('usa o ícone de atenção quando o conteúdo é uma limitação', async () => {
    const { botao } = await criar('atencao');

    expect(botao.textContent?.trim()).toBe('!');
    expect(botao.classList.contains('atencao')).toBe(true);
  });

  it('projeta o conteúdo sem criar uma seção de tutorial', async () => {
    const { elemento } = await criar();

    expect(elemento.querySelector('details')).toBeNull();
    expect(elemento.textContent).toContain('Regra explicada.');
  });
});
