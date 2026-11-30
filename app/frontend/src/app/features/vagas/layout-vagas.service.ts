import { Injectable } from '@angular/core';

export type VisualizacaoVagas = 'grade' | 'lista';
export type TamanhoVaga = 'pequeno' | 'medio' | 'grande';

/** Preferência visual permitida na consulta de vagas. */
export interface PreferenciaLayoutVagas {
  readonly versao: 1;
  readonly visualizacao: VisualizacaoVagas;
  readonly agruparPorSetor: boolean;
  readonly tamanho: TamanhoVaga;
}

export const CHAVE_LAYOUT_VAGAS = 'estacionamento.vagas.layout';

export const PREFERENCIA_LAYOUT_PADRAO: PreferenciaLayoutVagas = {
  versao: 1,
  visualizacao: 'grade',
  agruparPorSetor: true,
  tamanho: 'pequeno',
};

const VISUALIZACOES: readonly VisualizacaoVagas[] = ['grade', 'lista'];
const TAMANHOS: readonly TamanhoVaga[] = ['pequeno', 'medio', 'grande'];

/**
 * Lê e grava apenas a preferência de apresentação da consulta de vagas.
 * JWT, refresh, filtros, seleção e dados de atendimento nunca passam por aqui.
 */
@Injectable({ providedIn: 'root' })
export class LayoutVagasService {
  carregar(): PreferenciaLayoutVagas {
    try {
      const bruto = globalThis.localStorage?.getItem(CHAVE_LAYOUT_VAGAS);
      if (!bruto) {
        return PREFERENCIA_LAYOUT_PADRAO;
      }

      return this.normalizar(JSON.parse(bruto));
    } catch {
      return PREFERENCIA_LAYOUT_PADRAO;
    }
  }

  salvar(preferencia: PreferenciaLayoutVagas): void {
    try {
      globalThis.localStorage?.setItem(CHAVE_LAYOUT_VAGAS, JSON.stringify(preferencia));
    } catch {
      // Preferência é opcional; falha de storage não bloqueia a consulta.
    }
  }

  private normalizar(valor: unknown): PreferenciaLayoutVagas {
    if (typeof valor !== 'object' || valor === null) {
      return PREFERENCIA_LAYOUT_PADRAO;
    }

    const objeto = valor as Record<string, unknown>;
    if (objeto['versao'] !== 1) {
      return PREFERENCIA_LAYOUT_PADRAO;
    }

    return {
      versao: 1,
      visualizacao: VISUALIZACOES.includes(objeto['visualizacao'] as VisualizacaoVagas)
        ? (objeto['visualizacao'] as VisualizacaoVagas)
        : PREFERENCIA_LAYOUT_PADRAO.visualizacao,
      agruparPorSetor:
        typeof objeto['agruparPorSetor'] === 'boolean'
          ? objeto['agruparPorSetor']
          : PREFERENCIA_LAYOUT_PADRAO.agruparPorSetor,
      tamanho: TAMANHOS.includes(objeto['tamanho'] as TamanhoVaga)
        ? (objeto['tamanho'] as TamanhoVaga)
        : PREFERENCIA_LAYOUT_PADRAO.tamanho,
    };
  }
}
