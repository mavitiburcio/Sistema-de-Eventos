"use client"

import { useReducer, useCallback } from "react"
import type { RegraCheckin, ErroValidacaoCheckin } from "@/types"

// ==========================================
// Estado & Acoes
// ==========================================
interface EstadoRegrasCheckin {
  regras: RegraCheckin[]
  errosValidacao: ErroValidacaoCheckin[]
  temAlteracoes: boolean
}

type Acao =
  | { tipo: "DEFINIR_REGRAS"; dados: RegraCheckin[] }
  | { tipo: "ADICIONAR_REGRA"; dados: RegraCheckin }
  | { tipo: "ATUALIZAR_REGRA"; dados: { id: string; atualizacoes: Partial<RegraCheckin> } }
  | { tipo: "REMOVER_REGRA"; dados: string }
  | { tipo: "ALTERNAR_ATIVA"; dados: string }
  | { tipo: "DEFINIR_ERROS_VALIDACAO"; dados: ErroValidacaoCheckin[] }
  | { tipo: "MARCAR_LIMPO" }

const estadoInicial: EstadoRegrasCheckin = {
  regras: [],
  errosValidacao: [],
  temAlteracoes: false,
}

function redutor(estado: EstadoRegrasCheckin, acao: Acao): EstadoRegrasCheckin {
  switch (acao.tipo) {
    case "DEFINIR_REGRAS":
      return { ...estado, regras: acao.dados, temAlteracoes: false, errosValidacao: [] }

    case "ADICIONAR_REGRA":
      return { ...estado, regras: [...estado.regras, acao.dados], temAlteracoes: true, errosValidacao: [] }

    case "ATUALIZAR_REGRA": {
      const atualizacoes = acao.dados.atualizacoes
      return {
        ...estado,
        regras: estado.regras.map((r) => {
          if (r.id !== acao.dados.id) return r
          const regraAtualizada = { ...r, ...atualizacoes }
          // Se marcou como obrigatoria, forcar ativacao
          if (atualizacoes.ehObrigatoria === true) {
            regraAtualizada.estaAtiva = true
          }
          return regraAtualizada
        }),
        temAlteracoes: true,
        errosValidacao: [],
      }
    }

    case "REMOVER_REGRA": {
      const regraParaRemover = estado.regras.find((r) => r.id === acao.dados)
      if (regraParaRemover?.ehObrigatoria) {
        // Regra obrigatoria nao pode ser removida
        return estado
      }

      // Impedir remoção se restaria menos de 1 regra ativa
      const regrasAtivasApos = estado.regras.filter((r) => r.estaAtiva && r.id !== acao.dados)
      if (regraParaRemover?.estaAtiva && regrasAtivasApos.length < 1) {
        return {
          ...estado,
          errosValidacao: [
            {
              regraId: "global",
              nomeRegra: "Global",
              mensagem: "Não é possível remover. É necessário ter ao menos 1 regra ativa.",
            },
          ],
        }
      }

      // ✅ NOVO: impedir remoção se restaria 0 regras obrigatórias ativas
      const obrigatoriasAtivasApos = estado.regras.filter(
        (r) => r.estaAtiva && r.ehObrigatoria && r.id !== acao.dados
      )
      if (regraParaRemover?.estaAtiva && regraParaRemover?.ehObrigatoria && obrigatoriasAtivasApos.length < 1) {
        return {
          ...estado,
          errosValidacao: [
            {
              regraId: "global",
              nomeRegra: "Obrigatoriedade",
              mensagem: "Não é possível remover. É necessário ter ao menos 1 regra obrigatória ativa.",
            },
          ],
        }
      }

      return {
        ...estado,
        regras: estado.regras.filter((r) => r.id !== acao.dados),
        temAlteracoes: true,
        errosValidacao: [],
      }
    }

    case "ALTERNAR_ATIVA": {
      const regraAlvo = estado.regras.find((r) => r.id === acao.dados)

      // Regra obrigatoria nao pode ser desativada (mantém seu comportamento atual)
      if (regraAlvo?.ehObrigatoria && regraAlvo.estaAtiva) {
        return estado
      }

      // Impedir desativação se restaria menos de 1 regra ativa
      if (regraAlvo?.estaAtiva) {
        const regrasAtivasApos = estado.regras.filter((r) => r.estaAtiva && r.id !== acao.dados)
        if (regrasAtivasApos.length < 1) {
          return {
            ...estado,
            errosValidacao: [
              {
                regraId: "global",
                nomeRegra: "Global",
                mensagem: "Não é possível desativar. É necessário ter ao menos 1 regra ativa.",
              },
            ],
          }
        }
      }

      return {
        ...estado,
        regras: estado.regras.map((r) => (r.id === acao.dados ? { ...r, estaAtiva: !r.estaAtiva } : r)),
        temAlteracoes: true,
        errosValidacao: [],
      }
    }

    case "DEFINIR_ERROS_VALIDACAO":
      return { ...estado, errosValidacao: acao.dados }

    case "MARCAR_LIMPO":
      return { ...estado, temAlteracoes: false, errosValidacao: [] }

    default:
      return estado
  }
}

// ==========================================
// Logica de Validacao
// ==========================================

/**
 * Calcula a intersecao comum de todas as janelas de tempo das regras obrigatorias.
 * Cada regra define uma janela [-minutosAntes, +minutosDepois] relativa ao horario do evento.
 * Se a intersecao resultante for vazia (inicio >= fim), nao ha janela comum.
 */
function calcularIntersecaoJanelas(regras: RegraCheckin[]): { inicio: number; fim: number } | null {
  if (regras.length === 0) return null

  let inicioIntersecao = -regras[0].minutosAntes
  let fimIntersecao = regras[0].minutosDepois

  for (let i = 1; i < regras.length; i++) {
    const inicioRegra = -regras[i].minutosAntes
    const fimRegra = regras[i].minutosDepois

    inicioIntersecao = Math.max(inicioIntersecao, inicioRegra)
    fimIntersecao = Math.min(fimIntersecao, fimRegra)

    if (inicioIntersecao >= fimIntersecao) {
      return null // intersecao vazia
    }
  }

  return { inicio: inicioIntersecao, fim: fimIntersecao }
}

export function validarRegras(regras: RegraCheckin[]): ErroValidacaoCheckin[] {
  const erros: ErroValidacaoCheckin[] = []
  const regrasAtivas = regras.filter((r) => r.estaAtiva)

  // 1. Deve ter ao menos 1 regra ativa
  if (regrasAtivas.length === 0) {
    erros.push({
      regraId: "global",
      nomeRegra: "Global",
      mensagem: "É necessário ter ao menos 1 regra ativa.",
    })
    return erros
  }

  // ✅ NOVO: Deve ter ao menos 1 regra obrigatória ativa
  const obrigatoriasAtivas = regrasAtivas.filter((r) => r.ehObrigatoria)
  if (obrigatoriasAtivas.length === 0) {
    erros.push({
      regraId: "global",
      nomeRegra: "Obrigatoriedade",
      mensagem: "É necessário ter ao menos 1 regra obrigatória ativa.",
    })
    // não retorna aqui: ainda pode ter erros individuais úteis pra mostrar
  }

  // 2. Verificar intersecao de janelas entre regras obrigatorias ativas (quando houver 2+)
  if (obrigatoriasAtivas.length >= 2) {
    const intersecao = calcularIntersecaoJanelas(obrigatoriasAtivas)
    if (intersecao === null) {
      const nomesRegras = obrigatoriasAtivas.map((r) => `"${r.nome}"`).join(", ")
      erros.push({
        regraId: "global",
        nomeRegra: "Conflito Critico",
        mensagem: `Conflito de Janela Crítica: as regras obrigatórias (${nomesRegras}) não possuem uma interseção de tempo comum. Ajuste as janelas para que todas se sobreponham em pelo menos 1 minuto.`,
      })
    }
  }

  // 3. Validar regras individuais
  for (const regra of regrasAtivas) {
    if (!regra.nome.trim()) {
      erros.push({
        regraId: regra.id,
        nomeRegra: regra.nome || "Sem nome",
        mensagem: "O nome da regra é obrigatório.",
      })
    }
    if (regra.minutosAntes < 0) {
      erros.push({
        regraId: regra.id,
        nomeRegra: regra.nome,
        mensagem: "Minutos antes não pode ser negativo.",
      })
    }
    if (regra.minutosDepois < 0) {
      erros.push({
        regraId: regra.id,
        nomeRegra: regra.nome,
        mensagem: "Minutos depois não pode ser negativo.",
      })
    }
    if (regra.minutosAntes === 0 && regra.minutosDepois === 0) {
      erros.push({
        regraId: regra.id,
        nomeRegra: regra.nome,
        mensagem: "A janela de validação deve ter ao menos 1 minuto.",
      })
    }
  }

  return erros
}

// Alias para compatibilidade com testes existentes
export const validateRules = validarRegras

// ==========================================
// Hook
// ==========================================
export function useRegrasCheckin() {
  const [estado, despachar] = useReducer(redutor, estadoInicial)

  const definirRegras = useCallback((regras: RegraCheckin[]) => {
    despachar({ tipo: "DEFINIR_REGRAS", dados: regras })
  }, [])

  const adicionarRegra = useCallback((regra: RegraCheckin) => {
    despachar({ tipo: "ADICIONAR_REGRA", dados: regra })
  }, [])

  const atualizarRegra = useCallback((id: string, atualizacoes: Partial<RegraCheckin>) => {
    despachar({ tipo: "ATUALIZAR_REGRA", dados: { id, atualizacoes } })
  }, [])

  const removerRegra = useCallback((id: string) => {
    despachar({ tipo: "REMOVER_REGRA", dados: id })
  }, [])

  const alternarAtiva = useCallback((id: string) => {
    despachar({ tipo: "ALTERNAR_ATIVA", dados: id })
  }, [])

  const validar = useCallback((): boolean => {
    const erros = validarRegras(estado.regras)
    despachar({ tipo: "DEFINIR_ERROS_VALIDACAO", dados: erros })
    return erros.length === 0
  }, [estado.regras])

  const marcarLimpo = useCallback(() => {
    despachar({ tipo: "MARCAR_LIMPO" })
  }, [])

  return {
    regras: estado.regras,
    errosValidacao: estado.errosValidacao,
    temAlteracoes: estado.temAlteracoes,
    definirRegras,
    adicionarRegra,
    atualizarRegra,
    removerRegra,
    alternarAtiva,
    validar,
    marcarLimpo,
  }
}

// Alias para compatibilidade
export const useCheckInRules = useRegrasCheckin